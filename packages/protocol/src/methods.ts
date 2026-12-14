import { z } from "zod";

import { Health } from "./health.ts";

interface MethodSchema {
  params: z.ZodType;
  result: z.ZodType;
}

const none = z.object({}).strict();

const methods = {
  "daemon.health": { params: none, result: Health },
} as const satisfies Record<string, MethodSchema>;

export type MethodName = keyof typeof methods;
export type MethodParams<M extends MethodName> = z.infer<(typeof methods)[M]["params"]>;
export type MethodResult<M extends MethodName> = z.infer<(typeof methods)[M]["result"]>;

type MethodSchemas = {
  [M in MethodName]: { params: z.ZodType<MethodParams<M>>; result: z.ZodType<MethodResult<M>> };
};

/** Every request a client can make; both ends check params and results against these. */
export const METHODS: MethodSchemas = methods;

export const MethodName = z.custom<MethodName>(
  (value) => typeof value === "string" && Object.hasOwn(methods, value),
  "Unknown method",
);
