# AGENTS.md

## Source of truth

- Read `PRD.md` before changing anything. It defines scope, UI copy, domain rules, and the locked stack; do not silently contradict it.
- This repo is greenfield: only `PRD.md` and agent docs exist today. Do not assume `README`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, or `API.md` exist.
- Inspect existing files, config, tests, and patterns before editing; reuse what is there. Keep diffs scoped; no drive-by refactors or reformatting.
- Use PRD §18 vocabulary in code, tests, and tickets. Keep persisted field names from PRD §10 (`nama`, `deskripsi`, `kriteria`, `alternatif`, `nilai`, `tipe`, `bobot`, `dibuatPada`, `diperbaruiPada`).
- MVP is PRD §13 only. Out of scope: metode selain TOPSIS, multi-user, charts, result export, multi-sheet/CSV/`.xls` import, Firestore offline sync, autosave, seed data.

## Agent skills

### Issue tracker

Issues and PRDs live as GitHub issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### UI / visual design

- **Skill:** `antislop-ui` (always load together with core `antislop` before UI work).
- **Fungsi:** filter dan panduan kualitas UI/visual agar antarmuka tidak terasa generik: arah desain, palet, tipografi, layout, komponen, responsif, aksesibilitas, motion, state kosong/loading/galat, dan Delivery Gate.
- **Kapan digunakan:** setiap kali membuat, mengubah, menata ulang, atau mengaudit UI, halaman, komponen, atau copy antarmuka web proyek ini. Baca arah desain (`PRD.md` §8, atau `DESIGN.md` bila sudah ada), selesaikan mode antislop, lalu jalankan Delivery Gate sebelum menyatakan pekerjaan UI selesai.

## Commands (once app is scaffolded)

`package.json` is the executable source of truth. Stack: Next.js App Router, React, TypeScript, Tailwind CSS, Firebase Web SDK, SheetJS, `lucide-react`, Vitest.

Run before calling work done, in order:

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run test` (single test: `npx vitest run <path>`)
4. `npm run build`

No browser E2E suite in MVP; verify UI flows manually per PRD §15.

## Structure and boundaries

- Routes/pages only under `app/` (`/`, `/login`, `/proyek/[id]`); shared and feature UI under `components/`.
- `lib/domain/`: types, validation, IDs. `lib/topsis/`: pure engine. `lib/xlsx/`: pure template/parse/validate/import plan. `lib/storage/`: repository contract plus `localStorage` and Firestore adapters. `lib/firebase/`: browser SDK init/auth only.
- Keep domain logic out of React components; pure modules take data and return results/errors without touching storage or UI.
- Client dashboard only: no API routes/Route Handlers/Server Actions and no Firebase Admin SDK. Firestore Rules are the security boundary.

## Code rules

- Strict TypeScript; no `any` (use `unknown` + validation). Model external input (env, XLSX, persisted JSON, form fields) at the boundary; never cast it into trusted types.
- PascalCase components/types, camelCase functions/variables, kebab-case route folders. UI copy, messages, dialogs, toasts, and dates (`id-ID`) are Indonesian. No i18n framework.
- Build UI with Tailwind and shared in-repo components (dialogs, buttons, inputs, table/matrix, accordion). No heavy UI kit, state, form, or chart libraries. Dialogs trap focus, close on Esc, and restore focus; accordions expose `aria-expanded`; inputs are labeled; touch targets ≥44 px; no page overflow at 360 px.
- Display numbers with 4 decimals and `.` decimal separator, no thousands grouping; calculate at full precision. An empty value is missing (`undefined`/absent key), never `0`.
- Keep kriteria/supplier IDs stable across rename; array order controls columns/rows. Renaming a criterion must not disconnect supplier values.
- Reuse existing patterns first. Add a dependency only when the locked stack cannot solve the need, and ask before adding packages. No analytics or third-party trackers.

## Errors, state, and persistence

- Validate before persist. Show inline field/cell errors in Indonesian; XLSX errors cite cell references and block apply. Save only whole valid project documents.
- Implement loading, empty, and error states from PRD §12 on every screen; announce toasts/errors to screen readers. On save failure, keep the working copy and unsaved status, and offer retry.
- All project persistence goes through the repository contract; UI and components never call `localStorage` or Firestore directly. Both adapters use the identical document shape.
- Firestore: collection `projects`, one document per project (`projects/{projectId}`), realtime loading, writes only on Simpan Perubahan or import application. `localStorage` mode uses an app-scoped key only; no sync or automatic migration to Firestore.
- Mode is fixed at build time: Firebase only when all four `NEXT_PUBLIC_*` Firebase variables exist; otherwise local mode with the persistent yellow banner and mode indicator. Missing any variable means local mode. Do not add runtime switching.
- Keep one working copy per open project. The global Simpan Perubahan writes the whole document and updates `diperbaruiPada`. Warn before leaving, closing, or reloading with unsaved changes; switching workspace tabs does not warn. Governing decisions are PRD §16.

## Domain invariants

- TOPSIS live in pure `lib/topsis/`: `wj = bj / Σb`; warn when `|Σb − 1| > 0.0001` but still normalize; zero column → `rij = 0` with warning; `D+ + D− = 0` → `Vi = 0`; exact V ties share competition rank (1, 1, 3) with display order by supplier name; incomplete data, no criteria, or no suppliers returns a checklist, never partial ranking.
- Calculations always use working-copy data and show the unsaved banner. The ranking summary sits above 8 collapsible step cards; all start closed; each card has a table, formula, and numeric substitution.
- XLSX: first sheet only; row 1 criteria names (B onward), row 2 type, row 3 weight, row 4+ supplier names (column A) and values. Ignore column A rows 1–3 and trailing blank rows. The downloaded template must round-trip without errors.
- Import apply replaces project criteria with file criteria, preserves IDs on trim/case-insensitive name match, creates new IDs, removes omitted criteria and their values, upserts suppliers by name (keep ID and project name, replace values), and leaves omitted suppliers. After confirmation, applying discards unsaved working-copy edits and saves immediately.

## Security and secrets

- Never commit, print, or expose secrets, tokens, service-account keys, or real env values. `.env*` stays ignored except `.env.example` with placeholders. Firebase web config is public; security rests on Firestore Rules.
- Firestore Rules allow read/write on `projects/{projectId}` only when the request is authenticated (`request.auth != null`). All signed-in Google accounts share the same project data. Never allow unauthenticated access or add development bypasses.
- Firebase mode: every app route requires auth; any authenticated Google account is accepted and signed out only when it chooses Keluar. Data is shared across all signed-in users. No Admin SDK, server credentials, or third-party trackers.
- Auth, popup, and network failures must surface clear Indonesian messages and leave no partial data writes.

## Testing

- Vitest only; no E2E runner in MVP. Test observable behavior at public seams, not internals:
  - TOPSIS: manual reference case with mixed benefit/cost through 4 decimals; weight sum ≠ 1; zero column; `D+ = D− = 0`; tie ranking; incomplete prerequisites.
  - XLSX pipeline: valid add/update/remove cases and supplier upsert/leave/incomplete; per-cell errors; invalid, blank, or missing-header files; template round-trip.
  - Repository contract: shared suite for project CRUD, list order, and updated timestamp. Run it against `localStorage`; run against Firestore via emulator when available, otherwise document manual verification.
- Add or update tests with every behavior change. Use the manual UI checklist in PRD §15 for flows automation does not cover.

## Documentation and git discipline

- README must be Indonesian and cover setup from zero: Firebase project, Google Sign-In, authorized domains, Firestore + Rules for authenticated users, local env, private GitHub repo, Vercel deploy/env, and troubleshooting. Keep it accurate to actual commands and menus; no in-app setup wizard.
- Update docs and comments when behavior or decisions change. Comment non-obvious `why`; do not narrate code. Do not edit `PRD.md` to match implementation unless the user approves; flag conflicts instead.
- GitHub Issues are the tracker (`gh` CLI); PRs are not a request surface. Read the relevant issue before working and keep changes within its scope.
- Do not commit or push unless asked. Never include env files, secrets, build output, or unrelated edits. Do not overwrite user changes or force-push.
- Before claiming completion, run the checks and report what passed and what was not verified.

## Execution Rule
- Baca Kembali rencana implementasi yang sudah disepakati, lalu kerjakan langkah [X] saja.

  Aturan:
  1. Jangan Mulai langkah [X + 1] sebelum saya setujui secara exsplisit.
  2. ikuti struktur folder dan plan mode yang sudah ada di file context, jangan bikin pola baru kecuali rencana explisit bilang begitu.
  3. kalau perlu bikin keputusan teknis yang nggak diatur di rencana, berhenti dan tanya dulu, jangan asumsi sendiri.
  4. setelah selesai ringkas apa yang baru dikerjakan dalam 3 - 5 point.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
