import { ShieldCheck } from 'lucide-react';
import { GOVERNANCE_STANDARDS } from '../data/defaultWorkspace';

export function GovernanceSection() {
  return (
    <section
      id="governance"
      className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-14"
    >
      <div className="mx-auto max-w-[1120px] px-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>AI Governance &amp; Verification Standard</span>
          </div>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#111827]">
            Four-pillar verification before shipping
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
            Every workflow, interactive widget, and executive brief in this portfolio follows strict
            data-handling, fact-checking, edge-case testing, and human sign-off rules.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {GOVERNANCE_STANDARDS.map((pillar) => (
            <div
              key={pillar.number}
              className="rounded-xl border border-[#E5E7EB] bg-white p-6"
            >
              <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                {pillar.number}
              </p>
              <h3 className="mt-1.5 text-base font-semibold text-[#111827]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
