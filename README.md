# Ferro

A macOS workspace for building software with AI, one thread beside the tools it uses.

## Setup

Needs macOS 13 or later, Node 24.24 (see `.node-version`; `mise install` picks it up) and pnpm 12.

```sh
pnpm install
pnpm dev        # the app, with hot reload; state in ~/.ferro-dev
```

In a dev build, ⇧⌘D jumps to any designed screen state on sample data.

| Command         | Does                                                        |
| --------------- | ----------------------------------------------------------- |
| `pnpm check`    | format, lint, types, unused code and unit tests             |
| `pnpm test:e2e` | builds the app and runs the Electron smoke tests            |
| `pnpm package`  | builds `apps/desktop/release/Ferro-<version>-universal.dmg` |

`FERRO_HOME` moves the state folder (default `~/.ferro`), which isolates a second copy or a test.

## Layout

```
apps/desktop
  src/main          window, app:// protocol, security, menu
  src/preload       the small bridge the renderer gets on window.ferro
  src/renderer      React UI
    app/            shell
    components/ui/  shadcn components, kept as generated
    dev/            design state review, dev builds only
    lib/            bridge, window chrome
    styles/         tokens from the design file, Tailwind theme
```

## Releases

`pnpm package` builds an unsigned DMG. To sign, set `CSC_LINK` and `CSC_KEY_PASSWORD` (or
`CSC_NAME`); to notarize, also set `APPLE_API_KEY`, `APPLE_API_KEY_ID` and `APPLE_API_ISSUER`.
