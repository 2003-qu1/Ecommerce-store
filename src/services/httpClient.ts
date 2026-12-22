import { APP_CONFIG } from './config';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string;
}

/**
 * Ready-to-use HTTP client for Stage 2 independent backend API integration.
 * Components never call fetch directly — they go through src/services/api.ts.
 */
export async function httpRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    APP_CONFIG.apiTimeoutMs
  );

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const response = await fetch(
      `${APP_CONFIG.apiBaseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`,
      {
        ...options,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      const errBody = await response.json().catch(() => undefined);
      throw new ApiError(
        errBody?.message || `Request failed with status ${response.status}`,
        response.status,
        errBody
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}
