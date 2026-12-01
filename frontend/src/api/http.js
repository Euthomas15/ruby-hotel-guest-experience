import { ApiError, createHttpClient } from './httpClient.js';
import { tokenStores } from './tokenStore.js';

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) throw new Error('VITE_API_BASE_URL is not set. Add it to frontend/.env.');

export const http = createHttpClient({ baseURL });

http.interceptors.request.use((config) => {
  if (config.data === undefined) return config;
  return {
    ...config,
    headers: { 'Content-Type': 'application/json', ...config.headers },
    body: JSON.stringify(config.data),
  };
});

http.interceptors.request.use((config) => {
  const token = config.auth && tokenStores[config.auth].get();
  if (!token) return config;
  return { ...config, headers: { ...config.headers, Authorization: `Bearer ${token}` } };
});

http.interceptors.response.use(
  (response) => {
    const body = response.data ?? {};
    if (!response.ok || body.success === false) {
      throw new ApiError(body.message || `Request failed (${response.status}).`, {
        status: response.status,
        data: body,
        config: response.config,
      });
    }
    return body.data;
  },
  (error) => {
    if (error instanceof ApiError && error.status === 401) {
      const auth = error.config?.auth;
      if (auth) tokenStores[auth].clear();
    }
    return error;
  },
);
