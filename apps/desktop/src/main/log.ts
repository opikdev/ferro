import { appendFileSync } from "node:fs";

type Level = "info" | "warn" | "error";
type Fields = Record<string, unknown>;

export interface Logger {
  info(message: string, fields?: Fields): void;
  warn(message: string, fields?: Fields): void;
  error(message: string, fields?: Fields): void;
}

/** One JSON object per line, to stderr and a file, so a packaged app's log can be read by tools. */
export function createLogger(file: string): Logger {
  const write = (level: Level, message: string, fields: Fields = {}) => {
    const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
    process.stderr.write(`${line}\n`);
    try {
      appendFileSync(file, `${line}\n`, { mode: 0o600 });
    } catch {
      // A log that can't be written mustn't take the app down with it.
    }
  };
  return {
    info: (message, fields) => write("info", message, fields),
    warn: (message, fields) => write("warn", message, fields),
    error: (message, fields) => write("error", message, fields),
  };
}
