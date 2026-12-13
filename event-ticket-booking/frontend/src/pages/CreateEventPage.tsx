import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventForm } from '../components/EventForm';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { createEvent } from '../services/event.service';
import { CreateEventPayload, UpdateEventPayload } from '../types';

export function CreateEventPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleSubmit = async (payload: CreateEventPayload | UpdateEventPayload) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const created = await createEvent(payload as CreateEventPayload);
      showToast(
        `Published "${created.name}" (${created.eventCode}).`,
        'success',
        'Event Created',
      );
      navigate('/admin', {
        replace: true,
        state: { notice: `Event "${created.name}" (${created.eventCode}) created successfully.` },
      });
    } catch (err) {
      setApiError(extractApiErrorMessage(err, 'Failed to create event.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1328] px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Admin Console</span>
      </Link>

      <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/90 shadow-2xl shadow-black/40">
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-teal-400 to-amber-400" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Admin Event Studio
              </span>
              <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                Create New Event
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Publish a future event with a unique code, schedule, pricing, and initial seat inventory.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="h-4 w-4" />
              <span>Unique Event Code Enforced</span>
            </div>
          </div>

          <div className="mt-6">
            <EventForm
              mode="create"
              isSubmitting={isSubmitting}
              apiError={apiError}
              onDismissError={() => setApiError(null)}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/admin')}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
