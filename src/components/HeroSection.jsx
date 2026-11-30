import { useEffect, useMemo, useRef, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import LiquidButton from './LiquidButton';

const KPI_METRICS = [
  {
    value: '03',
    label: 'Corporate Groups',
    detail: 'Excellent Group · Lake Valley · Education',
  },
  {
    value: '19',
    label: 'Active Enterprises',
    detail: 'FMCG · Unani · Real Estate · Schools',
  },
  {
    value: '10',
    label: 'Civic & Chamber Roles',
    detail: 'BOPMA · DCCI · WHRO · Man for Man',
  },
  {
    value: '9,327+',
    label: 'Facebook Community',
    detail: '10,667+ talking about innovation & growth',
  },
];

const GRID_COLS = 4;
const GRID_ROWS = 4;

export default function HeroSection({ onExploreCompanies, onDirectContact }) {
  const portraitRef = useRef(null);
  const statPanelRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [hoveredTile, setHoveredTile] = useState(null);
  const [pointerTilt, setPointerTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [scrollBreak, setScrollBreak] = useState(0);

  // Precompute deterministic 3D fracture vectors for all 16 portrait tiles
  const portraitTiles = useMemo(() => {
    const items = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const index = r * GRID_COLS + c;
        const cx = c - (GRID_COLS - 1) / 2;
        const cy = r - (GRID_ROWS - 1) / 2;
        const seed = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
        const rand = seed - Math.floor(seed);
        items.push({
          id: index,
          row: r,
          col: c,
          dirX: cx * 78 + (rand - 0.5) * 42,
          dirY: cy * 68 + (rand - 0.5) * 38,
          dirZ: 90 + rand * 190,
          spinX: cy * -18 + (rand - 0.5) * 28,
          spinY: cx * 22 + (rand - 0.5) * 28,
          spinZ: (cx * cy) * 10 + (rand - 0.5) * 24,
        });
      }
    }
    return items;
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let current = 0;
    let target = 0;

    const readScroll = () => {
      const portraitEl = portraitRef.current;
      if (!portraitEl) return;
      const rect = portraitEl.getBoundingClientRect();
      // Keep the portrait completely whole while resting or entering viewport;
      // only begin fracturing once its top edge scrolls past the sticky navbar.
      const triggerTop = window.innerWidth >= 1024 ? -24 : 0;
      const travel = Math.max(280, rect.height * 0.85);
      const raw = (triggerTop - rect.top) / travel;
      target = Math.max(0, Math.min(1, raw));
    };

    const tick = () => {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.001) {
        current = target;
      }
      setScrollBreak(current);
      if (Math.abs(target - current) > 0.001) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      readScroll();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    readScroll();
    setScrollBreak(target);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handlePortraitMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setPointerTilt({
      rotateY: (x - 0.5) * 10,
      rotateX: (0.5 - y) * 8,
    });
  };

  const handlePortraitLeave = () => {
    setPointerTilt({ rotateX: 0, rotateY: 0 });
    setHoveredTile(null);
  };

  const handleStatMove = (e) => {
    const el = statPanelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    el.style.setProperty('--mx', `${x}%`);
    el.style.setProperty('--my', `${y}%`);
  };

  const copyOpacity = Math.max(0.22, 1 - scrollBreak * 0.8);
  const showSeamless = scrollBreak <= 0.025;

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-transparent text-white border-b border-white/10"
    >
      {/* Dimensional ambient crimson studio lighting */}
      <div
        aria-hidden="true"
        className="red-halo absolute -top-44 right-[-6%] w-[640px] h-[640px] opacity-65"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-16 lg:pt-10 lg:pb-24">
        {/* Executive Facebook Presence Strip */}
        <div className="mb-10 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
            Bangladesh <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span> Executive Dossier
          </p>

          <a
            href={EXECUTIVE_PROFILE.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-[#ff7887] transition-colors"
          >
            <span>Official Facebook Profile</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono tabular-nums text-[#ff465a]">
              {EXECUTIVE_PROFILE.facebookFollowers} Followers
            </span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
            </svg>
          </a>
        </div>

        {/* 2-Column Stretched Executive Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column with 3D Scroll Parallax Tilt */}
          <div
            className="lg:col-span-7 flex flex-col justify-between py-2 will-change-transform transition-opacity duration-150"
            style={{
              transform: `perspective(1400px) rotateX(${scrollBreak * 4}deg) rotateY(${scrollBreak * -6}deg) translate3d(${-scrollBreak * 28}px, ${-scrollBreak * 16}px, 0)`,
              opacity: copyOpacity,
            }}
          >
            <div>
              <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[#ff2a3b] uppercase">
                Conglomerate Chairman <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span> Managing Director &amp; CEO
              </p>

              <h1
                className="mt-4 font-display font-semibold tracking-tight leading-[1.04] bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent"
                style={{
                  fontSize: 'clamp(2.5rem, 4.5vw, 4.1rem)',
                  textWrap: 'balance',
                }}
              >
                {EXECUTIVE_PROFILE.name}
              </h1>

              <p className="mt-4 font-display italic text-lg sm:text-xl text-[#ff7887]">
                &ldquo;{EXECUTIVE_PROFILE.motto}&rdquo;
              </p>

              <div className="mt-5 h-1 w-24 bg-[#d81e2f] rounded-full shadow-[0_0_16px_rgba(255,30,56,0.6)]" />

              <p className="mt-6 text-lg sm:text-xl font-medium text-slate-100 leading-relaxed max-w-2xl">
                {EXECUTIVE_PROFILE.headline}
              </p>

              <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-2xl tracking-[0.005em]">
                {EXECUTIVE_PROFILE.bio}
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#ff465a]">
                    Excellent Group
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Managing Director &amp; CEO
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#ff465a]">
                    Lake Valley Group
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Chairman &amp; CEO
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#ff465a]">
                    Education &amp; Services
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Chairman &amp; Director
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <LiquidButton
                variant="primary"
                onClick={onExploreCompanies}
                className="px-7 h-13 text-xs sm:text-sm"
              >
                <span>Explore Companies</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </LiquidButton>

              <LiquidButton
                variant="secondary"
                onClick={onDirectContact}
                className="px-6 h-13 text-xs sm:text-sm"
              >
                <span>Direct Contact</span>
                <svg className="w-4 h-4 text-[#ff465a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7l10 10m0-6v6h-6" />
                </svg>
              </LiquidButton>
            </div>
          </div>

          {/* Right Column: 3D Fractured Portrait Tiles (Intact at rest, fractures in 3D when scrolled past) */}
          <div className="lg:col-span-5 flex items-center justify-center relative perspective-stage">
            <div
              aria-hidden="true"
              className="red-halo absolute inset-2 opacity-75"
            />

            <div
              ref={portraitRef}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              className="relative w-full max-w-[430px] aspect-[4/5] preserve-3d transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${pointerTilt.rotateX}deg) rotateY(${pointerTilt.rotateY}deg)`,
              }}
            >
              {/* Backing studio card frame that fades gently as tiles disperse */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[28px] glass-panel-static !border-[#ff465a]/35 transition-opacity duration-200"
                style={{ opacity: Math.max(0.08, 1 - scrollBreak * 1.15) }}
              />

              {/* Radial crimson studio backlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[28px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 34%, rgba(255,42,59,0.24) 0%, rgba(163,21,21,0.12) 45%, transparent 74%)',
                  opacity: Math.max(0.15, 1 - scrollBreak),
                }}
              />

              {!imgError ? (
                <div className="relative z-10 w-full h-full rounded-[28px] overflow-visible preserve-3d">
                  {showSeamless ? (
                    <div className="relative z-20 w-full h-full rounded-[28px] overflow-hidden pointer-events-none">
                      <img
                        src={EXECUTIVE_PROFILE.portraitPath}
                        alt="Portrait of Anwar Hossain Rana, Managing Director & CEO of Excellent Group and Chairman & CEO of Lake Valley Group"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-top scale-[1.08] origin-top select-none drop-shadow-[0_24px_35px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 grid grid-cols-4 grid-rows-4 preserve-3d scale-[1.08] origin-top"
                    >
                      {portraitTiles.map((tile) => {
                        const isHovered = hoveredTile === tile.id;
                        const liftZ = isHovered ? 24 : 0;
                        const tx = tile.dirX * scrollBreak;
                        const ty = tile.dirY * scrollBreak;
                        const tz = tile.dirZ * scrollBreak + liftZ;
                        const rx = tile.spinX * scrollBreak;
                        const ry = tile.spinY * scrollBreak;
                        const rz = tile.spinZ * scrollBreak;
                        const tileOpacity = Math.max(
                          0,
                          1 - Math.max(0, scrollBreak - 0.35) * 1.45
                        );

                        return (
                          <div
                            key={tile.id}
                            onMouseEnter={() => setHoveredTile(tile.id)}
                            className="relative overflow-hidden preserve-3d will-change-transform ring-1 ring-[#ff465a]/45 shadow-[0_14px_30px_rgba(0,0,0,0.75)] rounded-xl"
                            style={{
                              transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
                              opacity: tileOpacity,
                            }}
                          >
                            <img
                              src={EXECUTIVE_PROFILE.portraitPath}
                              alt=""
                              referrerPolicy="no-referrer"
                              draggable={false}
                              className="absolute max-w-none w-[400%] h-[400%] object-cover object-top select-none pointer-events-none"
                              style={{
                                left: `${-tile.col * 100}%`,
                                top: `${-tile.row * 100}%`,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-24 h-24 rounded-full border border-[#ff465a]/50 flex items-center justify-center font-display text-3xl font-semibold text-[#ff7887]">
                    AHR
                  </div>
                  <p className="mt-4 font-display text-xl text-white">
                    {EXECUTIVE_PROFILE.name}
                  </p>
                </div>
              )}

              {/* Bottom nameplate overlay synced with intact portrait */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 rounded-b-[28px] px-6 py-5 bg-gradient-to-t from-black/95 via-black/70 to-transparent transition-opacity duration-200"
                style={{
                  transform: 'translateZ(34px)',
                  opacity: Math.max(0, 1 - scrollBreak * 2.2),
                }}
              >
                <p className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
                  {EXECUTIVE_PROFILE.name}
                </p>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#ff7887]">
                  {EXECUTIVE_PROFILE.shortTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Dhaka, Bangladesh
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Cursor-Spotlight Liquid Glass Stats Panel */}
        <div
          ref={statPanelRef}
          onMouseMove={handleStatMove}
          className="stat-panel glass-panel-static relative mt-14 lg:mt-20 rounded-3xl overflow-hidden"
        >
          <span aria-hidden="true" className="stat-light" />
          <span aria-hidden="true" className="stat-rim" />

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {KPI_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="p-6 sm:p-8 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-white">
                    {metric.value}
                  </span>
                  <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-slate-200">
                    {metric.label}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {metric.detail}
                  </p>
                </div>
                <div className="w-12 h-1 bg-[#d81e2f] rounded-full shadow-[0_0_12px_rgba(255,30,56,0.55)]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
