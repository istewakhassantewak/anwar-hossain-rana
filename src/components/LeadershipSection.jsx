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
      className="relative overflow-hidden py-20 lg:py-28 bg-transparent text-slate-100 border-b border-white/10"
    >
      <div
        aria-hidden="true"
        className="red-halo absolute bottom-10 left-[-10%] w-[520px] h-[520px] opacity-35"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#ff2a3b]">
              02. Positions &amp; Memberships
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Institutional Governance, Trade Diplomacy &amp; Philanthropy
            </h2>
            <div className="mt-4 h-1 w-20 bg-[#d81e2f] rounded-full" />
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              Beyond corporate boards, Anwar Hossain Rana serves in leadership and advisory capacities across national trade chambers, organic manufacturing associations, human rights organizations, and civic foundations.
            </p>

            {/* Liquid Glass Card: Selected Organization Showcase */}
            <div className="relative mt-8">
              <div aria-hidden="true" className="red-halo" />
              <div className="card relative overflow-hidden p-7 glass-panel-card rounded-2xl text-white">
                <p className="relative text-xs font-medium text-[#ff7887]">
                  {activeOrg.rank} <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span> {activeOrg.domain}
                </p>
                <h3 className="relative mt-2.5 font-display text-xl sm:text-2xl font-semibold text-white">
                  {activeOrg.name}
                </h3>
                <p className="relative mt-3 text-sm text-slate-300 leading-relaxed">
                  {activeOrg.focus}
                </p>
                <div className="relative mt-6 pt-4 border-t border-white/15">
                  <button
                    type="button"
                    onClick={() =>
                      onInquireAboutOrganization(activeOrg.name, activeOrg.rank)
                    }
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#ff7887] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Connect regarding {activeOrg.name}</span>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Directory Column */}
          <div className="lg:col-span-7 grid-blur divide-y divide-white/10 border-t border-b border-white/10">
            {LEADERSHIP_TIERS.map((tier) => (
              <div key={tier.id} className="py-8 first:pt-6 last:pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#ff465a]">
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
                          className={`w-full text-left p-4 rounded-2xl transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff465a] ${
                            isSelected
                              ? 'glass-panel-card !border-[#ff465a]/65 text-white !shadow-[0_18px_45px_-14px_rgba(255,30,56,0.45)] -translate-y-0.5'
                              : 'glass-grid-card text-slate-100'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-sm sm:text-base font-semibold leading-snug">
                              {org.name}
                            </span>
                            <span
                              className={`text-xs whitespace-nowrap shrink-0 mt-0.5 ${
                                isSelected ? 'text-[#ff7887] font-semibold' : 'text-slate-400'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Details'}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-xs ${
                              isSelected ? 'text-rose-100/80' : 'text-slate-400'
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
