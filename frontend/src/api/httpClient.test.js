import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createHttpClient } from './httpClient.js';

const mockFetch = (status, body) => {
  globalThis.fetch = async (url, init) => {
    mockFetch.last = { url, init };
    return new Response(JSON.stringify(body), { status });
  };
};

test('runs request and response interceptors in order', async () => {
  mockFetch(200, { success: true, data: { id: 1 } });
  const client = createHttpClient({ baseURL: 'https://api.test' });
  client.interceptors.request.use((config) => ({ ...config, headers: { ...config.headers, A: '1' } }));
  client.interceptors.request.use((config) => ({ ...config, body: JSON.stringify(config.data) }));
  client.interceptors.response.use((response) => response.data.data);

  const result = await client.post('/rooms', { x: 1 });

  assert.deepEqual(result, { id: 1 });
  assert.equal(mockFetch.last.url, 'https://api.test/rooms');
  assert.equal(mockFetch.last.init.headers.A, '1');
  assert.equal(mockFetch.last.init.body, '{"x":1}');
});

test('routes thrown errors through error interceptors', async () => {
  mockFetch(401, { success: false, message: 'nope' });
  const client = createHttpClient({ baseURL: 'https://api.test' });
  client.interceptors.response.use(
    (response) => { throw new ApiError(response.data.message, { status: response.status, config: response.config }); },
    (error) => Object.assign(error, { handled: true }),
  );

  await assert.rejects(client.get('/x', { auth: 'guest' }), (error) => error.handled && error.status === 401 && error.config.auth === 'guest');
});

test('wraps network failures in ApiError', async () => {
  globalThis.fetch = async () => { throw new TypeError('failed'); };
  const client = createHttpClient({ baseURL: 'https://api.test' });
  await assert.rejects(client.get('/x'), ApiError);
});
