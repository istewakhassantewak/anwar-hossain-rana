import { useEffect, useMemo, useState } from 'react';
import { CORPORATE_GROUPS } from '../data/portfolioData';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Holdings', count: 33 },
  { id: 'excellent', label: 'Excellent Group', count: 10 },
  { id: 'lake-valley', label: 'Lake Valley Group', count: 14 },
  { id: 'education-services', label: 'Educational Institutes', count: 5 },
  { id: 'media', label: 'Media & Film', count: 2 },
  { id: 'online-portal', label: 'Online News', count: 2 },
];

function LogoFrame({ src, alt, darkBg = false, className = '', imgClassName = '' }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) return null;

  return (
    <div
      className={`${
        darkBg ? 'bg-[#091224] ring-sky-400/35' : 'bg-white/95 ring-white/30'
      } rounded-full aspect-square flex items-center justify-center ring-1 shadow-md overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setHasError(true)}
        className={`object-contain select-none ${imgClassName}`}
      />
    </div>
  );
}

export default function CompaniesSection({ onSelectCompanyForInquiry }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCompany(null);
      }
    };
    if (selectedCompany) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCompany]);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CORPORATE_GROUPS.filter(
      (group) => activeFilter === 'all' || group.id === activeFilter
    )
      .map((group) => ({
        ...group,
        companies: group.companies.filter(
          (company) =>
            !query ||
            company.name.toLowerCase().includes(query) ||
            company.sector.toLowerCase().includes(query) ||
            company.groupName.toLowerCase().includes(query) ||
            company.details?.some(
              (item) =>
                item.label.toLowerCase().includes(query) ||
                item.value.toLowerCase().includes(query)
            )
        ),
      }))
      .filter((group) => group.companies.length > 0);
  }, [activeFilter, searchQuery]);

  const totalVisible = useMemo(
    () => filteredGroups.reduce((acc, g) => acc + g.companies.length, 0),
    [filteredGroups]
  );

  return (
    <section
      id="companies"
      className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-[#070B16] via-[#0B152B] to-[#081020] text-slate-100 border-b border-white/10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-[-12%] w-[600px] h-[600px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(29,78,216,0.18) 50%, transparent 75%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-sky-400">
              01. Corporate Portfolio &amp; Holdings
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Thirty-Three Enterprises Across Five Portfolio Divisions
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              From consumer goods, Unani pharmaceuticals, and e-commerce distribution to planned urban townships, eco-resorts, international academies, film production (EFLIX), and online news portals.
            </p>
          </div>

          {/* Search Box using DaisyUI input */}
          <div className="w-full lg:w-80 shrink-0">
            <label htmlFor="company-search" className="sr-only">
              Search companies or sectors
            </label>
            <div className="relative">
              <svg
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="company-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by company or sector..."
                className="input input-bordered w-full pl-10 pr-9 text-sm bg-gradient-to-b from-[#0E1830] to-[#080E1E] border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer z-10"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* DaisyUI Segmented Tabs Filter Bar */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter holdings by corporate group"
            className="tabs tabs-box flex flex-wrap items-center gap-1.5 p-1.5 bg-gradient-to-b from-[#111C38] to-[#0A1123] border border-white/10 rounded-lg w-fit shadow-inner"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id;
              return (
                <button
                  key={option.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveFilter(option.id)}
                  className={`tab h-9 px-3.5 text-xs sm:text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'tab-active bg-gradient-to-r from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white font-semibold shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {option.label}{' '}
                  <span
                    className={`font-mono tabular-nums ml-1 ${
                      isActive ? 'text-sky-100' : 'text-slate-400'
                    }`}
                  >
                    ({option.count})
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-slate-400 font-mono tabular-nums">
            Showing {String(totalVisible).padStart(2, '0')} of 33 entities
          </p>
        </div>

        {/* Corporate Groups List */}
        {filteredGroups.length > 0 ? (
          <div className="mt-12 space-y-16">
            {filteredGroups.map((group) => (
              <div key={group.id}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/15">
                  <div>
                    <div className="flex flex-wrap items-center gap-4">
                      {group.logo && (
                        <LogoFrame
                          key={group.logo}
                          src={group.logo}
                          alt={`${group.title} logo`}
                          className="w-14 h-14 sm:w-16 sm:h-16 p-2 shrink-0"
                          imgClassName="w-full h-full"
                        />
                      )}
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono tabular-nums text-sm font-semibold text-sky-400">
                          {group.code}.
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                          {group.title}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-slate-200">
                      {group.role}{' '}
                      <span aria-hidden="true" className="mx-1.5 text-slate-600">
                        ·
                      </span>{' '}
                      <span className="text-slate-400 font-normal">
                        {group.sectorFocus}
                      </span>
                    </p>
                    <div className="mt-2.5 space-y-1 text-xs text-slate-400">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>
                          <span className="text-slate-300 font-medium">Head Office:</span>{' '}
                          {group.headquarters}
                        </span>
                        {group.website && (
                          <>
                            <span aria-hidden="true" className="text-slate-600">·</span>
                            <a
                              href={group.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-sky-300 hover:underline"
                            >
                              <span>{group.website.replace('https://', '')}</span>
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                              </svg>
                            </a>
                          </>
                        )}
                      </div>
                      {group.corporateOffice && (
                        <p>
                          <span className="text-slate-300 font-medium">Corporate Office:</span>{' '}
                          {group.corporateOffice}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 max-w-md leading-relaxed">
                    {group.description}
                  </p>
                </div>

                {/* DaisyUI Cards Grid */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.companies.map((company) => (
                    <div
                      key={company.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCompany(company)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedCompany(company);
                        }
                      }}
                      className="card group relative overflow-hidden text-left p-6 bg-gradient-to-br from-[#121F3E] via-[#0D162C] to-[#080E1D] border border-white/10 hover:border-sky-400/70 rounded-xl card-3d-surface flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      />

                      <div className="w-full">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 group-hover:text-sky-300 transition-colors">
                              {company.index}
                            </span>
                            <h4 className="mt-2.5 text-base font-semibold text-white leading-snug">
                              {company.name}
                            </h4>
                          </div>
                          {company.logo ? (
                            <LogoFrame
                              key={company.logo}
                              src={company.logo}
                              alt={`${company.name} logo`}
                              darkBg={Boolean(company.logoDarkBg)}
                              className={`w-14 h-14 sm:w-16 sm:h-16 ${
                                company.logoFlush
                                  ? 'p-0'
                                  : company.logoZoom
                                    ? 'p-0.5'
                                    : 'p-2'
                              } shrink-0`}
                              imgClassName={`w-full h-full ${
                                company.logoZoom ? 'scale-125' : ''
                              }`}
                            />
                          ) : (
                            <svg
                              aria-hidden="true"
                              className="w-4 h-4 text-slate-500 group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0 mt-0.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M7 7h10v10" />
                            </svg>
                          )}
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                          {company.sector}
                        </p>
                        {company.office && (
                          <p className="mt-1.5 text-xs text-slate-300">
                            Office: {company.office}
                          </p>
                        )}
                        {(company.website || company.facebookUrl) && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                            {company.website && (
                              <a
                                href={company.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200 hover:underline"
                              >
                                <span>
                                  {company.website
                                    .replace(/^https?:\/\/(www\.)?/, '')
                                    .replace(/\/$/, '')}
                                </span>
                                <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                                </svg>
                              </a>
                            )}
                            {company.facebookUrl && (
                              <a
                                href={company.facebookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200 hover:underline"
                              >
                                <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M22 12.07C22 6.5 17.52 2 12 2S2 6.5 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.75 8.43-4.91 8.43-9.93z" />
                                </svg>
                                <span>Facebook Page</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="w-full mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                        <span>{company.role}</span>
                        <span className="font-semibold text-sky-300 group-hover:text-white transition-colors">
                          View brief
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card mt-12 p-12 bg-gradient-to-b from-[#111C38] to-[#0A1020] border border-white/10 rounded-xl card-3d-surface text-center">
            <p className="font-display text-xl font-medium text-white">
              No matching enterprises found
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Try clearing your filter or searching with a different keyword.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="btn border-none px-4 py-2 text-sm font-semibold text-white btn-accent-3d rounded-md whitespace-nowrap shrink-0"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DaisyUI Modal for Enterprise Brief */}
      {selectedCompany && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="company-modal-title"
          className="modal modal-open bg-[#04060D]/80 backdrop-blur-sm"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="modal-box p-0 max-w-lg bg-gradient-to-b from-[#111C38] to-[#080E1E] border border-white/15 rounded-xl shadow-[0_32px_80px_-15px_rgba(0,0,0,0.85)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#050811] via-[#0F1F44] to-[#1D3B7A] px-6 py-5 flex items-start justify-between gap-4 border-b border-sky-400/30">
              <div className="flex items-center gap-4">
                {selectedCompany.logo && (
                  <LogoFrame
                    key={selectedCompany.logo}
                    src={selectedCompany.logo}
                    alt={`${selectedCompany.name} logo`}
                    darkBg={Boolean(selectedCompany.logoDarkBg)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 ${
                      selectedCompany.logoFlush
                        ? 'p-0'
                        : selectedCompany.logoZoom
                          ? 'p-0.5'
                          : 'p-2.5'
                    } shrink-0`}
                    imgClassName={`w-full h-full ${
                      selectedCompany.logoZoom ? 'scale-125' : ''
                    }`}
                  />
                )}
                <div>
                  <p className="text-xs font-medium text-sky-300">
                    {selectedCompany.groupName}{' '}
                    <span aria-hidden="true" className="mx-1 text-slate-400">
                      ·
                    </span>{' '}
                    {selectedCompany.sector}
                  </p>
                  <h3
                    id="company-modal-title"
                    className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-white leading-snug"
                  >
                    {selectedCompany.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                aria-label="Close enterprise brief"
                className="btn btn-ghost btn-sm btn-square text-slate-300 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-5">
              <dl className="grid grid-cols-2 gap-4 pb-5 border-b border-white/10 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">Executive Office</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {selectedCompany.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">
                    {selectedCompany.office ? 'Office' : 'Jurisdiction'}
                  </dt>
                  <dd className="mt-1 font-semibold text-white">
                    {selectedCompany.office || selectedCompany.location}
                  </dd>
                </div>
              </dl>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Enterprise Mandate
                </h4>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {selectedCompany.summary}
                </p>
              </div>

              {selectedCompany.details && (
                <div className="pt-4 border-t border-white/10">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Registered Particulars
                  </h4>
                  <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 text-xs">
                    {selectedCompany.details.map((item) => (
                      <div
                        key={item.label}
                        className={item.fullWidth ? 'sm:col-span-2' : ''}
                      >
                        <dt className="text-slate-400">{item.label}</dt>
                        <dd
                          className={`mt-0.5 font-medium text-white leading-relaxed ${
                            item.mono ? 'font-mono tabular-nums text-sky-300' : ''
                          }`}
                        >
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="modal-action mt-2 flex flex-wrap items-center justify-end gap-3">
                {selectedCompany.website && (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm h-10 px-4 text-sm font-medium text-sky-300 hover:text-white border-sky-400/40 hover:border-sky-400 hover:bg-sky-500/15 rounded-md whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                  >
                    <span>Visit Website</span>
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                    </svg>
                  </a>
                )}
                {selectedCompany.facebookUrl && (
                  <a
                    href={selectedCompany.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm h-10 px-4 text-sm font-medium text-sky-300 hover:text-white border-sky-400/40 hover:border-sky-400 hover:bg-sky-500/15 rounded-md whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12.07C22 6.5 17.52 2 12 2S2 6.5 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.75 8.43-4.91 8.43-9.93z" />
                    </svg>
                    <span>Facebook Page</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCompany(null)}
                  className="btn btn-outline btn-sm h-10 px-4 text-sm font-medium text-slate-300 hover:text-white border-white/20 rounded-md whitespace-nowrap shrink-0"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const company = selectedCompany;
                    setSelectedCompany(null);
                    onSelectCompanyForInquiry(company);
                  }}
                  className="btn border-none btn-sm h-10 px-5 text-sm font-semibold text-white btn-accent-3d rounded-md whitespace-nowrap shrink-0"
                >
                  Inquire About Partnership
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
