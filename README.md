# Ferro

A macOS workspace for building software with AI, one thread beside the tools it uses.

## Setup

Needs macOS 13 or later, Node 24.24 (see `.node-version`; `mise install` picks it up) and pnpm 12.

```sh
pnpm install
pnpm dev        # the app, with hot reload; state in ~/.ferro-dev
```

In a dev build, ⇧⌘D jumps to any designed screen state on sample data.

| Command         | Does                                                          |
| --------------- | ------------------------------------------------------------- |
| `pnpm check`    | format, lint, types, unused code and unit tests               |
| `pnpm test:e2e` | builds the app and runs the Electron smoke tests              |
| `pnpm package`  | builds `apps/desktop/release/Ferro-<version>-{arm64,x64}.dmg` |

`FERRO_HOME` moves the state folder (default `~/.ferro`), which isolates a second copy or a test.
The daemon keeps running after the app quits and stops itself a minute after it's idle; its log is
`logs/daemon.log` in the state folder.

## Layout

```
apps/daemon         ferrod: runs on its own Node, outlives the app, serves it over a unix socket
packages/protocol   messages between app and daemon, as zod schemas
apps/desktop
  src/main          window, app:// protocol, security, menu, finding or starting the daemon
  src/preload       the small bridge the renderer gets on window.ferro
  src/renderer      React UI
    app/            shell
    components/ui/  shadcn components, kept as generated
    dev/            design state review, dev builds only
    lib/            bridge, window chrome
    styles/         tokens from the design file, Tailwind theme
```

## Releases

`pnpm package` builds an unsigned DMG for Apple silicon and one for Intel, each with the daemon in `Contents/Helpers/Ferro Agents.app` on
Node's own release binary (downloaded and checksum-checked at the version in `.node-version`). To sign, set `CSC_LINK` and `CSC_KEY_PASSWORD` (or
`CSC_NAME`); to notarize, also set `APPLE_API_KEY`, `APPLE_API_KEY_ID` and `APPLE_API_ISSUER`.
