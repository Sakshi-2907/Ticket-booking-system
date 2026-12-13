export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading events">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B1328]/75 p-6 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-6 w-20 rounded-full bg-white/10" />
            <div className="h-5 w-24 rounded-lg bg-white/10" />
          </div>
          <div className="mt-5 h-6 w-3/4 rounded-lg bg-white/10" />
          <div className="mt-4 space-y-2.5">
            <div className="h-4 w-2/3 rounded bg-white/5" />
            <div className="h-4 w-1/2 rounded bg-white/5" />
          </div>
          <div className="mt-5 h-12 w-full rounded-2xl bg-white/5" />
          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="h-7 w-20 rounded-lg bg-white/10" />
            <div className="h-9 w-28 rounded-xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
