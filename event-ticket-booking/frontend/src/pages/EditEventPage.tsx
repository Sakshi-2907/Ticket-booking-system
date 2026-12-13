import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EventForm } from '../components/EventForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusAlert } from '../components/StatusAlert';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../services/api';
import { fetchEventById, updateEvent } from '../services/event.service';
import { EventItem, UpdateEventPayload } from '../types';

export function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setLoadError('Invalid event identifier.');
        setIsLoading(false);
        return;
      }

      try {
        const data = await fetchEventById(id);
        if (active) {
          setEvent(data);
        }
      } catch (err) {
        if (active) {
          setLoadError(extractApiErrorMessage(err, 'Failed to load event.'));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload: UpdateEventPayload) => {
    if (!id) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await updateEvent(id, payload);
      showToast(
        `Updated "${updated.name}" (${updated.eventCode}).`,
        'success',
        'Event Updated',
      );
      navigate('/admin', {
        replace: true,
        state: { notice: `Event "${updated.name}" (${updated.eventCode}) updated successfully.` },
      });
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Failed to update event.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading event details..." />;
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1328] px-4 py-1.5 text-xs font-semibold text-slate-200 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Admin Console</span>
        </Link>
        <StatusAlert variant="error" message={loadError || 'Event not found.'} />
      </div>
    );
  }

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
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-cyan-400 to-teal-400" />
        <div className="p-6 sm:p-8">
          <div className="border-b border-white/10 pb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Editing {event.eventCode}
            </span>
            <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
              Edit Event Details
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Update schedule, pricing, venue, or total seat allocation without dropping below booked seats.
            </p>
          </div>

          <div className="mt-6">
            <EventForm
              mode="edit"
              initialEvent={event}
              isSubmitting={isSubmitting}
              apiError={submitError}
              onDismissError={() => setSubmitError(null)}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/admin')}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
