/** Where the daemon's socket and lock live, inside a folder only this user can open. */
export const runDir = (home: string) => `${home}/run`;
export const socketPath = (home: string) => `${runDir(home)}/ferrod.sock`;
export const lockPath = (home: string) => `${runDir(home)}/ferrod.lock`;
export const logsDir = (home: string) => `${home}/logs`;

/**
 * macOS caps a socket path at 104 bytes including the terminator; past that, listen fails with a
 * message that doesn't say why.
 */
export const MAX_SOCKET_PATH_BYTES = 103;
