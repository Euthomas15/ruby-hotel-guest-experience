const DAY_MS = 86_400_000;

export function toISODate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export const daysFromToday = (days) => toISODate(new Date(Date.now() + days * DAY_MS));

export function nightsBetween(checkIn, checkOut) {
  const days = (new Date(`${checkOut}T00:00:00`) - new Date(`${checkIn}T00:00:00`)) / DAY_MS;
  return Number.isFinite(days) ? Math.max(1, days) : 1;
}

const dayFormat = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
const yearFormat = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const formatStayDates = (checkIn, checkOut) =>
  `${dayFormat.format(new Date(`${checkIn}T00:00:00`))} – ${yearFormat.format(new Date(`${checkOut}T00:00:00`))}`;
