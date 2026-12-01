export const ROOM_ROUTE = '/rooms/:roomSlug';

export const ROUTES = {
  search: '/',
  room: (slug) => `/rooms/${encodeURIComponent(slug)}`,
  guest: '/book/guest',
  payment: '/book/payment',
  verifying: '/payment/callback',
  failed: '/payment/failed',
  confirmed: '/booking/confirmed',
  lookup: '/booking/lookup',
  booking: '/booking',
  concierge: '/concierge',
  tracking: '/requests',
  arrival: '/booking/arrival',
  access: '/booking/access',
  recommendations: '/booking/recommendations',
  staff: '/staff',
};
