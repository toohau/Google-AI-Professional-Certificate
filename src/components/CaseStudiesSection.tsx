import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { PortfolioProject } from '../types';

interface CaseStudiesSectionProps {
  projects: PortfolioProject[];
}

const PHISHING_PRESETS = {
  wire: {
    label: 'Wire Fraud Sample',
    text: 'From: billing@vendor-suppl1er.example | Subject: Urgent ACH bank routing update before 4 PM cutoff',
  },
  sso: {
    label: 'SSO Reset Sample',
    text: 'From: security@sso-reauth-check.example | Subject: Action required: approve MFA push or verify password immediately',
  },
  clean: {
    label: 'Clean Memo Sample',
    text: 'From: facilities@company.example | Subject: Building HVAC maintenance scheduled for Saturday 09:00',
  },
};

function analyzeSampleTriage(raw: string): {
  severity: 'High Risk' | 'Low Risk' | 'Awaiting Sample';
  finding: string;
  action: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      severity: 'Awaiting Sample',
      finding: 'Input is empty. Select a redacted preset or type non-sensitive sample text.',
      action: 'No action queued until a sample message is supplied.',
    };
  }

  const lower = trimmed.toLowerCase();
  const hasUrgency = /urgent|immediately|cutoff|action required|expire/.test(lower);
  const hasLookalikeOrCredential =
    /suppl1er|reauth|verify password|mfa push|ach|wire|routing/.test(lower);

  if (hasLookalikeOrCredential && hasUrgency) {
    return {
      severity: 'High Risk',
      finding:
        'Detected urgency framing paired with lookalike domain or payment/credential lure.',
      action: 'Quarantine message, revoke active sessions, and verify out-of-band.',
    };
  }

  if (hasUrgency || hasLookalikeOrCredential) {
    return {
      severity: 'High Risk',
      finding: 'Detected partial social-engineering signal requiring analyst confirmation.',
      action: 'Hold delivery in sandbox queue and inspect sender SPF/DKIM alignment.',
    };
  }

  return {
    severity: 'Low Risk',
    finding:
      'No urgency, lookalike domain, or credential-harvesting keywords found in sample text.',
    action: 'Safe for standard delivery; retain automated DKIM header log.',
  };
}

function CyberTriageWidget() {
  const [adminMfa, setAdminMfa] = useState(true);
  const [partialMfaBlindSpot, setPartialMfaBlindSpot] = useState(true);
  const [offlineBackups, setOfflineBackups] = useState(true);
  const [edrDeployed, setEdrDeployed] = useState(true);
  const [dmarcEnforced, setDmarcEnforced] = useState(false);
  const [sampleInput, setSampleInput] = useState(PHISHING_PRESETS.wire.text);

  const controlsScore =
    (adminMfa ? 25 : 0) +
    (offlineBackups ? 25 : 0) +
    (edrDeployed ? 25 : 0) +
    (dmarcEnforced ? 25 : 0);

  const verdict = partialMfaBlindSpot
    ? {
        label: 'Conditional Hold',
        detail:
          'Partial MFA blind spot active: legacy IMAP/service-account exception violates cyber-insurance MFA warranty even when primary M365 MFA is enabled.',
        ok: false,
      }
    : controlsScore === 100
    ? {
        label: 'Underwriting Ready',
        detail:
          'All baseline controls verified with zero partial-MFA or legacy protocol exceptions.',
        ok: true,
      }
    : {
        label: 'Control Gaps Open',
        detail:
          'Enable remaining underwriting controls to clear baseline policy thresholds.',
        ok: false,
      };

  const triageResult = analyzeSampleTriage(sampleInput);

  const handleReset = () => {
    setAdminMfa(true);
    setPartialMfaBlindSpot(true);
    setOfflineBackups(true);
    setEdrDeployed(true);
    setDmarcEnforced(false);
    setSampleInput(PHISHING_PRESETS.wire.text);
  };

  return (
    <div className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#111827]">
            Interactive Proof · Underwriting Posture &amp; Phishing Triage Screener
          </p>
          <p className="mt-0.5 text-xs text-[#4B5563]">
            Non-sensitive sample data only — never enter real PII or client credentials
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums">
            {verdict.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            )}
            <span className={verdict.ok ? 'text-[#0F766E]' : 'text-amber-700'}>
              {verdict.label} ({controlsScore}/100)
            </span>
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 space-y-2 lg:col-span-6">
          <p className="text-xs font-medium text-[#4B5563]">
            SMB Underwriting Controls (Toggle to Test Blind Spots)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              {
                label: 'Admin & Remote MFA',
                checked: adminMfa,
                onChange: setAdminMfa,
              },
              {
                label: 'Legacy IMAP Exception',
                checked: partialMfaBlindSpot,
                onChange: setPartialMfaBlindSpot,
              },
              {
                label: 'Immutable Backups',
                checked: offlineBackups,
                onChange: setOfflineBackups,
              },
              {
                label: 'Endpoint EDR',
                checked: edrDeployed,
                onChange: setEdrDeployed,
              },
              {
                label: 'SPF / DKIM / DMARC',
                checked: dmarcEnforced,
                onChange: setDmarcEnforced,
              },
            ].map((item) => (
              <label
                key={item.label}
                className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827]"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.onChange(e.target.checked)}
                  className="h-3.5 w-3.5 shrink-0 rounded border-zinc-300 text-[#0F766E] focus:ring-[#0F766E]"
                />
                <span className="truncate">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-4 lg:col-span-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#111827]">
                Sample Phishing Triage Input
              </span>
              <div className="flex flex-wrap gap-1">
                {(Object.keys(PHISHING_PRESETS) as (keyof typeof PHISHING_PRESETS)[]).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSampleInput(PHISHING_PRESETS[key].text)}
                      className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        sampleInput === PHISHING_PRESETS[key].text
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-zinc-100 text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {PHISHING_PRESETS[key].label}
                    </button>
                  )
                )}
              </div>
            </div>

            <textarea
              rows={2}
              maxLength={320}
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
              placeholder="Paste non-sensitive sample email header or subject (never real PII)..."
              aria-label="Non-sensitive sample phishing triage input"
              className="mt-2.5 w-full resize-none rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 font-mono text-xs text-[#111827] placeholder:text-zinc-400 focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-2.5 text-xs">
            <p className="font-semibold text-[#111827]">
              Triage Result: <span className="text-[#0F766E]">{triageResult.severity}</span>
            </p>
            <p className="mt-0.5 break-words text-[#4B5563]">{triageResult.finding}</p>
            <p className="mt-1 break-words font-medium text-[#111827]">
              Next step: {triageResult.action}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 border-t border-[#E5E7EB] pt-3 text-xs text-[#4B5563]">
        <strong className="font-semibold text-[#111827]">Underwriting Verdict:</strong>{' '}
        {verdict.detail}
      </p>
    </div>
  );
}

interface MarketRecord {
  code: 'MY' | 'SG' | 'ID' | 'TH';
  country: string;
  gate: string;
  leadTime: string;
  tier: 'Entry' | 'Mid' | 'Flagship';
  price: string;
  durability: string;
}

const SEA_MARKET_DATA: MarketRecord[] = [
  {
    code: 'MY',
    country: 'Malaysia',
    gate: 'SIRIM Type Approval (Bluetooth SIG + RF SAR)',
    leadTime: '4–6 weeks statutory testing',
    tier: 'Mid',
    price: 'MYR 449',
    durability:
      '82% humidity cycles trigger adhesive seam lift below IPX5; ultrasonic-welded earcups cut warranty claims.',
  },
  {
    code: 'SG',
    country: 'Singapore',
    gate: 'IMDA Dealer License & Equipment Registration',
    leadTime: '2–3 weeks via TLS portal',
    tier: 'Flagship',
    price: 'SGD 349',
    durability:
      'MRT and bus commuter feedback prioritizes wind-noise attenuation and compact USB-C fast charging.',
  },
  {
    code: 'ID',
    country: 'Indonesia',
    gate: 'SDPPI / DJID Postel Homologation',
    leadTime: '6–8 weeks local lab sample',
    tier: 'Entry',
    price: 'IDR 650,000',
    durability:
      'Sweat-resistant breathable mesh cushions outperform PU leather across 12-month tropical usage logs.',
  },
  {
    code: 'TH',
    country: 'Thailand',
    gate: 'NBTC Class A/B RF Certification',
    leadTime: '3–5 weeks accredited dossier',
    tier: 'Mid',
    price: 'THB 3,290',
    durability:
      'Monsoon transit durability requires sealed mesh mic ports to prevent ANC feedback whine.',
  },
];

function SeaAudioWidget() {
  const [selectedMarket, setSelectedMarket] = useState<'ALL' | 'MY' | 'SG' | 'ID' | 'TH'>('ALL');
  const [selectedTier, setSelectedTier] = useState<'ALL' | 'Entry' | 'Mid' | 'Flagship'>('ALL');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = SEA_MARKET_DATA.filter((row) => {
    if (selectedMarket !== 'ALL' && row.code !== selectedMarket) return false;
    if (selectedTier !== 'ALL' && row.tier !== selectedTier) return false;
    if (normalizedQuery) {
      const haystack = `${row.country} ${row.gate} ${row.durability} ${row.price}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    }
    return true;
  });

  const resetFilters = () => {
    setSelectedMarket('ALL');
    setSelectedTier('ALL');
    setQuery('');
  };

  return (
    <div className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#111827]">
            Interactive Proof · SEA Audio Durability, Pricing &amp; Compliance Explorer
          </p>
          <p className="mt-0.5 text-xs text-[#4B5563]">
            Filter synthetic market benchmarks by country, pricing tier, or certification keyword
          </p>
        </div>

        <span className="font-mono text-xs text-[#4B5563] tabular-nums">
          {filtered.length} of {SEA_MARKET_DATA.length} markets shown
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'MY', 'SG', 'ID', 'TH'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setSelectedMarket(code)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedMarket === code
                  ? 'bg-[#0F766E] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {code === 'ALL' ? 'All Markets' : code}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by pricing tier"
            value={selectedTier}
            onChange={(e) =>
              setSelectedTier(e.target.value as 'ALL' | 'Entry' | 'Mid' | 'Flagship')
            }
            className="min-h-[34px] rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="ALL">All Pricing Tiers</option>
            <option value="Entry">Entry Tier</option>
            <option value="Mid">Mid Tier</option>
            <option value="Flagship">Flagship Tier</option>
          </select>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              maxLength={60}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SIRIM, IMDA, humidity..."
              aria-label="Search regional market notes"
              className="min-h-[34px] w-full rounded-md border border-[#E5E7EB] bg-white py-1 pr-3 pl-8 text-xs text-[#111827] placeholder:text-zinc-400 focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-white px-4 py-8 text-center">
          <p className="text-xs font-semibold text-[#111827]">
            No market records match "{query || `${selectedMarket} / ${selectedTier}`}"
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Try clearing your filter criteria to restore all four ASEAN compliance profiles.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0D655E]"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.code}
              className="min-w-0 rounded-lg border border-[#E5E7EB] bg-white p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-[#111827]">
                  {item.country} ({item.code})
                </p>
                <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                  {item.tier} · {item.price}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-[#111827]">{item.gate}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#4B5563]">{item.leadTime}</p>
              <p className="mt-2 border-t border-zinc-100 pt-2 text-xs leading-relaxed text-[#4B5563]">
                {item.durability}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ThreatBriefingWidget() {
  const [view, setView] = useState<'raw' | 'exec'>('exec');
  const [scenario, setScenario] = useState<'verified' | 'incomplete'>('verified');

  return (
    <div className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#111827]">
            Interactive Proof · Advisory Before-and-After Toggle
          </p>
          <p className="mt-0.5 text-xs text-[#4B5563]">
            Toggle raw CVE telemetry vs. executive slide, or test incomplete-feed fallback
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select advisory scenario"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as 'verified' | 'incomplete')}
            className="min-h-[34px] rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs text-[#111827] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="verified">Verified Feed (CVE-2026-41892)</option>
            <option value="incomplete">Edge Case: Incomplete Feed</option>
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-zinc-200/70 p-1">
            <button
              type="button"
              onClick={() => setView('raw')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                view === 'raw'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Before: Raw CVE
            </button>
            <button
              type="button"
              onClick={() => setView('exec')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                view === 'exec'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              After: Executive Brief
            </button>
          </div>
        </div>
      </div>

      {scenario === 'incomplete' ? (
        view === 'raw' ? (
          <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
            <p>ADVISORY ID: VENDOR-DRAFT-UNVERIFIED · CVE: [PENDING] · CVSS: [MISSING]</p>
            <p className="mt-2 text-zinc-400">
              Preliminary alert reports potential TLS parser issue. Fixed firmware build number not
              yet published by vendor security bulletin.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Held for Human Verification — Executive Brief Blocked
              </p>
              <p className="mt-1 leading-relaxed text-amber-900">
                Missing CVE identifier and vendor-confirmed build number. Pipeline refuses to
                invent a patch version and routes the draft to an analyst verification queue.
              </p>
            </div>
          </div>
        )
      ) : view === 'raw' ? (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
          <p>
            ADVISORY ID: VENDOR-SA-2026-0419 · CVE-2026-41892 (CVSSv3.1: 9.4 AV:N/AC:L/PR:N/UI:N)
          </p>
          <p className="mt-2 text-zinc-400">
            Heap-based buffer overflow in TLS handshake parser on Edge Gateway OS &lt; 14.2.3 when
            external management interface (TCP/8443) is exposed to untrusted networks. Workaround:
            apply ACL restricting TCP/8443 to bastion subnet until hotfix build 14.2.3-b41 is
            staged.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold text-[#0F766E]">Blast Radius</p>
            <p className="mt-1 text-sm font-semibold text-[#111827]">
              Perimeter Edge Gateways Only
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">
              Internal workstations and core databases are unaffected by this exposure vector.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#0F766E]">Verified Patch Target</p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#111827]">
              Edge OS v14.2.3 (b41)
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">
              24-hour window scheduled using HA pair failover with zero planned downtime.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#0F766E]">Compensating Control</p>
            <p className="mt-1 text-sm font-semibold text-[#111827]">
              TCP/8443 Bastion ACL
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">
              Verified perimeter firewall policy already blocks untrusted management traffic.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function CaseStudiesSection({ projects }: CaseStudiesSectionProps) {
  return (
    <section id="case-studies" className="mx-auto max-w-[1120px] px-6 py-14">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#0F766E]">
          Flagship Case Studies · Proof-First Evidence
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#111827]">
          Three applied workflows with working interactive demos
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
          Each project leads with a live browser-side demo using non-sensitive sample inputs,
          followed by outcome metrics, workflow stages, and the Human Verification Log.
        </p>
      </div>

      <div className="space-y-8">
        {projects.map((project, index) => (
          <article
            key={project.id}
            className="min-w-0 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#4B5563] tabular-nums">
                  {String(index + 1).padStart(2, '0')} · {project.discipline} ·{' '}
                  {project.interactiveFocus}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#111827]">
                  {project.title}
                </h3>
              </div>

              {project.liveAppUrl && (
                <a
                  href={project.liveAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-zinc-50 whitespace-nowrap shrink-0"
                >
                  <span>Launch Live App</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4B5563]">
              {project.summary}
            </p>

            {/* Outcome Metrics Strip */}
            <div className="mt-5 grid grid-cols-1 gap-3 border-y border-[#E5E7EB] py-4 sm:grid-cols-3">
              {project.outcomeMetrics.map((metric) => (
                <div key={metric.label} className="flex items-baseline justify-between sm:block">
                  <p className="font-mono text-lg font-semibold text-[#111827] tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-xs text-[#4B5563]">{metric.label}</p>
                </div>
              ))}
            </div>

            {/* Interactive Proof Widget */}
            <div className="mt-6">
              {project.demoType === 'cyber-triage' && <CyberTriageWidget />}
              {project.demoType === 'sea-audio' && <SeaAudioWidget />}
              {project.demoType === 'threat-briefing' && <ThreatBriefingWidget />}
            </div>

            {/* Workflow Stages + Human Verification Log */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-[#E5E7EB] p-5">
                <p className="text-xs font-semibold text-[#111827]">Workflow Stages</p>
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#4B5563]">
                  {project.workflowStages.map((stage) => (
                    <li key={stage}>{stage}</li>
                  ))}
                </ol>
              </div>

              <div className="min-w-0 rounded-xl border border-[#E5E7EB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#111827]">
                    Human Verification Log
                  </p>
                  <span className="text-xs font-semibold text-[#0F766E]">
                    {project.verificationLog.auditStatus}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">
                  <strong className="font-semibold text-[#111827]">Raw AI Draft:</strong>{' '}
                  {project.verificationLog.rawAiOutput}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#111827]">
                  <strong className="font-semibold text-[#0F766E]">Human-Checked Fix:</strong>{' '}
                  {project.verificationLog.humanFix}
                </p>
              </div>
            </div>

            {/* Aligned Certificate Modules */}
            <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-zinc-100 pt-4 text-xs text-[#4B5563]">
              <span className="font-semibold text-[#111827]">Aligned Certificate Modules:</span>
              <span>{project.certificateAlignment.join(' · ')}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
