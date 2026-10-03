export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

interface FetchOptions extends RequestInit {
  getToken?: () => Promise<string | null>;
}

/**
 * A centralized fetch wrapper that automatically handles
 * Clerk Auth tokens and standardizes error handling.
 */
export async function fetchApi<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { getToken, headers: customHeaders, ...restOptions } = options;
  const headers = new Headers(customHeaders);

  // If a token getter is provided, attach the Bearer token
  if (getToken) {
    const token = await getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Set default content type to JSON if body is provided and not FormData
  if (restOptions.body && !(restOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(endpoint, {
    ...restOptions,
    headers,
  });

  // Handle No Content
  if (response.status === 204) {
    return {} as T;
  }

  let data;
  const contentType = response.headers.get("Content-Type");
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error || data?.message || "An error occurred during the API request",
      data
    );
  }

  return data as T;
}
