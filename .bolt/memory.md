# Project memory

## Product intent & audience

- Inventory Stock Checker: client-side only (no backend, database, login, or secrets).
- Audience: inventory/stock management users needing quick availability checks.
- Scope: demo/sample app with hardcoded items; not a production inventory system.

## Brand personality & voice

- Clean, professional, utility-focused.
- Clear, plainly-worded status and error messages for every outcome (Available, Unavailable, validation errors).

## Visual design & UX direction

- Form-based UI: SKU input + quantity input + submit.
- Colored message panels communicate results (green Available, red Unavailable/errors).
- Sample items table below the form showing SKU, stock count, and hold status.
- Tailwind CSS for styling; Lucide React for icons.
- Prefer `@/` path alias for internal imports (maps to `src/`).

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite; Tailwind; Lucide React. No extra UI/icon packages.
- Pure business logic isolated in `src/inventory.ts` — no side effects, no stock mutation.
- Hardcoded sample items: LAPTOP-01 (12), MOUSE-02 (0), MONITOR-03 (5, isOnHold: true).
- Core API: `validateStockRequest` + `checkStockRequestAvailability(sku, quantity)`.
- Acceptance criteria enforced: AC1 unknown/empty SKU rejected; AC2 quantity integer 1–50; AC3 on-hold → Unavailable; AC4 qty > stock → Unavailable; AC5 valid → Available without mutating stock; AC6 clear UI messages.
- Testing: Vitest; 12 unit tests in `src/inventory.test.ts` covering AC1–AC6.
- `AGENTS.md` documents agent/coding guidance and acceptance criteria.
- Scripts verified passing: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.

## Open questions & assumptions

- Quantity range 1–50 is a fixed business rule; no configurable threshold yet.
- Only three sample SKUs exist; extensibility to more items not yet addressed.
- No persistence assumed by design (browser-only state).