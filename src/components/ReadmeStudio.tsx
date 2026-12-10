import { Check, Copy, Download, FolderGit2, RotateCcw } from 'lucide-react';
import { Fragment, ReactNode, useState } from 'react';
import {
  GitHubPagesConfig,
  NotebookSource,
  PortfolioProfile,
  PortfolioProject,
  ReadmeConfig,
} from '../types';
import {
  compileReadmeMarkdown,
  getLivePagesUrl,
  getViteBasePath,
} from '../utils/notebookParser';

interface ReadmeStudioProps {
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  sources: NotebookSource[];
  readmeConfig: ReadmeConfig;
  pagesConfig: GitHubPagesConfig;
  executiveSummary: string | null;
  highlights: string[];
  onChangeConfig: (patch: Partial<ReadmeConfig>) => void;
  onChangePagesConfig: (patch: Partial<GitHubPagesConfig>) => void;
  onDownloadBundle: () => void;
  isExporting: boolean;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#111827]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[12px] text-zinc-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#0F766E] underline underline-offset-2 hover:text-[#0D655E]"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function SafeMarkdownPreview({ markdown }: { markdown: string }) {
  const lines = markdown.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <div key={`code-${i}`} className="my-4 overflow-hidden rounded-lg border border-[#E5E7EB]">
          {lang && (
            <div className="border-b border-[#E5E7EB] bg-zinc-50 px-3 py-1.5 font-mono text-[11px] text-zinc-500">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
            {codeLines.join('\n')}
          </pre>
        </div>
      );
      i++;
      continue;
    }

    if (line.startsWith('|')) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i]
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableRows.push(cells);
        i++;
      }
      const [header, , ...rows] = tableRows;
      if (header) {
        blocks.push(
          <div key={`table-${i}`} className="my-4 overflow-x-auto rounded-lg border border-[#E5E7EB]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-700">
                <tr>
                  {header.map((cell, cIdx) => (
                    <th key={cIdx} className="border-b border-[#E5E7EB] px-3 py-2 font-semibold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-zinc-600">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    if (line.startsWith('# ')) {
      blocks.push(
        <h1
          key={`h1-${i}`}
          className="border-b border-[#E5E7EB] pb-3 font-serif text-2xl font-medium text-[#111827]"
        >
          {line.slice(2)}
        </h1>
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="mt-7 mb-2 border-b border-zinc-100 pb-2 text-lg font-semibold text-[#111827]"
        >
          {line.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mt-5 mb-1 text-base font-semibold text-[#111827]">
          {line.slice(4)}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith('- ')) {
      const listItems: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        listItems.push(lines[i].slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-700">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (line.startsWith('*') && line.endsWith('*') && !line.startsWith('**')) {
      blocks.push(
        <p key={`em-${i}`} className="mb-2 text-xs text-zinc-500">
          {line.slice(1, -1)}
        </p>
      );
      i++;
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-2.5 text-sm leading-relaxed text-zinc-700">
        {renderInlineMarkdown(line)}
      </p>
    );
    i++;
  }

  return <div>{blocks}</div>;
}

export function ReadmeStudio({
  profile,
  projects,
  sources,
  readmeConfig,
  pagesConfig,
  executiveSummary,
  highlights,
  onChangeConfig,
  onChangePagesConfig,
  onDownloadBundle,
  isExporting,
}: ReadmeStudioProps) {
  const [copied, setCopied] = useState(false);

  const markdown = compileReadmeMarkdown({
    profile,
    projects,
    sources,
    readmeConfig,
    pagesConfig,
    executiveSummary,
    highlights,
  });

  const liveUrl = getLivePagesUrl(pagesConfig);
  const basePath = getViteBasePath(pagesConfig);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadReadme = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sectionToggles: { key: keyof ReadmeConfig; label: string; hint: string }[] = [
    {
      key: 'includeLiveDemo',
      label: 'Live Portfolio & Credential Links',
      hint: 'Pins GitHub Pages URL and Coursera Verify Credential link',
    },
    {
      key: 'includeToc',
      label: 'Table of Contents',
      hint: 'Adds clean anchor links for longer repositories',
    },
    {
      key: 'includeCapabilityMatrix',
      label: '8-Course Capability Matrix',
      hint: 'Maps all 8 Google AI certificate modules to case studies',
    },
    {
      key: 'includeNotebookSummary',
      label: 'Notebook Provenance Table',
      hint: 'Links docs/notebook-synthesis.md and lists sources',
    },
    {
      key: 'includeArchitecture',
      label: 'GitHub Pages & AI Studio Architecture',
      hint: 'Includes Mermaid flow and Cloud Run / static guidance',
    },
    {
      key: 'includeSetupGuide',
      label: 'Local Development Commands',
      hint: 'Clone, install, and GitHub Actions setup steps',
    },
  ];

  return (
    <section className="mx-auto max-w-[1120px] px-6 py-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-zinc-500">
            03. README &amp; GitHub Bundle · {markdown.split('\n').length} lines
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#111827] sm:text-4xl">
            Generate a clean repository README
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Automatically built from your flagship case studies, Human Verification Logs, 8-course
            capability matrix, and consolidated Google Notebook archive. Download the complete
            GitHub Pages-ready repository zip when finished.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-zinc-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>Copied README.md</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadReadme}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-zinc-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save README.md</span>
          </button>

          <button
            type="button"
            onClick={onDownloadBundle}
            disabled={isExporting}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D655E] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isExporting ? 'Packaging...' : 'Download Repo Zip'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: GitHub Target + Section Toggles + Raw Editor */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#111827]">
                GitHub &amp; Pages Target
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  GitHub Username
                </label>
                <input
                  type="text"
                  value={pagesConfig.githubUsername}
                  onChange={(e) =>
                    onChangePagesConfig({ githubUsername: e.target.value })
                  }
                  placeholder="your-username"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-1.5 font-mono text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Repository Name
                </label>
                <input
                  type="text"
                  value={pagesConfig.repoName}
                  onChange={(e) =>
                    onChangePagesConfig({ repoName: e.target.value })
                  }
                  placeholder="google-ai-portfolio"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-1.5 font-mono text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Branch
                </label>
                <input
                  type="text"
                  value={pagesConfig.branch}
                  onChange={(e) =>
                    onChangePagesConfig({ branch: e.target.value })
                  }
                  placeholder="main"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-1.5 font-mono text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Custom Domain (optional)
                </label>
                <input
                  type="text"
                  value={pagesConfig.customDomain}
                  onChange={(e) =>
                    onChangePagesConfig({ customDomain: e.target.value })
                  }
                  placeholder="portfolio.example.com"
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-1.5 font-mono text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs text-zinc-600">
              <div className="flex items-center justify-between gap-2">
                <span>Pages URL</span>
                <span className="truncate font-mono font-medium text-[#111827]">
                  {liveUrl}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span>Actions Workflow + Vite Base</span>
                <span className="font-mono font-medium text-[#0F766E]">{basePath}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111827]">README Sections</h2>
              {readmeConfig.customMarkdownOverride !== null && (
                <button
                  type="button"
                  onClick={() => onChangeConfig({ customMarkdownOverride: null })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#0D655E]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Restore Auto-Sync</span>
                </button>
              )}
            </div>

            <div className="mt-4 divide-y divide-zinc-100">
              {sectionToggles.map((item) => {
                const checked = Boolean(readmeConfig[item.key]);
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#111827]">{item.label}</p>
                      <p className="text-xs text-zinc-500">{item.hint}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onChangeConfig({
                          [item.key]: e.target.checked,
                          customMarkdownOverride: null,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-[#0F766E] focus:ring-[#0F766E]"
                    />
                  </label>
                );
              })}
            </div>

            <div className="mt-4 border-t border-zinc-100 pt-4">
              <p className="text-xs font-medium text-[#111827]">Repository License</p>
              <div className="mt-2 flex items-center gap-2">
                {(['MIT', 'Apache-2.0', 'CC-BY-4.0'] as const).map((lic) => (
                  <button
                    key={lic}
                    type="button"
                    onClick={() =>
                      onChangeConfig({ license: lic, customMarkdownOverride: null })
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      readmeConfig.license === lic
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : 'border-[#E5E7EB] bg-white text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {lic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2.5">
              <span className="font-mono text-xs font-medium text-zinc-700">README.md</span>
              <span className="text-xs text-zinc-500">
                {readmeConfig.customMarkdownOverride !== null ? 'Custom Edited' : 'Auto-Synced'}
              </span>
            </div>
            <textarea
              rows={14}
              value={markdown}
              onChange={(e) =>
                onChangeConfig({ customMarkdownOverride: e.target.value })
              }
              aria-label="README.md raw markdown editor"
              className="w-full flex-1 resize-y bg-[#FAFAFA] p-4 font-mono text-xs leading-relaxed text-[#111827] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Right: Rendered GitHub Preview */}
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAFAFA] px-6 py-3">
            <span className="text-xs font-semibold text-[#111827]">GitHub Rendered Preview</span>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {pagesConfig.githubUsername || 'your-username'}/{pagesConfig.repoName || 'google-ai-portfolio'}
            </span>
          </div>
          <div className="max-h-[860px] overflow-y-auto p-6 sm:p-8">
            <SafeMarkdownPreview markdown={markdown} />
          </div>
        </div>
      </div>
    </section>
  );
}
