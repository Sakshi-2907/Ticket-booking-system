export interface CategoryVisual {
  badge: string;
  gradientBar: string;
  glow: string;
}

const CATEGORY_MAP: Record<string, CategoryVisual> = {
  music: {
    badge: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200',
    gradientBar: 'from-cyan-400 via-teal-400 to-emerald-400',
    glow: 'from-cyan-500/20 to-teal-500/5',
  },
  technology: {
    badge: 'border-sky-400/30 bg-sky-500/15 text-sky-200',
    gradientBar: 'from-sky-400 via-cyan-400 to-blue-500',
    glow: 'from-sky-500/20 to-blue-500/5',
  },
  comedy: {
    badge: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
    gradientBar: 'from-amber-400 via-orange-400 to-rose-400',
    glow: 'from-amber-500/20 to-orange-500/5',
  },
  sports: {
    badge: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    gradientBar: 'from-emerald-400 via-teal-400 to-cyan-400',
    glow: 'from-emerald-500/20 to-teal-500/5',
  },
  theater: {
    badge: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
    gradientBar: 'from-rose-400 via-pink-400 to-amber-400',
    glow: 'from-rose-500/20 to-amber-500/5',
  },
};

const DEFAULT_VISUAL: CategoryVisual = {
  badge: 'border-teal-400/30 bg-teal-500/15 text-teal-200',
  gradientBar: 'from-teal-400 via-cyan-400 to-sky-400',
  glow: 'from-teal-500/20 to-cyan-500/5',
};

export function getCategoryVisual(category: string): CategoryVisual {
  const key = category.trim().toLowerCase();
  return CATEGORY_MAP[key] ?? DEFAULT_VISUAL;
}

export const QUICK_CATEGORIES = ['All', 'Music', 'Technology', 'Comedy', 'Sports', 'Theater'] as const;
