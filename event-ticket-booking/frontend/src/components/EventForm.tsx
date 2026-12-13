import { Calendar, DollarSign, Hash, MapPin, Tag, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CreateEventPayload, EventItem, UpdateEventPayload } from '../types';
import { toDateTimeLocalValue } from '../utils/format';
import { StatusAlert } from './StatusAlert';

interface EventFormProps {
  mode: 'create' | 'edit';
  initialEvent?: EventItem;
  isSubmitting: boolean;
  apiError: string | null;
  onDismissError?: () => void;
  onSubmit: (payload: CreateEventPayload | UpdateEventPayload) => Promise<void>;
  onCancel: () => void;
}

export function EventForm({
  mode,
  initialEvent,
  isSubmitting,
  apiError,
  onDismissError,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState(initialEvent?.category ?? '');
  const [dateTime, setDateTime] = useState(
    initialEvent ? toDateTimeLocalValue(initialEvent.dateTime) : '',
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent !== undefined ? String(initialEvent.ticketPrice) : '',
  );
  const [totalSeats, setTotalSeats] = useState(
    initialEvent !== undefined ? String(initialEvent.totalSeats) : '',
  );
  const [availableSeats, setAvailableSeats] = useState(
    initialEvent !== undefined ? String(initialEvent.availableSeats) : '',
  );
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    if (
      eventCode.trim().length < 2 ||
      name.trim().length < 2 ||
      venue.trim().length < 2 ||
      category.trim().length < 2
    ) {
      setFieldError('Event code, name, venue, and category must each be at least 2 characters.');
      return;
    }

    if (!dateTime || Number.isNaN(Date.parse(dateTime))) {
      setFieldError('Please provide a valid date and time.');
      return;
    }

    if (new Date(dateTime).getTime() <= Date.now()) {
      setFieldError('Event date and time must be in the future.');
      return;
    }

    const parsedPrice = Number(ticketPrice);
    if (ticketPrice.trim() === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFieldError('Ticket price must be a non-negative number.');
      return;
    }

    const parsedTotalSeats = Number(totalSeats);
    if (
      totalSeats.trim() === '' ||
      !Number.isInteger(parsedTotalSeats) ||
      parsedTotalSeats < 1
    ) {
      setFieldError('Total seats must be a whole number of at least 1.');
      return;
    }

    const bookedSeats =
      mode === 'edit' && initialEvent
        ? Math.max(0, initialEvent.totalSeats - initialEvent.availableSeats)
        : 0;

    if (mode === 'edit' && parsedTotalSeats < bookedSeats) {
      setFieldError(`Total seats cannot be less than already booked seats (${bookedSeats}).`);
      return;
    }

    let parsedAvailableSeats: number | undefined;
    if (availableSeats.trim() !== '') {
      parsedAvailableSeats = Number(availableSeats);
      if (!Number.isInteger(parsedAvailableSeats) || parsedAvailableSeats < 0) {
        setFieldError('Available seats must be a non-negative whole number.');
        return;
      }
      if (parsedAvailableSeats > parsedTotalSeats) {
        setFieldError('Available seats cannot exceed total seats.');
        return;
      }
      if (mode === 'edit' && parsedTotalSeats - parsedAvailableSeats < bookedSeats) {
        setFieldError(
          `Available seats cannot exceed remaining unbooked capacity (${parsedTotalSeats - bookedSeats}).`,
        );
        return;
      }
    }

    const payload: CreateEventPayload = {
      eventCode: eventCode.trim().toUpperCase(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      dateTime: new Date(dateTime).toISOString(),
      ticketPrice: parsedPrice,
      totalSeats: parsedTotalSeats,
      ...(parsedAvailableSeats !== undefined ? { availableSeats: parsedAvailableSeats } : {}),
    };

    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {apiError && (
        <StatusAlert variant="error" message={apiError} onClose={onDismissError} />
      )}
      {fieldError && (
        <StatusAlert
          variant="error"
          message={fieldError}
          onClose={() => setFieldError(null)}
        />
      )}

      {/* Section 1: Event Identity */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#060B19]/70 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          1. Event Identity
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="eventCode" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Event Code
            </label>
            <div className="relative mt-1.5">
              <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="eventCode"
                type="text"
                required
                placeholder="e.g. ROCK-2026"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-10 font-mono text-sm uppercase text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Category
            </label>
            <div className="relative mt-1.5">
              <Tag className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="category"
                type="text"
                required
                placeholder="e.g. Music, Technology, Sports"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Event Name
            </label>
            <input
              id="name"
              type="text"
              required
              placeholder="Enter event title"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-white/10 bg-[#0B1328] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Schedule & Venue */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#060B19]/70 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          2. Venue &amp; Schedule
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="venue" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Venue
            </label>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="venue"
                type="text"
                required
                placeholder="Enter venue name & city"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dateTime" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Date &amp; Time
            </label>
            <div className="relative mt-1.5">
              <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="dateTime"
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-10 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Pricing & Seat Inventory */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#060B19]/70 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          3. Pricing &amp; Seat Inventory
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ticketPrice" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Ticket Price (USD)
            </label>
            <div className="relative mt-1.5">
              <DollarSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="ticketPrice"
                type="number"
                min={0}
                step="0.01"
                required
                placeholder="0.00"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-9 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>

          <div>
            <label htmlFor="totalSeats" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Total Seats
            </label>
            <div className="relative mt-1.5">
              <Users className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="totalSeats"
                type="number"
                min={1}
                step={1}
                required
                placeholder="100"
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0B1328] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>
          </div>

          <div>
            <label htmlFor="availableSeats" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Available Seats
            </label>
            <input
              id="availableSeats"
              type="number"
              min={0}
              step={1}
              placeholder={totalSeats || '100'}
              value={availableSeats}
              onChange={(e) => setAvailableSeats(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-white/10 bg-[#0B1328] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
            <span className="mt-1 block text-[11px] text-slate-400">
              {mode === 'create' ? 'Optional (defaults to total)' : 'Must not exceed unbooked seats'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-2xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:from-cyan-300 hover:to-teal-300 disabled:opacity-50"
        >
          {isSubmitting
            ? mode === 'create'
              ? 'Publishing Event...'
              : 'Saving Changes...'
            : mode === 'create'
              ? 'Publish Event'
              : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
