import { connect, type Socket } from "node:net";

import { createLineDecoder, encodeLine, parseLine } from "@ferro/protocol/framing";
import {
  METHODS,
  type MethodName,
  type MethodParams,
  type MethodResult,
} from "@ferro/protocol/methods";
import {
  PROTOCOL_VERSION,
  Response,
  Welcome,
  type ClientMessage,
  type RpcError,
} from "@ferro/protocol/wire";

const WELCOME_TIMEOUT_MS = 3_000;
const REQUEST_TIMEOUT_MS = 15_000;

/** A request the daemon declined, with words the window can show as they are. */
class DaemonError extends Error {
  readonly code: RpcError["code"];
  constructor(error: RpcError) {
    super(error.message);
    this.code = error.code;
  }
}

export interface DaemonClient {
  welcome: Welcome;
  request<M extends MethodName>(method: M, params: MethodParams<M>): Promise<MethodResult<M>>;
  /** Asks the daemon to stop; resolves once it has closed the connection. */
  shutdown(): Promise<void>;
  close(): void;
  /** Resolves when the connection ends, for whatever reason. */
  closed: Promise<void>;
}

interface Pending {
  resolve(result: unknown): void;
  reject(error: Error): void;
  timer: NodeJS.Timeout;
}

const errorCode = (error: unknown) =>
  error instanceof Error && "code" in error ? error.code : undefined;

/** Nothing listens at the path: no daemon has started, or the last one is gone. */
export const isNotRunning = (error: unknown) =>
  errorCode(error) === "ENOENT" || errorCode(error) === "ECONNREFUSED";

/** Opens the socket and says hello; fails if nothing answers or the answer isn't Ferro's. */
export async function connectDaemon(socketPath: string): Promise<DaemonClient> {
  const socket: Socket = connect(socketPath);
  socket.setEncoding("utf8");
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("error", reject);
  });

  const pending = new Map<number, Pending>();
  let nextId = 0;
  const decode = createLineDecoder();
  const send = (message: ClientMessage) => socket.write(encodeLine(message));

  const closed = new Promise<void>((resolve) => {
    socket.once("close", () => {
      for (const request of pending.values()) {
        clearTimeout(request.timer);
        request.reject(new Error("Ferro's background service closed the connection."));
      }
      pending.clear();
      resolve();
    });
  });
  socket.on("error", () => {
    // The close that follows settles everything waiting.
  });

  const welcome = new Promise<Welcome>((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error("Ferro's background service didn't answer."));
    }, WELCOME_TIMEOUT_MS);
    void closed.then(() => reject(new Error("Ferro's background service hung up.")));
    socket.on("data", (chunk: string) => {
      const lines = decode(chunk);
      if (!lines) {
        socket.destroy();
        return;
      }
      for (const line of lines) {
        const value = parseLine(line);
        const hello = Welcome.safeParse(value);
        if (hello.success) {
          clearTimeout(timer);
          resolve(hello.data);
          continue;
        }
        const response = Response.safeParse(value);
        const request = response.success ? pending.get(response.data.id) : undefined;
        if (!response.success || !request) continue;
        pending.delete(response.data.id);
        clearTimeout(request.timer);
        if (response.data.ok) request.resolve(response.data.result);
        else request.reject(new DaemonError(response.data.error));
      }
    });
  });
  send({ type: "hello", protocolVersion: PROTOCOL_VERSION });

  return {
    welcome: await welcome,
    request: async (method, params) => {
      const id = nextId++;
      const raw = await new Promise<unknown>((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`${method} took too long.`));
        }, REQUEST_TIMEOUT_MS);
        pending.set(id, { resolve, reject, timer });
        send({ type: "request", id, method, params });
      });
      return METHODS[method].result.parse(raw);
    },
    shutdown: async () => {
      send({ type: "shutdown" });
      await closed;
    },
    close: () => socket.end(),
    closed,
  };
}
