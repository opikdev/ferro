import {
  METHODS,
  type MethodName,
  type MethodParams,
  type MethodResult,
} from "@ferro/protocol/methods";
import type { RpcError } from "@ferro/protocol/wire";
import { z } from "zod";

type Outcome = { ok: true; result: unknown } | { ok: false; error: RpcError };

export type Handlers = {
  [M in MethodName]: (params: MethodParams<M>) => MethodResult<M> | Promise<MethodResult<M>>;
};

export type Router = (method: MethodName, params: unknown) => Promise<Outcome>;

/**
 * Checks params before a handler runs and its result before it leaves the daemon. Handlers are
 * typed per method, so a missing one is a compile error.
 */
export function createRouter(handlers: Handlers): Router {
  // Generic over the method, so its params, handler and result stay paired without a cast.
  // oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- M pairs them in the body
  const dispatch = async <M extends MethodName>(method: M, params: unknown): Promise<Outcome> => {
    const schema = METHODS[method];
    const parsed = schema.params.safeParse(params);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "invalid_params", message: z.prettifyError(parsed.error) },
      };
    }
    const handler: Handlers[M] = handlers[method];
    const result = schema.result.safeParse(await handler(parsed.data));
    if (!result.success) throw new Error(`invalid result: ${z.prettifyError(result.error)}`);
    return { ok: true, result: result.data };
  };
  return dispatch;
}
