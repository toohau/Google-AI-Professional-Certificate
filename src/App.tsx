import { ArrowUpRight } from 'lucide-react';
import { CapabilityMatrixSection } from './components/CapabilityMatrixSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { GovernanceSection } from './components/GovernanceSection';
import { HeroSection } from './components/HeroSection';
import { PortfolioHeader } from './components/PortfolioHeader';
import { DEFAULT_PROFILE, DEFAULT_PROJECTS } from './data/defaultWorkspace';

export default function App() {
  const profile = DEFAULT_PROFILE;
  const projects = DEFAULT_PROJECTS;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAFAFA] text-[#111827]">
      <PortfolioHeader profile={profile} />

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

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#hero"
              className="font-medium text-[#4B5563] transition-colors hover:text-[#111827]"
            >
              Back to Top
            </a>
            <a
              href={profile.credentialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:underline"
            >
              <span>{profile.credentialLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
