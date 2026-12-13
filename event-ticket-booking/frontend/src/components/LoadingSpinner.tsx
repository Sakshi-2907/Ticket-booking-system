interface LoadingSpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
}: LoadingSpinnerProps) {
  const containerClass = fullScreen
    ? 'min-h-screen flex flex-col items-center justify-center bg-[#060B19] text-slate-200 gap-4'
    : 'py-16 flex flex-col items-center justify-center text-slate-400 gap-4';

  return (
    <div className={containerClass} role="status" aria-live="polite">
      <div className="relative h-11 w-11">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-400 border-r-teal-400" />
        <div className="absolute inset-2 rounded-full bg-cyan-400/10" />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-300">{label}</p>
    </div>
  );
}
