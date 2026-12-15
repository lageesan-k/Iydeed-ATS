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
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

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
