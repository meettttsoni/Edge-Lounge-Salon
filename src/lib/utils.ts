export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

export function getNextDays(count = 14): Array<{ iso: string; dayShort: string; dateNum: string; monthShort: string }> {
  const days = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayShort: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateNum: String(d.getDate()),
      monthShort: d.toLocaleDateString('en-IN', { month: 'short' })
    });
  }
  return days;
}

export const BOOKING_STATUS_FLOW = ['Confirmed', 'Checked In', 'In Progress', 'Completed'] as const;

export const BOOKING_BADGE_STYLES: Record<string, string> = {
  Confirmed: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  'Checked In': 'bg-amber-50 text-amber-900 border-amber-200',
  'In Progress': 'bg-purple-50 text-purple-900 border-purple-200',
  Completed: 'bg-stone-100 text-stone-800 border-stone-300',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200'
};

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
