import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Edit3,
  Plus,
  PlusCircle,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusAlert } from '../components/StatusAlert';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { deleteEvent, fetchEvents } from '../services/event.service';
import { EventItem, EventQueryParams, PaginationMeta } from '../types';
import { getCategoryVisual } from '../utils/categories';
import { formatCurrency, formatEventDate } from '../utils/format';

export function AdminDashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const routeNotice = (location.state as { notice?: string } | null)?.notice ?? null;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [query, setQuery] = useState<EventQueryParams>({
    page: 1,
    limit: 10,
    sortBy: 'dateTime',
    sortOrder: 'asc',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(routeNotice);
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [eventForSeats, setEventForSeats] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async (params: EventQueryParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEvents(params);
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load events for admin dashboard.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents(query);
  }, [query, loadEvents]);

  useEffect(() => {
    if (routeNotice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [routeNotice, navigate, location.pathname]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setQuery((prev) => ({
      ...prev,
      name: searchTerm.trim() || undefined,
      category: categoryFilter.trim() || undefined,
      page: 1,
    }));
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) {
      return;
    }
    setIsDeleting(true);
    setError(null);
    try {
      await deleteEvent(eventToDelete.id);
      const message = `Event "${eventToDelete.name}" (${eventToDelete.eventCode}) was deleted.`;
      setNotice(message);
      showToast(message, 'info', 'Event Deleted');
      setEventToDelete(null);
      await loadEvents(query);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to delete event.'));
      setEventToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSeatsAdded = (updatedEvent: EventItem) => {
    setEvents((prev) => prev.map((ev) => (ev.id === updatedEvent.id ? updatedEvent : ev)));
    const message = `Updated "${updatedEvent.name}": ${updatedEvent.availableSeats} available / ${updatedEvent.totalSeats} total seats.`;
    setNotice(message);
    showToast(message, 'success', 'Seats Added');
  };

  const pageTotalSeats = events.reduce((sum, ev) => sum + ev.totalSeats, 0);
  const pageAvailableSeats = events.reduce((sum, ev) => sum + ev.availableSeats, 0);
  const pageBookedSeats = Math.max(0, pageTotalSeats - pageAvailableSeats);
  const pageOccupancy =
    pageTotalSeats > 0 ? Math.round((pageBookedSeats / pageTotalSeats) * 100) : 0;
  const pageBookedRevenue = events.reduce(
    (sum, ev) => sum + Math.max(0, ev.totalSeats - ev.availableSeats) * ev.ticketPrice,
    0,
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Operations &amp; Inventory
          </span>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor seat occupancy, publish upcoming shows, expand capacity, and manage event listings.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-300 hover:to-teal-300"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create Event</span>
        </Link>
      </div>

      {/* 4 Admin KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Upcoming Events</span>
            <CalendarDays className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white">{pagination.total}</p>
          <p className="mt-1 text-xs text-slate-400">Active catalog listings</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Page Capacity</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-emerald-300">
            {pageAvailableSeats}
            <span className="ml-1.5 text-base font-medium text-slate-400">/ {pageTotalSeats}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Seats currently open on page</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Page Occupancy</span>
            <BarChart3 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-amber-300">{pageOccupancy}%</p>
          <p className="mt-1 text-xs text-slate-400">{pageBookedSeats} seats reserved</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Booked Value (Page)</span>
            <DollarSign className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white">
            {formatCurrency(pageBookedRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Estimated gross on listed seats</p>
        </div>
      </div>

      {notice && (
        <StatusAlert variant="success" message={notice} onClose={() => setNotice(null)} />
      )}
      {error && (
        <StatusAlert variant="error" message={error} onClose={() => setError(null)} />
      )}

      {/* Search & Category Filter Toolbar */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0B1328]/85 p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search admin events by name"
            placeholder="Search events by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#060B19] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <input
          type="text"
          aria-label="Filter admin events by category"
          placeholder="Category (optional)"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#060B19] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:w-48"
        />
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="rounded-xl border border-cyan-400/40 bg-cyan-400/15 px-4 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400/25"
          >
            Search
          </button>
          {(query.name || query.category) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
                setQuery((prev) => ({
                  ...prev,
                  name: undefined,
                  category: undefined,
                  page: 1,
                }));
              }}
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Reset
            </button>
          )}
        </div>
      </form>

      {/* Event Table / Cards */}
      {isLoading ? (
        <LoadingSpinner label="Loading admin event catalog..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No upcoming events found"
          description="Create your first event or clear your search filter to view existing listings."
          action={
            <Link
              to="/admin/events/new"
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Create Event
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/90 shadow-xl lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#060B19]/80 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Event</th>
                    <th className="px-5 py-4 font-semibold">Venue &amp; Schedule</th>
                    <th className="px-5 py-4 font-semibold">Price</th>
                    <th className="px-5 py-4 font-semibold">Inventory</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {events.map((ev) => {
                    const visual = getCategoryVisual(ev.category);
                    const booked = Math.max(0, ev.totalSeats - ev.availableSeats);
                    const pct = ev.totalSeats > 0 ? Math.round((booked / ev.totalSeats) * 100) : 0;

                    return (
                      <tr key={ev.id} className="transition hover:bg-white/[0.03]">
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-white/10 bg-[#060B19] px-2 py-0.5 font-mono text-xs text-cyan-300">
                              {ev.eventCode}
                            </span>
                            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${visual.badge}`}>
                              {ev.category}
                            </span>
                          </div>
                          <Link
                            to={`/events/${ev.id}`}
                            className="font-display mt-1.5 block font-bold text-white transition hover:text-cyan-300"
                          >
                            {ev.name}
                          </Link>
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-300">
                          <p className="font-medium text-white">{ev.venue}</p>
                          <p className="mt-0.5 text-slate-400">{formatEventDate(ev.dateTime)}</p>
                        </td>

                        <td className="px-5 py-4 font-display font-bold text-white">
                          {formatCurrency(ev.ticketPrice)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="w-40">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-emerald-300">
                                {ev.availableSeats} open
                              </span>
                              <span className="text-slate-400">{ev.totalSeats} total</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEventForSeats(ev)}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add Seats</span>
                            </button>
                            <Link
                              to={`/admin/events/${ev.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEventToDelete(ev)}
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="space-y-4 lg:hidden">
            {events.map((ev) => {
              const visual = getCategoryVisual(ev.category);
              return (
                <article
                  key={ev.id}
                  className="rounded-2xl border border-white/10 bg-[#0B1328]/90 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${visual.badge}`}>
                      {ev.category}
                    </span>
                    <span className="rounded-lg border border-white/10 bg-[#060B19] px-2 py-0.5 font-mono text-xs text-cyan-300">
                      {ev.eventCode}
                    </span>
                  </div>
                  <div>
                    <Link to={`/events/${ev.id}`} className="font-display text-lg font-bold text-white">
                      {ev.name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-400">
                      {ev.venue} &bull; {formatEventDate(ev.dateTime)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-display font-bold text-cyan-300">
                      {formatCurrency(ev.ticketPrice)}
                    </span>
                    <span className="text-xs text-slate-300">
                      <strong className="text-emerald-300">{ev.availableSeats}</strong> / {ev.totalSeats} seats
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setEventForSeats(ev)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Seats</span>
                    </button>
                    <Link
                      to={`/admin/events/${ev.id}/edit`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEventToDelete(ev)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Admin events pagination"
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B1328]/80 px-5 py-3.5"
            >
              <span className="text-xs text-slate-400">
                Page <strong className="text-white">{pagination.page}</strong> of{' '}
                <strong className="text-white">{pagination.totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setQuery((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(eventToDelete)}
        title="Delete Event"
        description={
          eventToDelete
            ? `Delete "${eventToDelete.name}" (${eventToDelete.eventCode})? Events with existing bookings cannot be deleted.`
            : ''
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        variant="danger"
        isSubmitting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setEventToDelete(null)}
      />

      <AddSeatsModal
        event={eventForSeats}
        onClose={() => setEventForSeats(null)}
        onSuccess={handleSeatsAdded}
      />
    </div>
  );
}
