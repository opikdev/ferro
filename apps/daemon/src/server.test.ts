import { mkdtempSync, rmSync } from "node:fs";
import { connect, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createLineDecoder, encodeLine, parseLine } from "@ferro/protocol/framing";
import type { Health } from "@ferro/protocol/health";
import { PROTOCOL_VERSION } from "@ferro/protocol/wire";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import type { Logger } from "./log.ts";
import { createRouter } from "./router.ts";
import { startServer, type DaemonServer } from "./server.ts";

const health: Health = {
  pid: 1,
  startedAt: new Date(0).toISOString(),
  buildId: "test",
  busy: false,
};
const quiet: Logger = { info: () => {}, warn: () => {}, error: () => {} };

let server: DaemonServer | undefined;
let dir: string | undefined;
afterEach(async () => {
  await server?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

async function serve(onShutdown = () => {}) {
  dir = mkdtempSync(join(tmpdir(), "ferrod-"));
  const path = join(dir, "s.sock");
  server = await startServer({
    socketPath: path,
    router: createRouter({ "daemon.health": () => health }),
    health: () => health,
    log: quiet,
    onShutdown,
    onClients: () => {},
  });
  return path;
}

/** A client that collects every message the daemon sends. */
async function client(path: string) {
  const socket: Socket = connect(path);
  await new Promise((resolve) => socket.once("connect", resolve));
  socket.setEncoding("utf8");
  const received: unknown[] = [];
  const decode = createLineDecoder();
  socket.on("data", (chunk: string) => received.push(...(decode(chunk) ?? []).map(parseLine)));
  const closed = new Promise((resolve) => socket.once("close", resolve));
  return {
    socket,
    received,
    closed,
    send: (message: unknown) => socket.write(encodeLine(message)),
  };
}

describe("daemon server", () => {
  it("welcomes a client and answers its requests", async () => {
    const c = await client(await serve());
    c.send({ type: "hello", protocolVersion: PROTOCOL_VERSION });
    c.send({ type: "request", id: 7, method: "daemon.health", params: {} });
    await vi.waitFor(() => expect(c.received).toHaveLength(2));
    expect(c.received[0]).toEqual({ type: "welcome", protocolVersion: PROTOCOL_VERSION, health });
    expect(c.received[1]).toEqual({ type: "response", id: 7, ok: true, result: health });
    c.socket.end();
  });

  it("rejects params that don't fit the method", async () => {
    const c = await client(await serve());
    c.send({ type: "hello", protocolVersion: PROTOCOL_VERSION });
    c.send({ type: "request", id: 1, method: "daemon.health", params: { extra: true } });
    await vi.waitFor(() => expect(c.received).toHaveLength(2));
    expect(c.received[1]).toMatchObject({ ok: false, error: { code: "invalid_params" } });
    c.socket.end();
  });

  it("lets a client of another version see the difference and stop it, nothing more", async () => {
    const onShutdown = vi.fn();
    const c = await client(await serve(onShutdown));
    c.send({ type: "hello", protocolVersion: PROTOCOL_VERSION + 1 });
    await vi.waitFor(() => expect(c.received).toHaveLength(1));
    c.send({ type: "shutdown" });
    await vi.waitFor(() => expect(onShutdown).toHaveBeenCalledOnce());
    c.send({ type: "request", id: 1, method: "daemon.health", params: {} });
    await c.closed;
    expect(c.received).toHaveLength(1);
  });

  it("drops a client that sends something other than Ferro's messages", async () => {
    const c = await client(await serve());
    c.socket.write("GET / HTTP/1.1\n");
    await c.closed;
    expect(c.received).toEqual([]);
  });
});
