import { ArrowLeft, Calendar, MapPin, ShieldCheck, Tag, Ticket, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookingForm } from '../components/BookingForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusAlert } from '../components/StatusAlert';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { fetchEventById } from '../services/event.service';
import { BookingActionData, EventItem } from '../types';
import { getCategoryVisual } from '../utils/categories';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    if (!id) {
      setError('Invalid event identifier.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEventById(id);
      setEvent(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load event details.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  const handleBookingSuccess = (result: BookingActionData) => {
    setEvent((prev) =>
      prev ? { ...prev, availableSeats: result.availableSeats } : prev,
    );
    showToast(
      `Booked ${result.booking.tickets} ${result.booking.tickets === 1 ? 'ticket' : 'tickets'} for ${formatCurrency(result.booking.totalPrice)}.`,
      'success',
      'Tickets Reserved',
    );
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading event details..." />;
  }

  if (error || !event) {
    return (
      <div className="space-y-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Discover Events</span>
        </Link>
        <StatusAlert variant="error" message={error || 'Event not found.'} />
      </div>
    );
  }

  const visual = getCategoryVisual(event.category);
  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const occupancyPercent =
    event.totalSeats > 0
      ? Math.round(((event.totalSeats - event.availableSeats) / event.totalSeats) * 100)
      : 100;

  return (
    <div className="space-y-6 animate-fade-up">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1328] px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Discover Events</span>
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Event Showcase Card */}
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/90 shadow-2xl shadow-black/40 lg:col-span-7">
          <div className={`h-2 w-full bg-gradient-to-r ${visual.gradientBar}`} />

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${visual.badge}`}
              >
                <Tag className="h-3.5 w-3.5" />
                {event.category}
              </span>
              <span className="rounded-xl border border-white/10 bg-[#060B19] px-3 py-1 font-mono text-xs text-slate-300">
                Code: {event.eventCode}
              </span>
            </div>

            <h1 className="font-display mt-5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {event.name}
            </h1>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#060B19]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  <span>Venue</span>
                </div>
                <p className="mt-2 text-sm font-bold text-white">{event.venue}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060B19]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Calendar className="h-4 w-4 text-cyan-400" />
                  <span>Date &amp; Time</span>
                </div>
                <p className="mt-2 text-sm font-bold text-white">{formatEventDate(event.dateTime)}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060B19]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Ticket className="h-4 w-4 text-cyan-400" />
                  <span>Ticket Price</span>
                </div>
                <p className="font-display mt-2 text-2xl font-bold text-cyan-300">
                  {formatCurrency(event.ticketPrice)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060B19]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>Seat Capacity</span>
                </div>
                <p className="mt-2 text-sm font-bold text-white">
                  {soldOut ? (
                    <span className="text-rose-400">Sold Out (0 / {event.totalSeats})</span>
                  ) : (
                    <span>
                      <span className="text-emerald-300">{event.availableSeats}</span> / {event.totalSeats} available
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Occupancy Progress */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#060B19]/80 p-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-300">Venue Occupancy</span>
                <span className="text-cyan-300">{occupancyPercent}% booked</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    soldOut
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400'
                  }`}
                  style={{ width: `${Math.max(4, occupancyPercent)}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-cyan-400/20 bg-cyan-500/5 px-4 py-3 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>
                {started
                  ? 'This event has already started. Ticket bookings and cancellations are closed.'
                  : 'Atomic seat reservation guaranteed. Free cancellation available anytime before event start.'}
              </span>
            </div>
          </div>
        </section>

        {/* Right Sticky Booking Panel */}
        <aside className="rounded-3xl border border-white/10 bg-[#0B1328]/90 p-6 shadow-2xl shadow-black/40 lg:col-span-5 lg:self-start lg:sticky lg:top-24 sm:p-7">
          <div className="border-b border-white/10 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Instant Checkout
            </span>
            <h2 className="font-display mt-1 text-xl font-bold text-white">
              Reserve Your Seats
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Your unit price is locked at {formatCurrency(event.ticketPrice)} per ticket.
            </p>
          </div>

          <div className="mt-5">
            <BookingForm event={event} onBookingSuccess={handleBookingSuccess} />
          </div>
        </aside>
      </div>
    </div>
  );
}
