import { CalendarCheck2, ShieldCheck, Sparkles, Zap } from 'lucide-react';

interface AuthShowcaseProps {
  badge: string;
  headline: string;
  subtitle: string;
}

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: 'Atomic Seat Locking',
    desc: 'Zero overbooking under concurrent checkout traffic.',
  },
  {
    icon: CalendarCheck2,
    title: 'Instant Confirmation',
    desc: 'Locked-in ticket pricing & live seat inventory updates.',
  },
  {
    icon: ShieldCheck,
    title: 'Pre-Event Flexibility',
    desc: 'Cancel confirmed bookings anytime before doors open.',
  },
];

export function AuthShowcase({ badge, headline, subtitle }: AuthShowcaseProps) {
  return (
    <section className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0D1A36] via-[#091229] to-[#060B19] p-10 lg:flex">
      {/* Decorative glowing orbs */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-400/12 blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span>{badge}</span>
        </div>

        <h2 className="font-display mt-6 text-4xl font-bold leading-tight tracking-tight text-white">
          {headline}
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">{subtitle}</p>
      </div>

      <div className="relative z-10 mt-10 space-y-4">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-teal-400/10 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
        <span>Music &bull; Tech &bull; Comedy &bull; Sports</span>
        <span className="font-mono text-cyan-300/90">StagePass v2.0</span>
      </div>
    </section>
  );
}
