export type WorkflowStage = 'notebook' | 'readme';

export type NotebookOrigin = 'NotebookLM' | 'Colab (.ipynb)' | 'Markdown' | 'Field Notes';

export interface NotebookSource {
  id: string;
  title: string;
  origin: NotebookOrigin;
  fileName: string;
  updatedAt: string;
  included: boolean;
  content: string;
}

export type InteractiveDemoType =
  | 'cyber-triage'
  | 'sea-audio'
  | 'threat-briefing'
  | 'none';

export interface HumanVerificationLog {
  rawAiOutput: string;
  humanFix: string;
  auditStatus: string;
}

export interface OutcomeMetric {
  label: string;
  value: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  discipline: string;
  year: string;
  role: string;
  summary: string;
  interactiveFocus: string;
  notebookExcerpt: string;
  outcomeMetrics: OutcomeMetric[];
  deliverables: string[];
  certificateAlignment: string[];
  workflowStages: string[];
  verificationLog: HumanVerificationLog;
  demoType: InteractiveDemoType;
  integrationMode: 'Standalone Logic' | 'Cloud Run App' | 'GitHub Pages Route';
  liveAppUrl?: string;
  featured: boolean;
}

export interface CourseCapability {
  number: string;
  courseName: string;
  appliedFocus: string;
  linkedCaseStudy: string;
}

export interface GovernancePrinciple {
  number: string;
  title: string;
  detail: string;
}

export interface PortfolioProfile {
  name: string;
  roleTitle: string;
  location: string;
  bio: string;
  email: string;
  credentialLabel: string;
  credentialUrl: string;
  accentColor: 'teal' | 'cobalt' | 'obsidian';
  heroMetrics: OutcomeMetric[];
}

export interface ReadmeConfig {
  includeToc: boolean;
  includeLiveDemo: boolean;
  includeNotebookSummary: boolean;
  includeCapabilityMatrix: boolean;
  includeArchitecture: boolean;
  includeSetupGuide: boolean;
  license: 'MIT' | 'Apache-2.0' | 'CC-BY-4.0';
  customMarkdownOverride: string | null;
}

export interface GitHubPagesConfig {
  githubUsername: string;
  repoName: string;
  branch: string;
  nodeVersion: string;
  buildDir: string;
  customDomain: string;
}

export interface SynthesisResult {
  executiveSummary: string;
  consolidatedMarkdown: string;
  readmeHighlights: string[];
  suggestedCaseStudies: {
    title: string;
    discipline: string;
    summary: string;
    deliverables: string[];
  }[];
}
