import { unlink } from "node:fs/promises";
import { createServer, type Socket } from "node:net";

import { createLineDecoder, encodeLine, parseLine } from "@ferro/protocol/framing";
import type { Health } from "@ferro/protocol/health";
import {
  ClientMessage,
  PROTOCOL_VERSION,
  type Request,
  type ServerMessage,
} from "@ferro/protocol/wire";

import type { Logger } from "./log.ts";
import type { Router } from "./router.ts";

const HELLO_TIMEOUT_MS = 3_000;

export interface ServerOptions {
  socketPath: string;
  router: Router;
  health: () => Health;
  log: Logger;
  /** A client asked the daemon to stop. */
  onShutdown: () => void;
  /** The number of connected clients changed. */
  onClients: (count: number) => void;
}

export interface DaemonServer {
  close(): Promise<void>;
}

const send = (socket: Socket, message: ServerMessage) => socket.write(encodeLine(message));

/**
 * Serves Ferro's app over a unix socket. The socket sits in a folder only this user can open,
 * which is the whole of the access check. A client says hello first; one from another protocol
 * version is welcomed only so it can see the difference and ask this daemon to stop.
 */
export async function startServer(options: ServerOptions): Promise<DaemonServer> {
  const { log } = options;
  const clients = new Set<Socket>();

  const answer = async (socket: Socket, request: Request) => {
    try {
      const outcome = await options.router(request.method, request.params);
      send(socket, { type: "response", id: request.id, ...outcome });
    } catch (error) {
      log.error("request failed", { method: request.method, error });
      send(socket, {
        type: "response",
        id: request.id,
        ok: false,
        error: { code: "internal", message: "Ferro couldn't finish this request." },
      });
    }
  };

  const accept = (socket: Socket) => {
    let helloed = false;
    let sameVersion = false;
    const decode = createLineDecoder();
    const helloTimer = setTimeout(() => socket.destroy(), HELLO_TIMEOUT_MS);
    socket.setEncoding("utf8");

    const handle = (message: ClientMessage) => {
      if (message.type === "shutdown") {
        log.info("shutdown requested");
        options.onShutdown();
      } else if (message.type === "hello") {
        helloed = true;
        sameVersion = message.protocolVersion === PROTOCOL_VERSION;
        clearTimeout(helloTimer);
        send(socket, {
          type: "welcome",
          protocolVersion: PROTOCOL_VERSION,
          health: options.health(),
        });
        clients.add(socket);
        options.onClients(clients.size);
        log.info("client connected", { clients: clients.size, sameVersion });
      } else if (helloed && sameVersion) {
        void answer(socket, message);
      } else {
        socket.destroy();
      }
    };

    socket.on("data", (chunk: string) => {
      const lines = decode(chunk);
      if (!lines) {
        socket.destroy();
        return;
      }
      for (const line of lines) {
        const message = ClientMessage.safeParse(parseLine(line));
        if (!message.success) {
          socket.destroy();
          return;
        }
        handle(message.data);
      }
    });
    socket.on("close", () => {
      clearTimeout(helloTimer);
      if (clients.delete(socket)) {
        options.onClients(clients.size);
        log.info("client disconnected", { clients: clients.size });
      }
    });
    socket.on("error", (error) => log.warn("socket error", { error }));
  };

  const server = createServer(accept);
  // The lock is held, so a socket file left here belongs to a daemon that is gone.
  await unlink(options.socketPath).catch(() => {});
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(options.socketPath, () => resolve());
  });
  log.info("listening", { socket: options.socketPath });

  return {
    close: async () => {
      for (const socket of clients) socket.end();
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await unlink(options.socketPath).catch(() => {});
    },
  };
}
