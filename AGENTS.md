# EventHub — Project Conventions & QA Rules for Antigravity

## Project Overview
EventHub is a full-stack event ticket booking platform built for QA training. Users browse events, book tickets, manage bookings, and create events. Each user operates in an isolated sandbox.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, React Query v5 (local port `3000`)
- **Backend**: Express.js, Prisma ORM, MySQL 8+ (local port `3001`, Swagger UI at `/api/docs`)
- **Auth**: JWT (7-day expiry), bcryptjs
- **Testing**: Playwright (`@playwright/test`), Chromium only

## Project Structure
```text
eventhub/
├── frontend/          # Next.js 14 app (port 3000)
├── backend/           # Express API (port 3001)
├── tests/             # Playwright E2E and API tests
├── docs/              # test-scenarios.md, test-strategy.md, manual-qa-report.md
├── .agents/skills/    # Antigravity QA & domain skills
└── playwright.config.ts
```

## Architecture Pattern
Backend follows layered architecture: `Routes -> Controllers -> Services -> Repositories -> Database`

## Common Commands
```bash
npm run dev                                        # Start frontend + backend concurrently
npm run seed                                       # Seed 10 static events
npm run test                                       # Run all Playwright tests
npm run test:ui                                    # Playwright UI mode
npx playwright test tests/<file>.spec.js --reporter=line  # Run a single test file
```

## Testing Conventions
- Test files live in `tests/` as `<feature-name>.spec.js` (or `<feature>-api.spec.js` for API tests)
- Follow the `playwright-best-practices` skill for E2E tests and `generate-api-tests` for API tests
- Locator priority: `data-testid` > `role` > `label`/`placeholder` > `id` > CSS class
- Never use `page.waitForTimeout()` — use web-first assertions (`expect().toBeVisible()`)
- Prefer relative URLs (`page.goto('/login')`) so `playwright.config.ts` `baseURL` controls hosted vs local targets
- Keep tests self-contained (register/login -> setup/clean state -> action -> assert)

## Key Business Rules
- Max 6 user-created events per account (FIFO pruning on overflow)
- Max 9 bookings per user (FIFO pruning on overflow)
- Booking ref first character = event title first character (uppercase)
- Seat count reduces on booking and restores on cancellation (per-user availability)
- Refund eligibility: 1 ticket = eligible, >1 ticket = not eligible (client-side, 4s spinner)
- Cross-user booking access returns `403` / `"Access Denied"`
- Static (seeded) events cannot be edited or deleted

## Available QA Skills (in `.agents/skills/`)
- `create-scenarios` — Design functional test scenarios (`docs/test-scenarios.md`)
- `test-strategy` — Assign scenarios across Unit / API / Component / E2E / Manual (`docs/test-strategy.md`)
- `manual-qa` — Execute live browser manual/exploratory QA and log bug reports (`docs/manual-qa-report.md`)
- `generate-tests` — Write and self-heal Playwright E2E tests against the live browser
- `generate-api-tests` — Write and run Playwright `request`-based API contract tests
- `review-tests` — Audit test files against `playwright-best-practices` and `eventhub-domain`
- `playwright-best-practices` — E2E coding standards
- `eventhub-domain` — Domain rules, API reference, user flows, and verified UI selectors
