# EventHub QA — Project Conventions for Antigravity

## Project Overview
This repo contains QA automation for **EventHub**, a practice ticket-booking app by Rahul Shetty Academy, tested live at https://eventhub.rahulshettyacademy.com. The application source is **not** in this repo. Users browse events, book tickets and manage bookings; each user works in an isolated sandbox.

## Project Structure
```text
├── tests/             # Playwright E2E and API tests
├── docs/              # test-scenarios.md, test-strategy.md, manual-qa-report.md
├── .agents/skills/    # QA and domain skills
├── .github/           # Custom Copilot agent and CI workflow
├── eventhub-domain.md # Domain notes for the application under test
└── playwright.config.ts
```

## Common Commands
```bash
npm ci                                              # Install dependencies
npm run test                                        # Run all Playwright tests
npm run test:ui                                     # Playwright UI mode
npm run test:report                                 # Open the last HTML report
npx playwright test tests/<file>.spec.js --reporter=line   # Run a single file
```

## Testing Conventions
- Test files live in `tests/` as `<feature-name>.spec.js` (or `<feature>-api.spec.js` for API tests).
- Follow the `playwright-best-practices` skill for E2E tests and `generate-api-tests` for API tests.
- **Locators: inspect the live DOM first and use what actually exists.** Preference: role, label or placeholder, then `data-testid` if present, then `id`, then CSS class. Do not assume `data-testid` attributes exist on the hosted site.
- Never use `page.waitForTimeout()`. Use web-first assertions (`expect().toBeVisible()`).
- Use relative URLs (`page.goto('/login')`) so `baseURL` in `playwright.config.ts` controls the target.
- Read credentials from `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. Never write passwords into tests or docs.
- Keep tests self-contained (login, clean state, action, assert).
- Tests run against a live shared site: avoid assumptions about specific event names or data.

## Key Business Rules
- Max 6 user-created events per account (FIFO pruning on overflow).
- Max 9 bookings per user (FIFO pruning on overflow).
- Booking ref first character = event title first character (uppercase).
- Seat count reduces on booking and restores on cancellation.
- Refund eligibility: 1 ticket = eligible, more than 1 = not eligible (client-side, 4s spinner).
- Cross-user booking access returns `403` / "Access Denied".
- Static (seeded) events cannot be edited or deleted.

Full details: see `eventhub-domain.md`.

## Available QA Skills (in `.agents/skills/`)
- `create-scenarios`: design functional test scenarios (`docs/test-scenarios.md`)
- `test-strategy`: assign scenarios across Unit / API / Component / E2E / Manual (`docs/test-strategy.md`)
- `manual-qa`: run live exploratory QA and log bug reports (`docs/manual-qa-report.md`)
- `generate-tests`: write and self-heal Playwright E2E tests against the live site
- `generate-api-tests`: write and run Playwright `request`-based API tests
- `review-tests`: audit test files against `playwright-best-practices` and `eventhub-domain`
- `playwright-best-practices`: E2E coding standards
- `eventhub-domain`: domain rules, API reference, user flows and UI selectors
