import { appendFileSync } from "node:fs";

type Level = "info" | "warn" | "error";
type Fields = Record<string, unknown>;

export interface Logger {
  info(message: string, fields?: Fields): void;
  warn(message: string, fields?: Fields): void;
  error(message: string, fields?: Fields): void;
}

const PRIVATE_FILE_MODE = 0o600;

// JSON.stringify writes an Error as {}, which would drop the one thing worth logging.
const readable = (value: unknown): unknown =>
  value instanceof Error ? { name: value.name, message: value.message, stack: value.stack } : value;

/**
 * One JSON object per line, to stderr and a file, so tools can read the logs of a packaged app
 * and a bug report can include them. Bindings, such as the process, go on every line.
 */
export function createLogger(file: string, bindings: Fields = {}): Logger {
  const write = (level: Level, message: string, fields: Fields = {}) => {
    const extra = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, readable(v)]));
    const line = JSON.stringify({
      time: new Date().toISOString(),
      level,
      message,
      ...bindings,
      ...extra,
    });
    process.stderr.write(`${line}\n`);
    try {
      appendFileSync(file, `${line}\n`, { mode: PRIVATE_FILE_MODE });
    } catch {
      // A log that can't be written mustn't take the process down with it.
    }
  };
  return {
    info: (message, fields) => write("info", message, fields),
    warn: (message, fields) => write("warn", message, fields),
    error: (message, fields) => write("error", message, fields),
  };
}
