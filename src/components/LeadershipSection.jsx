import { useState } from 'react';
import { LEADERSHIP_TIERS } from '../data/portfolioData';

export default function LeadershipSection({ onInquireAboutOrganization }) {
  const [activeOrg, setActiveOrg] = useState({
    rank: LEADERSHIP_TIERS[0].rank,
    ...LEADERSHIP_TIERS[0].organizations[0],
  });

  return (
    <section
      id="leadership"
      className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-[#081020] via-[#0B162E] to-[#060B17] text-slate-100 border-b border-white/10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-[-10%] w-[540px] h-[540px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.24) 0%, rgba(14,165,233,0.14) 48%, transparent 75%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-wider uppercase text-sky-400">
              02. Positions &amp; Memberships
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Institutional Governance, Trade Diplomacy &amp; Philanthropy
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              Beyond corporate boards, Anwar Hossain Rana serves in leadership and advisory capacities across national trade chambers, organic manufacturing associations, film producer-distributor bodies, human rights organizations, and civic foundations.
            </p>

            {/* DaisyUI Card: Selected Organization 3D Showcase */}
            <div className="card mt-8 relative overflow-hidden p-7 bg-gradient-to-br from-[#070C18] via-[#102046] to-[#1A346E] border border-sky-400/35 rounded-xl shadow-[0_24px_55px_-14px_rgba(0,0,0,0.75)] text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full opacity-35 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(96,165,250,0.4) 0%, transparent 70%)',
                }}
              />
              <p className="relative text-xs font-medium text-sky-300">
                {activeOrg.rank} <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span> {activeOrg.domain}
              </p>
              <h3 className="relative mt-2.5 font-display text-xl sm:text-2xl font-semibold text-white">
                {activeOrg.name}
              </h3>
              {activeOrg.nativeName && (
                <p className="relative mt-1 text-sm text-sky-200/90 font-medium">
                  {activeOrg.nativeName}
                </p>
              )}
              <p className="relative mt-3 text-sm text-slate-300 leading-relaxed">
                {activeOrg.focus}
              </p>
              <div className="relative mt-6 pt-4 border-t border-white/15">
                <button
                  type="button"
                  onClick={() =>
                    onInquireAboutOrganization(activeOrg.name, activeOrg.rank)
                  }
                  className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Connect regarding {activeOrg.acronym || activeOrg.name}</span>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Right Directory Column */}
          <div className="lg:col-span-7 divide-y divide-white/10 border-t border-b border-white/10">
            {LEADERSHIP_TIERS.map((tier) => (
              <div key={tier.id} className="py-8 first:pt-6 last:pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-sky-400">
                      {tier.tierOrder}
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                      {tier.rank}
                    </h3>
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    {tier.organizations.map((org) => {
                      const isSelected =
                        activeOrg.name === org.name && activeOrg.rank === tier.rank;
                      return (
                        <button
                          key={org.name}
                          type="button"
                          onClick={() =>
                            setActiveOrg({
                              rank: tier.rank,
                              ...org,
                            })
                          }
                          className={`w-full text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#173068] via-[#1D4ED8] to-[#1E40AF] border-sky-400/70 text-white shadow-[0_16px_34px_-10px_rgba(37,99,235,0.45)] -translate-y-0.5'
                              : 'bg-gradient-to-br from-[#101A34] to-[#0A1020] border-white/10 hover:border-sky-400/60 hover:-translate-y-0.5 hover:shadow-lg text-slate-100'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-sm sm:text-base font-semibold leading-snug">
                              {org.name}
                            </span>
                            <span
                              className={`text-xs whitespace-nowrap shrink-0 mt-0.5 ${
                                isSelected ? 'text-sky-100' : 'text-slate-400'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Details'}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-xs ${
                              isSelected ? 'text-sky-100/80' : 'text-slate-400'
                            }`}
                          >
                            {org.domain}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
