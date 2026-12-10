import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  GitHubPagesConfig,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
  SynthesisResult,
  WorkflowStage,
} from '../types';
import { NotebookStudio } from './NotebookStudio';
import { ReadmeStudio } from './ReadmeStudio';

interface WorkspaceModalProps {
  open: boolean;
  onClose: () => void;
  sources: NotebookSource[];
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  readmeConfig: ReadmeConfig;
  pagesConfig: GitHubPagesConfig;
  lastSynthesis: SynthesisResult | null;
  isSynthesizing: boolean;
  synthesisError: string | null;
  isExporting: boolean;
  onAddSource: (source: NotebookSource) => void;
  onUpdateSource: (id: string, patch: Partial<NotebookSource>) => void;
  onDeleteSource: (id: string) => void;
  onSynthesizeWithGemini: () => Promise<void>;
  onApplyCaseStudies: () => void;
  onChangeReadmeConfig: (patch: Partial<ReadmeConfig>) => void;
  onChangePagesConfig: (patch: Partial<GitHubPagesConfig>) => void;
  onDownloadBundle: () => void;
}

export function WorkspaceModal({
  open,
  onClose,
  sources,
  profile,
  projects,
  readmeConfig,
  pagesConfig,
  lastSynthesis,
  isSynthesizing,
  synthesisError,
  isExporting,
  onAddSource,
  onUpdateSource,
  onDeleteSource,
  onSynthesizeWithGemini,
  onApplyCaseStudies,
  onChangeReadmeConfig,
  onChangePagesConfig,
  onDownloadBundle,
}: WorkspaceModalProps) {
  const [tab, setTab] = useState<WorkflowStage>('notebook');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notebook Consolidation and README Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-6 py-3.5">
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => setTab('notebook')}
              className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'notebook'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Google Notebook Consolidation
            </button>
            <button
              type="button"
              onClick={() => setTab('readme')}
              className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'readme'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              README &amp; GitHub Zip
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Notebook and README Studio"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] hover:bg-zinc-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {tab === 'notebook' ? (
            <NotebookStudio
              sources={sources}
              portfolioTitle={profile.name}
              aiConsolidatedMarkdown={lastSynthesis?.consolidatedMarkdown ?? null}
              lastSynthesis={lastSynthesis}
              onAddSource={onAddSource}
              onUpdateSource={onUpdateSource}
              onDeleteSource={onDeleteSource}
              onSynthesizeWithGemini={onSynthesizeWithGemini}
              onApplyCaseStudies={onApplyCaseStudies}
              isSynthesizing={isSynthesizing}
              synthesisError={synthesisError}
              onAdvanceStage={() => setTab('readme')}
            />
          ) : (
            <ReadmeStudio
              profile={profile}
              projects={projects}
              sources={sources}
              readmeConfig={readmeConfig}
              pagesConfig={pagesConfig}
              executiveSummary={lastSynthesis?.executiveSummary ?? null}
              highlights={lastSynthesis?.readmeHighlights ?? []}
              onChangeConfig={onChangeReadmeConfig}
              onChangePagesConfig={onChangePagesConfig}
              onDownloadBundle={onDownloadBundle}
              isExporting={isExporting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
