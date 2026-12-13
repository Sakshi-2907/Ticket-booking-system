import { CheckCircle2, Minus, Plus, Ticket } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractApiErrorMessage } from '../services/api';
import { createBooking } from '../services/booking.service';
import { BookingActionData, EventItem } from '../types';
import { formatCurrency, isEventStarted } from '../utils/format';
import { StatusAlert } from './StatusAlert';

interface BookingFormProps {
  event: EventItem;
  onBookingSuccess: (result: BookingActionData) => void;
}

export function BookingForm({ event, onBookingSuccess }: BookingFormProps) {
  const [ticketsInput, setTicketsInput] = useState<string>('1');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<BookingActionData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const bookingDisabled = started || soldOut;

  const parsedTickets = Number(ticketsInput);
  const isWholePositive =
    ticketsInput.trim() !== '' &&
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1;

  const estimatedTotal = isWholePositive ? parsedTickets * event.ticketPrice : 0;

  const validateQuantity = (rawValue: string): number | null => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setValidationError('Please enter a ticket quantity.');
      return null;
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      setValidationError('Ticket quantity must be a whole number.');
      return null;
    }

    if (num < 1) {
      setValidationError('Minimum ticket quantity is 1.');
      return null;
    }

    if (num > event.availableSeats) {
      setValidationError(
        `Only ${event.availableSeats} ${event.availableSeats === 1 ? 'seat' : 'seats'} available.`,
      );
      return null;
    }

    setValidationError(null);
    return num;
  };

  const adjustQuantity = (delta: number) => {
    if (bookingDisabled) {
      return;
    }
    const base = isWholePositive ? parsedTickets : 1;
    const next = Math.max(1, Math.min(event.availableSeats, base + delta));
    setTicketsInput(String(next));
    setValidationError(null);
    setApiError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setSuccessInfo(null);

    if (bookingDisabled) {
      return;
    }

    const quantity = validateQuantity(ticketsInput);
    if (quantity === null) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createBooking(event.id, quantity);
      setSuccessInfo(result);
      setTicketsInput('1');
      onBookingSuccess(result);
    } catch (error) {
      setApiError(extractApiErrorMessage(error, 'Failed to complete booking.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {successInfo && (
        <div className="animate-fade-up rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white">Booking Confirmed</span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold uppercase text-emerald-200">
                  {successInfo.booking.status}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-emerald-100">
                Reserved {successInfo.booking.tickets}{' '}
                {successInfo.booking.tickets === 1 ? 'ticket' : 'tickets'} for{' '}
                <strong className="font-bold">{formatCurrency(successInfo.booking.totalPrice)}</strong>.
                Remaining seats: {successInfo.availableSeats}.
              </p>
              <Link
                to="/bookings"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 transition hover:text-cyan-200"
              >
                Open My Bookings &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}

      {apiError && (
        <StatusAlert variant="error" message={apiError} onClose={() => setApiError(null)} />
      )}

      {started && (
        <StatusAlert
          variant="info"
          message="This event has already started. Ticket booking is closed."
        />
      )}

      {!started && soldOut && (
        <StatusAlert
          variant="error"
          message="This event is sold out. No seats are currently available."
        />
      )}

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="ticket-quantity" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Ticket Quantity
          </label>
          {!bookingDisabled && (
            <div className="flex items-center gap-1.5">
              {[1, 2, 4].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={preset > event.availableSeats}
                  onClick={() => {
                    setTicketsInput(String(preset));
                    setValidationError(null);
                  }}
                  className={`rounded-lg border px-2 py-0.5 text-xs font-semibold transition ${
                    ticketsInput === String(preset)
                      ? 'border-cyan-400/50 bg-cyan-400/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white disabled:opacity-40'
                  }`}
                >
                  {preset}x
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            disabled={bookingDisabled || isSubmitting || parsedTickets <= 1}
            onClick={() => adjustQuantity(-1)}
            aria-label="Decrease ticket quantity"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#060B19] text-slate-200 transition hover:border-cyan-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>

          <input
            id="ticket-quantity"
            type="number"
            min={1}
            max={Math.max(1, event.availableSeats)}
            step={1}
            disabled={bookingDisabled || isSubmitting}
            value={ticketsInput}
            onChange={(e) => {
              setTicketsInput(e.target.value);
              if (validationError) {
                setValidationError(null);
              }
            }}
            className="h-11 w-full rounded-2xl border border-white/10 bg-[#060B19] px-4 text-center font-mono text-base font-bold text-white transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <button
            type="button"
            disabled={bookingDisabled || isSubmitting || parsedTickets >= event.availableSeats}
            onClick={() => adjustQuantity(1)}
            aria-label="Increase ticket quantity"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#060B19] text-slate-200 transition hover:border-cyan-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {validationError && (
          <p className="mt-2 text-xs font-medium text-rose-300" role="alert">
            {validationError}
          </p>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-white/10 bg-[#060B19]/80 p-4 text-sm">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            {isWholePositive ? parsedTickets : 0} &times; {formatCurrency(event.ticketPrice)}
          </span>
          <span>Locked at checkout</span>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-2">
          <span className="font-medium text-slate-200">Total Amount</span>
          <span className="font-display text-xl font-bold text-cyan-300">
            {formatCurrency(estimatedTotal)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={bookingDisabled || isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:from-cyan-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none"
      >
        <Ticket className="h-4 w-4" />
        <span>
          {soldOut
            ? 'Sold Out'
            : started
              ? 'Event Already Started'
              : isSubmitting
                ? 'Confirming Reservation...'
                : 'Confirm Booking'}
        </span>
      </button>
    </form>
  );
}
