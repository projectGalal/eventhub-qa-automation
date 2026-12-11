# 🧪 EventHub QA Automation

![Playwright Tests](https://github.com/projectGalal/eventhub-qa-automation/actions/workflows/playwright.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![AI-assisted](https://img.shields.io/badge/AI--assisted-Antigravity%20%7C%20Copilot-8957e5)

End-to-end test automation for **EventHub**, a ticket-booking web app by Rahul Shetty Academy, tested live at https://eventhub.rahulshettyacademy.com.

> **Scope note:** I did not build EventHub. It's the application under test. This repo contains my QA work: test strategy, scenarios, automated tests, CI and AI-agent tooling.

## 🎯 What this project shows

| Skill | Evidence |
|---|---|
| Test strategy and design | [`docs/test-strategy.md`](docs/test-strategy.md), [`docs/test-scenarios.md`](docs/test-scenarios.md) |
| UI test automation | Playwright suite in [`tests/`](tests/) covering the booking flow |
| CI | GitHub Actions runs the suite on every push and pull request |
| AI-assisted QA | Reusable skills and a custom Copilot agent that generate and review test cases |

## ✅ Coverage

| ID | Scenario |
|----|----------|
| TC-001 | Booking card appears on the bookings list |
| TC-002 | Booking detail page shows all sections |
| TC-003 | Cancel a booking: confirmation, toast and redirect |
| TC-004 | Clear all bookings shows the empty state |
| TC-006 | "View My Bookings" link navigates correctly |
| TC-102 | Booking reference starts with the event title's first letter |

## 🤖 AI-assisted workflow

I used **Google Antigravity** and **GitHub Copilot** to speed up the work, and I direct and review the output.

- [`.agents/skills/`](.agents/skills/): skills for scenario creation, test generation, test review, Playwright best practices, API tests and manual QA
- [`.github/agents/Scenario-Maker.agent.md`](.github/agents/Scenario-Maker.agent.md): a custom Copilot agent that applies six "thinking lenses" to produce scenarios
- [`eventhub-domain.md`](eventhub-domain.md): domain notes the agents read before generating scenarios

I treat AI output as a draft. For example, Antigravity generated two overlapping spec files with different locator styles; I ran them in CI, found one suite failing on the live site, and kept the passing one. I also checked the AI-generated domain notes against the real app and removed credentials and outdated references.


## ▶️ Run it locally

```bash
npm ci
npx playwright install chromium
npx playwright test
npx playwright show-report
```

Optional environment variables: `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`.

## 📂 Repo structure

```text
├── tests/                  Playwright specs
├── docs/                   Test strategy and scenarios
├── .agents/skills/         AI skills
├── .github/agents/         Custom Copilot agent
├── .github/workflows/      CI pipeline
└── playwright.config.ts
```

## 📬 Contact

**Galal Eid**: Software QA Engineer, open to work
📧 galaleid122@gmail.com · 💬 [WhatsApp](https://wa.me/201010409864)
