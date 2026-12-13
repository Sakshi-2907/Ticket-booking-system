import { ArrowUpRight, Calendar, MapPin, Sparkles, Tag, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EventItem } from '../types';
import { getCategoryVisual } from '../utils/categories';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const bookingDisabled = started || soldOut;
  const visual = getCategoryVisual(event.category);

  const occupancyRatio =
    event.totalSeats > 0
      ? Math.min(100, Math.max(0, ((event.totalSeats - event.availableSeats) / event.totalSeats) * 100))
      : 100;
  const remainingPercent = event.totalSeats > 0 ? (event.availableSeats / event.totalSeats) * 100 : 0;
  const sellingFast = !bookingDisabled && remainingPercent <= 20;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/85 shadow-xl shadow-black/40 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40">
      {/* Category Accent Strip */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${visual.gradientBar}`} />

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${visual.badge}`}
          >
            <Tag className="h-3 w-3" />
            {event.category}
          </span>

          <div className="flex items-center gap-1.5">
            {sellingFast && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                <Sparkles className="h-2.5 w-2.5" />
                Low Seats
              </span>
            )}
            <span className="rounded-lg border border-white/10 bg-[#060B19]/90 px-2 py-0.5 font-mono text-[11px] text-slate-300">
              {event.eventCode}
            </span>
          </div>
        </div>

        <h3 className="font-display mt-4 line-clamp-2 text-lg font-bold tracking-tight text-white transition group-hover:text-cyan-300">
          <Link to={`/events/${event.id}`}>{event.name}</Link>
        </h3>

        <div className="mt-4 space-y-2.5 text-sm text-slate-300">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-cyan-400/80" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-cyan-400/80" />
            <span>{formatEventDate(event.dateTime)}</span>
          </div>
        </div>

        {/* Seat Inventory Progress Bar */}
        <div className="mt-5 rounded-2xl border border-white/5 bg-[#060B19]/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-400">Seat Availability</span>
            {soldOut ? (
              <span className="font-bold text-rose-400">Sold Out</span>
            ) : started ? (
              <span className="font-bold text-amber-300">Event Started</span>
            ) : (
              <span className="font-semibold text-slate-200">
                <span className="text-emerald-300">{event.availableSeats}</span> / {event.totalSeats} left
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                soldOut
                  ? 'bg-rose-500'
                  : sellingFast
                    ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                    : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
              }`}
              style={{ width: `${Math.max(6, occupancyRatio)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Ticket-Stub Perforated Divider */}
      <div className="relative border-t border-dashed border-white/15 bg-[#091022]/90 px-5 py-4 sm:px-6">
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#060B19]"
        />
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#060B19]"
        />

        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Per Ticket
            </span>
            <span className="font-display text-xl font-bold text-white">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/events/${event.id}`}
              aria-label={`View details for ${event.name}`}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              disabled={bookingDisabled}
              onClick={() => onBookClick(event)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:from-cyan-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>{soldOut ? 'Sold Out' : started ? 'Started' : 'Book'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
