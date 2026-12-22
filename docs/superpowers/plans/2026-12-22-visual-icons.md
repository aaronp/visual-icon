# visual-icons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A standalone repo shipping the kerits key/schema/policy SVG generators as a library, web components, and a GitHub Pages demo/render site.

**Architecture:** Two pure generator files copied verbatim from kerits-ui; a thin custom-element layer over them; a static `index.html` that either renders one icon from the query string or shows a demo. Bun builds both the site and a standalone `visual-icons.js` component bundle into `dist/`.

**Tech Stack:** Bun 1.3 (`bun build`, `bun test`), TypeScript, Custom Elements, `@happy-dom/global-registrator` (dev only).

**Spec:** `docs/superpowers/specs/2026-12-22-visual-icons-design.md`

## Global Constraints
- Repo root: `/Users/aaron/dev/sandbox/kerits/kv4-fml/visual-icons` (own git repo, branch `master`). Commit there, never in kerits.
- Zero runtime dependencies. No Vite, no React.
- Generators copied verbatim; SVG output must equal kerits-ui's for the same input.
- No KERI concepts / `@kerits.id/*` imports.
- Source of copies: `/Users/aaron/dev/sandbox/kerits/kv4-fml/packages/kerits-ui/src/components/ui/`.

## Review Focus
- Attribute changed after first render (`value`, `size`) → element re-renders (Task 2 test).
- `value` changed twice quickly → final SVG matches the last value, not a stale hash (Task 2 test).
- Missing/empty `value` attribute → element renders empty, no throw (Task 2 test).
- Query with unknown `type`, missing `value`, or bad `size` (`abc`, `-5`, `0`) → `null` / default size 48 (Task 3 test).
- User-typed demo input shown in usage snippets → set via `textContent`, never `innerHTML` (Task 3 review).

---

### Task 1: Scaffold repo and copy generators

**Files:**
- Create: `package.json`, `tsconfig.json`, `.gitignore`, `Makefile`
- Create: `src/key-svg.ts` (copy of `visual-key-svg.ts`), `src/mark-svg.ts` (copy of `visual-mark-svg.ts`)
- Test: `src/__tests__/key-svg.test.ts`, `src/__tests__/mark-svg.test.ts` (copies of `__tests__/visual-key-svg.test.ts`, `__tests__/visual-mark-svg.test.ts`)

**Interfaces:**
- Produces: `generateKeySvg(bytes: Uint8Array, opts?: { size?: number; rotation?: number }): string`, `toKeyBytes(value: string | Uint8Array): Promise<Uint8Array>` from `src/key-svg.ts`; `generateSchemaSvg`, `generatePolicySvg(bytes, opts?: GenerateMarkOpts): string`, `toKindMarkBytes(kind: 'schema' | 'policy', value): Promise<Uint8Array>`, types `VisualMarkKind`, `GenerateMarkOpts`, `VisualMarkPattern` from `src/mark-svg.ts`.

- [ ] **Step 1:** `package.json`: `name: "visual-icons"`, `type: "module"`, `exports: { ".": "./src/index.ts" }`, `files: ["src", "!src/__tests__"]`, scripts `test: "bun test"`, `typecheck: "tsc --noEmit"`, devDeps `@types/bun`, `typescript ~5.9.3`, `@happy-dom/global-registrator ^20.7.0`. `tsconfig.json` = `network/tsconfig.json` minus `jsx` and `vite/client` (types `["bun"]`, include `["src"]`). `.gitignore`: `node_modules/`, `dist/`. `Makefile` = `network/Makefile`.
- [ ] **Step 2:** Copy the four files. Edits only: in `mark-svg.ts` import `./key-svg.js`; in tests fix import paths to `../key-svg` / `../mark-svg.js` and delete the `import '../../../test/setup';` line.
- [ ] **Step 3:** Run `bun install && bun test && bun run typecheck`. Expected: all copied tests PASS, no type errors.
- [ ] **Step 4:** Commit: `git add -A && git commit -m "feat: copy key/schema/policy generators from kerits-ui"` (include the docs/ folder in this first commit).

### Task 2: Web components

**Files:**
- Create: `src/elements.ts`, `src/index.ts`
- Test: `src/__tests__/elements.test.ts`

**Interfaces:**
- Consumes: Task 1 generators.
- Produces: custom elements `visual-key` (attrs `value`, `size`, `rotation`), `visual-schema`, `visual-policy` (attrs `value`, `size`); registered on import of `src/elements.ts` (guard with `customElements.get` so double import is safe). `src/index.ts` re-exports everything from `key-svg`, `mark-svg`, and `import './elements'`.

- [ ] **Step 1: Write failing tests** (register happy-dom in `beforeAll`, unregister in `afterAll`; import `../elements` *after* registering via dynamic `await import`):
  - `renders the same SVG as generateKeySvg`: `<visual-key value="alice" size="32">` → eventually `el.innerHTML === generateKeySvg(await toKeyBytes('alice'), { size: 32, rotation: 0 })`.
  - `schema and policy use kind-scoped bytes`: `<visual-schema value="x">` innerHTML equals `generateSchemaSvg(await toKindMarkBytes('schema','x'), { size: 48 })`; same for policy.
  - `re-renders on attribute change`: set `value="a"`, then `"b"` → innerHTML equals the `"b"` SVG.
  - `last value wins`: set `value` to `"a"` then `"b"` synchronously → after settling, innerHTML equals the `"b"` SVG.
  - `empty value renders nothing`: `<visual-key>` with no value → `innerHTML === ''`.
  Use a small `eventually(fn)` polling helper in the test file to wait for the async hash.
- [ ] **Step 2:** `bun test src/__tests__/elements.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Implement in `src/elements.ts`: one base class `class VisualIcon extends HTMLElement` with `static observedAttributes = ['value','size','rotation']`, `connectedCallback`/`attributeChangedCallback` → `render()`; `render()` bumps a counter, awaits bytes + svg via an abstract `svg(value, size, rotation): Promise<string>`, writes `innerHTML` only if the counter is unchanged (stale guard). Invalid/absent `size` → 48. Three subclasses, ~3 lines each.
- [ ] **Step 4:** `bun test && bun run typecheck` → PASS.
- [ ] **Step 5:** Commit `feat: visual-key/schema/policy web components`.

### Task 3: Pages site, build and deploy

**Files:**
- Create: `src/query.ts`, `src/page.ts`, `index.html`, `.github/workflows/pages.yml`, `README.md`
- Modify: `package.json` (scripts `dev`, `build`)
- Test: `src/__tests__/query.test.ts`

**Interfaces:**
- Consumes: elements from Task 2 (`import './elements'`).
- Produces: `parseIconQuery(search: string): { type: 'key' | 'schema' | 'policy'; value: string; size: number } | null` in `src/query.ts`.

- [ ] **Step 1: Write failing tests** for `parseIconQuery`:
  - `'?type=key&value=abc'` → `{ type: 'key', value: 'abc', size: 48 }`
  - `'?type=policy&value=a%20b&size=200'` → `{ type: 'policy', value: 'a b', size: 200 }`
  - `'?type=nope&value=x'`, `'?type=key'`, `'?type=key&value='`, `''` → `null`
  - `size` of `abc`, `-5`, `0` → `48`
- [ ] **Step 2:** `bun test src/__tests__/query.test.ts` → FAIL.
- [ ] **Step 3:** Implement `parseIconQuery` with `URLSearchParams`.
- [ ] **Step 4:** `bun test` → PASS.
- [ ] **Step 5:** `src/page.ts` + `index.html` (`<script type="module" src="./src/page.ts">`): if `parseIconQuery(location.search)` is non-null, replace body with just `<visual-{type} value size>` (body margin 0); else show demo: text input (default `"hello"`), the three elements at size 96 updating on input, and usage snippets (`<pre>`) for (a) npm/library `generateKeySvg(await toKeyBytes(v))`, (b) `<script type="module" src="./visual-icons.js">` + `<visual-key value="…">`, (c) the single-icon URL `?type=key&value=…` as a link. Snippets set via `textContent`. Minimal inline CSS.
- [ ] **Step 6:** `package.json` scripts: `dev: "bun ./index.html"`, `build: "bun build ./index.html --outdir dist --minify && bun build ./src/index.ts --outdir dist --entry-naming visual-icons.js --minify"`. Run `bun run build` → `dist/index.html` and `dist/visual-icons.js` exist, and `index.html` asset URLs are relative (no leading `/`). If Bun emits absolute paths, add `--public-path ./`.
- [ ] **Step 7:** Manually verify: `bunx serve dist` (or `bun run dev`), open `/` and `/?type=schema&value=hello&size=200`.
- [ ] **Step 8:** `.github/workflows/pages.yml` = copy of `network/.github/workflows/pages.yml`, adding `bun run typecheck` before build. `README.md`: what it is, the three usage modes, `make dev|test|build`.
- [ ] **Step 9:** Commit `feat: pages demo site and build`.
