import { useState } from 'react';
import { COURSE_CAPABILITY_MATRIX } from '../data/defaultWorkspace';

export function CapabilityMatrixSection() {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  return (
    <section
      id="credential"
      className="border-t border-[#E5E7EB] bg-white py-14"
    >
      <div className="mx-auto max-w-[1120px] px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0F766E]">
              Curriculum Map · 8-Course Capability Matrix
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#111827]">
              Google AI Professional Certificate alignment
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Every module in the 8-course specialization maps to applied workflow judgment and
              verifiable deliverables in the flagship case studies above.
            </p>
          </div>

          <div className="flex items-center gap-1 self-start rounded-lg bg-zinc-100 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Grid View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'table'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Table View
            </button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COURSE_CAPABILITY_MATRIX.map((item) => (
              <div
                key={item.number}
                className="flex min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-5"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    {item.number}
                  </p>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#111827]">
                    {item.courseName}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                    {item.appliedFocus}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#E5E7EB] pt-3 text-[11px] font-medium text-[#111827]">
                  {item.linkedCaseStudy}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[#111827]">
                <tr>
                  <th className="px-4 py-3 font-mono font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Specialization Module</th>
                  <th className="px-4 py-3 font-semibold">Applied Workflow Focus</th>
                  <th className="px-4 py-3 font-semibold">Flagship Proof</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {COURSE_CAPABILITY_MATRIX.map((row) => (
                  <tr key={row.number} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#0F766E] tabular-nums">
                      {row.number}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#111827]">
                      {row.courseName}
                    </td>
                    <td className="px-4 py-3.5 text-[#4B5563]">{row.appliedFocus}</td>
                    <td className="px-4 py-3.5 font-medium text-[#111827]">
                      {row.linkedCaseStudy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
