# Applied AI Evidence Log — Google AI Professional Certificate Portfolio

[![Deploy Portfolio to GitHub Pages](https://github.com/toohau/Google-AI-Professional-Certificate/actions/workflows/deploy.yml/badge.svg)](https://github.com/toohau/Google-AI-Professional-Certificate/actions/workflows/deploy.yml)

An interactive, proof-first portfolio showcasing applied AI workflows, deterministic browser demos, and human-in-the-loop verification logs developed across the **Google AI Professional Certificate** (8-course specialization, 20+ applied labs).

- **Live Portfolio:** [https://toohau.github.io/Google-AI-Professional-Certificate/](https://toohau.github.io/Google-AI-Professional-Certificate/)
- **Verify Credential:** [Coursera Specialization Record (`L27YZ09EXUZ3`)](https://www.coursera.org/account/accomplishments/specialization/L27YZ09EXUZ3)

---

## Table of Contents

- [Overview](#overview)
- [Flagship Case Studies](#flagship-case-studies)
- [8-Course Capability Matrix](#8-course-capability-matrix)
- [AI Governance & Verification Standard](#ai-governance--verification-standard)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [GitHub Pages Deployment](#github-pages-deployment)
- [License](#license)

---

## Overview

Rather than listing static course summaries, this portfolio is structured as an **evidence log** built for hiring managers, clients, and technical reviewers to evaluate in under 60 seconds:

- **Proof-First Interactive Widgets:** Every flagship case study leads with a working, zero-backend browser demo using clearly labeled non-sensitive sample data.
- **Human Verification Logs:** Each project contrasts raw AI drafts against the human-audited fixes that caught blind spots, regulatory nuances, or unverified patch details.
- **Graceful Edge-Case Handling:** Interactive controls handle empty inputs, zero-match filters, and incomplete telemetry feeds without breaking layout or producing silent false passes.

---

## Flagship Case Studies

| # | Project | Interactive Proof | Human Audit Catch | Aligned Modules |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Cyber-Insurance Readiness & Phishing Triage Assistant** | Underwriting posture screener + non-sensitive phishing triage analyzer | Caught legacy IMAP/service-account MFA exceptions that void cyber-insurance warranties | AI Fundamentals, Writing & Communicating, App Building, App Deployment |
| **02** | **Southeast Asia Audio Market & Compliance Intelligence Engine** | Filterable MY / SG / ID / TH market, pricing, and RF gate explorer | Separated Malaysia **SIRIM** Type Approval from Singapore **IMDA** equipment registration | Research & Insights, Data Analysis, Brainstorming & Planning |
| **03** | **Threat Intelligence to Executive Briefing Pipeline** | Before/after advisory toggle + incomplete-feed fallback test | Pinned exact verified vendor build (`Edge OS v14.2.3`) and blocked unverified feeds | Content Creation, Writing & Communicating, App Deployment |

---

## 8-Course Capability Matrix

| # | Specialization Module | Applied Workflow Focus | Linked Case Study |
| :--- | :--- | :--- | :--- |
| `01` | **AI Fundamentals** | Task decomposition and deterministic vs. probabilistic routing | Cyber-Insurance Readiness Assistant |
| `02` | **AI for Brainstorming and Planning** | Structured launch framing and regional entry gating | SEA Audio Market & Compliance Engine |
| `03` | **AI for Research and Insights** | Source synthesis and primary regulatory verification | SEA Audio Market & Compliance Engine |
| `04` | **AI for Writing and Communicating** | Translating technical risk into plain-language underwriting and board briefs | Cyber-Insurance & Executive Briefing |
| `05` | **AI for Content Creation** | High-contrast executive briefing hierarchy for rapid decisions | Threat Intelligence Briefing Pipeline |
| `06` | **AI for Data Analysis** | Multi-market pricing normalization and control scoring | SEA Audio Market & Compliance Engine |
| `07` | **AI for App Building** | Zero-backend screeners, filterable matrices, and advisory toggles | Cyber-Insurance Readiness Assistant |
| `08` | **AI for App Deployment** | Keeping secrets server-side and automating static GitHub Pages delivery | Cyber-Insurance & Threat Briefing |

---

## AI Governance & Verification Standard

1. **Privacy-First & Non-Sensitive Inputs:** Public demos run strictly on synthetic or redacted sample inputs—visitors are never asked to submit PII, credentials, or confidential telemetry, and API keys are never exposed in frontend code.
2. **Fact, Patch & Regulatory Verification:** CVE build numbers, underwriting clauses, and statutory certification gates (e.g., Malaysia SIRIM, Singapore IMDA) are verified against primary sources before publication.
3. **Edge-Case & Stress Testing:** UI controls gracefully handle empty text, oversized inputs, zero-match search queries, and incomplete vendor feeds without layout overflow.
4. **Human Sign-Off Before Publishing:** Every flagship artifact pairs its live demo with an explicit Human Verification Log.

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml                  # Automated Vite build & GitHub Pages deployment
├── src/
│   ├── components/
│   │   ├── CapabilityMatrixSection.tsx # 8-course specialization grid & table view
│   │   ├── CaseStudiesSection.tsx      # Interactive proofs & Human Verification Logs
│   │   ├── GovernanceSection.tsx       # 4-pillar verification standard
│   │   ├── HeroSection.tsx             # Positioning, quick-start guide & metrics
│   │   └── PortfolioHeader.tsx         # Sticky navigation & Verify Credential link
│   ├── data/
│   │   └── defaultWorkspace.ts         # Structured case studies, matrix & governance data
│   ├── App.tsx                         # Main application layout
│   ├── index.css                       # Tailwind CSS v4 theme configuration
│   ├── main.tsx                        # React entry point
│   └── types.ts                        # Shared TypeScript interfaces
├── index.html                          # HTML entry point & typography metadata
├── package.json                        # Scripts & dependencies (React 19, Vite 8, Tailwind 4)
├── server.ts                           # Optional Express dev/API server
├── tsconfig.json                       # TypeScript configuration
└── vite.config.ts                      # Dynamic GitHub Pages base path configuration
```

---

## Local Development

### Prerequisites

- **Node.js** `20+`
- **npm** `10+`

### Setup & Commands

```bash
# 1. Clone the repository
git clone https://github.com/toohau/Google-AI-Professional-Certificate.git
cd Google-AI-Professional-Certificate

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm run dev
```

Additional scripts:

| Command | Purpose |
| :--- | :--- |
| `npm run build` | Build the static production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |

> **Note on Environment Variables:** Static portfolio builds deployed to GitHub Pages require no environment variables or API keys. If running `server.ts` locally with server-side Gemini synthesis, copy `.env.example` to `.env` and configure `GEMINI_API_KEY`.

---

## GitHub Pages Deployment

This repository deploys automatically to GitHub Pages via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml):

1. In your GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions** (do not use *Deploy from a branch* or the Jekyll starter workflow, as Vite must compile TypeScript and React into `dist/`).
3. Push any commit to `main` (or run **Deploy Portfolio to GitHub Pages** manually from the **Actions** tab).
4. `vite.config.ts` automatically resolves `base` to `/Google-AI-Professional-Certificate/` during GitHub Actions builds so all stylesheets and scripts load cleanly at `https://toohau.github.io/Google-AI-Professional-Certificate/`.

---

## License

Released under the [Apache-2.0 License](https://www.apache.org/licenses/LICENSE-2.0).
