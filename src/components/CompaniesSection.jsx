import { useEffect, useMemo, useRef, useState } from 'react';
import { CORPORATE_GROUPS } from '../data/portfolioData';
import LiquidButton from './LiquidButton';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Holdings', count: 19 },
  { id: 'excellent', label: 'Excellent Group', count: 8 },
  { id: 'lake-valley', label: 'Lake Valley Group', count: 6 },
  { id: 'education-services', label: 'Education & Services', count: 5 },
];

export default function CompaniesSection({ onSelectCompanyForInquiry }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);

  const stageRef = useRef(null);
  const touchStartRef = useRef(null);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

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
            company.groupName.toLowerCase().includes(query)
        ),
      }))
      .filter((group) => group.companies.length > 0);
  }, [activeFilter, searchQuery]);

  const flatCompanies = useMemo(
    () =>
      filteredGroups.flatMap((group) =>
        group.companies.map((company) => ({
          ...company,
          groupCode: group.code,
        }))
      ),
    [filteredGroups]
  );

  const totalVisible = flatCompanies.length;
  const isMobile = viewportWidth < 768;

  // Sticky 3D orbital carousel scroll damping (smooth lerp across mobile & desktop)
  useEffect(() => {
    if (reducedMotion || totalVisible === 0) return;

    let rafId = 0;
    let current = 0;
    let target = 0;

    const computeTarget = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      target =
        scrollable > 0
          ? Math.max(0, Math.min(1, -rect.top / scrollable))
          : 0;
    };

    const tick = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0008) {
        current = target;
      }
      setScrollRatio(current);
      if (Math.abs(target - current) > 0.0008) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    setScrollRatio(target);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, totalVisible]);

  const activeOrbitIndex = useMemo(() => {
    if (totalVisible <= 1) return 0;
    return Math.round(scrollRatio * (totalVisible - 1));
  }, [scrollRatio, totalVisible]);

  const scrollToOrbitCard = (targetIdx) => {
    const el = stageRef.current;
    if (!el || totalVisible <= 1) return;
    const clamped = Math.max(0, Math.min(totalVisible - 1, targetIdx));
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const targetY = sectionTop + (clamped / (totalVisible - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleOrbitTouchStart = (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleOrbitTouchEnd = (e) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      scrollToOrbitCard(activeOrbitIndex + (dx < 0 ? 1 : -1));
    }
  };

  return (
    <section
      id="companies"
      className="relative bg-transparent text-slate-100 border-b border-white/10"
    >
      {/* Top Section Header & Filter Controls */}
      <div className="relative pt-20 lg:pt-28 pb-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div
          aria-hidden="true"
          className="red-halo absolute top-12 right-[-10%] w-[560px] h-[560px] opacity-35"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#ff2a3b]">
              01. Corporate Portfolio &amp; Holdings
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Nineteen Enterprises Across Three Flagship Groups
            </h2>
            <div className="mt-4 h-1 w-20 bg-[#d81e2f] rounded-full" />
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              From consumer goods, Unani pharmaceuticals, and e-commerce distribution to planned urban townships, eco-resorts, and international academies.
            </p>
          </div>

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
                className="input glass-input w-full pl-10 pr-9 text-sm text-white placeholder:text-slate-500 focus:outline-none rounded-xl"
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
        <div className="relative mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter holdings by corporate group"
            className="tabs tabs-box glass-panel-static flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl w-fit"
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
                  className={`tab h-9 px-4 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'tab-active glass-red text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {option.label}{' '}
                  <span
                    className={`font-mono tabular-nums ml-1 ${
                      isActive ? 'text-rose-100' : 'text-slate-400'
                    }`}
                  >
                    ({option.count})
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-slate-400 font-mono tabular-nums">
            Showing {String(totalVisible).padStart(2, '0')} of 19 entities
          </p>
        </div>
      </div>

      {/* 3D Scroll-Driven Orbital Carousel Stage (Mobile + Desktop responsive) */}
      {!reducedMotion && totalVisible > 1 && (
        <div
          ref={stageRef}
          className="relative w-full"
          style={{ height: isMobile ? '195vh' : '240vh' }}
        >
          <div className="sticky top-16 h-[calc(100svh-4rem)] w-full overflow-hidden flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6">
            <div
              aria-hidden="true"
              className="red-halo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[700px] h-[340px] sm:h-[420px] opacity-55"
            />

            {/* Meaningful Executive Spotlight Header */}
            <div className="relative z-20 max-w-7xl w-full mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff465a]">
                Flagship Ventures Spotlight
              </p>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                Key operating companies driving consumer manufacturing, Unani healthcare, planned townships, and education under Anwar Hossain Rana.
              </p>
            </div>

            {/* 3D Curved Card Orbit Stage */}
            <div
              onTouchStart={handleOrbitTouchStart}
              onTouchEnd={handleOrbitTouchEnd}
              className="relative z-10 flex-1 w-full max-w-7xl mx-auto flex items-center justify-center touch-pan-y"
              style={{ perspective: isMobile ? '1000px' : '1400px', transformStyle: 'preserve-3d' }}
            >
              {flatCompanies.map((company, idx) => {
                const centerIndex = scrollRatio * (totalVisible - 1);
                const offset = idx - centerIndex;
                const absOffset = Math.abs(offset);

                if (absOffset > (isMobile ? 2.4 : 4.2)) return null;

                const angleRad = offset * (isMobile ? 0.56 : 0.44);
                const radiusX = isMobile ? Math.min(240, viewportWidth * 0.62) : 560;
                const radiusZ = isMobile ? 250 : 420;
                const translateX = Math.sin(angleRad) * radiusX;
                const translateZ = (Math.cos(angleRad) - 1) * radiusZ;
                const translateY = Math.pow(absOffset, 1.35) * (isMobile ? 8 : 10);
                const rotateY = -angleRad * (180 / Math.PI) * (isMobile ? 0.55 : 0.68);
                const rotateZ = Math.sin(angleRad) * (isMobile ? 2.5 : 3.5);
                const scale = Math.max(0.68, (isMobile ? 1.0 : 1.05) - absOffset * 0.12);
                const opacity = Math.max(0, Math.min(1, 1.15 - absOffset * (isMobile ? 0.42 : 0.28)));
                const isCenter = absOffset < 0.45;

                return (
                  <button
                    key={`orbit-${company.id}`}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        setSelectedCompany(company);
                      } else {
                        scrollToOrbitCard(idx);
                      }
                    }}
                    className={`absolute w-[min(295px,82vw)] sm:w-[340px] lg:w-[370px] h-[275px] sm:h-[300px] text-left p-5 sm:p-7 rounded-3xl flex flex-col justify-between cursor-pointer will-change-transform !transition-[border-color,box-shadow,background] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff465a] ${
                      isCenter
                        ? 'glass-panel-static border border-[#ff465a]/65 shadow-[0_26px_70px_-14px_rgba(255,30,56,0.52)]'
                        : 'glass-panel-card'
                    }`}
                    style={{
                      transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                      opacity,
                      zIndex: Math.round(100 - absOffset * 10),
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono tabular-nums text-xs font-bold text-[#ff465a]">
                          {company.groupCode}.{company.index}
                        </span>
                        <span className="text-xs text-slate-400 truncate">
                          {company.groupName}
                        </span>
                      </div>

                      <h3 className="mt-3 sm:mt-4 font-display text-lg sm:text-xl lg:text-2xl font-semibold text-white leading-snug">
                        {company.name}
                      </h3>

                      <p className="mt-1.5 sm:mt-2 text-xs font-medium text-[#ff7887]">
                        {company.sector}
                      </p>

                      <p className="mt-2.5 sm:mt-3 text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {company.summary}
                      </p>
                    </div>

                    <div className="pt-3 sm:pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="text-slate-400 truncate pr-2">{company.role}</span>
                      <span className="font-semibold text-white whitespace-nowrap shrink-0">
                        {isCenter ? 'Open Brief →' : 'Focus Card'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Orbital Navigation Controls */}
            <div className="relative z-20 max-w-xl w-full mx-auto flex items-center justify-between gap-4">
              <LiquidButton
                variant="secondary"
                onClick={() => scrollToOrbitCard(activeOrbitIndex - 1)}
                disabled={activeOrbitIndex <= 0}
                className="h-10 px-5 text-xs"
              >
                ← Prev
              </LiquidButton>

              <p className="font-mono tabular-nums text-xs text-slate-300">
                {String(activeOrbitIndex + 1).padStart(2, '0')} /{' '}
                {String(totalVisible).padStart(2, '0')}
              </p>

              <LiquidButton
                variant="secondary"
                onClick={() => scrollToOrbitCard(activeOrbitIndex + 1)}
                disabled={activeOrbitIndex >= totalVisible - 1}
                className="h-10 px-5 text-xs"
              >
                Next →
              </LiquidButton>
            </div>
          </div>
        </div>
      )}

      {/* Complete Categorized 3D Liquid Glass Grid */}
      <div
        className="relative max-w-7xl mx-auto px-5 sm:px-8 pb-20 lg:pb-28 pt-8"
      >
        {filteredGroups.length > 0 ? (
          <div className="space-y-16">
            {filteredGroups.map((group) => (
              <div key={group.id}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/15">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#ff465a]">
                        {group.code}.
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                        {group.title}
                      </h3>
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
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>Head Office: {group.headquarters}</span>
                      {group.website && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <a
                            href={group.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#ff7887] hover:underline"
                          >
                            <span>{group.website.replace('https://', '')}</span>
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                            </svg>
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 max-w-md leading-relaxed">
                    {group.description}
                  </p>
                </div>

                <div className="mt-6 grid-blur grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.companies.map((company) => (
                    <button
                      key={company.id}
                      type="button"
                      onClick={() => setSelectedCompany(company)}
                      className="card group relative text-left p-6 glass-grid-card rounded-2xl flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff465a]"
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 group-hover:text-[#ff7887] transition-colors">
                            {group.code}.{company.index}
                          </span>
                          <svg
                            aria-hidden="true"
                            className="w-4 h-4 text-slate-500 group-hover:text-[#ff7887] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M7 7h10v10" />
                          </svg>
                        </div>

                        <h4 className="mt-3 text-base font-semibold text-white leading-snug">
                          {company.name}
                        </h4>

                        <p className="mt-2 text-xs text-slate-400">
                          {company.sector}
                        </p>
                      </div>

                      <div className="w-full mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                        <span>{company.role}</span>
                        <span className="font-semibold text-[#ff7887] group-hover:text-white transition-colors">
                          View brief
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card mt-6 p-12 glass-panel-static rounded-2xl text-center">
            <p className="font-display text-xl font-medium text-white">
              No matching enterprises found
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Try clearing your filter or searching with a different keyword.
            </p>
            <div className="mt-5">
              <LiquidButton
                variant="primary"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="px-6 h-11 text-xs"
              >
                Reset Filters
              </LiquidButton>
            </div>
          </div>
        )}
      </div>

      {/* DaisyUI Liquid Glass Modal for Enterprise Brief */}
      {selectedCompany && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="company-modal-title"
          className="modal modal-open bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="modal-box p-0 max-w-lg glass-panel-static rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#09080a] via-[#1c0a0e] to-[#2e0e14] px-6 py-5 flex items-start justify-between gap-4 border-b border-[#ff465a]/30">
              <div>
                <p className="text-xs font-medium text-[#ff7887]">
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
                  <dt className="text-xs text-slate-400">Jurisdiction</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {selectedCompany.location}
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

              <div className="modal-action mt-2 flex flex-wrap items-center justify-end gap-3">
                <LiquidButton
                  variant="secondary"
                  onClick={() => setSelectedCompany(null)}
                  className="h-10 px-5 text-xs"
                >
                  Close
                </LiquidButton>
                <LiquidButton
                  variant="primary"
                  onClick={() => {
                    const company = selectedCompany;
                    setSelectedCompany(null);
                    onSelectCompanyForInquiry(company);
                  }}
                  className="h-10 px-5 text-xs"
                >
                  Inquire About Partnership
                </LiquidButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
