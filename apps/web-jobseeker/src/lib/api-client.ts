const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type ErrorResponse = {
  message?: string | string[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    // The request never reached the server: backend down, no network, or blocked by CORS.
    throw new ApiError('We could not reach the server. Please try again in a moment.', 0);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorResponse = payload as ErrorResponse | null;
    const message = errorResponse?.message;
    const errorMessage = Array.isArray(message)
      ? message.join(', ')
      : message || 'Something went wrong. Please try again.';

    throw new ApiError(errorMessage, response.status);
  }

  return payload as T;
}
