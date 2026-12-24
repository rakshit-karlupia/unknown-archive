import { Compass, Menu, Search, Shield, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/map', label: 'Global Map' },
  { to: '/investigation-room', label: 'Investigation Room' },
  { to: '/library', label: 'Library' },
  { to: '/about', label: 'About' },
];

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenSearch]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#040508]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 text-[#ECEEF2] hover:opacity-90 transition-opacity duration-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C9A66B]/30 bg-[#0A0B10]">
            <Compass className="h-4 w-4 text-[#C9A66B]" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-ui text-sm font-semibold tracking-[0.2em] text-[#ECEEF2]">
              THE UNKNOWN ARCHIVE
            </span>
            <span className="font-mono-archive hidden sm:flex items-center gap-1.5 text-[9px] tracking-[0.18em] uppercase text-[#8E96A8]">
              <Shield className="h-2.5 w-2.5 text-[#C9A66B]" aria-hidden="true" />
              Declassified Inquiry Index
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative px-3 py-2 text-xs font-medium tracking-wide transition-colors duration-300 ${
                  isActive
                    ? 'text-[#DFBE7D]'
                    : 'text-[#8E96A8] hover:text-[#ECEEF2]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute inset-x-3 bottom-0.5 h-[1px] bg-[#C9A66B]/80" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search mysteries and research library"
            className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#0A0B10] px-3 py-1.5 text-sm text-[#CFD5E0] transition-all duration-300 hover:border-[#C9A66B]/40 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-[#C9A66B]" aria-hidden="true" />
            <span className="hidden sm:inline text-xs text-[#8E96A8]">Search</span>
            <kbd className="font-mono-archive hidden md:inline-block rounded border border-white/10 bg-[#040508] px-1.5 py-0.5 text-[10px] text-[#586070]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden items-center justify-center rounded-md border border-white/[0.08] bg-[#0A0B10] p-2 text-white hover:border-[#C9A66B]/40 transition-colors duration-300"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-white/[0.06] bg-[#07080C] px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `block rounded-md px-4 py-2.5 text-sm font-medium transition-colors duration-300 ${
                  isActive
                    ? 'border-l-2 border-[#C9A66B] bg-[#0F1118] text-[#DFBE7D]'
                    : 'text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
