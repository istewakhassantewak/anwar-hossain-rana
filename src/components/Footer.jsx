import { EXECUTIVE_PROFILE } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#050507]/75 backdrop-blur-md text-slate-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-base font-semibold text-white">
            {EXECUTIVE_PROFILE.name}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Managing Director &amp; CEO, Excellent Group{' '}
            <span aria-hidden="true" className="mx-1 text-slate-600">
              ·
            </span>{' '}
            Chairman &amp; CEO, Lake Valley Group
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300"
        >
          <a href="#overview" className="hover:text-[#ff465a] transition-colors">
            Overview
          </a>
          <a href="#companies" className="hover:text-[#ff465a] transition-colors">
            Companies
          </a>
          <a href="#leadership" className="hover:text-[#ff465a] transition-colors">
            Leadership
          </a>
          <a href="#contact" className="hover:text-[#ff465a] transition-colors">
            Contact
          </a>
          <a
            href={EXECUTIVE_PROFILE.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ff465a] transition-colors"
          >
            Facebook
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} {EXECUTIVE_PROFILE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
