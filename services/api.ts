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
  ProjectThreeDExperience,
  SpatialBuilding,
  SpatialFloor,
  SpatialUnit,
  SiteVisitPayload,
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

function mapApiProject(raw: Record<string, unknown>): Project {
  const gallery =
    Array.isArray(raw.gallery) && raw.gallery.length > 0
      ? (raw.gallery as string[])
      : [String(raw.hero_image ?? "/images/hero-architecture.jpg")];
  const heroImage =
    raw.hero_image && String(raw.hero_image).trim() !== ""
      ? String(raw.hero_image)
      : gallery[0] ?? "/images/hero-architecture.jpg";
  const builderObj = raw.builder as Record<string, unknown> | undefined;

  return {
    id: String(raw.id ?? ""),
    slug: String(raw.slug ?? ""),
    name: String(raw.name ?? ""),
    isDemoPlaceholder: false,
    type: ((raw.type as string) || "Residential") as Project["type"],
    locality: String(raw.locality ?? "Ahmedabad"),
    status: String(raw.status ?? "Active"),
    configurations: String(raw.configurations ?? "Curated Configurations"),
    areaRange: String(raw.area_range ?? "Area on Request"),
    heroImage,
    gallery,
    tagline: String(raw.tagline ?? ""),
    description: String(raw.description ?? ""),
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
    builderName: builderObj?.name ? String(builderObj.name) : "Partner Developer",
    availabilityNote: "Live project hierarchy synced from Shreeji Realtors Laravel CRM.",
    reraNumber: raw.rera_number ? String(raw.rera_number) : undefined,
    has3dExperience: Boolean(raw.has_3d_experience ?? true),
  };
}

export function buildDemoThreeDExperience(project: Project): ProjectThreeDExperience {
  const isCommercial = project.type === "Commercial";
  const floorCount = isCommercial ? 8 : 6;
  const unitsPerFloor = isCommercial ? 3 : 4;
  const buildingDefs = isCommercial
    ? [{ id: "bldg-demo-1", name: project.name, code: "CORE-A" }]
    : [
        { id: "bldg-demo-1", name: "Wing A — East Pavilion", code: "WING-A" },
        { id: "bldg-demo-2", name: "Wing B — Courtyard Tower", code: "WING-B" },
      ];

  const statusCycle: Array<SpatialUnit["availabilityStatus"]> = [
    "available",
    "available",
    "reserved",
    "sold",
  ];
  const facings = ["East", "North-East", "West", "South-East"];
  const baseArea = project.floorPlans[0]?.areaSqFt ?? (isCommercial ? 4800 : 4200);

  const buildings: SpatialBuilding[] = buildingDefs.map((b, bIdx) => {
    const floors: SpatialFloor[] = [];
    for (let f = 1; f <= floorCount; f++) {
      const units: SpatialUnit[] = [];
      for (let u = 1; u <= unitsPerFloor; u++) {
        const status = statusCycle[(f + u + bIdx) % statusCycle.length];
        const unitArea = Math.round(baseArea + (u - 1) * 320);
        units.push({
          id: `${b.id}-f${f}-u${u}`,
          unitNumber: `${b.code}-${f}0${u}`,
          configuration: isCommercial
            ? `Corporate Plate ${u}`
            : project.configurations.includes("Villa")
            ? "5 BHK Courtyard Villa"
            : f >= floorCount
            ? "5 BHK Sky Penthouse"
            : "4 BHK Sky Residence",
          carpetAreaSqFt: Math.round(unitArea * 0.65),
          superBuiltupAreaSqFt: unitArea,
          price: null,
          priceDisplay: "Price on Request (Demo Placeholder)",
          currency: "INR",
          facing: facings[(u + bIdx) % facings.length],
          availabilityStatus: status,
          floorNumber: f,
          buildingCode: b.code,
        });
      }
      floors.push({
        id: `${b.id}-floor-${f}`,
        floorNumber: f,
        label: `Level ${String(f).padStart(2, "0")}`,
        totalAreaSqFt: units.reduce((acc, item) => acc + item.superBuiltupAreaSqFt, 0),
        units,
      });
    }

    return {
      id: b.id,
      name: b.name,
      code: b.code,
      totalFloors: floorCount,
      status: project.status,
      floors,
    };
  });

  return {
    id: project.id,
    slug: project.slug,
    name: project.name,
    projectType: project.type,
    status: project.status,
    locality: project.locality,
    tagline: project.tagline,
    heroImage: project.heroImage,
    gallery: project.gallery,
    isDemoPlaceholder: true,
    buildings,
    floorPlans: project.floorPlans,
    threeDAssets: [],
    virtualTours: [
      {
        id: `vt-demo-${project.id}`,
        title: `${project.name} — Architectural Residence Walkthrough`,
        provider: "procedural",
        tourUrl: project.heroImage,
        thumbnailUrl: project.heroImage,
        scenes: [
          {
            id: "scene-living",
            label: "Double-Height Living Pavilion",
            panoramaUrl: project.heroImage,
            description: "Procedural architectural interior study with day/night illumination.",
          },
          {
            id: "scene-courtyard",
            label: "Shaded Veranda & Water Court",
            panoramaUrl: "/images/ahmedabad-courtyard.jpg",
            description: "Carved stone jaali light study and cross-ventilated courtyard.",
          },
          {
            id: "scene-suite",
            label: "Master Suite & Sky Deck",
            panoramaUrl: "/images/residential-sanctuary.jpg",
            description: "Corner glazing overlooking West Ahmedabad green canopy.",
          },
        ],
        hotspots: [
          {
            id: "hs-foyer",
            label: "Private Lift Foyer",
            room: "Arrival Foyer",
            dimensions: "14' × 11' (Demo)",
            description: "Direct biometric elevator vestibule opening onto honed travertine flooring.",
            position: [-3.1, 1.35, 2.2],
            cameraPosition: [-1.2, 1.7, 3.8],
            cameraTarget: [-3.1, 1.2, 2.0],
          },
          {
            id: "hs-living",
            label: "Double-Height Living",
            room: "Grand Living Volume",
            dimensions: "28' × 18' (Demo)",
            description: "North-east oriented living lounge framed by bronze louvers and sunset deck.",
            position: [0.0, 1.4, 0.2],
            cameraPosition: [3.2, 2.1, 3.6],
            cameraTarget: [0.0, 1.1, 0.0],
          },
          {
            id: "hs-terrace",
            label: "Landscaped Sky Deck",
            room: "Veranda & Plunge Deck",
            dimensions: "22' × 10' (Demo)",
            description: "Deep cantilevered overhang tuned for Ahmedabad's afternoon solar angle.",
            position: [2.8, 1.2, -1.6],
            cameraPosition: [4.8, 2.0, 0.8],
            cameraTarget: [2.4, 1.1, -1.8],
          },
          {
            id: "hs-master",
            label: "Primary Corner Suite",
            room: "Master Sanctuary",
            dimensions: "20' × 16' (Demo)",
            description: "Acoustic laminated glazing with walk-in wardrobe and timber ceiling detail.",
            position: [-2.2, 1.45, -2.1],
            cameraPosition: [-0.2, 1.8, -0.4],
            cameraTarget: [-2.4, 1.2, -2.2],
          },
        ],
      },
    ],
  };
}

export async function getProjects(): Promise<Project[]> {
  try {
    const res = await apiFetch<{ data: Record<string, unknown>[] }>("/projects?per_page=24");
    if (Array.isArray(res.data) && res.data.length > 0) {
      return res.data.map(mapApiProject);
    }
    return MOCK_PROJECTS;
  } catch {
    return MOCK_PROJECTS;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  try {
    const res = await apiFetch<{ data: Record<string, unknown> }>(`/projects/${slug}`);
    return mapApiProject(res.data);
  } catch {
    return MOCK_PROJECTS.find((p) => p.slug === slug);
  }
}

export async function getProjectThreeDExperience(
  slug: string
): Promise<ProjectThreeDExperience | undefined> {
  try {
    const res = await apiFetch<{ data: Record<string, unknown> }>(`/3d-experience/${slug}`);
    const d = res.data;
    const rawBuildings = Array.isArray(d.buildings)
      ? (d.buildings as Array<Record<string, unknown>>)
      : [];

    const buildings: SpatialBuilding[] = rawBuildings.map((b) => {
      const bCode = String(b.code ?? "BLDG");
      const rawFloors = Array.isArray(b.floors)
        ? (b.floors as Array<Record<string, unknown>>)
        : [];
      return {
        id: String(b.id ?? ""),
        name: String(b.name ?? "Tower"),
        code: bCode,
        totalFloors: Number(b.total_floors ?? rawFloors.length),
        status: String(b.status ?? "Active"),
        floors: rawFloors.map((f) => {
          const fNum = Number(f.floor_number ?? 1);
          const rawUnits = Array.isArray(f.units)
            ? (f.units as Array<Record<string, unknown>>)
            : [];
          return {
            id: String(f.id ?? ""),
            floorNumber: fNum,
            label: String(f.label ?? `Level ${fNum}`),
            totalAreaSqFt: Number(f.total_area_sqft ?? 0),
            units: rawUnits.map((u) => ({
              id: String(u.id ?? ""),
              unitNumber: String(u.unit_number ?? ""),
              configuration: String(u.configuration ?? ""),
              carpetAreaSqFt: Number(u.carpet_area_sqft ?? 0),
              superBuiltupAreaSqFt: Number(u.super_builtup_area_sqft ?? 0),
              price: u.price !== null && u.price !== undefined ? Number(u.price) : null,
              priceDisplay: formatIndianPrice(undefined, u.price),
              currency: String(u.currency ?? "INR"),
              facing: String(u.facing ?? "East"),
              availabilityStatus: String(
                u.availability_status ?? "available"
              ).toLowerCase() as SpatialUnit["availabilityStatus"],
              floorNumber: fNum,
              buildingCode: bCode,
            })),
          };
        }),
      };
    });

    const fallbackProject = MOCK_PROJECTS.find((p) => p.slug === slug) ?? MOCK_PROJECTS[0];
    const demoRef = buildDemoThreeDExperience(fallbackProject);

    return {
      id: String(d.id ?? ""),
      slug: String(d.slug ?? slug),
      name: String(d.name ?? ""),
      projectType: String(d.project_type ?? "Residential"),
      status: String(d.status ?? "Active"),
      locality: String(d.locality ?? "Ahmedabad"),
      tagline: String(d.tagline ?? ""),
      heroImage: String(d.hero_image ?? "/images/hero-architecture.jpg"),
      gallery: Array.isArray(d.gallery) ? (d.gallery as string[]) : [],
      isDemoPlaceholder: false,
      buildings: buildings.length > 0 ? buildings : demoRef.buildings,
      floorPlans: Array.isArray(d.floor_plans)
        ? (d.floor_plans as Array<Record<string, unknown>>).map((fp) => ({
            id: String(fp.id ?? ""),
            label: String(fp.label ?? ""),
            areaSqFt: Number(fp.area_sqft ?? 0),
            configuration: String(fp.configuration ?? ""),
            notes: String(fp.notes ?? ""),
          }))
        : [],
      threeDAssets: Array.isArray(d.three_d_assets)
        ? (d.three_d_assets as Array<Record<string, unknown>>).map((a) => ({
            id: String(a.id ?? ""),
            title: String(a.title ?? "Architectural 3D Model"),
            format: String(a.format ?? "glb"),
            fileUrl: String(a.file_url ?? ""),
            posterUrl: a.poster_url ? String(a.poster_url) : undefined,
            buildingId: a.building_id ? String(a.building_id) : null,
            isActive: Boolean(a.is_active ?? true),
            isDemoModel: Boolean(a.is_demo_model ?? false),
          }))
        : [],
      virtualTours:
        Array.isArray(d.virtual_tours) && d.virtual_tours.length > 0
          ? (d.virtual_tours as Array<Record<string, unknown>>).map((vt) => ({
              id: String(vt.id ?? ""),
              title: String(vt.title ?? "360° Virtual Tour"),
              provider: String(vt.provider ?? "panorama"),
              tourUrl: String(vt.tour_url ?? "/images/residential-sanctuary.jpg"),
              thumbnailUrl: String(vt.thumbnail_url ?? "/images/residential-sanctuary.jpg"),
              scenes: Array.isArray(vt.scenes)
                ? (vt.scenes as ProjectThreeDExperience["virtualTours"][number]["scenes"])
                : [],
              hotspots: Array.isArray(vt.hotspots)
                ? (vt.hotspots as ProjectThreeDExperience["virtualTours"][number]["hotspots"])
                : demoRef.virtualTours[0].hotspots,
            }))
          : demoRef.virtualTours,
    };
  } catch {
    const project = MOCK_PROJECTS.find((p) => p.slug === slug);
    if (!project) return undefined;
    return buildDemoThreeDExperience(project);
  }
}

export async function bookSiteVisit(
  payload: SiteVisitPayload
): Promise<{ success: boolean; referenceCode: string }> {
  const res = await apiFetch<{
    success: boolean;
    reference_code: string;
  }>("/site-visits", {
    method: "POST",
    body: JSON.stringify({
      visitor_name: payload.visitorName,
      visitor_email: payload.visitorEmail,
      visitor_phone: payload.visitorPhone,
      property_id:
        payload.propertyId && !Number.isNaN(Number(payload.propertyId))
          ? Number(payload.propertyId)
          : undefined,
      project_id:
        payload.projectId && !Number.isNaN(Number(payload.projectId))
          ? Number(payload.projectId)
          : undefined,
      scheduled_at: payload.scheduledAt,
      duration_minutes: payload.durationMinutes ?? 60,
      notes: payload.notes,
    }),
  });

  return {
    success: res.success,
    referenceCode: res.reference_code,
  };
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
