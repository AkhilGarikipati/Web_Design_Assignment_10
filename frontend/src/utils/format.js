const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const relativeFormatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

/** 85000 -> "$85,000" */
export const formatSalary = (amount) => currencyFormatter.format(amount);

/** ISO date -> "Dec 1, 2026" */
export const formatDate = (value) => dateFormatter.format(new Date(value));

const UNITS = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
];

/** ISO date -> "2 days ago", "4 hours ago", "just now" */
export function formatRelativeTime(value, now = Date.now()) {
  const seconds = Math.round((new Date(value).getTime() - now) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeFormatter.format(Math.trunc(seconds / size), unit);
  }
  return 'just now';
}

/** "85,000" / "$85000" -> 85000 (digits only); "" when nothing numeric was typed. */
export const parseSalaryInput = (text) => {
  const digits = String(text).replace(/[^\d]/g, '');
  return digits ? Number(digits) : '';
};
