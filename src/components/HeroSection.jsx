import { useEffect, useRef, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';

const KPI_METRICS = [
  {
    target: 5,
    padTwo: true,
    suffix: '',
    label: 'Business Groups',
    detail: 'Consumer Goods, Real Estate, Schools, Film & News',
  },
  {
    target: 24,
    padTwo: true,
    suffix: '',
    label: 'Total Companies',
    detail: 'Food, Health, Housing, Schools, EFLIX & News Portals',
  },
  {
    target: 11,
    padTwo: true,
    suffix: '',
    label: 'Leadership Roles',
    detail: 'Foundations, Business Chambers & Associations',
  },
  {
    target: 9327,
    padTwo: false,
    suffix: '+',
    label: 'Facebook Followers',
    detail: '10,667+ active interactions online',
  },
];

function formatMetricValue(value, metric) {
  const rounded = Math.round(value);
  const formatted = metric.padTwo
    ? String(rounded).padStart(2, '0')
    : rounded.toLocaleString('en-US');
  return `${formatted}${metric.suffix}`;
}

export default function HeroSection({ onExploreCompanies, onDirectContact }) {
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 35 });
  const [kpiValues, setKpiValues] = useState(() => KPI_METRICS.map(() => 0));
  const kpiRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setKpiValues(KPI_METRICS.map((m) => m.target));
      hasAnimatedRef.current = true;
      return;
    }

    let rafId = 0;

    const startCountUp = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setKpiValues(KPI_METRICS.map((m) => m.target * eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setKpiValues(KPI_METRICS.map((m) => m.target));
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const node = kpiRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      startCountUp();
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePortraitMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 9;
    setTilt({
      rotateX,
      rotateY,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
    });
  };

  const handlePortraitLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 35 });
  };

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-gradient-to-br from-[#04070E] via-[#09152E] to-[#0E2046] text-white border-b border-white/10"
    >
      {/* Dimensional ambient studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 right-[-8%] w-[700px] h-[700px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.28) 0%, rgba(29,78,216,0.22) 45%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-[-8%] w-[580px] h-[580px] rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(14,165,233,0.18) 0%, rgba(30,58,138,0.24) 48%, transparent 74%)',
        }}
      />

      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-14 lg:pt-12 lg:pb-20">
        {/* Executive Facebook Presence Strip */}
        <div className="mb-10 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
            {EXECUTIVE_PROFILE.country} <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span> Blood Group: <span className="font-mono tabular-nums text-sky-300">{EXECUTIVE_PROFILE.bloodGroup}</span> <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span> Executive Dossier
          </p>

          <a
            href={EXECUTIVE_PROFILE.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-sky-300 transition-colors"
          >
            <span>Official Facebook Profile</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono tabular-nums text-sky-300">
              {EXECUTIVE_PROFILE.facebookFollowers} Followers
            </span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
            </svg>
          </a>
        </div>

        {/* 2-Column Stretched Executive Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-sky-400 uppercase">
                Conglomerate Chairman <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span> Managing Director &amp; CEO
              </p>

              <h1
                className="mt-5 font-display font-semibold tracking-tight leading-[1.08] bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent"
                style={{
                  fontSize: 'clamp(2.5rem, 4.4vw, 4rem)',
                  textWrap: 'balance',
                }}
              >
                {EXECUTIVE_PROFILE.name}
              </h1>

              <p className="mt-4 font-display italic text-lg sm:text-xl text-sky-300">
                &ldquo;{EXECUTIVE_PROFILE.motto}&rdquo;
              </p>

              <div className="mt-5 h-[2px] w-24 bg-gradient-to-r from-[#3B82F6] via-[#93C5FD] to-transparent" />

              <p className="mt-6 text-lg sm:text-xl font-medium text-slate-100 leading-relaxed max-w-2xl">
                {EXECUTIVE_PROFILE.headline}
              </p>

              <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-2xl tracking-[0.005em]">
                {EXECUTIVE_PROFILE.bio}
              </p>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5 pt-6 border-t border-white/10">
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    Excellent Group
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Managing Director &amp; CEO
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    Lake Valley Group
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Chairman &amp; CEO
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    Institutes
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Chairman &amp; Director
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    Media &amp; Film (EFLIX)
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Producer-Distributors
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    Online Portal
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Editor &amp; Publisher
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCompanies}
                className="btn border-none inline-flex items-center gap-2.5 px-6 h-12 text-sm font-semibold text-white btn-accent-3d rounded-md whitespace-nowrap shrink-0"
              >
                <span>Explore Companies</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onDirectContact}
                className="btn btn-outline inline-flex items-center gap-2 px-5 h-12 text-sm font-medium text-slate-200 hover:text-white bg-gradient-to-r from-white/[0.06] to-white/[0.02] hover:from-white/[0.12] hover:to-white/[0.05] border-white/20 hover:border-sky-400/70 rounded-md whitespace-nowrap shrink-0"
              >
                <span>Direct Contact</span>
                <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7l10 10m0-6v6h-6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Architectural Portrait Stage */}
          <div className="lg:col-span-5 flex perspective-stage">
            <div
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              className="card relative w-full min-h-[410px] sm:min-h-[470px] lg:min-h-full rounded-xl overflow-hidden bg-gradient-to-b from-[#173068] via-[#0C1836] to-[#04070E] border border-sky-400/35 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)] flex flex-col justify-end preserve-3d transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(96, 165, 250, 0.28) 0%, rgba(30, 64, 175, 0.24) 42%, rgba(4, 7, 14, 0.94) 100%)`,
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[56%] w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-sky-400/30 bg-gradient-to-b from-sky-400/15 via-blue-700/10 to-transparent"
                style={{ transform: 'translate3d(-50%, -56%, 10px)' }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 right-4 bottom-4 border border-white/15 rounded-lg"
                style={{ transform: 'translateZ(14px)' }}
              />

              {!imgError ? (
                <div
                  className="relative z-10 flex items-end justify-center pt-8 px-4 h-full"
                  style={{ transform: 'translateZ(28px)' }}
                >
                  <img
                    src={EXECUTIVE_PROFILE.portraitPath}
                    alt="Portrait of Anwar Hossain Rana, Managing Director & CEO of Excellent Group and Chairman & CEO of Lake Valley Group"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full max-w-[400px] lg:max-w-full max-h-[500px] object-contain object-bottom select-none drop-shadow-[0_24px_35px_rgba(0,0,0,0.65)]"
                  />
                </div>
              ) : (
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-24 h-24 rounded-full border border-sky-400/50 flex items-center justify-center font-display text-3xl font-semibold text-sky-300">
                    AHR
                  </div>
                  <p className="mt-4 font-display text-xl text-white">
                    {EXECUTIVE_PROFILE.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    {EXECUTIVE_PROFILE.shortTitle}
                  </p>
                </div>
              )}

              <div
                className="relative z-20 px-6 py-5 bg-gradient-to-t from-[#03050B] via-[#070D1C]/95 to-[#070D1C]/65 backdrop-blur-xs border-t border-sky-400/25"
                style={{ transform: 'translateZ(36px)' }}
              >
                <p className="font-display text-lg font-semibold text-white tracking-tight">
                  {EXECUTIVE_PROFILE.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  {EXECUTIVE_PROFILE.shortTitle} <span aria-hidden="true" className="mx-1 text-sky-400">·</span> Dhaka, Bangladesh <span aria-hidden="true" className="mx-1 text-sky-400">·</span> Blood Group: <span className="font-mono tabular-nums text-sky-300">{EXECUTIVE_PROFILE.bloodGroup}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column DaisyUI Stats / KPI Strip */}
        <div
          ref={kpiRef}
          className="mt-12 lg:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {KPI_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="stat p-5 rounded-xl bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-[#172B59]/45 border border-white/10 border-t-white/20 card-3d-surface"
            >
              <div className="flex items-baseline gap-3">
                <span className="stat-value font-mono tabular-nums text-3xl sm:text-4xl font-semibold bg-gradient-to-b from-white via-sky-200 to-blue-400 bg-clip-text text-transparent">
                  {formatMetricValue(kpiValues[idx], metric)}
                </span>
                <span className="text-sm font-semibold text-white">
                  {metric.label}
                </span>
              </div>
              <p className="stat-desc mt-1.5 text-xs text-slate-300 whitespace-normal">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
