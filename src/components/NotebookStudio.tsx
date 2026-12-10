import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { NotebookOrigin, NotebookSource, SynthesisResult } from '../types';
import { compileConsolidatedMarkdown, parseNotebookFile } from '../utils/notebookParser';

interface NotebookStudioProps {
  sources: NotebookSource[];
  portfolioTitle: string;
  aiConsolidatedMarkdown: string | null;
  lastSynthesis: SynthesisResult | null;
  onAddSource: (source: NotebookSource) => void;
  onUpdateSource: (id: string, patch: Partial<NotebookSource>) => void;
  onDeleteSource: (id: string) => void;
  onSynthesizeWithGemini: () => Promise<void>;
  onApplyCaseStudies: () => void;
  isSynthesizing: boolean;
  synthesisError: string | null;
  onAdvanceStage: () => void;
}

export function NotebookStudio({
  sources,
  portfolioTitle,
  aiConsolidatedMarkdown,
  lastSynthesis,
  onAddSource,
  onUpdateSource,
  onDeleteSource,
  onSynthesizeWithGemini,
  onApplyCaseStudies,
  isSynthesizing,
  synthesisError,
  onAdvanceStage,
}: NotebookStudioProps) {
  const [selectedId, setSelectedId] = useState<string>(sources[0]?.id ?? '');
  const [rightMode, setRightMode] = useState<'editor' | 'consolidated'>('editor');
  const [showPasteForm, setShowPasteForm] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteOrigin, setPasteOrigin] = useState<NotebookOrigin>('NotebookLM');
  const [pasteContent, setPasteContent] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [copiedConsolidated, setCopiedConsolidated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSource = sources.find((s) => s.id === selectedId) ?? sources[0] ?? null;
  const includedCount = sources.filter((s) => s.included).length;

  const consolidatedPreview = compileConsolidatedMarkdown(
    sources,
    portfolioTitle,
    aiConsolidatedMarkdown
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let firstAddedId = '';

    for (const file of Array.from(files)) {
      const text = await file.text();
      const parsed = parseNotebookFile(file.name, text);
      const id = `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      if (!firstAddedId) firstAddedId = id;
      onAddSource({
        id,
        title: parsed.title,
        origin: parsed.origin,
        fileName: file.name,
        updatedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        }),
        included: true,
        content: parsed.content,
      });
    }

    if (firstAddedId) {
      setSelectedId(firstAddedId);
      setRightMode('editor');
    }
  };

  const handleFileInput = async (e: ChangeEvent<HTMLInputElement>) => {
    await handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await handleFiles(e.dataTransfer.files);
  };

  const handlePasteSubmit = () => {
    if (!pasteContent.trim()) return;
    const id = `nb-${Date.now()}`;
    const safeTitle = pasteTitle.trim() || 'Untitled Notebook Note';
    const slug = safeTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    onAddSource({
      id,
      title: safeTitle,
      origin: pasteOrigin,
      fileName: `${slug || 'notebook-note'}.md`,
      updatedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      }),
      included: true,
      content: pasteContent.trim(),
    });

    setSelectedId(id);
    setPasteTitle('');
    setPasteContent('');
    setShowPasteForm(false);
    setRightMode('editor');
  };

  const handleCopyConsolidated = async () => {
    await navigator.clipboard.writeText(consolidatedPreview);
    setCopiedConsolidated(true);
    setTimeout(() => setCopiedConsolidated(false), 1800);
  };

  return (
    <section className="mx-auto max-w-[1120px] px-6 py-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-zinc-500">
            01. Consolidate Google Notebook · {includedCount} of {sources.length} sources included
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#111827] sm:text-4xl">
            Gather Notebook exports before publishing
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Import Google NotebookLM briefings, Colab <code className="font-mono text-xs">.ipynb</code>{' '}
            files, or raw markdown field notes. Synthesize them into a clean archive at{' '}
            <code className="font-mono text-xs">docs/notebook-synthesis.md</code> and feed your portfolio
            case studies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSynthesizeWithGemini}
            disabled={isSynthesizing || includedCount === 0}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D655E] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isSynthesizing ? 'Synthesizing...' : 'Synthesize with Gemini'}</span>
          </button>

          <button
            type="button"
            onClick={onAdvanceStage}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors duration-150 hover:bg-zinc-50 whitespace-nowrap shrink-0"
          >
            <span>Next: README Studio</span>
          </button>
        </div>
      </div>

      {synthesisError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-medium">Gemini synthesis unavailable</p>
            <p className="mt-0.5 text-xs text-red-700">{synthesisError}</p>
          </div>
        </div>
      )}

      {lastSynthesis && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-900">
              Notebook synthesis ready · {lastSynthesis.readmeHighlights.length} README highlights extracted
            </p>
            <p className="mt-1 text-xs text-emerald-800">{lastSynthesis.executiveSummary}</p>
          </div>
          {lastSynthesis.suggestedCaseStudies.length > 0 && (
            <button
              type="button"
              onClick={onApplyCaseStudies}
              className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 whitespace-nowrap shrink-0"
            >
              <span>Apply {lastSynthesis.suggestedCaseStudies.length} Case Studies to Showcase</span>
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Import & Source List */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border border-dashed p-5 transition-colors duration-150 ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/50'
                : 'border-zinc-300 bg-white hover:border-zinc-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".ipynb,.md,.txt,.json"
              onChange={handleFileInput}
              className="hidden"
            />
            <div className="flex flex-col items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111113]">Import Notebook files</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Drop <code className="font-mono">.ipynb</code>, <code className="font-mono">.md</code>, or{' '}
                  <code className="font-mono">.txt</code> exports from Google NotebookLM or Colab.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#111113] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  <span>Choose Files</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasteForm((prev) => !prev)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Paste Note</span>
                </button>
              </div>
            </div>
          </div>

          {showPasteForm && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="text-xs font-semibold text-[#111113]">Add Google Notebook excerpt</p>
              <div className="mt-3 flex flex-col gap-3">
                <input
                  type="text"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="Note title (e.g. Architecture Briefing)"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs text-[#111113] placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none"
                />
                <select
                  value={pasteOrigin}
                  onChange={(e) => setPasteOrigin(e.target.value as NotebookOrigin)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-[#111113] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="NotebookLM">NotebookLM</option>
                  <option value="Colab (.ipynb)">Colab (.ipynb)</option>
                  <option value="Markdown">Markdown</option>
                  <option value="Field Notes">Field Notes</option>
                </select>
                <textarea
                  rows={5}
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste your NotebookLM study guide, source summary, or markdown notes..."
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-xs text-[#111113] placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPasteForm(false)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handlePasteSubmit}
                    className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Save Source
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <span className="text-xs font-semibold text-[#111113]">Notebook Sources</span>
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                {includedCount}/{sources.length} active
              </span>
            </div>

            {sources.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-medium text-zinc-700">No notebook sources yet</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Import a <code className="font-mono">.ipynb</code> or paste a Google Notebook note above.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {sources.map((src) => {
                  const isSelected = activeSource?.id === src.id;
                  return (
                    <li
                      key={src.id}
                      className={`flex items-start gap-3 px-4 py-3.5 transition-colors ${
                        isSelected ? 'bg-zinc-50' : 'hover:bg-zinc-50/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={src.included}
                        onChange={(e) =>
                          onUpdateSource(src.id, { included: e.target.checked })
                        }
                        aria-label={`Include ${src.title}`}
                        className="mt-1 h-4 w-4 rounded border-zinc-300 text-[#2563EB] focus:ring-[#2563EB]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(src.id);
                          setRightMode('editor');
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-medium text-[#111113]">
                          {src.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          {src.origin} · {src.fileName} · {src.updatedAt}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSource(src.id)}
                        aria-label={`Remove ${src.title}`}
                        className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right Column: Source Editor or Consolidated Preview */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3">
            <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setRightMode('editor')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rightMode === 'editor'
                    ? 'bg-white text-[#111113] shadow-xs'
                    : 'text-zinc-600 hover:text-[#111113]'
                }`}
              >
                Source Editor
              </button>
              <button
                type="button"
                onClick={() => setRightMode('consolidated')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rightMode === 'consolidated'
                    ? 'bg-white text-[#111113] shadow-xs'
                    : 'text-zinc-600 hover:text-[#111113]'
                }`}
              >
                Consolidated Output
              </button>
            </div>

            {rightMode === 'consolidated' ? (
              <button
                type="button"
                onClick={handleCopyConsolidated}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0"
              >
                {copiedConsolidated ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied Markdown</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy docs/notebook-synthesis.md</span>
                  </>
                )}
              </button>
            ) : (
              activeSource && (
                <span className="font-mono text-xs text-zinc-500 tabular-nums">
                  {activeSource.content.split(/\s+/).filter(Boolean).length} words
                </span>
              )
            )}
          </div>

          {rightMode === 'editor' ? (
            activeSource ? (
              <div className="flex flex-1 flex-col gap-4 p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="source-title"
                      className="block text-xs font-medium text-zinc-600"
                    >
                      Source Title
                    </label>
                    <input
                      id="source-title"
                      type="text"
                      value={activeSource.title}
                      onChange={(e) =>
                        onUpdateSource(activeSource.id, { title: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-[#111113] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="source-origin"
                      className="block text-xs font-medium text-zinc-600"
                    >
                      Notebook Origin
                    </label>
                    <select
                      id="source-origin"
                      value={activeSource.origin}
                      onChange={(e) =>
                        onUpdateSource(activeSource.id, {
                          origin: e.target.value as NotebookOrigin,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-[#111113] focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="NotebookLM">NotebookLM</option>
                      <option value="Colab (.ipynb)">Colab (.ipynb)</option>
                      <option value="Markdown">Markdown</option>
                      <option value="Field Notes">Field Notes</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <label
                    htmlFor="source-content"
                    className="block text-xs font-medium text-zinc-600"
                  >
                    Extracted Markdown Content
                  </label>
                  <textarea
                    id="source-content"
                    rows={16}
                    value={activeSource.content}
                    onChange={(e) =>
                      onUpdateSource(activeSource.id, { content: e.target.value })
                    }
                    className="mt-1.5 w-full flex-1 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4 font-mono text-xs leading-relaxed text-[#111113] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
                <FileText className="h-8 w-8 text-zinc-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-zinc-700">
                  Select or import a Google Notebook source
                </p>
              </div>
            )
          ) : (
            <div className="flex-1 bg-zinc-50/50 p-5">
              <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono">docs/notebook-synthesis.md</span>
                <span>
                  {aiConsolidatedMarkdown ? 'Gemini Synthesized' : 'Template Consolidated'}
                </span>
              </div>
              <pre className="max-h-[520px] overflow-auto rounded-lg border border-zinc-200 bg-white p-5 font-mono text-xs leading-relaxed text-zinc-800 whitespace-pre-wrap">
                {consolidatedPreview}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
