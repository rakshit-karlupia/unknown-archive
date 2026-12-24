import { BadgeCheck, Compass, LogOut, Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Case Files' },
  { to: '/categories', label: 'Divisions' },
  { to: '/map', label: 'Global Map' },
  { to: '/investigation-room', label: 'Investigation Room' },
  { to: '/library', label: 'Library' },
  { to: '/about', label: 'About' },
];

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { investigator, isGuest, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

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
    <header className="sticky top-0 z-40 border-b border-[#EFE4CE]/10 bg-[#07070B]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3 text-[#F3EDE0] hover:opacity-95 transition-opacity"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded border border-[#A3E635]/40 bg-[#151124] shadow-[2px_3px_0px_rgba(0,0,0,0.65)] transition-transform group-hover:-rotate-6">
            <Compass className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-display-weird text-sm font-bold tracking-[0.14em] text-[#F3EDE0]">
              THE UNKNOWN ARCHIVE
            </span>
            <span className="font-typewriter hidden sm:flex items-center gap-1.5 text-[9px] tracking-[0.18em] uppercase text-[#E68A3C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" aria-hidden="true" />
              Basement Society // File Index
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
                    ? 'text-[#A3E635]'
                    : 'text-[#9DA3B4] hover:text-[#EFE4CE]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#A3E635]" />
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
            className="inline-flex items-center gap-2 rounded border border-[#EFE4CE]/15 bg-[#11101A] px-3 py-1.5 text-sm text-[#EFE4CE] transition-all duration-300 hover:border-[#A3E635]/50 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
            <span className="hidden sm:inline text-xs text-[#9DA3B4]">Search</span>
            <kbd className="font-mono-archive hidden md:inline-block rounded border border-white/10 bg-[#07070B] px-1.5 py-0.5 text-[10px] text-[#686E82]">
              Ctrl K
            </kbd>
          </button>

          {investigator ? (
            <div className="hidden sm:flex items-center gap-2">
              <span
                title={`Badge ID: ${investigator.investigatorId}`}
                className="font-typewriter inline-flex items-center gap-1.5 rounded border border-[#A3E635]/40 bg-[#121C14] px-2.5 py-1.5 text-[11px] font-bold text-[#BEF264]"
              >
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{investigator.username}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center rounded border border-[#EFE4CE]/15 bg-[#11101A] p-1.5 text-[#9DA3B4] transition-colors hover:border-[#D9534F]/50 hover:text-[#FCA5A5]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <>
              {isGuest && (
                <span className="font-typewriter hidden xl:inline-flex items-center rounded border border-dashed border-[#E68A3C]/40 bg-[#11101A] px-2 py-1 text-[10px] uppercase tracking-wider text-[#E68A3C]">
                  Guest
                </span>
              )}
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center rounded border border-[#EFE4CE]/15 bg-[#11101A] px-3 py-1.5 text-xs font-medium text-[#EFE4CE] transition-all duration-300 hover:border-[#A3E635]/45 hover:text-[#A3E635]"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="hidden md:inline-flex items-center rounded border border-[#A3E635]/50 bg-[#A3E635]/15 px-3 py-1.5 text-xs font-bold text-[#BEF264] transition-all duration-300 hover:bg-[#A3E635]/25"
              >
                Join
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden items-center justify-center rounded border border-[#EFE4CE]/15 bg-[#11101A] p-2 text-white hover:border-[#A3E635]/50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-[#EFE4CE]/10 bg-[#0B0A12] px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `block rounded px-4 py-2.5 text-sm font-medium transition-colors duration-300 ${
                  isActive
                    ? 'border-l-2 border-[#A3E635] bg-[#161423] text-[#BEF264]'
                    : 'text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="mt-2 border-t border-[#EFE4CE]/10 pt-3">
            {investigator ? (
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold text-[#BEF264]">
                  <BadgeCheck className="h-4 w-4" />
                  {investigator.username} ({investigator.investigatorId})
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded border border-white/10 bg-[#11101A] px-3 py-1.5 text-xs text-[#FCA5A5]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  className="rounded border border-[#EFE4CE]/15 bg-[#11101A] px-3 py-2 text-center text-xs font-medium text-[#EFE4CE]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded border border-[#A3E635]/45 bg-[#A3E635]/15 px-3 py-2 text-center text-xs font-bold text-[#BEF264]"
                >
                  Join Club
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
