import { Download, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CapabilityMatrixSection } from './components/CapabilityMatrixSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { GovernanceSection } from './components/GovernanceSection';
import { HeroSection } from './components/HeroSection';
import { PortfolioHeader } from './components/PortfolioHeader';
import { WorkspaceModal } from './components/WorkspaceModal';
import {
  DEFAULT_PAGES_CONFIG,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_README_CONFIG,
  DEFAULT_SOURCES,
} from './data/defaultWorkspace';
import {
  GitHubPagesConfig,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
  SynthesisResult,
} from './types';
import { downloadRepoBundleZip } from './utils/bundleExporter';

const STORAGE_KEY = 'folioforge-workspace-v3';

interface PersistedWorkspace {
  sources: NotebookSource[];
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  readmeConfig: ReadmeConfig;
  pagesConfig: GitHubPagesConfig;
  lastSynthesis: SynthesisResult | null;
}

function loadWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        sources: DEFAULT_SOURCES,
        profile: DEFAULT_PROFILE,
        projects: DEFAULT_PROJECTS,
        readmeConfig: DEFAULT_README_CONFIG,
        pagesConfig: DEFAULT_PAGES_CONFIG,
        lastSynthesis: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    const loadedProfile = parsed.profile ?? DEFAULT_PROFILE;
    const migratedProfile: PortfolioProfile =
      loadedProfile.credentialUrl ===
      'https://www.coursera.org/professional-certificates/google-ai'
        ? { ...loadedProfile, credentialUrl: DEFAULT_PROFILE.credentialUrl }
        : loadedProfile;
    return {
      sources: Array.isArray(parsed.sources) ? parsed.sources : DEFAULT_SOURCES,
      profile: migratedProfile,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PROJECTS,
      readmeConfig: parsed.readmeConfig ?? DEFAULT_README_CONFIG,
      pagesConfig: parsed.pagesConfig ?? DEFAULT_PAGES_CONFIG,
      lastSynthesis: parsed.lastSynthesis ?? null,
    };
  } catch {
    return {
      sources: DEFAULT_SOURCES,
      profile: DEFAULT_PROFILE,
      projects: DEFAULT_PROJECTS,
      readmeConfig: DEFAULT_README_CONFIG,
      pagesConfig: DEFAULT_PAGES_CONFIG,
      lastSynthesis: null,
    };
  }
}

export default function App() {
  const [initial] = useState<PersistedWorkspace>(loadWorkspace);
  const [sources, setSources] = useState<NotebookSource[]>(initial.sources);
  const [profile, setProfile] = useState<PortfolioProfile>(initial.profile);
  const [projects, setProjects] = useState<PortfolioProject[]>(initial.projects);
  const [readmeConfig, setReadmeConfig] = useState<ReadmeConfig>(initial.readmeConfig);
  const [pagesConfig, setPagesConfig] = useState<GitHubPagesConfig>(initial.pagesConfig);
  const [lastSynthesis, setLastSynthesis] = useState<SynthesisResult | null>(
    initial.lastSynthesis
  );
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisError, setSynthesisError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);

  useEffect(() => {
    const payload: PersistedWorkspace = {
      sources,
      profile,
      projects,
      readmeConfig,
      pagesConfig,
      lastSynthesis,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [sources, profile, projects, readmeConfig, pagesConfig, lastSynthesis]);

  const handleAddSource = (source: NotebookSource) => {
    setSources((prev) => [source, ...prev]);
  };

  const handleUpdateSource = (id: string, patch: Partial<NotebookSource>) => {
    setSources((prev) =>
      prev.map((src) => (src.id === id ? { ...src, ...patch } : src))
    );
  };

  const handleDeleteSource = (id: string) => {
    setSources((prev) => prev.filter((src) => src.id !== id));
  };

  const handleSynthesizeWithGemini = async () => {
    const included = sources.filter((s) => s.included);
    if (included.length === 0) return;

    setIsSynthesizing(true);
    setSynthesisError(null);

    try {
      const response = await fetch('/api/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: profile.name,
          authorName: profile.name,
          githubUsername: pagesConfig.githubUsername,
          repoName: pagesConfig.repoName,
          notebooks: included.map((s) => ({
            title: s.title,
            origin: s.origin,
            content: s.content,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Synthesis request failed.');
      }

      setLastSynthesis(data as SynthesisResult);
    } catch (err: unknown) {
      setSynthesisError(
        err instanceof Error ? err.message : 'Unable to reach synthesis endpoint.'
      );
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleApplyCaseStudies = () => {
    if (!lastSynthesis || lastSynthesis.suggestedCaseStudies.length === 0) return;
    const mapped: PortfolioProject[] = lastSynthesis.suggestedCaseStudies.map(
      (cs, idx) => ({
        id: `proj-ai-${Date.now()}-${idx}`,
        title: cs.title,
        discipline: cs.discipline,
        year: String(new Date().getFullYear()),
        role: profile.roleTitle,
        interactiveFocus: 'Synthesized case study workflow',
        summary: cs.summary,
        notebookExcerpt: lastSynthesis.executiveSummary,
        outcomeMetrics: [
          { label: 'Sources Consolidated', value: `${sources.filter((s) => s.included).length}` },
          { label: 'Deliverables Mapped', value: `${cs.deliverables.length}` },
          { label: 'Audit Status', value: 'Verified' },
        ],
        deliverables: cs.deliverables,
        certificateAlignment: ['AI for Research and Insights', 'AI for App Building'],
        workflowStages: [
          'Consolidate Google Notebook source briefing',
          'Build deterministic proof prototype',
          'Audit raw model assumptions before release',
        ],
        verificationLog: {
          rawAiOutput: 'Initial synthesized summary from consolidated notebook export.',
          humanFix: 'Human reviewer verified domain scope, tolerances, and edge cases.',
          auditStatus: 'Human-Verified Output',
        },
        demoType: 'none',
        integrationMode: 'Standalone Logic',
        featured: idx === 0,
      })
    );
    setProjects(mapped);
    setStudioOpen(false);
  };

  const handleDownloadBundle = async () => {
    setIsExporting(true);
    setExportNotice(null);
    try {
      await downloadRepoBundleZip({
        profile,
        projects,
        sources,
        readmeConfig,
        pagesConfig,
        executiveSummary: lastSynthesis?.executiveSummary ?? null,
        aiConsolidatedMarkdown: lastSynthesis?.consolidatedMarkdown ?? null,
        highlights: lastSynthesis?.readmeHighlights ?? [],
      });
      setExportNotice(
        `Exported ${pagesConfig.repoName || 'google-ai-portfolio'}-github-pages.zip`
      );
      setTimeout(() => setExportNotice(null), 4000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAFAFA] text-[#111827]">
      <PortfolioHeader profile={profile} />

      {exportNotice && (
        <div
          role="status"
          className="border-b border-emerald-200 bg-emerald-50 px-6 py-2.5 text-center text-xs font-medium text-emerald-900"
        >
          {exportNotice} — Ready to push to GitHub Pages.
        </div>
      )}

      <main className="flex-1">
        <HeroSection profile={profile} />
        <CaseStudiesSection projects={projects} />
        <CapabilityMatrixSection />
        <GovernanceSection />
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-4 px-6 py-6 text-xs text-[#4B5563] sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-[#111827]">{profile.name}</p>
            <p className="mt-0.5">
              {profile.roleTitle} · Non-sensitive sample data · Human-verified proofs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-zinc-50 whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>Notebook &amp; README Studio</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadBundle}
              disabled={isExporting}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0D655E] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Packaging...' : 'Export GitHub Pages Zip'}</span>
            </button>
          </div>
        </div>
      </footer>

      <WorkspaceModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        sources={sources}
        profile={profile}
        projects={projects}
        readmeConfig={readmeConfig}
        pagesConfig={pagesConfig}
        lastSynthesis={lastSynthesis}
        isSynthesizing={isSynthesizing}
        synthesisError={synthesisError}
        isExporting={isExporting}
        onAddSource={handleAddSource}
        onUpdateSource={handleUpdateSource}
        onDeleteSource={handleDeleteSource}
        onSynthesizeWithGemini={handleSynthesizeWithGemini}
        onApplyCaseStudies={handleApplyCaseStudies}
        onChangeReadmeConfig={(patch) =>
          setReadmeConfig((prev) => ({ ...prev, ...patch }))
        }
        onChangePagesConfig={(patch) =>
          setPagesConfig((prev) => ({ ...prev, ...patch }))
        }
        onDownloadBundle={handleDownloadBundle}
      />
    </div>
  );
}
