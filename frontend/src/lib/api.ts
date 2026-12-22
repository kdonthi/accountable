// A small typed client for the backend's JSON API. Errors come back as ApiError,
// with one message per field when the backend sends them (DATA-5).

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  details: Record<string, unknown>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}, details = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.details = details;
  }
}

export const UNREACHABLE = "Couldn't reach Accountable. Check it's still running, then try again.";

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  }
  if (response.status === 204) return undefined as T;
  let data: Record<string, unknown> = {};
  try {
    data = await response.json();
  } catch {
    if (!response.ok) throw new ApiError(response.status, UNREACHABLE);
  }
  if (!response.ok) {
    const { message, errors, ...rest } = data as {
      message?: string;
      errors?: Record<string, string>;
    };
    throw new ApiError(response.status, message ?? "Something went wrong. Try again.", errors ?? {}, rest);
  }
  return data as T;
}

export function query(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: (path: string) => request<void>("DELETE", path),
};
