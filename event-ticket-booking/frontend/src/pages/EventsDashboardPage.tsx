import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { BookTicketsModal } from '../components/BookTicketsModal';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { EventGridSkeleton } from '../components/EventGridSkeleton';
import { StatusAlert } from '../components/StatusAlert';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { fetchEvents } from '../services/event.service';
import {
  BookingActionData,
  EventItem,
  EventQueryParams,
  EventSortField,
  PaginationMeta,
  SortOrder,
} from '../types';
import { QUICK_CATEGORIES } from '../utils/categories';

interface FilterFormState {
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
  sortBy: EventSortField;
  sortOrder: SortOrder;
}

const initialFilters: FilterFormState = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
  sortBy: 'dateTime',
  sortOrder: 'asc',
};

export function EventsDashboardPage() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState<FilterFormState>(initialFilters);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [appliedQuery, setAppliedQuery] = useState<EventQueryParams>({
    page: 1,
    limit: 9,
    sortBy: 'dateTime',
    sortOrder: 'asc',
  });
  const [events, setEvents] = useState<EventItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEventForBooking, setSelectedEventForBooking] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async (query: EventQueryParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEvents(query);
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load upcoming events.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents(appliedQuery);
  }, [appliedQuery, loadEvents]);

  const buildQueryFromState = (state: FilterFormState): EventQueryParams | null => {
    if (
      state.minPrice.trim() !== '' &&
      state.maxPrice.trim() !== '' &&
      Number(state.minPrice) > Number(state.maxPrice)
    ) {
      setError('Minimum price cannot be greater than maximum price.');
      return null;
    }

    if (
      state.startDate &&
      state.endDate &&
      Date.parse(state.startDate) > Date.parse(state.endDate)
    ) {
      setError('Start date cannot be after end date.');
      return null;
    }

    return {
      name: state.name.trim() || undefined,
      venue: state.venue.trim() || undefined,
      category: state.category.trim() || undefined,
      startDate: state.startDate ? new Date(state.startDate).toISOString() : undefined,
      endDate: state.endDate
        ? new Date(`${state.endDate}T23:59:59.999Z`).toISOString()
        : undefined,
      minPrice: state.minPrice.trim() !== '' ? Number(state.minPrice) : undefined,
      maxPrice: state.maxPrice.trim() !== '' ? Number(state.maxPrice) : undefined,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
      page: 1,
      limit: 9,
    };
  };

  const handleApplyFilters = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const nextQuery = buildQueryFromState(filters);
    if (nextQuery) {
      setAppliedQuery(nextQuery);
    }
  };

  const handleCategoryPillClick = (category: string) => {
    const nextCategory = category === 'All' ? '' : category;
    const nextState = { ...filters, category: nextCategory };
    setFilters(nextState);
    setError(null);
    const nextQuery = buildQueryFromState(nextState);
    if (nextQuery) {
      setAppliedQuery(nextQuery);
    }
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
    setError(null);
    setAppliedQuery({
      page: 1,
      limit: 9,
      sortBy: 'dateTime',
      sortOrder: 'asc',
    });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || (pagination.totalPages > 0 && newPage > pagination.totalPages)) {
      return;
    }
    setAppliedQuery((prev) => ({ ...prev, page: newPage }));
  };

  const handleBookingSuccess = (eventId: string, result: BookingActionData) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, availableSeats: result.availableSeats } : ev,
      ),
    );
    setSelectedEventForBooking((prev) =>
      prev && prev.id === eventId
        ? { ...prev, availableSeats: result.availableSeats }
        : prev,
    );
    showToast(
      `Reserved ${result.booking.tickets} ${result.booking.tickets === 1 ? 'ticket' : 'tickets'}! Remaining seats: ${result.availableSeats}.`,
      'success',
      'Booking Confirmed',
    );
  };

  const activeCategory = filters.category.trim().toLowerCase();

  return (
    <div className="space-y-7">
      {/* Spotlight Hero Discovery Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0F1E3F] via-[#0B142C] to-[#080F22] p-6 shadow-2xl shadow-black/40 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Live Upcoming Catalog</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Discover Experiences Worth Showing Up For
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Filter by category, venue, date window, or ticket budget—then lock in your seats
              with real-time inventory protection.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-[#060B19]/75 px-4 py-3">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Matching Shows
              </span>
              <span className="font-display text-2xl font-bold text-cyan-300">
                {pagination.total}
              </span>
            </div>
          </div>
        </div>

        {/* Primary Search Bar & Quick Controls */}
        <form onSubmit={handleApplyFilters} className="relative z-10 mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Search event name"
                placeholder="Search concerts, summits, comedy..."
                value={filters.name}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-[#060B19]/90 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>

            <div className="relative md:col-span-4">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Filter by venue"
                placeholder="City or venue (e.g. Austin, Arena)"
                value={filters.venue}
                onChange={(e) => setFilters((prev) => ({ ...prev, venue: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-[#060B19]/90 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-3">
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-300 hover:to-teal-300"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
                aria-expanded={showAdvancedFilters}
                aria-label="Toggle advanced filters"
                className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-3 text-sm font-semibold transition ${
                  showAdvancedFilters
                    ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                    : 'border-white/10 bg-[#060B19]/90 text-slate-200 hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {showAdvancedFilters ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Advanced Filters Drawer */}
          {showAdvancedFilters && (
            <div className="animate-fade-up rounded-2xl border border-white/10 bg-[#060B19]/80 p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="filter-category" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Category
                  </label>
                  <input
                    id="filter-category"
                    type="text"
                    placeholder="e.g. Music, Tech"
                    value={filters.category}
                    onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B1328] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="filter-start-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    From Date
                  </label>
                  <input
                    id="filter-start-date"
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B1328] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="filter-end-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    To Date
                  </label>
                  <input
                    id="filter-end-date"
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B1328] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="filter-min-price" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Min $
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B1328] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="filter-max-price" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Max $
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="500"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B1328] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-sort-by" className="text-xs font-semibold text-slate-400">
                      Sort By
                    </label>
                    <select
                      id="filter-sort-by"
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          sortBy: e.target.value as EventSortField,
                        }))
                      }
                      className="rounded-xl border border-white/10 bg-[#0B1328] px-3 py-1.5 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="dateTime">Event Date</option>
                      <option value="ticketPrice">Ticket Price</option>
                      <option value="availableSeats">Available Seats</option>
                      <option value="name">Event Name</option>
                      <option value="createdAt">Recently Added</option>
                    </select>
                  </div>

                  <select
                    aria-label="Sort order"
                    value={filters.sortOrder}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        sortOrder: e.target.value as SortOrder,
                      }))
                    }
                    className="rounded-xl border border-white/10 bg-[#0B1328] px-3 py-1.5 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset All</span>
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400/20 border border-cyan-400/40 px-3.5 py-1.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400/30"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Horizontal Category Quick-Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick category filters">
          {QUICK_CATEGORIES.map((category) => {
            const isSelected =
              (category === 'All' && activeCategory === '') ||
              activeCategory === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryPillClick(category)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'border-white/10 bg-[#0B1328]/80 text-slate-300 hover:border-cyan-400/30 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {(filters.name || filters.venue || filters.category || filters.startDate || filters.endDate || filters.minPrice || filters.maxPrice) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {error && (
        <StatusAlert variant="error" message={error} onClose={() => setError(null)} />
      )}

      {/* Results Grid */}
      {isLoading ? (
        <EventGridSkeleton count={6} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No upcoming events match your search"
          description="Try clearing a price or date filter, switching categories, or searching with a broader keyword."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:from-cyan-300 hover:to-teal-300"
            >
              Show All Events
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBookClick={(ev) => setSelectedEventForBooking(ev)}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Events pagination"
              className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B1328]/80 px-5 py-3.5 sm:flex-row"
            >
              <p className="text-xs text-slate-400">
                Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
                <span className="font-bold text-white">{pagination.totalPages}</span> &bull;{' '}
                {pagination.total} upcoming {pagination.total === 1 ? 'event' : 'events'}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <BookTicketsModal
        event={selectedEventForBooking}
        onClose={() => setSelectedEventForBooking(null)}
        onBookingSuccess={handleBookingSuccess}
      />
    </div>
  );
}
