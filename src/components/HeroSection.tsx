import { ArrowDownRight } from 'lucide-react';
import { PortfolioProfile } from '../types';

interface HeroSectionProps {
  profile: PortfolioProfile;
}

const STARTING_GUIDE = [
  {
    step: '01',
    title: 'Test a Flagship Demo',
    description: 'Run the live underwriting screener, SEA compliance explorer, or executive brief toggle.',
    href: '#case-studies',
    action: 'Jump to Case Studies',
  },
  {
    step: '02',
    title: 'Inspect Human Audits',
    description: 'Compare raw AI drafts against the human-verified fixes documented on each card.',
    href: '#case-studies',
    action: 'Review Verification Logs',
  },
  {
    step: '03',
    title: 'Verify Skills & Governance',
    description: 'Check the 8-course capability matrix and privacy-first guardrails before shipping.',
    href: '#credential',
    action: 'View Curriculum Map',
  },
];

export function HeroSection({ profile }: HeroSectionProps) {
  return (
    <section id="hero" className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-[1120px] px-6 py-12 sm:py-16">
        <p className="text-xs font-medium text-[#0F766E]">
          {profile.roleTitle} · {profile.location}
        </p>

        <h1
          className="mt-4 max-w-3xl font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#111827] sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          Applied AI workflows built for verification, not guesswork.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4B5563]">
          {profile.bio}
        </p>

        {/* Clear First-User Starting Guide */}
        <div className="mt-8">
          <p className="text-xs font-semibold text-[#111827]">
            Quick Start for Reviewers (Under 60 Seconds)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {STARTING_GUIDE.map((item) => (
              <a
                key={item.step}
                href={item.href}
                className="group flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-5 transition-colors duration-150 hover:border-[#0F766E] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    {item.step}
                  </p>
                  <h2 className="mt-1.5 text-sm font-semibold text-[#111827]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] group-hover:underline">
                  <span>{item.action}</span>
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Quantitative Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E5E7EB] pt-8 sm:grid-cols-4">
          {profile.heroMetrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-2xl font-semibold text-[#111827] tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-[#4B5563]">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
