import {
  Compass,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  Shield,
  Sparkles,
  Ticket,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const pillNavClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-md shadow-cyan-500/25'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
      isActive
        ? 'bg-gradient-to-r from-cyan-400/20 to-teal-400/15 text-cyan-300 border border-cyan-400/30'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#060B19] text-slate-100 flex flex-col">
      {/* Ambient Midnight Navy Atmospheric Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-44 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-amber-500/8 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-teal-500/8 blur-[120px]" />
      </div>

      {/* Sticky Top Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060B19]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link to={isAdmin ? '/admin' : '/events'} className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display block text-lg font-bold tracking-tight text-white">
                StagePass
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-cyan-300/80">
                Live Tickets
              </span>
            </div>
          </Link>

          {/* Desktop Center Pill Navigation */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#0D162C]/90 p-1 lg:flex"
            aria-label="Primary navigation"
          >
            <NavLink to="/events" className={pillNavClass}>
              <Compass className="h-4 w-4" />
              <span>Discover</span>
            </NavLink>
            <NavLink to="/bookings" className={pillNavClass}>
              <Ticket className="h-4 w-4" />
              <span>My Bookings</span>
            </NavLink>
            {isAdmin && (
              <>
                <NavLink to="/admin" end className={pillNavClass}>
                  <LayoutGrid className="h-4 w-4" />
                  <span>Admin Console</span>
                </NavLink>
                <NavLink to="/admin/events/new" className={pillNavClass}>
                  <Plus className="h-4 w-4" />
                  <span>New Event</span>
                </NavLink>
              </>
            )}
          </nav>

          {/* Right Account Controls */}
          <div className="hidden items-center gap-3 lg:flex">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isAdmin
                  ? 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                  : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {isAdmin ? <Shield className="h-3.5 w-3.5" /> : <UserIcon className="h-3.5 w-3.5" />}
              {isAdmin ? 'Admin' : 'Member'}
            </span>

            <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0D162C]/80 py-1 pr-3 pl-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 to-teal-400/20 text-xs font-bold text-cyan-200">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="max-w-[140px]">
                <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#0D162C] p-2 text-slate-200 transition hover:bg-white/10 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Slide-Down Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#091024]/98 px-4 py-4 backdrop-blur-xl lg:hidden">
            <nav className="space-y-1.5" aria-label="Mobile navigation">
              <NavLink
                to="/events"
                className={mobileLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Compass className="h-4 w-4" />
                <span>Discover Events</span>
              </NavLink>
              <NavLink
                to="/bookings"
                className={mobileLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Ticket className="h-4 w-4" />
                <span>My Bookings</span>
              </NavLink>
              {isAdmin && (
                <>
                  <NavLink
                    to="/admin"
                    end
                    className={mobileLinkClass}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Admin Console</span>
                  </NavLink>
                  <NavLink
                    to="/admin/events/new"
                    className={mobileLinkClass}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Event</span>
                  </NavLink>
                </>
              )}
            </nav>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
                <p className="truncate text-xs text-slate-400">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050915]/90 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-medium text-slate-400">
            StagePass &bull; Concurrency-Safe Event Ticket Booking
          </span>
          <span>Real-time seat inventory &bull; Instant confirmation &bull; Flexible pre-event cancellation</span>
        </div>
      </footer>
    </div>
  );
}
