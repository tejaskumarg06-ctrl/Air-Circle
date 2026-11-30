import type { CpcbAqiCategory } from '../../shared/types';

export function getAqiCategoryStyle(category: CpcbAqiCategory | null): {
  bg: string;
  text: string;
  border: string;
} {
  switch (category) {
    case 'Good':
      return { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'Satisfactory':
      return { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200' };
    case 'Moderately Polluted':
      return { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200' };
    case 'Poor':
      return { bg: 'bg-orange-50', text: 'text-orange-900', border: 'border-orange-300' };
    case 'Very Poor':
      return { bg: 'bg-rose-50', text: 'text-rose-900', border: 'border-rose-300' };
    case 'Severe':
      return { bg: 'bg-red-100', text: 'text-red-950', border: 'border-red-400' };
    default:
      return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' };
  }
}

export function formatLocalTime(iso: string | null | undefined, timezone?: string): string {
  if (!iso) return 'Unavailable';
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: timezone && timezone !== 'auto' ? timezone : undefined,
    }).format(date);
  } catch {
    return iso;
  }
}
