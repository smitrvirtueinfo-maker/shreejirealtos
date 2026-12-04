export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

export const TOKEN_KEY = "shreeji_admin_token";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  roles: string[];
  permissions: string[];
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function adminFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 204) return {} as T;

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      json?.message ||
      (json?.errors ? Object.values(json.errors).flat().join(" ") : `Request failed (${res.status})`);
    throw new Error(String(msg));
  }
  return json as T;
}

export async function adminLogin(email: string, password: string) {
  return adminFetch<{ token: string; user: AdminUser }>("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function adminLogout() {
  return adminFetch<{ message: string }>("/auth/logout", { method: "POST" });
}

export async function fetchAdminMe() {
  return adminFetch<{ user: AdminUser }>("/auth/me");
}
