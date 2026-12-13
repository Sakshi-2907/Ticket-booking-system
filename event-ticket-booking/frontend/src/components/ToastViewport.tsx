import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastVariant, useToast } from '../context/ToastContext';

const variantConfig: Record<
  ToastVariant,
  { border: string; iconBg: string; text: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    border: 'border-emerald-400/30 bg-[#0B172A]/95',
    iconBg: 'bg-emerald-500/15 text-emerald-300',
    text: 'text-emerald-100',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-400/35 bg-[#1B1022]/95',
    iconBg: 'bg-rose-500/15 text-rose-300',
    text: 'text-rose-100',
    Icon: AlertCircle,
  },
  info: {
    border: 'border-cyan-400/30 bg-[#0B172A]/95',
    iconBg: 'bg-cyan-500/15 text-cyan-300',
    text: 'text-cyan-100',
    Icon: Info,
  },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const cfg = variantConfig[toast.variant];
        const Icon = cfg.Icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto animate-toast-in flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl shadow-black/50 backdrop-blur-xl ${cfg.border}`}
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg}`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className="text-xs font-bold uppercase tracking-wider text-white">
                  {toast.title}
                </p>
              )}
              <p className={`text-sm leading-snug ${cfg.text}`}>{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
