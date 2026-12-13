import { PlusCircle, Users, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { extractApiErrorMessage } from '../services/api';
import { addEventSeats } from '../services/event.service';
import { EventItem } from '../types';
import { StatusAlert } from './StatusAlert';

interface AddSeatsModalProps {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: (updatedEvent: EventItem) => void;
}

export function AddSeatsModal({ event, onClose, onSuccess }: AddSeatsModalProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSeatsInput('10');
    setError(null);
  }, [event?.id]);

  if (!event) {
    return null;
  }

  const parsedSeats = Number(seatsInput);
  const validPreview = Number.isInteger(parsedSeats) && parsedSeats >= 1 ? parsedSeats : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const seats = Number(seatsInput);
    if (!seatsInput.trim() || !Number.isInteger(seats) || seats < 1) {
      setError('Seats to add must be a positive whole number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await addEventSeats(event.id, seats);
      onSuccess(updated);
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to add seats.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-modal-title"
    >
      <div className="animate-fade-up w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0D162C] shadow-2xl shadow-black/70">
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400" />

        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 id="add-seats-modal-title" className="font-display text-lg font-bold text-white">
                  Expand Seat Capacity
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {event.name} ({event.eventCode})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close add seats modal"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#060B19]/80 p-4 text-sm">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Current Total
              </span>
              <span className="font-display mt-1 block text-lg font-bold text-white">
                {event.totalSeats}
                {validPreview > 0 && (
                  <span className="ml-1.5 text-xs font-semibold text-cyan-300">
                    &rarr; {event.totalSeats + validPreview}
                  </span>
                )}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Current Available
              </span>
              <span className="font-display mt-1 block text-lg font-bold text-emerald-300">
                {event.availableSeats}
                {validPreview > 0 && (
                  <span className="ml-1.5 text-xs font-semibold text-cyan-300">
                    &rarr; {event.availableSeats + validPreview}
                  </span>
                )}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <StatusAlert variant="error" message={error} onClose={() => setError(null)} />
            )}

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="seatsToAdd" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Additional Seats
                </label>
                <div className="flex items-center gap-1.5">
                  {[10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSeatsInput(String(preset))}
                      className={`rounded-lg border px-2 py-0.5 text-xs font-semibold transition ${
                        seatsInput === String(preset)
                          ? 'border-cyan-400/50 bg-cyan-400/20 text-cyan-200'
                          : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      +{preset}
                    </button>
                  ))}
                </div>
              </div>

              <input
                id="seatsToAdd"
                type="number"
                min={1}
                step={1}
                required
                value={seatsInput}
                onChange={(e) => setSeatsInput(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#060B19] px-4 py-2.5 font-mono text-sm font-bold text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-300 hover:to-teal-300 disabled:opacity-50"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{isSubmitting ? 'Adding...' : 'Add Seats'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
