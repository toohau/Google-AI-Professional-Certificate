import {
  CourseCapability,
  GitHubPagesConfig,
  GovernancePrinciple,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
} from '../types';

export const DEFAULT_SOURCES: NotebookSource[] = [
  {
    id: 'nb-1',
    title: 'Portfolio Design Overview & Evidence Log Architecture',
    origin: 'NotebookLM',
    fileName: 'portfolio-design-overview.md',
    updatedAt: 'Dec 2026',
    included: true,
    content: `# Portfolio Design Overview

Your portfolio is structured as an evidence log for the Google AI Professional Certificate (an 8-course specialization with 20+ applied labs), proving applied workflow judgment, human-in-the-loop verification, and working interactive demos rather than listing course summaries.

## Core Architecture & Visual System
- Layout & Palette: 1120px max-width editorial grid on a #FAFAFA off-white canvas with #FFFFFF bordered cards (1px solid #E5E7EB), #111827 primary ink, and #0F766E deep teal accents.
- Navigation & Flow: Single-level sticky top bar linking to Case Studies (#case-studies), Curriculum Map (#credential), AI Governance (#governance), and a direct Verify Credential link to your Coursera specialization record.
- Proof-First Presentation: Every flagship project leads with an interactive widget or concrete artifact preview, followed by structured framing, workflow stages, and a Human Verification Log contrasting raw AI outputs against human-checked fixes.`,
  },
  {
    id: 'nb-2',
    title: 'Flagship Case Studies & Human Verification Logs',
    origin: 'NotebookLM',
    fileName: 'flagship-case-studies.md',
    updatedAt: 'Dec 2026',
    included: true,
    content: `# Three Flagship Case Studies

## 01. Cyber-Insurance Readiness & Phishing Triage Assistant
- Focus & Interactive Proof: Interactive readiness & phishing triage screener mapping SMB posture against underwriting controls and catching partial-MFA blind spots.
- Core Certificate Alignment: AI Fundamentals, AI for Writing and Communicating, AI for App Building, AI for App Deployment.
- Human Audit Fix: Raw model output marked partial MFA as compliant; human verification caught legacy IMAP/service-account gaps that void underwriting coverage.

## 02. Southeast Asia Audio Market & Compliance Intelligence Engine
- Focus & Interactive Proof: Interactive market & compliance explorer covering regional audio durability feedback, pricing tiers, and Malaysia/Singapore certification gates (SIRIM / IMDA).
- Core Certificate Alignment: AI for Research and Insights, AI for Data Analysis, AI for Brainstorming and Planning.
- Human Audit Fix: Separated Malaysia SIRIM Type Approval from Singapore IMDA equipment registration requirements.

## 03. Threat Intelligence to Executive Briefing Pipeline
- Focus & Interactive Proof: Interactive before-and-after advisory toggle translating dense vulnerability advisories into clear, high-contrast executive slides with accurate patch details.
- Core Certificate Alignment: AI for Content Creation, AI for Writing and Communicating, AI for App Deployment.
- Human Audit Fix: Verified exact vendor advisory build IDs and scoped remediation to internet-facing edge appliances.`,
  },
  {
    id: 'nb-3',
    title: 'Importing Google AI Studio Apps & Governance Checklist',
    origin: 'Field Notes',
    fileName: 'aistudio-integration-governance.md',
    updatedAt: 'Dec 2026',
    included: true,
    content: `# Integrating Google AI Studio Apps into Your Portfolio

Three practical ways to integrate AI Studio Build projects:
1. Publish on Cloud Run & Link or Embed It (Best for Live Gemini-Powered Apps) — keeps server-side configuration and API keys off the client browser.
2. Sync to GitHub & Deploy to Static Hosting (Best for Client-Side / Static Apps) — deploy to GitHub Pages, Vercel, or Cloudflare Pages at a clean route or subdomain.
3. Port the Logic Into Your Standalone index.html (Best for Zero-Backend Interactive Demos) — deterministic screeners, interactive matrices, and before-and-after toggles with zero cold starts.

## AI Governance & Verification Standard
- Never expose API keys in frontend code—keep keys on the server/deployment environment if calling live models.
- Include sample/redacted inputs so visitors never need to paste real client data or PII into a public demo.
- Show the human-in-the-loop note right beside the live app so reviewers see what you audited and fixed.`,
  },
];

export const DEFAULT_PROFILE: PortfolioProfile = {
  name: 'Applied AI Evidence Log',
  roleTitle: 'Google AI Professional Certificate',
  location: '8-Course Specialization · 20+ Applied Labs',
  bio: 'Verifiable applied AI workflows across cybersecurity operations, Southeast Asia market intelligence, and lean product launches—paired with deterministic demos and explicit human-in-the-loop verification logs.',
  email: 'gdbly11@gmail.com',
  credentialLabel: 'Verify Credential',
  credentialUrl: 'https://www.coursera.org/account/accomplishments/specialization/L27YZ09EXUZ3',
  accentColor: 'teal',
  heroMetrics: [
    { label: 'Specialization Courses', value: '08' },
    { label: 'Applied Labs Completed', value: '20+' },
    { label: 'Interactive Case Proofs', value: '03' },
    { label: 'Human-Audited Outputs', value: '100%' },
  ],
};

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-1',
    title: 'Cyber-Insurance Readiness & Phishing Triage Assistant',
    discipline: 'Cybersecurity Operations',
    year: '2026',
    role: 'Workflow Architect & Auditor',
    interactiveFocus: 'Interactive readiness & phishing triage screener',
    summary:
      'Maps small-business security posture against cyber-insurance underwriting controls and screens suspicious emails using non-sensitive sample scenarios while catching partial-MFA blind spots.',
    notebookExcerpt:
      'Redacted SMB underwriting scenarios showed partial MFA deployments (excluding legacy IMAP or service accounts) pass superficial AI checks unless penalized by deterministic control logic.',
    outcomeMetrics: [
      { label: 'Underwriting Controls', value: '5 Checks' },
      { label: 'Blind-Spot Detection', value: '100%' },
      { label: 'Reviewer Scan Time', value: '< 45s' },
    ],
    deliverables: ['Readiness Screener', 'Phishing Triage Matrix', 'Underwriting Audit Log'],
    certificateAlignment: [
      'AI Fundamentals',
      'AI for Writing and Communicating',
      'AI for App Building',
      'AI for App Deployment',
    ],
    workflowStages: [
      'Ingest redacted SMB posture checklist and sample email header',
      'Score underwriting controls deterministically in browser',
      'Flag partial-MFA legacy protocol exceptions immediately',
      'Export human-verified remediation actions',
    ],
    verificationLog: {
      rawAiOutput:
        'Draft assessment marked "MFA Enabled on Microsoft 365" as Full Underwriting Compliance (Pass).',
      humanFix:
        'Audited legacy protocol exceptions and downgraded partial MFA to Conditional Hold until IMAP/SMTP basic auth and break-glass accounts are enforced.',
      auditStatus: 'Control Gate Verified',
    },
    demoType: 'cyber-triage',
    integrationMode: 'Standalone Logic',
    featured: true,
  },
  {
    id: 'proj-2',
    title: 'Southeast Asia Audio Market & Compliance Intelligence Engine',
    discipline: 'Market Intelligence & Lean Launch',
    year: '2026',
    role: 'Research & Data Analyst',
    interactiveFocus: 'Interactive regional market & certification explorer',
    summary:
      'Synthesizes regional audio durability feedback, local currency pricing tiers, and statutory RF certification gates across Malaysia, Singapore, Indonesia, and Thailand.',
    notebookExcerpt:
      'Cross-referencing regional durability reviews against statutory RF type-approval workflows prevented conflating Malaysia SIRIM and Singapore IMDA registration gates.',
    outcomeMetrics: [
      { label: 'ASEAN Markets Mapped', value: '4 Countries' },
      { label: 'RF Regulatory Gates', value: '4 Statutory' },
      { label: 'Pricing Bands', value: '3 Tiers' },
    ],
    deliverables: ['SEA Durability Matrix', 'Tiered Pricing Model', 'SIRIM / IMDA Gate Tracker'],
    certificateAlignment: [
      'AI for Research and Insights',
      'AI for Data Analysis',
      'AI for Brainstorming and Planning',
    ],
    workflowStages: [
      'Cluster regional audio durability and humidity feedback',
      'Normalize entry, mid, and flagship price bands per market',
      'Verify statutory Bluetooth and RF certification gates',
      'Expose filterable market readiness explorer',
    ],
    verificationLog: {
      rawAiOutput:
        'Summary grouped ASEAN Bluetooth launches under a single generic "CE/FCC regional reciprocity" assumption.',
      humanFix:
        'Corrected launch gates to require explicit Malaysia SIRIM Type Approval and Singapore IMDA Dealer License / Equipment Registration before retail release.',
      auditStatus: 'Regulatory Gate Verified',
    },
    demoType: 'sea-audio',
    integrationMode: 'Standalone Logic',
    featured: false,
  },
  {
    id: 'proj-3',
    title: 'Threat Intelligence to Executive Briefing Pipeline',
    discipline: 'Executive Communications',
    year: '2026',
    role: 'Security Communications Lead',
    interactiveFocus: 'Interactive before-and-after advisory toggle',
    summary:
      'Translates dense vendor vulnerability advisories into high-contrast executive briefings with verified patch build numbers, asset scope, and fallback handling for incomplete feeds.',
    notebookExcerpt:
      'Stakeholders needed 60-second clarity on blast radius and verified patch builds without wading through raw CVE telemetry or risking unverified hotfix numbers.',
    outcomeMetrics: [
      { label: 'Executive Read Time', value: '60 sec' },
      { label: 'Patch ID Accuracy', value: '100% Verified' },
      { label: 'Feed Fallback Mode', value: 'Safe Hold' },
    ],
    deliverables: ['Advisory Diff Toggle', 'Executive Briefing Slide', 'Patch Verification Note'],
    certificateAlignment: [
      'AI for Content Creation',
      'AI for Writing and Communicating',
      'AI for App Deployment',
    ],
    workflowStages: [
      'Parse raw vendor CVE and exploit telemetry',
      'Detect missing or unverified patch build metadata',
      'Synthesize board-level operational impact and scope',
      'Render high-contrast executive briefing view',
    ],
    verificationLog: {
      rawAiOutput:
        'Generated executive summary cited an unverified hotfix KB number and implied all internal workstations were exposed.',
      humanFix:
        'Cross-checked vendor advisory bulletin to pin exact Edge Gateway v14.2.3 (Build b41) remediation and scoped risk strictly to external perimeter appliances.',
      auditStatus: 'Patch & Scope Verified',
    },
    demoType: 'threat-briefing',
    integrationMode: 'Cloud Run App',
    liveAppUrl: 'https://ais-pre-2n34bxzwnxvyu72shygsv4-9004059152.asia-east1.run.app',
    featured: false,
  },
];

export const COURSE_CAPABILITY_MATRIX: CourseCapability[] = [
  {
    number: '01',
    courseName: 'AI Fundamentals',
    appliedFocus: 'Task decomposition, capability boundaries, and deterministic vs. probabilistic routing.',
    linkedCaseStudy: 'Cyber-Insurance Readiness Assistant',
  },
  {
    number: '02',
    courseName: 'AI for Brainstorming and Planning',
    appliedFocus: 'Structured launch framing, scenario stress-testing, and regional market entry gating.',
    linkedCaseStudy: 'SEA Audio Market & Compliance Engine',
  },
  {
    number: '03',
    courseName: 'AI for Research and Insights',
    appliedFocus: 'Source synthesis from Google Notebook briefings and primary regulatory verification.',
    linkedCaseStudy: 'SEA Audio Market & Compliance Engine',
  },
  {
    number: '04',
    courseName: 'AI for Writing and Communicating',
    appliedFocus: 'Translating technical risk and phishing telemetry into plain-language underwriting and board briefs.',
    linkedCaseStudy: 'Cyber-Insurance & Executive Briefing',
  },
  {
    number: '05',
    courseName: 'AI for Content Creation',
    appliedFocus: 'High-contrast executive briefing architecture and scannable hierarchy for fast decisions.',
    linkedCaseStudy: 'Threat Intelligence Briefing Pipeline',
  },
  {
    number: '06',
    courseName: 'AI for Data Analysis',
    appliedFocus: 'Normalizing multi-market pricing tiers, durability sentiment clusters, and control scoring.',
    linkedCaseStudy: 'SEA Audio Market & Compliance Engine',
  },
  {
    number: '07',
    courseName: 'AI for App Building',
    appliedFocus: 'Building zero-backend interactive screeners, compliance matrices, and advisory diff toggles.',
    linkedCaseStudy: 'Cyber-Insurance Readiness Assistant',
  },
  {
    number: '08',
    courseName: 'AI for App Deployment',
    appliedFocus: 'Keeping server secrets off client browsers and publishing self-contained static portfolios.',
    linkedCaseStudy: 'Cyber-Insurance & Threat Briefing',
  },
];

export const GOVERNANCE_STANDARDS: GovernancePrinciple[] = [
  {
    number: '01',
    title: 'Privacy-First & Non-Sensitive Inputs',
    detail:
      'Every interactive widget uses clearly labeled synthetic or redacted sample inputs so visitors never submit real PII, credentials, or confidential telemetry, and API keys stay server-side.',
  },
  {
    number: '02',
    title: 'Fact, Patch & Regulatory Verification',
    detail:
      'Vendor CVE build numbers, cyber-insurance warranty clauses, and regional compliance gates (Malaysia SIRIM, Singapore IMDA) are verified against primary sources prior to release.',
  },
  {
    number: '03',
    title: 'Edge-Case & Stress Testing',
    detail:
      'Controls handle empty inputs, zero-match queries, malformed advisory feeds, and partial-MFA exceptions gracefully without layout overflow or silent false-pass states.',
  },
  {
    number: '04',
    title: 'Human Sign-Off Before Publishing',
    detail:
      'Each flagship case study pairs its working demo with an explicit Human Verification Log contrasting the raw AI draft against the human-audited fix.',
  },
];

export const DEFAULT_README_CONFIG: ReadmeConfig = {
  includeToc: true,
  includeLiveDemo: true,
  includeNotebookSummary: true,
  includeCapabilityMatrix: true,
  includeArchitecture: true,
  includeSetupGuide: true,
  license: 'MIT',
  customMarkdownOverride: null,
};

export const DEFAULT_PAGES_CONFIG: GitHubPagesConfig = {
  githubUsername: 'toohau',
  repoName: 'Google-AI-Professional-Certificate',
  branch: 'main',
  nodeVersion: '20',
  buildDir: 'dist',
  customDomain: '',
};
