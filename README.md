# `@vedhaslabs/hooks`

Framework-independent browser helpers and thin React wrappers. ESM-only.

## Install

```bash
pnpm add @vedhaslabs/hooks
# optional peer for /react entry: react ^19
```

```bash
npm install @vedhaslabs/hooks
```

## Usage

```ts
import {
  copyTextToClipboard,
  getLocalStorageItem,
  getPersistedVersion,
  isEscapeKey,
  isScrollExceeded,
  setJsonLocalStorageItem,
  setPersistedVersion,
  subscribeLocalStorageKey,
} from "@vedhaslabs/hooks";
import {
  useCopyToClipboard,
  useEscapeKey,
  useLocalStorage,
  usePersistedVersion,
  useScrollThreshold,
} from "@vedhaslabs/hooks/react";
```

## Entries

| Import                    | Contents                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `@vedhaslabs/hooks`       | Pure helpers (no React)                                                                                             |
| `@vedhaslabs/hooks/react` | React hooks — **client-only**; Astro islands / bundlers own the client boundary. No `'use client'` in this package. |

## Storage

- String/JSON localStorage helpers: `get/set/removeLocalStorageItem`, `get/setJsonLocalStorageItem`
- Versioned acknowledgements: `get/setPersistedVersion` (optional `cookieFallback`) and `usePersistedVersion`
- Prefs: `useLocalStorage(key, initialValue)` — callers compose full keys (no `storageKey` helper)
- Cross-tab sync: `subscribeLocalStorageKey(key, listener)` (root); `useLocalStorage` and `usePersistedVersion` always listen to `window` `storage` events. Same-tab writes do not re-emit `storage`.

## Build

```bash
pnpm --filter @vedhaslabs/hooks build
pnpm --filter @vedhaslabs/hooks test
```

Workspace installs resolve the TypeScript source in `src/`, so a fresh clone does not need a build. `pnpm pack` and `pnpm publish` swap `exports` to `dist/`, which is what npm consumers import. `dist/` is gitignored.

## License

MIT — see [LICENSE](./LICENSE).
