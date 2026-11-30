import { useState } from 'react';

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Companies', href: '#companies' },
  { label: 'Leadership', href: '#leadership' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onScheduleClick }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    onScheduleClick();
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#04070F]/95 via-[#091329]/95 to-[#0D1B3B]/95 backdrop-blur-md border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.55)]">
      <div className="navbar max-w-7xl mx-auto px-5 sm:px-8 min-h-16 justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#overview"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          Anwar Hossain Rana
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-gradient-to-r after:from-sky-400 after:to-blue-500 hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
            >
              {link.label}
            </a>
          ))}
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
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className="block py-2.5 text-sm font-medium text-slate-200 hover:text-sky-300 border-b border-white/5 last:border-none"
            >
              {link.label}
            </a>
          ))}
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
