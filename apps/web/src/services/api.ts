const API_ORIGIN =
  (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env
    .VITE_API_URL || "";
const BASE_URL = `${API_ORIGIN}/api/v1`;
export class ApiError extends Error {
  status: number;
  details?: any;
  constructor(message: string, status: number, details?: any) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const getAuthToken = (): string | null => {
  return localStorage.getItem("eduflow_token");
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem("eduflow_token", token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem("eduflow_token");
};

export async function request<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.error || "Network request failed",
      response.status,
      data.details,
    );
  }

  return data.data !== undefined ? data.data : data;
}

export const api = {
  get: <T = any>(url: string) => request<T>(url, { method: "GET" }),
  post: <T = any>(url: string, body?: any) =>
    request<T>(url, { method: "POST", body: JSON.stringify(body) }),
  put: <T = any>(url: string, body?: any) =>
    request<T>(url, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T = any>(url: string, body?: any) =>
    request<T>(url, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T = any>(url: string) => request<T>(url, { method: "DELETE" }),
};
