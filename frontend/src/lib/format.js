const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

export const formatNaira = (amount) => naira.format(amount);

export const koboToNaira = (kobo) => kobo / 100;

export const formatTime = (date) => new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const pluralize = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const slugify = (text = '') =>
  text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function availabilityLabel({ availableUnits }) {
  if (availableUnits == null) return null;
  if (availableUnits <= 0) return 'Sold out';
  return availableUnits === 1 ? 'Only 1 left' : `${availableUnits} available`;
}

export const firstName = (fullName = '') => fullName.trim().split(' ')[0];
