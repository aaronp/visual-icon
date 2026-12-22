# visual-icons — design

## Intent
Pull the best of kerits' visual components into a small, self-contained, reusable repo: deterministic SVG icons
for keys, schemas and policies. It builds on its own, can be published as a library if desired, and shows
demos/components/usage on its own GitHub Pages site. Part of slowly extracting meaningful bits of kerits into
smaller repos (see kerits ADR-0016 `credentials/`, ADR-0020 this repo).

## Goals
- Library: pure generators `generateKeySvg`, `generateSchemaSvg`, `generatePolicySvg` + byte helpers.
- Web components: `<visual-key>`, `<visual-schema>`, `<visual-policy>` (attributes `value`, `size`; key also `rotation`).
- GitHub Pages site: `?type=key|schema|policy&value=…[&size=N]` renders only that SVG; no query → demo page
  (live input rendering all three, plus usage snippets).

## Non-goals
- Refactoring kerits: files are **copied**, kerits-ui is untouched.
- React wrappers (kerits-ui has its own), `VisualId`, `HoverableVisualKey`.
- Server-rendered SVG / `<img src>` usage (GitHub Pages is static; user accepted JS rendering).
- npm publish workflow, SVG download buttons — add when wanted.

## Anti-goals
- Any KERI concept or kerits dependency.
- Output that differs from kerits-ui for the same input (icons must match across both).

## Constraints
- Own git repo at `kv4-fml/visual-icons/`, gitignored by kerits.
- Bun only (`bun build`, `bun test`); no Vite, no React. Zero runtime deps.
- Pages workflow modelled on `network/.github/workflows/pages.yml`; relative asset paths (served under `/<repo>/`).

## Approaches
- **A. Workspace package in kerits monorepo** — free npm pipeline, but not standalone; site hangs off kerits-ui's Pages.
- **B. Standalone folder ready to split** — own tooling but still in kerits history.
- **C. Own repo (chosen)** — user: "We're slowly taking the meaningful bits out of kerits into smaller,
  self-contained, reusable repos. kerits itself doesn't have to be refactored."

## Decided
- Copy `visual-key-svg.ts` → `src/key-svg.ts`, `visual-mark-svg.ts` → `src/mark-svg.ts` verbatim (import path fixed), with their tests.
- Elements self-register on import.
- Tooling: plain Bun (Claude's call).

## Left to the builder
- Demo page styling and copy.
