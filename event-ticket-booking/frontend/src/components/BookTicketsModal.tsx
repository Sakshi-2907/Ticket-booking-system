import { Calendar, MapPin, Tag, Users, X } from 'lucide-react';
import { BookingActionData, EventItem } from '../types';
import { getCategoryVisual } from '../utils/categories';
import { formatCurrency, formatEventDate } from '../utils/format';
import { BookingForm } from './BookingForm';

interface BookTicketsModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBookingSuccess: (eventId: string, result: BookingActionData) => void;
}

export function BookTicketsModal({
  event,
  onClose,
  onBookingSuccess,
}: BookTicketsModalProps) {
  if (!event) {
    return null;
  }

  const visual = getCategoryVisual(event.category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="animate-fade-up w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#0D162C] shadow-2xl shadow-black/70">
        <div className={`h-1.5 w-full bg-gradient-to-r ${visual.gradientBar}`} />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${visual.badge}`}>
                  <Tag className="h-3 w-3" />
                  {event.category}
                </span>
                <span className="rounded-lg border border-white/10 bg-[#060B19] px-2 py-0.5 font-mono text-xs text-slate-300">
                  {event.eventCode}
                </span>
              </div>
              <h2 id="book-modal-title" className="font-display mt-2.5 text-xl font-bold text-white">
                {event.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-4 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#060B19]/75 p-4 text-xs text-slate-300 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-cyan-400" />
              <span className="truncate font-medium text-white">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-cyan-400" />
              <span className="font-medium text-white">{formatEventDate(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Ticket Price:</span>
              <span className="font-bold text-white">{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="text-slate-400">Available:</span>
              <span className="font-bold text-emerald-300">{event.availableSeats}</span>
            </div>
          </div>

          <BookingForm
            event={event}
            onBookingSuccess={(result) => onBookingSuccess(event.id, result)}
          />
        </div>
      </div>
    </div>
  );
}
