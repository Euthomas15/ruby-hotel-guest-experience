import { http } from './http.js';

const requestsPath = (bookingId) => `/bookings/${encodeURIComponent(bookingId)}/requests`;

export const bookingsApi = {
  create: (details) => http.post('/bookings', details),
  lookup: ({ bookingReference, email }) => http.post('/bookings/lookup', { bookingReference, email }),
  createServiceRequest: (bookingId, details) => http.post(requestsPath(bookingId), details, { auth: 'guest' }),
  getServiceRequests: (bookingId) => http.get(requestsPath(bookingId), { auth: 'guest' }),
};
