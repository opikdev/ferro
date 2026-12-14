import { z } from "zod";

export const Health = z.object({
  pid: z.number().int().positive(),
  startedAt: z.iso.datetime(),
  /** Which build of the daemon this is; a different one is replaced when it's idle. */
  buildId: z.string().min(1),
  /** Whether anything is working, which a quit or a replacement must not cut off. */
  busy: z.boolean(),
});
export type Health = z.infer<typeof Health>;
