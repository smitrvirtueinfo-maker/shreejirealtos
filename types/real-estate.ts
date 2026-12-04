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
  isDemoPlaceholder: true;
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
  has3DExperience: boolean;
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
