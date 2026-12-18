const RAW_API_URL = (import.meta.env.VITE_API_URL || "").trim().replace(/\/$/, "");
const NORMALIZED_HOST =
  RAW_API_URL && !RAW_API_URL.includes(".") && !RAW_API_URL.includes("localhost")
    ? `${RAW_API_URL}.onrender.com`
    : RAW_API_URL;
const API_BASE =
  NORMALIZED_HOST && !/^https?:\/\//i.test(NORMALIZED_HOST)
    ? `https://${NORMALIZED_HOST}`
    : NORMALIZED_HOST;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  return localStorage.getItem("astralens_token");
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem("astralens_token", token);
  } else {
    localStorage.removeItem("astralens_token");
    localStorage.removeItem("astralens_user");
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (typeof err?.detail === "string") {
        message = err.detail;
      } else if (Array.isArray(err?.detail) && err.detail[0]?.msg) {
        message = err.detail[0].msg;
      }
    } catch {
      // ignore json parse failure
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return res.json() as Promise<T>;
}

export function getApiUrl(path: string): string {
  return `${API_BASE}${path}`;
}
