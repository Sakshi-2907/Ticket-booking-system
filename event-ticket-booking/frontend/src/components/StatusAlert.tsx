import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

interface StatusAlertProps {
  variant: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
}

const variantClasses = {
  success: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  error: 'border-rose-400/35 bg-rose-500/10 text-rose-200',
  info: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
};

export function StatusAlert({ variant, message, onClose }: StatusAlertProps) {
  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'error' ? AlertCircle : Info;

  return (
    <div
      role="alert"
      className={`animate-fade-up flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm backdrop-blur-sm ${variantClasses[variant]}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">{message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="rounded-lg p-1 opacity-75 transition hover:bg-white/10 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
