/** One JSON message per line; a message never contains a raw newline, since JSON escapes it. */
export const encodeLine = (message: unknown) => `${JSON.stringify(message)}\n`;

/** Bigger than any message Ferro sends; a line past it means the peer isn't speaking Ferro. */
export const MAX_LINE_BYTES = 8 * 1024 * 1024;

/**
 * Splits a stream into lines, holding a partial line until the rest arrives. Returns undefined
 * once the buffered line passes the limit, and the caller should drop the connection.
 */
export function createLineDecoder() {
  let pending = "";
  return (chunk: string): string[] | undefined => {
    pending += chunk;
    const lines = pending.split("\n");
    pending = lines.pop() ?? "";
    if (pending.length > MAX_LINE_BYTES) return undefined;
    return lines.filter(Boolean);
  };
}

/** Parses a line as JSON, or undefined if it isn't any. */
export function parseLine(line: string): unknown {
  try {
    return JSON.parse(line) as unknown;
  } catch {
    return undefined;
  }
}
