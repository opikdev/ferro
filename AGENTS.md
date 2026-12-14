# Working on Ferro

Read README.md for the layout. Run `pnpm check` before handing work back; also run
`pnpm test:e2e` after changing main, preload or packaging.

## Code

- Comments say why, never what. Rename a vague name instead of commenting it.
- No magic numbers: name constants, derive related ones.
- Split a file by concern once it passes about 300 lines. No barrel files; import from the file.
- Validate at every boundary with zod: IPC and files on disk. Types come from the schemas.
- The preload stays tiny: no zod, no imports but electron.

## UI

- Every screen is designed in Pencil first (`ferro.pen`); build only what a frame shows.
  Each built state gets an entry in `src/renderer/dev/design-states.tsx` named after its frame,
  so ⇧⌘D in a dev build shows it for a side-by-side check.
- Use shadcn components (`pnpm exec shadcn add <name>` in `apps/desktop`, style `base-vega`)
  before writing one. Leave `components/ui` as generated; wrap or compose instead.
- Icons come from Hugeicons. Colors come from `styles/tokens.css` only, which mirrors the
  design file's variables. Dark only for now.
- Type: Inter, weights `font-normal` and `font-medium`, sizes `text-2xs` (11px) to `text-3xl`
  (24px), 13px base. The theme removes every other size and weight.
- Show what users act on or need; settings live in Settings. Never name a model or provider in
  the UI outside setup, pickers and AI accounts.

## Tests

- Unit tests sit next to the code as `*.test.ts`.
- Real-process tests use a throwaway `FERRO_HOME`; never touch `~/.ferro`.

## Commits

One line, `type(scope): description`, no body or trailers; the commit hook enforces it.

## Gotchas

- Node's `URL` gives `app://` a `"null"` origin; compare with `isSameOrigin`.
- shadcn's `CommandDialog` doesn't include `Command`; wrap its input and list in one.
