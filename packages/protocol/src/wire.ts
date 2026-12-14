import { z } from "zod";

import { Health } from "./health.ts";
import { MethodName } from "./methods.ts";

/** Bumped on any change to requests or their results; the handshake below never changes. */
export const PROTOCOL_VERSION = 1;

/**
 * The handshake and shutdown keep their shape across every version, so an app and a daemon from
 * different builds can always tell they differ and agree to replace the daemon.
 */
export const Hello = z.object({ type: z.literal("hello"), protocolVersion: z.number().int() });
export type Hello = z.infer<typeof Hello>;

export const Welcome = z.object({
  type: z.literal("welcome"),
  protocolVersion: z.number().int(),
  health: Health,
});
export type Welcome = z.infer<typeof Welcome>;

/** Asks the daemon to stop; it answers by closing the connection once it has. */
export const Shutdown = z.object({ type: z.literal("shutdown") });

export const RequestId = z.number().int().nonnegative();

export const Request = z.object({
  type: z.literal("request"),
  id: RequestId,
  method: MethodName,
  params: z.unknown(),
});
export type Request = z.infer<typeof Request>;

export const ClientMessage = z.discriminatedUnion("type", [Hello, Shutdown, Request]);
export type ClientMessage = z.infer<typeof ClientMessage>;

export const ErrorCode = z.enum([
  "bad_message",
  "version_mismatch",
  "invalid_params",
  "not_found",
  "internal",
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const RpcError = z.object({ code: ErrorCode, message: z.string() });
export type RpcError = z.infer<typeof RpcError>;

export const Response = z.discriminatedUnion("ok", [
  z.object({
    type: z.literal("response"),
    id: RequestId,
    ok: z.literal(true),
    result: z.unknown(),
  }),
  z.object({ type: z.literal("response"), id: RequestId, ok: z.literal(false), error: RpcError }),
]);
export type Response = z.infer<typeof Response>;

export const ServerMessage = z.union([Welcome, Response]);
export type ServerMessage = z.infer<typeof ServerMessage>;
