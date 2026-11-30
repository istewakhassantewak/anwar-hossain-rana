import { useEffect, useRef, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import LiquidButton from './LiquidButton';

const NAV_LINKS = [
  { id: 'overview', label: 'Overview', href: '#overview' },
  { id: 'companies', label: 'Companies', href: '#companies' },
  { id: 'leadership', label: 'Leadership', href: '#leadership' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export default function Navbar({ onScheduleClick }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  const lockUntilRef = useRef(0);

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      if (Date.now() < lockUntilRef.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 36;

      if (atBottom) {
        setActiveSection('contact');
        return;
      }

      const triggerLine = 150;
      let currentId = NAV_LINKS[0].id;

      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerLine) {
          currentId = item.id;
        }
      }

      setActiveSection(currentId);
    };

    const handleScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  const handleLinkClick = (sectionId) => {
    lockUntilRef.current = Date.now() + 750;
    setActiveSection(sectionId);
    setMobileOpen(false);
  };

  const handlePrimaryAction = () => {
    lockUntilRef.current = Date.now() + 750;
    setActiveSection('contact');
    setMobileOpen(false);
    onScheduleClick();
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="glass-nav pointer-events-auto max-w-7xl mx-auto rounded-2xl px-4 sm:px-7 min-h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark with rounded executive portrait */}
        <a
          href="#overview"
          onClick={() => handleLinkClick('overview')}
          className="inline-flex items-center gap-3 group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff465a]"
        >
          <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 bg-gradient-to-b from-[#2b1015] via-[#14080b] to-[#050507] ring-1 ring-[#ff465a]/60 group-hover:ring-[#ff7887] shadow-[0_0_16px_rgba(255,30,56,0.34)] transition-all duration-200 flex items-center justify-center">
            {!avatarError ? (
              <img
                src={EXECUTIVE_PROFILE.portraitPath}
                alt={EXECUTIVE_PROFILE.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover object-top scale-[1.8] origin-[34%_8%] select-none"
              />
            ) : (
              <span className="font-display text-xs font-semibold text-[#ff7887]">
                AHR
              </span>
            )}
          </span>
          <span className="font-display text-base sm:text-xl font-semibold tracking-tight text-white group-hover:text-rose-100 transition-colors">
            {EXECUTIVE_PROFILE.name}
          </span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleLinkClick(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1.5 transition-colors duration-200 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:bg-[#ff2a3b] after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff465a] ${
                  isActive
                    ? 'text-white font-semibold after:w-full after:h-[2px] after:shadow-[0_0_10px_rgba(255,42,59,0.85)]'
                    : 'text-slate-400 hover:text-white after:w-0 hover:after:w-full after:h-[1.5px]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <LiquidButton
            variant="primary"
            liquidGL={false}
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex px-5 h-9.5 text-[11px]"
          >
            Schedule Meeting
          </LiquidButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="btn btn-ghost btn-square btn-sm md:hidden text-slate-200 hover:bg-white/10"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden pointer-events-auto glass-panel-static max-w-7xl mx-auto mt-2 rounded-2xl px-4 py-4 space-y-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleLinkClick(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`block py-2.5 px-3.5 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'font-semibold text-white bg-[#d81e2f]/20 ring-1 ring-[#ff465a]/40'
                    : 'font-medium text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-3">
            <LiquidButton
              variant="primary"
              liquidGL={false}
              onClick={handlePrimaryAction}
              className="w-full h-11 px-4 text-xs"
            >
              Schedule Meeting
            </LiquidButton>
          </div>
        </div>
      )}
    </header>
  );
}
