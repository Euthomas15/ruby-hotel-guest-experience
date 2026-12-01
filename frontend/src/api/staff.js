import { http } from './http.js';

export const staffApi = {
  login: ({ email, password }) => http.post('/staff/login', { email, password }),
  updateRequestStatus: (requestId, status) =>
    http.patch(`/staff/requests/${encodeURIComponent(requestId)}/status`, { status }, { auth: 'staff' }),
};
