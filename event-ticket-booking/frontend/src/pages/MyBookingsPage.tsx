import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusAlert } from '../components/StatusAlert';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { cancelBooking, fetchMyBookings } from '../services/booking.service';
import { BookingItem, PopulatedBookingEvent } from '../types';
import { getCategoryVisual } from '../utils/categories';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

type BookingFilterTab = 'all' | 'confirmed' | 'cancelled';

function getPopulatedEvent(event: BookingItem['event']): PopulatedBookingEvent | null {
  if (typeof event === 'object' && event !== null && 'name' in event) {
    return event;
  }
  return null;
}

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<BookingFilterTab>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<BookingItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to fetch your bookings.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!bookingToCancel) {
      return;
    }
    setIsCancelling(true);
    setError(null);
    try {
      const result = await cancelBooking(bookingToCancel.id);
      showToast(
        `Cancelled reservation and restored ${bookingToCancel.tickets} ${
          bookingToCancel.tickets === 1 ? 'seat' : 'seats'
        } (${result.availableSeats} now available).`,
        'info',
        'Booking Cancelled',
      );
      setBookingToCancel(null);
      await loadBookings();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to cancel booking.'));
      setBookingToCancel(null);
    } finally {
      setIsCancelling(false);
    }
  };

  const stats = useMemo(() => {
    const confirmedList = bookings.filter((b) => b.status === 'confirmed');
    const cancelledList = bookings.filter((b) => b.status === 'cancelled');
    const totalTickets = confirmedList.reduce((sum, b) => sum + b.tickets, 0);
    const totalSpend = confirmedList.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      total: bookings.length,
      confirmedCount: confirmedList.length,
      cancelledCount: cancelledList.length,
      totalTickets,
      totalSpend,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'all') {
      return bookings;
    }
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Personal Ticket Wallet
          </span>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Review confirmed passes, locked-in prices, and cancel upcoming tickets before the event starts.
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 self-start rounded-2xl border border-white/10 bg-[#0B1328] px-4 py-2.5 text-xs font-bold text-cyan-200 transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
        >
          <Compass className="h-4 w-4" />
          <span>Browse Events</span>
        </Link>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Total Reservations</span>
            <Ticket className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-white">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Active Tickets</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-emerald-300">
            {stats.totalTickets}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Confirmed Spend</span>
            <DollarSign className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-white">
            {formatCurrency(stats.totalSpend)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1328]/85 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Cancelled</span>
            <XCircle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-slate-200">
            {stats.cancelledCount}
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      {bookings.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter bookings by status">
          {(
            [
              { id: 'all', label: `All (${stats.total})` },
              { id: 'confirmed', label: `Confirmed (${stats.confirmedCount})` },
              { id: 'cancelled', label: `Cancelled (${stats.cancelledCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'border-white/10 bg-[#0B1328]/80 text-slate-300 hover:border-cyan-400/30 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <StatusAlert variant="error" message={error} onClose={() => setError(null)} />
      )}

      {isLoading ? (
        <LoadingSpinner label="Loading your ticket wallet..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title="No bookings yet"
          description="You haven't reserved any passes yet. Explore upcoming events to lock in your seats."
          action={
            <Link
              to="/events"
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:from-cyan-300 hover:to-teal-300"
            >
              Explore Upcoming Events
            </Link>
          }
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title={`No ${activeTab} bookings`}
          description="Switch filter tabs to view your other reservations."
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const event = getPopulatedEvent(booking.event);
            const eventId = event ? event._id || event.id : undefined;
            const started = event ? isEventStarted(event.dateTime) : true;
            const isConfirmed = booking.status === 'confirmed';
            const canCancel = isConfirmed && event !== null && !started;
            const visual = getCategoryVisual(event?.category ?? 'Event');

            return (
              <article
                key={booking.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/90 shadow-xl shadow-black/30 backdrop-blur-md transition hover:border-white/20"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${visual.gradientBar}`} />

                <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                          isConfirmed
                            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                            : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {isConfirmed ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {booking.status}
                      </span>

                      {event && (
                        <>
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${visual.badge}`}>
                            {event.category}
                          </span>
                          <span className="rounded-lg border border-white/10 bg-[#060B19] px-2 py-0.5 font-mono text-xs text-slate-300">
                            {event.eventCode}
                          </span>
                        </>
                      )}

                      {event && started && isConfirmed && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                          <Clock className="h-3 w-3" />
                          Event Started
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                      {eventId ? (
                        <Link
                          to={`/events/${eventId}`}
                          className="transition hover:text-cyan-300"
                        >
                          {event?.name}
                        </Link>
                      ) : (
                        'Unavailable Event'
                      )}
                    </h2>

                    {event && (
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 sm:text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-cyan-400" />
                          {event.venue}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-cyan-400" />
                          {formatEventDate(event.dateTime)}
                        </span>
                      </div>
                    )}

                    <p className="text-xs text-slate-400">
                      Booked on {formatEventDate(booking.bookedAt)}
                      {booking.cancelledAt && ` • Cancelled on ${formatEventDate(booking.cancelledAt)}`}
                    </p>
                  </div>

                  {/* Right Ticket Stub Summary & Actions */}
                  <div className="flex flex-col gap-4 border-t border-dashed border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                    <div className="flex items-center gap-6">
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Tickets
                        </span>
                        <span className="font-display text-xl font-bold text-white">
                          {booking.tickets}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Locked Total
                        </span>
                        <span className="font-display text-xl font-bold text-cyan-300">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                      </div>
                    </div>

                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => setBookingToCancel(booking)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Cancel Booking</span>
                      </button>
                    ) : (
                      <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-medium text-slate-400">
                        {booking.status === 'cancelled'
                          ? 'Seats Restored'
                          : 'Cancellation Closed'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(bookingToCancel)}
        title="Cancel Booking"
        description={
          bookingToCancel
            ? `Are you sure you want to cancel ${bookingToCancel.tickets} ${
                bookingToCancel.tickets === 1 ? 'ticket' : 'tickets'
              } (${formatCurrency(bookingToCancel.totalPrice)})? Cancelled seats are restored immediately.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Tickets"
        variant="danger"
        isSubmitting={isCancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setBookingToCancel(null)}
      />
    </div>
  );
}
