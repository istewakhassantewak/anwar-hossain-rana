import { useEffect, useRef, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';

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
    lockUntilRef.current = Date.now() + 700;
    setActiveSection(sectionId);
    setMobileOpen(false);
  };

  const handlePrimaryAction = () => {
    lockUntilRef.current = Date.now() + 700;
    setActiveSection('contact');
    setMobileOpen(false);
    onScheduleClick();
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#04070F]/95 via-[#091329]/95 to-[#0D1B3B]/95 backdrop-blur-md border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.55)]">
      <div className="navbar max-w-7xl mx-auto px-5 sm:px-8 min-h-16 justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark with rounded executive portrait */}
        <a
          href="#overview"
          onClick={() => handleLinkClick('overview')}
          className="inline-flex items-center gap-3 group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 bg-gradient-to-b from-[#1A397A] via-[#0E2048] to-[#050A17] ring-1 ring-sky-400/55 group-hover:ring-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.28)] transition-all duration-200 flex items-center justify-center">
            {!avatarError ? (
              <img
                src={EXECUTIVE_PROFILE.portraitPath}
                alt={EXECUTIVE_PROFILE.name}
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover object-top scale-[1.8] origin-[34%_8%] select-none"
              />
            ) : (
              <span className="font-display text-xs font-semibold text-sky-300">
                AHR
              </span>
            )}
          </span>
          <span className="font-display text-base sm:text-xl font-semibold tracking-tight text-white group-hover:text-sky-100 transition-colors">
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
                className={`relative py-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:bg-gradient-to-r after:from-sky-400 after:to-blue-500 after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 ${
                  isActive
                    ? 'text-sky-300 font-semibold after:w-full after:h-[2px] after:shadow-[0_0_10px_rgba(56,189,248,0.7)]'
                    : 'text-slate-300 hover:text-white after:w-0 hover:after:w-full after:h-[1.5px]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="btn btn-sm border-none hidden sm:inline-flex items-center justify-center px-4 h-9 text-xs font-semibold tracking-wide text-white btn-accent-3d rounded-md whitespace-nowrap shrink-0"
          >
            Schedule Meeting
          </button>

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
        <div className="md:hidden bg-gradient-to-b from-[#070B16] to-[#0B142B] border-t border-white/10 px-5 py-4 space-y-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleLinkClick(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`block py-2.5 pl-3 rounded-r-md text-sm transition-colors border-l-2 ${
                  isActive
                    ? 'font-semibold text-sky-300 border-sky-400 bg-sky-500/10'
                    : 'font-medium text-slate-200 hover:text-sky-300 border-transparent'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-3">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="btn border-none w-full py-2.5 px-4 text-sm font-semibold text-white btn-accent-3d rounded-md"
            >
              Schedule Meeting
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
