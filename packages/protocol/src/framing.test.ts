import { describe, expect, it } from "vite-plus/test";

import { createLineDecoder, encodeLine, MAX_LINE_BYTES, parseLine } from "./framing.ts";

describe("line framing", () => {
  it("holds a partial line until the rest arrives", () => {
    const decode = createLineDecoder();
    const line = encodeLine({ type: "hello", protocolVersion: 1 });
    expect(decode(line.slice(0, 5))).toEqual([]);
    expect(decode(line.slice(5) + encodeLine({ a: 1 }))).toEqual([
      '{"type":"hello","protocolVersion":1}',
      '{"a":1}',
    ]);
  });

  it("keeps newlines inside strings within one line", () => {
    const decode = createLineDecoder();
    const lines = decode(encodeLine({ text: "one\ntwo" })) ?? [];
    expect(lines).toHaveLength(1);
    expect(parseLine(lines[0] ?? "")).toEqual({ text: "one\ntwo" });
  });

  it("gives up on a line past the limit", () => {
    const decode = createLineDecoder();
    expect(decode("x".repeat(MAX_LINE_BYTES + 1))).toBeUndefined();
  });

  it("reads a line that isn't JSON as nothing", () => {
    expect(parseLine("{nope")).toBeUndefined();
  });
});
