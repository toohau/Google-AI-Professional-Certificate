import JSZip from 'jszip';
import {
  GitHubPagesConfig,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
} from '../types';
import {
  compileConsolidatedMarkdown,
  compileReadmeMarkdown,
  generateGithubWorkflowYaml,
  generateStandalonePortfolioHtml,
  generateViteConfigTs,
} from './notebookParser';

export interface BundlePayload {
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  sources: NotebookSource[];
  readmeConfig: ReadmeConfig;
  pagesConfig: GitHubPagesConfig;
  executiveSummary?: string | null;
  aiConsolidatedMarkdown?: string | null;
  highlights?: string[];
}

export async function downloadRepoBundleZip(payload: BundlePayload): Promise<void> {
  const zip = new JSZip();
  const repoSlug = payload.pagesConfig.repoName.trim() || 'design-portfolio';

  const readmeContent = compileReadmeMarkdown({
    profile: payload.profile,
    projects: payload.projects,
    sources: payload.sources,
    readmeConfig: payload.readmeConfig,
    pagesConfig: payload.pagesConfig,
    executiveSummary: payload.executiveSummary,
    highlights: payload.highlights,
  });

  const consolidatedNotes = compileConsolidatedMarkdown(
    payload.sources,
    payload.profile.name,
    payload.aiConsolidatedMarkdown
  );

  const workflowYaml = generateGithubWorkflowYaml(payload.pagesConfig);
  const viteConfig = generateViteConfigTs(payload.pagesConfig);
  const standaloneHtml = generateStandalonePortfolioHtml(
    payload.profile,
    payload.projects,
    payload.pagesConfig
  );

  const packageJson = JSON.stringify(
    {
      name: repoSlug,
      private: true,
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        react: '^19.0.1',
        'react-dom': '^19.0.1',
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.3.3',
        '@vitejs/plugin-react': '^6.1.1',
        tailwindcss: '^4.3.3',
        vite: '^8.3.0',
      },
    },
    null,
    2
  );

  const portfolioData = JSON.stringify(
    {
      profile: payload.profile,
      projects: payload.projects,
      consolidatedAt: new Date().toISOString(),
    },
    null,
    2
  );

  zip.file('README.md', readmeContent);
  zip.file('.github/workflows/deploy.yml', workflowYaml);
  zip.file('docs/notebook-synthesis.md', consolidatedNotes);
  zip.file('vite.config.ts', viteConfig);
  zip.file('package.json', packageJson);
  zip.file('index.html', standaloneHtml);
  zip.file('src/portfolio-data.json', portfolioData);
  zip.file(
    '.gitignore',
    'node_modules\ndist\n.DS_Store\n*.local\n'
  );

  if (payload.pagesConfig.customDomain.trim()) {
    zip.file('CNAME', payload.pagesConfig.customDomain.trim());
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${repoSlug}-github-pages.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
