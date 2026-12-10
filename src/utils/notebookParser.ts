import {
  COURSE_CAPABILITY_MATRIX,
  GOVERNANCE_STANDARDS,
} from '../data/defaultWorkspace';
import {
  GitHubPagesConfig,
  NotebookOrigin,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
} from '../types';

interface IpynbCell {
  cell_type: 'markdown' | 'code' | 'raw';
  source: string | string[];
}

interface IpynbDocument {
  cells?: IpynbCell[];
  metadata?: {
    colab?: { name?: string };
    kernelspec?: { language?: string };
  };
}

export function parseNotebookFile(
  fileName: string,
  rawText: string
): { title: string; origin: NotebookOrigin; content: string } {
  const cleanName = fileName.replace(/\.[^/.]+$/, '');
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.ipynb')) {
    try {
      const parsed = JSON.parse(rawText) as IpynbDocument;
      const cells = Array.isArray(parsed.cells) ? parsed.cells : [];
      const lang = parsed.metadata?.kernelspec?.language || 'python';
      const title = parsed.metadata?.colab?.name?.replace(/\.ipynb$/i, '') || cleanName;

      const sections = cells
        .map((cell) => {
          const body = Array.isArray(cell.source) ? cell.source.join('') : cell.source || '';
          const trimmed = body.trim();
          if (!trimmed) return '';
          if (cell.cell_type === 'code') {
            return `\`\`\`${lang}\n${trimmed}\n\`\`\``;
          }
          return trimmed;
        })
        .filter(Boolean);

      return {
        title,
        origin: 'Colab (.ipynb)',
        content: sections.join('\n\n') || '# Empty Notebook\nNo cell content found.',
      };
    } catch {
      return {
        title: cleanName,
        origin: 'Colab (.ipynb)',
        content: rawText,
      };
    }
  }

  return {
    title: cleanName,
    origin: lower.endsWith('.md') ? 'Markdown' : 'NotebookLM',
    content: rawText.trim(),
  };
}

export function getViteBasePath(config: GitHubPagesConfig): string {
  const user = config.githubUsername.trim().toLowerCase();
  const repo = config.repoName.trim();
  if (config.customDomain.trim()) {
    return '/';
  }
  if (!repo || (user && repo.toLowerCase() === `${user}.github.io`)) {
    return '/';
  }
  return `/${repo.replace(/^\/+|\/+$/g, '')}/`;
}

export function getLivePagesUrl(config: GitHubPagesConfig): string {
  const custom = config.customDomain.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  if (custom) {
    return `https://${custom}/`;
  }
  const user = config.githubUsername.trim() || 'your-username';
  const repo = config.repoName.trim() || 'google-ai-portfolio';
  if (repo.toLowerCase() === `${user.toLowerCase()}.github.io`) {
    return `https://${user}.github.io/`;
  }
  return `https://${user}.github.io/${repo}/`;
}

export function compileConsolidatedMarkdown(
  sources: NotebookSource[],
  portfolioTitle: string,
  aiConsolidatedMarkdown?: string | null
): string {
  const included = sources.filter((s) => s.included);
  if (aiConsolidatedMarkdown && aiConsolidatedMarkdown.trim()) {
    return aiConsolidatedMarkdown.trim();
  }

  const header = [
    `# ${portfolioTitle} — Consolidated Notebook Archive`,
    '',
    `> Consolidated ${included.length} Google Notebook source${included.length === 1 ? '' : 's'} for repository documentation and portfolio evidence-log synthesis.`,
    '',
  ];

  if (included.length === 0) {
    return [
      ...header,
      '_No active notebook sources selected. Enable at least one source in the Notebook stage to include it here._',
    ].join('\n');
  }

  const body = included.map((src, idx) => {
    return [
      `## ${String(idx + 1).padStart(2, '0')}. ${src.title}`,
      '',
      `- **Origin**: ${src.origin}`,
      `- **Source File**: \`${src.fileName}\``,
      `- **Updated**: ${src.updatedAt}`,
      '',
      src.content.trim(),
      '',
    ].join('\n');
  });

  return [...header, ...body].join('\n---\n\n');
}

export function compileReadmeMarkdown(params: {
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  sources: NotebookSource[];
  readmeConfig: ReadmeConfig;
  pagesConfig: GitHubPagesConfig;
  executiveSummary?: string | null;
  highlights?: string[];
}): string {
  const { profile, projects, sources, readmeConfig, pagesConfig, executiveSummary, highlights } =
    params;

  if (readmeConfig.customMarkdownOverride !== null) {
    return readmeConfig.customMarkdownOverride;
  }

  const liveUrl = getLivePagesUrl(pagesConfig);
  const includedSources = sources.filter((s) => s.included);
  const user = pagesConfig.githubUsername.trim() || 'your-username';
  const repo = pagesConfig.repoName.trim() || 'google-ai-portfolio';

  const lines: string[] = [];

  lines.push(`# ${profile.name} — ${profile.roleTitle}`);
  lines.push('');
  lines.push(
    executiveSummary?.trim() ||
      `${profile.bio} Consolidated from ${includedSources.length} Google Notebook source${includedSources.length === 1 ? '' : 's'} and published automatically via GitHub Pages.`
  );
  lines.push('');

  if (readmeConfig.includeLiveDemo) {
    lines.push(`**Live Portfolio:** [${liveUrl}](${liveUrl})`);
    lines.push(`**Verify Credential:** [${profile.credentialLabel}](${profile.credentialUrl})`);
    lines.push(`**Repository:** \`https://github.com/${user}/${repo}\``);
    lines.push('');
  }

  if (readmeConfig.includeToc) {
    lines.push('## Table of Contents');
    lines.push('');
    lines.push('- [Flagship Case Studies](#flagship-case-studies)');
    if (readmeConfig.includeCapabilityMatrix) {
      lines.push('- [8-Course Capability Matrix](#8-course-capability-matrix)');
    }
    if (readmeConfig.includeNotebookSummary) {
      lines.push('- [Google Notebook Consolidation](#google-notebook-consolidation)');
    }
    lines.push('- [AI Governance & Verification Standard](#ai-governance--verification-standard)');
    if (readmeConfig.includeArchitecture) {
      lines.push('- [GitHub Pages & AI Studio Integration](#github-pages--ai-studio-integration)');
    }
    if (readmeConfig.includeSetupGuide) {
      lines.push('- [Local Development](#local-development)');
    }
    lines.push('- [License](#license)');
    lines.push('');
  }

  lines.push('## Flagship Case Studies');
  lines.push('');
  if (projects.length === 0) {
    lines.push('_Add projects in the Portfolio Showcase tab to populate this index._');
  } else {
    projects.forEach((proj, index) => {
      lines.push(`### ${String(index + 1).padStart(2, '0')}. ${proj.title}`);
      lines.push(
        `*${proj.discipline} · ${proj.integrationMode} · ${proj.certificateAlignment.join(', ')}*`
      );
      lines.push('');
      lines.push(proj.summary);
      lines.push('');
      lines.push(`- **Raw AI Draft:** ${proj.verificationLog.rawAiOutput}`);
      lines.push(`- **Human-Verified Fix (${proj.verificationLog.auditStatus}):** ${proj.verificationLog.humanFix}`);
      if (proj.deliverables.length > 0) {
        lines.push(`- **Artifacts:** ${proj.deliverables.join(' · ')}`);
      }
      lines.push('');
    });
  }

  if (readmeConfig.includeCapabilityMatrix) {
    lines.push('## 8-Course Capability Matrix');
    lines.push('');
    lines.push('| # | Specialization Module | Applied Proof Focus | Case Study |');
    lines.push('| :--- | :--- | :--- | :--- |');
    COURSE_CAPABILITY_MATRIX.forEach((row) => {
      lines.push(
        `| ${row.number} | ${row.courseName} | ${row.appliedFocus} | ${row.linkedCaseStudy} |`
      );
    });
    lines.push('');
  }

  if (readmeConfig.includeNotebookSummary) {
    lines.push('## Google Notebook Consolidation');
    lines.push('');
    lines.push(
      'Architecture briefings, verification logs, and AI Studio integration patterns were consolidated into [`docs/notebook-synthesis.md`](./docs/notebook-synthesis.md).'
    );
    lines.push('');

    if (highlights && highlights.length > 0) {
      lines.push('### Key Takeaways');
      lines.push('');
      highlights.forEach((item) => lines.push(`- ${item}`));
      lines.push('');
    }

    if (includedSources.length > 0) {
      lines.push('| Source | Format | Updated |');
      lines.push('| :--- | :--- | :--- |');
      includedSources.forEach((src) => {
        lines.push(`| ${src.title} | ${src.origin} | ${src.updatedAt} |`);
      });
      lines.push('');
    }
  }

  lines.push('## AI Governance & Verification Standard');
  lines.push('');
  GOVERNANCE_STANDARDS.forEach((g) => {
    lines.push(`- **${g.title}:** ${g.detail}`);
  });
  lines.push('');

  if (readmeConfig.includeArchitecture) {
    lines.push('## GitHub Pages & AI Studio Integration');
    lines.push('');
    lines.push(
      `Every push to \`${pagesConfig.branch || 'main'}\` triggers [\`.github/workflows/deploy.yml\`](./.github/workflows/deploy.yml), publishing the standalone portfolio and deterministic interactive demos to **GitHub Pages** (\`base: "${getViteBasePath(pagesConfig)}"\`). Live Gemini-backed AI Studio prototypes connect via Cloud Run URLs to keep API keys off client browsers.`
    );
    lines.push('');
    lines.push('```mermaid');
    lines.push('flowchart LR');
    lines.push('  A[Google Notebook Sources] --> B[docs/notebook-synthesis.md]');
    lines.push('  B --> C[Evidence Log Portfolio + README.md]');
    lines.push(`  C -->|git push ${pagesConfig.branch || 'main'}| D[GitHub Actions Pages Workflow]`);
    lines.push(`  D --> E[GitHub Pages: ${liveUrl}]`);
    lines.push('```');
    lines.push('');
  }

  if (readmeConfig.includeSetupGuide) {
    lines.push('## Local Development');
    lines.push('');
    lines.push('```bash');
    lines.push(`git clone https://github.com/${user}/${repo}.git`);
    lines.push(`cd ${repo}`);
    lines.push('npm install');
    lines.push('npm run dev');
    lines.push('```');
    lines.push('');
    lines.push('Enable GitHub Pages automation in **Settings → Pages → Source: GitHub Actions**.');
    lines.push('');
  }

  lines.push('## License');
  lines.push('');
  lines.push(
    `Published under the **${readmeConfig.license}** License. See \`LICENSE\` for details.`
  );
  lines.push('');

  return lines.join('\n');
}

export function generateGithubWorkflowYaml(config: GitHubPagesConfig): string {
  const branch = config.branch.trim() || 'main';
  const nodeVersion = config.nodeVersion.trim() || '20';
  const buildDir = config.buildDir.trim() || 'dist';

  return `name: Deploy Portfolio to GitHub Pages

on:
  push:
    branches:
      - ${branch}
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '${nodeVersion}'

      - name: Install dependencies
        run: |
          if [ -f package-lock.json ]; then
            npm ci
          else
            npm install
          fi

      - name: Build portfolio bundle
        run: npm run build

      - name: Upload GitHub Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./${buildDir}

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;
}

export function generateViteConfigTs(config: GitHubPagesConfig): string {
  const basePath = getViteBasePath(config);
  return `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '${basePath}',
  plugins: [react(), tailwindcss()],
});
`;
}

export function generateStandalonePortfolioHtml(
  profile: PortfolioProfile,
  projects: PortfolioProject[],
  pagesConfig: GitHubPagesConfig
): string {
  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const accentHexMap: Record<PortfolioProfile['accentColor'], string> = {
    teal: '#0F766E',
    cobalt: '#2563EB',
    obsidian: '#111827',
  };
  const accent = accentHexMap[profile.accentColor] || '#0F766E';
  const liveUrl = getLivePagesUrl(pagesConfig);

  const metricsHtml = profile.heroMetrics
    .map(
      (m) => `
      <div class="metric-cell">
        <div class="metric-val">${escapeHtml(m.value)}</div>
        <div class="metric-lbl">${escapeHtml(m.label)}</div>
      </div>`
    )
    .join('\n');

  const caseStudyCards = projects
    .map((p, i) => {
      let widgetHtml = '';
      if (p.demoType === 'cyber-triage') {
        widgetHtml = `
        <div class="widget" id="widget-cyber">
          <div class="widget-head">
            <span class="widget-title">Interactive Proof: SMB Underwriting &amp; Partial-MFA Screener</span>
            <span class="widget-score" id="cyber-status">Conditional Hold</span>
          </div>
          <div class="checks">
            <label><input type="checkbox" class="cyber-chk" data-weight="25" checked /> Admin &amp; Remote Access MFA</label>
            <label><input type="checkbox" id="cyber-partial-mfa" checked /> Legacy IMAP / Service-Account Exception (Blind Spot)</label>
            <label><input type="checkbox" class="cyber-chk" data-weight="25" checked /> Immutable Offline Backups</label>
            <label><input type="checkbox" class="cyber-chk" data-weight="25" checked /> EDR Deployed on Endpoints</label>
            <label><input type="checkbox" class="cyber-chk" data-weight="25" /> SPF / DKIM / DMARC Enforced</label>
          </div>
          <div class="widget-foot" id="cyber-note">Partial MFA blind spot active: legacy mail exception voids cyber-insurance warranty unless closed.</div>
        </div>`;
      } else if (p.demoType === 'sea-audio') {
        widgetHtml = `
        <div class="widget" id="widget-sea">
          <div class="widget-head">
            <span class="widget-title">Interactive Proof: SEA Market &amp; Compliance Explorer</span>
            <div class="tabs">
              <button type="button" class="sea-tab active" data-market="MY">Malaysia</button>
              <button type="button" class="sea-tab" data-market="SG">Singapore</button>
              <button type="button" class="sea-tab" data-market="ID">Indonesia</button>
            </div>
          </div>
          <div class="sea-body" id="sea-output">
            <strong>Malaysia (MY) · Certification Gate:</strong> SIRIM Type Approval required for Bluetooth RF devices. Durability insight: high humidity triggers adhesive seal degradation above IPX4; recommended mid-tier target MYR 399–549.
          </div>
        </div>`;
      } else if (p.demoType === 'threat-briefing') {
        widgetHtml = `
        <div class="widget" id="widget-threat">
          <div class="widget-head">
            <span class="widget-title">Interactive Proof: Advisory Before / After Toggle</span>
            <div class="tabs">
              <button type="button" class="threat-tab" data-view="raw">Raw CVE Advisory</button>
              <button type="button" class="threat-tab active" data-view="exec">Executive Briefing</button>
            </div>
          </div>
          <div class="threat-body" id="threat-output">
            <strong>Executive Action Required:</strong> Upgrade internet-facing Edge Gateways to <code>v14.2.3</code> within 24 hours. Internal workstations are unaffected. Verified compensating WAF rule active.
          </div>
        </div>`;
      }

      return `
      <article class="case-card">
        <div class="case-meta">${String(i + 1).padStart(2, '0')} &middot; ${escapeHtml(p.discipline)} &middot; ${escapeHtml(p.integrationMode)}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="case-summary">${escapeHtml(p.summary)}</p>
        ${widgetHtml}
        <div class="grid-two">
          <div class="sub-panel">
            <div class="sub-label">Workflow Stages</div>
            <ol class="stage-list">
              ${p.workflowStages.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ol>
          </div>
          <div class="sub-panel">
            <div class="sub-label">Human Verification Log &middot; ${escapeHtml(p.verificationLog.auditStatus)}</div>
            <p class="audit-raw"><strong>Raw AI Output:</strong> ${escapeHtml(p.verificationLog.rawAiOutput)}</p>
            <p class="audit-fix"><strong>Human-Checked Fix:</strong> ${escapeHtml(p.verificationLog.humanFix)}</p>
          </div>
        </div>
        <div class="alignment">Certificate Alignment: ${escapeHtml(p.certificateAlignment.join(' · '))}</div>
      </article>`;
    })
    .join('\n');

  const matrixHtml = COURSE_CAPABILITY_MATRIX.map(
    (c) => `
    <div class="matrix-card">
      <div class="matrix-num">${escapeHtml(c.number)}</div>
      <h4>${escapeHtml(c.courseName)}</h4>
      <p>${escapeHtml(c.appliedFocus)}</p>
      <div class="matrix-link">${escapeHtml(c.linkedCaseStudy)}</div>
    </div>`
  ).join('\n');

  const governanceHtml = GOVERNANCE_STANDARDS.map(
    (g) => `
    <div class="gov-card">
      <h4>${escapeHtml(g.title)}</h4>
      <p>${escapeHtml(g.detail)}</p>
    </div>`
  ).join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(profile.name)} — ${escapeHtml(profile.roleTitle)}</title>
    <meta name="description" content="${escapeHtml(profile.bio)}" />
    <meta property="og:url" content="${escapeHtml(liveUrl)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      :root { --accent: ${accent}; --ink: #111827; --border: #E5E7EB; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #FAFAFA; color: var(--ink); line-height: 1.6; }
      header { position: sticky; top: 0; z-index: 20; background: rgba(255,255,255,0.96); backdrop-filter: blur(6px); border-bottom: 1px solid var(--border); }
      .nav-wrap { max-width: 1120px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
      .brand { font-family: 'Fraunces', serif; font-size: 1.125rem; font-weight: 600; color: var(--ink); text-decoration: none; white-space: nowrap; }
      nav { display: flex; gap: 24px; font-size: 0.875rem; }
      nav a { color: #4B5563; text-decoration: none; font-weight: 500; white-space: nowrap; }
      nav a:hover { color: var(--ink); }
      .cta { background: var(--accent); color: #FFF; padding: 8px 16px; border-radius: 8px; font-size: 0.8125rem; font-weight: 600; text-decoration: none; white-space: nowrap; }
      main { max-width: 1120px; margin: 0 auto; padding: 56px 24px 88px; }
      .kicker { font-size: 0.8125rem; color: #4B5563; font-weight: 500; }
      h1 { font-family: 'Fraunces', serif; font-size: clamp(2.1rem, 4vw, 3.25rem); line-height: 1.1; font-weight: 500; margin: 14px 0 18px; max-width: 780px; }
      .lead { font-size: 1.0625rem; color: #374151; max-width: 700px; }
      .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 20px; margin: 40px 0 56px; padding: 24px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
      .metric-val { font-family: 'JetBrains Mono', monospace; font-size: 1.5rem; font-weight: 600; }
      .metric-lbl { font-size: 0.8125rem; color: #6B7280; margin-top: 4px; }
      section { margin-top: 64px; }
      .sec-title { font-family: 'Fraunces', serif; font-size: 1.75rem; font-weight: 500; margin-bottom: 8px; }
      .sec-sub { font-size: 0.9375rem; color: #4B5563; margin-bottom: 24px; }
      .case-card { background: #FFF; border: 1px solid var(--border); border-radius: 14px; padding: 28px; margin-bottom: 24px; }
      .case-meta { font-size: 0.8125rem; color: #6B7280; }
      .case-card h3 { font-family: 'Fraunces', serif; font-size: 1.5rem; font-weight: 500; margin: 8px 0 10px; }
      .case-summary { font-size: 0.95rem; color: #374151; margin-bottom: 20px; }
      .widget { background: #FAFAFA; border: 1px solid var(--border); border-radius: 10px; padding: 18px; margin-bottom: 20px; }
      .widget-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
      .widget-title { font-size: 0.8125rem; font-weight: 600; color: var(--ink); }
      .widget-score { font-family: 'JetBrains Mono', monospace; font-size: 0.75rem; font-weight: 600; color: var(--accent); }
      .checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; font-size: 0.8125rem; color: #374151; }
      .checks label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      .widget-foot { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 0.8125rem; color: #374151; }
      .tabs { display: flex; gap: 6px; }
      .tabs button { border: 1px solid var(--border); background: #FFF; padding: 5px 12px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; color: #4B5563; }
      .tabs button.active { background: var(--accent); border-color: var(--accent); color: #FFF; }
      .sea-body, .threat-body { font-size: 0.875rem; color: #1F2937; line-height: 1.6; }
      .grid-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
      .sub-panel { border: 1px solid var(--border); border-radius: 10px; padding: 16px; background: #FFF; }
      .sub-label { font-size: 0.75rem; font-weight: 600; color: #4B5563; margin-bottom: 8px; }
      .stage-list { padding-left: 18px; font-size: 0.8125rem; color: #374151; }
      .stage-list li { margin-bottom: 4px; }
      .audit-raw { font-size: 0.8125rem; color: #6B7280; margin-bottom: 8px; }
      .audit-fix { font-size: 0.8125rem; color: var(--ink); }
      .alignment { margin-top: 16px; padding-top: 14px; border-top: 1px solid #F3F4F6; font-size: 0.8125rem; color: #4B5563; }
      .matrix-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
      .matrix-card, .gov-card { background: #FFF; border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
      .matrix-num { font-family: 'JetBrains Mono', monospace; font-size: 0.75rem; color: var(--accent); font-weight: 600; margin-bottom: 6px; }
      .matrix-card h4, .gov-card h4 { font-size: 0.95rem; font-weight: 600; margin-bottom: 6px; }
      .matrix-card p, .gov-card p { font-size: 0.8125rem; color: #4B5563; }
      .matrix-link { margin-top: 10px; font-size: 0.75rem; color: #6B7280; }
      .gov-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    </style>
  </head>
  <body>
    <header>
      <div class="nav-wrap">
        <a href="#" class="brand">${escapeHtml(profile.name)}</a>
        <nav>
          <a href="#case-studies">Case Studies</a>
          <a href="#credential">Curriculum Map</a>
          <a href="#governance">AI Governance</a>
        </nav>
        <a class="cta" href="${escapeHtml(profile.credentialUrl)}" target="_blank" rel="noreferrer">${escapeHtml(profile.credentialLabel)}</a>
      </div>
    </header>
    <main>
      <div class="kicker">${escapeHtml(profile.roleTitle)} &middot; ${escapeHtml(profile.location)}</div>
      <h1>Applied AI workflow judgment, human verification, and working proofs.</h1>
      <p class="lead">${escapeHtml(profile.bio)}</p>
      <div class="metrics">${metricsHtml}</div>

      <section id="case-studies">
        <h2 class="sec-title">Flagship Case Studies</h2>
        <p class="sec-sub">Proof-first workflows contrasting raw AI outputs with human-audited controls.</p>
        ${caseStudyCards}
      </section>

      <section id="credential">
        <h2 class="sec-title">8-Course Capability Matrix</h2>
        <p class="sec-sub">Applied skills mapped across the Google AI Professional Certificate specialization.</p>
        <div class="matrix-grid">${matrixHtml}</div>
      </section>

      <section id="governance">
        <h2 class="sec-title">AI Governance &amp; Verification Standard</h2>
        <p class="sec-sub">Controls enforced across every prototype before publication.</p>
        <div class="gov-grid">${governanceHtml}</div>
      </section>
    </main>
    <script>
      (function () {
        var chks = document.querySelectorAll('.cyber-chk');
        var partial = document.getElementById('cyber-partial-mfa');
        var statusEl = document.getElementById('cyber-status');
        var noteEl = document.getElementById('cyber-note');
        function evalCyber() {
          if (!statusEl || !noteEl) return;
          var score = 0;
          chks.forEach(function (c) { if (c.checked) score += Number(c.getAttribute('data-weight') || 0); });
          var hasBlindSpot = partial && partial.checked;
          if (hasBlindSpot) {
            statusEl.textContent = 'Conditional Hold (' + score + '/100)';
            noteEl.textContent = 'Partial MFA blind spot active: legacy mail/service exception voids cyber-insurance warranty unless closed.';
          } else if (score === 100) {
            statusEl.textContent = 'Underwriting Ready (100/100)';
            noteEl.textContent = 'All primary controls verified with zero legacy MFA exceptions.';
          } else {
            statusEl.textContent = 'Gaps Detected (' + score + '/100)';
            noteEl.textContent = 'Enable remaining baseline controls to satisfy underwriting thresholds.';
          }
        }
        chks.forEach(function (c) { c.addEventListener('change', evalCyber); });
        if (partial) partial.addEventListener('change', evalCyber);

        var seaMap = {
          MY: '<strong>Malaysia (MY) · Certification Gate:</strong> SIRIM Type Approval required for Bluetooth RF devices. Durability insight: high humidity triggers adhesive seal degradation above IPX4; recommended mid-tier target MYR 399–549.',
          SG: '<strong>Singapore (SG) · Certification Gate:</strong> IMDA Dealer License &amp; Equipment Registration mandatory prior to retail. Durability insight: commuter ANC thermal stability prioritized; flagship tier SGD 249–349.',
          ID: '<strong>Indonesia (ID) · Certification Gate:</strong> SDPPI / DJID homologation required for wireless headsets. Durability insight: sweat-resistant mesh &amp; replaceable ear cushions lift 12-month retention; target IDR 1.2M–1.8M.'
        };
        document.querySelectorAll('.sea-tab').forEach(function (btn) {
          btn.addEventListener('click', function () {
            document.querySelectorAll('.sea-tab').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var out = document.getElementById('sea-output');
            if (out) out.innerHTML = seaMap[btn.getAttribute('data-market')] || seaMap.MY;
          });
        });

        var threatMap = {
          raw: '<strong>Raw CVE Telemetry:</strong> CVE-2026-41892 (CVSS 9.4) remote unauthenticated heap overflow in Edge Gateway TLS parser affects builds prior to v14.2.3 when external management port 8443 is exposed.',
          exec: '<strong>Executive Action Required:</strong> Upgrade internet-facing Edge Gateways to <code>v14.2.3</code> within 24 hours. Internal workstations are unaffected. Verified compensating WAF rule active.'
        };
        document.querySelectorAll('.threat-tab').forEach(function (btn) {
          btn.addEventListener('click', function () {
            document.querySelectorAll('.threat-tab').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var out = document.getElementById('threat-output');
            if (out) out.innerHTML = threatMap[btn.getAttribute('data-view')] || threatMap.exec;
          });
        });
      })();
    </script>
  </body>
</html>
`;
}
