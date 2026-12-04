import {
  MOCK_PROPERTIES,
  MOCK_PROJECTS,
  MOCK_BLOG_POSTS,
  ADVISORY_SERVICES,
} from "@/data/mockData";
import type {
  Property,
  Project,
  BlogPost,
  ServiceItem,
  PropertyFilters,
  InquiryPayload,
} from "@/types/real-estate";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  email_verified: boolean;
  roles: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("shreeji_auth_token");
  } catch {
    return null;
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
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

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      json?.message ||
      (json?.errors ? Object.values(json.errors).flat().join(" ") : "API request failed");
    throw new Error(String(message));
  }
  return json as T;
}

function formatIndianPrice(rawDisplay: unknown, rawNumeric: unknown): string {
  const displayStr = String(rawDisplay ?? "").trim();
  const numericFromDisplay =
    displayStr !== "" && /^\d+(\.\d+)?$/.test(displayStr.replace(/,/g, ""))
      ? Number(displayStr.replace(/,/g, ""))
      : NaN;
  const amount = !Number.isNaN(numericFromDisplay)
    ? numericFromDisplay
    : Number(rawNumeric ?? NaN);

  if (displayStr !== "" && Number.isNaN(numericFromDisplay)) {
    return displayStr;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return displayStr || "Price on Request";
  }

  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return `₹${cr.toFixed(cr >= 10 ? 1 : 2)} Cr`;
  }
  if (amount >= 100_000) {
    const lac = amount / 100_000;
    return `₹${lac.toFixed(lac >= 10 ? 1 : 2)} Lac`;
  }
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function mapApiProperty(raw: Record<string, unknown>): Property {
  const numericId = String(raw.id ?? "");
  const areaSqft = Number(raw.area_sqft ?? 0);
  const gallery =
    Array.isArray(raw.gallery) && raw.gallery.length > 0
      ? (raw.gallery as string[])
      : [String(raw.hero_image ?? "/images/hero-architecture.jpg")];
  const heroImage =
    raw.hero_image && String(raw.hero_image).trim() !== ""
      ? String(raw.hero_image)
      : gallery[0] ?? "/images/hero-architecture.jpg";

  return {
    id: numericId,
    slug: String(raw.slug ?? ""),
    title: String(raw.title ?? ""),
    isDemoPlaceholder: String(raw.verification_status ?? "") === "extracted",
    purpose: (raw.purpose as Property["purpose"]) ?? "sale",
    category: (raw.category as Property["category"]) ?? "Sky Residence",
    locality: String(raw.locality ?? "Ahmedabad"),
    city: String(raw.city ?? "Ahmedabad"),
    priceDisplay: formatIndianPrice(raw.price_display, raw.price),
    budgetBucket:
      raw.purpose === "rent"
        ? "lease"
        : Number(raw.price ?? 0) >= 50000000
        ? "5cr-plus"
        : "2cr-5cr",
    bhk: String(raw.bhk ?? "N/A"),
    areaSqFt: areaSqft,
    areaDisplay: String(raw.area_display ?? `${areaSqft.toLocaleString()} sq.ft.`),
    availability: String(raw.availability ?? "Available") as Property["availability"],
    featured: Boolean(raw.featured),
    heroImage,
    gallery,
    summary: String(raw.summary ?? ""),
    description: String(raw.description ?? ""),
    specifications: Array.isArray(raw.specifications)
      ? (raw.specifications as { label: string; value: string }[])
      : [],
    amenities: Array.isArray(raw.amenities) ? (raw.amenities as string[]) : [],
    floorPlans: Array.isArray(raw.floor_plans)
      ? (raw.floor_plans as Array<Record<string, unknown>>).map((fp) => ({
          id: String(fp.id ?? ""),
          label: String(fp.label ?? ""),
          areaSqFt: Number(fp.area_sqft ?? 0),
          configuration: String(fp.configuration ?? ""),
          notes: String(fp.notes ?? ""),
        }))
      : [],
    builderPlaceholder: {
      name:
        (raw.builder as Record<string, unknown> | undefined)?.name?.toString() ??
        "Verified Developer",
      reraPlaceholder:
        String(raw.rera_number ?? "") ||
        (raw.builder as Record<string, unknown> | undefined)?.rera_registration_no?.toString() ||
        "GUJRERA Verified",
      note: "Synced from Shreeji Realtors Laravel API.",
    },
    coordinatesPlaceholder: `${String(raw.locality ?? "Ahmedabad")}, Gujarat`,
  };
}

export async function fetchPropertiesPaginated(
  filters?: PropertyFilters & { page?: number; sort?: string; perPage?: number }
): Promise<PaginatedResponse<Property>> {
  const params = new URLSearchParams();
  if (filters?.purpose && filters.purpose !== "all") params.set("purpose", filters.purpose);
  if (filters?.locality && filters.locality !== "all") params.set("locality", filters.locality);
  if (filters?.category && filters.category !== "all") params.set("type", filters.category);
  if (filters?.bhk && filters.bhk !== "all") params.set("bhk", filters.bhk);
  if (filters?.availability && filters.availability !== "all") {
    params.set("availability", filters.availability);
  }
  if (filters?.minArea && filters.minArea > 0) params.set("min_area", String(filters.minArea));
  if (filters?.query?.trim()) params.set("q", filters.query.trim());
  if (filters?.sort) params.set("sort", filters.sort);
  if (filters?.page) params.set("page", String(filters.page));
  if (filters?.perPage) params.set("per_page", String(filters.perPage));

  const res = await apiFetch<{
    data: Record<string, unknown>[];
    meta?: PaginatedResponse<Property>["meta"];
  }>(`/properties?${params.toString()}`);

  return {
    data: res.data.map(mapApiProperty),
    meta: res.meta,
  };
}

export async function getProperties(
  filters?: PropertyFilters & { perPage?: number; sort?: string }
): Promise<Property[]> {
  try {
    const res = await fetchPropertiesPaginated({
      perPage: 50,
      ...filters,
    });
    return res.data;
  } catch {
    // Graceful fallback during offline static build
    let list = [...MOCK_PROPERTIES];
    if (filters?.purpose && filters.purpose !== "all") {
      list = list.filter((p) => p.purpose === filters.purpose);
    }
    return list;
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | undefined> {
  try {
    const res = await apiFetch<{ data: Record<string, unknown> }>(`/properties/${slug}`);
    return mapApiProperty(res.data);
  } catch {
    return MOCK_PROPERTIES.find((p) => p.slug === slug);
  }
}

export async function getProjects(): Promise<Project[]> {
  return MOCK_PROJECTS;
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  return MOCK_PROJECTS.find((p) => p.slug === slug);
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  return MOCK_BLOG_POSTS;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
  return MOCK_BLOG_POSTS.find((b) => b.slug === slug);
}

export async function getServices(): Promise<ServiceItem[]> {
  return ADVISORY_SERVICES;
}

export async function submitInquiry(
  payload: InquiryPayload
): Promise<{ success: boolean; referenceId: string; message: string }> {
  const body = {
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    interest: payload.interest,
    message: payload.message,
    preferred_visit_date: payload.preferredDate || undefined,
    property_id:
      payload.propertyId && !Number.isNaN(Number(payload.propertyId))
        ? Number(payload.propertyId)
        : undefined,
    source: "nextjs-web",
  };

  const res = await apiFetch<{
    success: boolean;
    reference_id: string;
    message: string;
  }>("/inquiries", {
    method: "POST",
    body: JSON.stringify(body),
  });

  return {
    success: res.success,
    referenceId: res.reference_id,
    message: res.message,
  };
}

// Auth & Customer Portal APIs
export async function loginUser(email: string, password: string) {
  return apiFetch<{ token: string; user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, device_name: "nextjs-web" }),
  });
}

export async function registerCustomer(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}) {
  return apiFetch<{ token: string; user: AuthUser; message: string }>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function logoutUser() {
  return apiFetch<{ message: string }>("/auth/logout", { method: "POST" });
}

export async function fetchCurrentUser() {
  return apiFetch<{ user: AuthUser }>("/auth/me");
}

export async function fetchCustomerInquiries() {
  return apiFetch<{ data: Record<string, unknown>[] }>("/customer/inquiries");
}

export async function fetchCustomerSiteVisits() {
  return apiFetch<{ data: Record<string, unknown>[] }>("/customer/site-visits");
}

export async function toggleServerFavorite(propertyId: number) {
  return apiFetch<{ favorited: boolean }>(`/customer/favorites/${propertyId}`, {
    method: "POST",
  });
}

export async function fetchServerFavorites() {
  const res = await apiFetch<{ data: Record<string, unknown>[] }>("/customer/favorites");
  return res.data.map(mapApiProperty);
}
