export type ListingPurpose = "sale" | "rent" | "commercial";

export type PropertyCategory =
  | "Penthouse"
  | "Sky Residence"
  | "Villa & Bungalow"
  | "Grade-A Office"
  | "Retail Showroom"
  | "Corporate Floor";

export type AvailabilityStatus =
  | "Available"
  | "Pre-Launch"
  | "Under Advisory"
  | "Lease Ready"
  | "Demo Placeholder — Available"
  | "Demo Placeholder — Pre-Launch"
  | "Demo Placeholder — Under Advisory"
  | "Demo Placeholder — Lease Ready"
  | (string & {});

export interface PropertyFloorPlan {
  id: string;
  label: string;
  areaSqFt: number;
  configuration: string;
  notes: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  isDemoPlaceholder: boolean;
  purpose: ListingPurpose;
  category: PropertyCategory | (string & {});
  locality: string;
  city: string;
  priceDisplay: string;
  budgetBucket: "under-2cr" | "2cr-5cr" | "5cr-plus" | "lease";
  bhk: string;
  areaSqFt: number;
  areaDisplay: string;
  availability: AvailabilityStatus;
  featured: boolean;
  heroImage: string;
  gallery: string[];
  summary: string;
  description: string;
  specifications: { label: string; value: string }[];
  amenities: string[];
  floorPlans: PropertyFloorPlan[];
  builderPlaceholder: {
    name: string;
    reraPlaceholder: string;
    note: string;
  };
  coordinatesPlaceholder: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  isDemoPlaceholder: boolean;
  type: "Residential" | "Commercial" | "Mixed-Use";
  locality: string;
  status: string;
  configurations: string;
  areaRange: string;
  heroImage: string;
  gallery: string[];
  tagline: string;
  description: string;
  amenities: string[];
  floorPlans: PropertyFloorPlan[];
  builderName: string;
  availabilityNote: string;
  reraNumber?: string;
  has3dExperience?: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  iconName: "Home" | "KeyRound" | "Building2" | "TrendingUp" | "Landmark";
}

export interface Locality {
  id: string;
  name: string;
  corridor: string;
  profile: string;
  image: string;
}

export interface PartnerPlaceholder {
  id: string;
  name: string;
  category: string;
  note: string;
}

export interface TeamMemberPlaceholder {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
}

export interface TestimonialPlaceholder {
  id: string;
  clientLabel: string;
  context: string;
  quote: string;
  isPlaceholder: true;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  image: string;
  sections: { heading: string; body: string }[];
}

export interface PropertyFilters {
  query?: string;
  purpose?: ListingPurpose | "all";
  locality?: string;
  category?: string;
  bhk?: string;
  budget?: string;
  minArea?: number;
  availability?: string;
  favoritesOnly?: boolean;
}

export interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  interest: string;
  preferredDate?: string;
  message: string;
  propertyId?: string;
}

export type SpatialUnitStatus = "available" | "reserved" | "sold" | (string & {});

export interface SpatialUnit {
  id: string;
  unitNumber: string;
  configuration: string;
  carpetAreaSqFt: number;
  superBuiltupAreaSqFt: number;
  price: number | null;
  priceDisplay: string;
  currency: string;
  facing: string;
  availabilityStatus: SpatialUnitStatus;
  floorNumber?: number;
  buildingCode?: string;
}

export interface SpatialFloor {
  id: string;
  floorNumber: number;
  label: string;
  totalAreaSqFt: number;
  units: SpatialUnit[];
}

export interface SpatialBuilding {
  id: string;
  name: string;
  code: string;
  totalFloors: number;
  status: string;
  floors: SpatialFloor[];
}

export interface ThreeDAssetItem {
  id: string;
  title: string;
  format: string;
  fileUrl: string;
  posterUrl?: string;
  buildingId?: string | null;
  isActive: boolean;
  isDemoModel: boolean;
}

export interface VirtualTourHotspot {
  id: string;
  label: string;
  room: string;
  dimensions?: string;
  description: string;
  position: [number, number, number];
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
}

export interface VirtualTourScene {
  id: string;
  label: string;
  panoramaUrl?: string;
  description?: string;
}

export interface VirtualTourItem {
  id: string;
  title: string;
  provider: string;
  tourUrl: string;
  thumbnailUrl: string;
  scenes: VirtualTourScene[];
  hotspots: VirtualTourHotspot[];
}

export interface ProjectThreeDExperience {
  id: string;
  slug: string;
  name: string;
  projectType: "Residential" | "Commercial" | "Mixed-Use" | string;
  status: string;
  locality: string;
  tagline: string;
  heroImage: string;
  gallery: string[];
  isDemoPlaceholder: boolean;
  buildings: SpatialBuilding[];
  floorPlans: PropertyFloorPlan[];
  threeDAssets: ThreeDAssetItem[];
  virtualTours: VirtualTourItem[];
}

export interface SiteVisitPayload {
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  propertyId?: string;
  projectId?: string;
  scheduledAt: string;
  durationMinutes?: number;
  notes?: string;
}
