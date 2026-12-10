import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PortfolioProfile } from '../types';

interface PortfolioHeaderProps {
  profile: PortfolioProfile;
}

const ANCHOR_LINKS = [
  { href: '#case-studies', label: 'Case Studies' },
  { href: '#credential', label: 'Curriculum Map' },
  { href: '#governance', label: 'AI Governance' },
];

export function PortfolioHeader({ profile }: PortfolioHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#hero"
          className="font-serif text-lg font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
        >
          {profile.name}
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
        >
          {ANCHOR_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1.5 transition-colors duration-150 hover:text-[#111827] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={profile.credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D655E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <span>{profile.credentialLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-6 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {ANCHOR_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#111827] hover:bg-zinc-50"
              >
                {link.label}
              </a>
            ))}
            <a
              href={profile.credentialUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 text-sm font-semibold text-white"
            >
              <span>{profile.credentialLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
