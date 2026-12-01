export class ApiError extends Error {
  constructor(message, { status = 0, data = null, config = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.config = config;
  }
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function pipe(value, handlers) {
  let result = value;
  for (const handler of handlers) result = await handler(result);
  return result;
}

export function createHttpClient({ baseURL }) {
  const requestHandlers = [];
  const responseHandlers = [];
  const errorHandlers = [];

  const interceptors = {
    request: { use: (onRequest) => requestHandlers.push(onRequest) },
    response: {
      use: (onResponse, onError) => {
        if (onResponse) responseHandlers.push(onResponse);
        if (onError) errorHandlers.push(onError);
      },
    },
  };

  async function send(config) {
    let response;
    try {
      response = await fetch(`${baseURL}${config.url}`, {
        method: config.method,
        headers: config.headers,
        body: config.body,
        signal: config.signal,
      });
    } catch (cause) {
      if (cause.name === 'AbortError') throw cause;
      throw new ApiError(`Cannot reach the server at ${baseURL}.`);
    }
    return { status: response.status, ok: response.ok, data: await parseBody(response), config };
  }

  async function request(config) {
    try {
      const prepared = await pipe({ method: 'GET', headers: {}, ...config }, requestHandlers);
      return await pipe(await send(prepared), responseHandlers);
    } catch (error) {
      throw await pipe(error, errorHandlers);
    }
  }

  return {
    interceptors,
    request,
    get: (url, config) => request({ ...config, url, method: 'GET' }),
    post: (url, data, config) => request({ ...config, url, data, method: 'POST' }),
    patch: (url, data, config) => request({ ...config, url, data, method: 'PATCH' }),
  };
}
