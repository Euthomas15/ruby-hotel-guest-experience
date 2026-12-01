import { http } from './http.js';

export const paymentsApi = {
  initializePaystack: (bookingId) => http.post('/payments/paystack/initialize', { bookingId }),
  verify: (reference) => http.get(`/payments/${encodeURIComponent(reference)}/verify`),
};
