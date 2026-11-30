# AGENTS.md — Inventory Stock Checker

## Overview

A client-side React + TypeScript + Vite app for checking product stock.
No backend, no database, no login, no secrets.

## Architecture

- `src/inventory.ts` — pure business logic only:
  - `SAMPLE_INVENTORY`: hardcoded items (LAPTOP-01 ×12, MOUSE-02 ×0,
    MONITOR-03 ×5 on hold).
  - `validateStockRequest(sku, quantity)`: returns an error message or `null`.
    - SKU must be a non-empty string.
    - Quantity must be an integer between 1 and 50 (inclusive).
  - `checkStockAvailability(sku, quantity)`: pure lookup; never mutates
    inventory. Returns a discriminated union:
    - `{ ok: false, error }` for invalid input or unknown SKU.
    - `{ ok: true, status: "Available" }` when the request can be fulfilled.
    - `{ ok: true, status: "Unavailable", reason }` for on-hold items or when
      quantity exceeds stock.
- `src/App.tsx` — the UI. Reads results from `checkStockAvailability` and
  renders clear error/status messages. Never mutates inventory.

## Acceptance criteria

- AC1: unknown or empty SKU is rejected with a clear message.
- AC2: quantity must be an integer 1..50; otherwise rejected.
- AC3: on-hold items return Unavailable.
- AC4: quantity greater than available stock returns Unavailable.
- AC5: a valid request returns Available without mutating sample stock.
- AC6: the UI shows clear error and status messages.

## Commands

- `npm run dev` — start the dev server.
- `npm test` — run Vitest unit tests (`src/inventory.test.ts`).
- `npm run lint` — ESLint.
- `npm run typecheck` — TypeScript, no emit.
- `npm run build` — production build.

## Conventions

- Keep `inventory.ts` free of React, DOM, and network code so it stays
  trivially unit-testable.
- Match existing file layout; place tests beside the code they cover.
