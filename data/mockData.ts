import type {
  Property,
  Project,
  ServiceItem,
  Locality,
  PartnerPlaceholder,
  TeamMemberPlaceholder,
  TestimonialPlaceholder,
  BlogPost,
} from "@/types/real-estate";

export const AHMEDABAD_LOCALITIES: Locality[] = [
  {
    id: "loc-sbr",
    name: "Sindhu Bhavan Road (SBR)",
    corridor: "West Ahmedabad",
    profile: "Premier luxury residential & high-street retail boulevard.",
    image: "/images/hero-architecture.jpg",
  },
  {
    id: "loc-ambli",
    name: "Ambli–Bopal Road",
    corridor: "West Ahmedabad",
    profile: "Low-density bespoke villas, golf-side estates, and sky penthouses.",
    image: "/images/ahmedabad-courtyard.jpg",
  },
  {
    id: "loc-prahlad",
    name: "Prahlad Nagar",
    corridor: "SG Highway Belt",
    profile: "Established corporate headquarters and executive residences.",
    image: "/images/commercial-tower.jpg",
  },
  {
    id: "loc-thaltej",
    name: "Thaltej & Shilaj",
    corridor: "North-West Corridor",
    profile: "Architectural residences balancing greenery with urban connectivity.",
    image: "/images/residential-sanctuary.jpg",
  },
  {
    id: "loc-science-city",
    name: "Science City",
    corridor: "SG Highway West",
    profile: "Expansive gated communities and contemporary family sanctuaries.",
    image: "/images/hero-architecture.jpg",
  },
  {
    id: "loc-gift",
    name: "SG Highway & GIFT Corridor",
    corridor: "Institutional & IT Belt",
    profile: "Grade-A commercial towers and institutional investment hubs.",
    image: "/images/commercial-tower.jpg",
  },
];

export const MOCK_PROPERTIES: Property[] = [
  {
    id: "prop-demo-01",
    slug: "ambli-courtyard-sky-residence",
    title: "The Courtyard Sky Residence",
    isDemoPlaceholder: true,
    purpose: "sale",
    category: "Penthouse",
    locality: "Ambli–Bopal Road",
    city: "Ahmedabad",
    priceDisplay: "Price on Request (Demo Placeholder)",
    budgetBucket: "5cr-plus",
    bhk: "4 BHK",
    areaSqFt: 4850,
    areaDisplay: "4,850 sq.ft. (Demo)",
    availability: "Demo Placeholder — Available",
    featured: true,
    heroImage: "/images/residential-sanctuary.jpg",
    gallery: [
      "/images/residential-sanctuary.jpg",
      "/images/hero-architecture.jpg",
      "/images/ahmedabad-courtyard.jpg",
    ],
    summary:
      "Phase 1 architectural showcase listing illustrating a double-height sky residence layout in West Ahmedabad.",
    description:
      "This demonstration listing illustrates the presentation of a flagship residential sanctuary in Phase 1. In Phase 2, verified inventory, live pricing, RERA registration numbers, and unit availability will sync directly from the Shreeji Realtors Laravel CRM.",
    specifications: [
      { label: "Configuration", value: "4 BHK + Private Terrace (Demo)" },
      { label: "Super Built-Up Area", value: "4,850 sq.ft. (Placeholder)" },
      { label: "Orientation", value: "East–North Cross-Ventilated" },
      { label: "Parking Allocation", value: "3 Covered Bays (Demo)" },
      { label: "Possession", value: "Pending Live CRM Data" },
    ],
    amenities: [
      "Private Elevator Foyer",
      "Double-Height Living Volume",
      "Landscaped Sky Deck",
      "Temperature-Controlled Lap Pool",
      "Residents' Reading Lounge",
      "24/7 Concierge & Security",
    ],
    floorPlans: [
      {
        id: "fp-01-a",
        label: "Lower Level — Living & Veranda",
        areaSqFt: 3100,
        configuration: "Foyer, Double-Height Living, Dining, Kitchen, 2 Suites",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
      {
        id: "fp-01-b",
        label: "Upper Level — Master Suite & Terrace",
        areaSqFt: 1750,
        configuration: "Master Pavilion, Study Lounge, Open Sky Deck",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Developer Profile (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Partner developer credentials will populate from backend records.",
    },
    coordinatesPlaceholder: "Ambli–Bopal Corridor, Ahmedabad (Illustrative Map Zone)",
  },
  {
    id: "prop-demo-02",
    slug: "sbr-travertine-villa-estate",
    title: "SBR Travertine Courtyard Villa",
    isDemoPlaceholder: true,
    purpose: "sale",
    category: "Villa & Bungalow",
    locality: "Sindhu Bhavan Road (SBR)",
    city: "Ahmedabad",
    priceDisplay: "Price on Request (Demo Placeholder)",
    budgetBucket: "5cr-plus",
    bhk: "5 BHK",
    areaSqFt: 6200,
    areaDisplay: "6,200 sq.ft. (Demo)",
    availability: "Demo Placeholder — Pre-Launch",
    featured: true,
    heroImage: "/images/ahmedabad-courtyard.jpg",
    gallery: [
      "/images/ahmedabad-courtyard.jpg",
      "/images/hero-architecture.jpg",
      "/images/residential-sanctuary.jpg",
    ],
    summary:
      "Phase 1 demonstration listing showcasing a contemporary Ahmedabad courtyard bungalow with jaali light screens.",
    description:
      "Designed as a Phase 1 UI reference for independent luxury bungalows along Sindhu Bhavan Road. All specifications, pricing, and availability indicators are explicit placeholders awaiting Phase 2 CRM integration.",
    specifications: [
      { label: "Configuration", value: "5 BHK Independent Villa (Demo)" },
      { label: "Plot & Built Area", value: "6,200 sq.ft. (Placeholder)" },
      { label: "Courtyard Feature", value: "Central Water Court & Jaali" },
      { label: "Parking Allocation", value: "4 Private Bays (Demo)" },
      { label: "Possession", value: "Pending Live CRM Data" },
    ],
    amenities: [
      "Private Reflecting Pool",
      "Carved Stone Jaali Facade",
      "Home Theatre & Wine Cellar Space",
      "Private Lift Shaft",
      "EV Charging Bay",
      "Solar-Ready Roof Terrace",
    ],
    floorPlans: [
      {
        id: "fp-02-a",
        label: "Ground & Courtyard Level",
        areaSqFt: 3400,
        configuration: "Arrival Court, Formal Lounge, Dining, Guest Suite",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
      {
        id: "fp-02-b",
        label: "First Floor Private Suites",
        areaSqFt: 2800,
        configuration: "3 Bedroom Suites, Family Den, Veranda",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Developer Profile (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Verified developer details will appear in Phase 2.",
    },
    coordinatesPlaceholder: "Sindhu Bhavan Road, Ahmedabad (Illustrative Map Zone)",
  },
  {
    id: "prop-demo-03",
    slug: "prahlad-nagar-grade-a-corporate-floor",
    title: "Prahlad Nagar Grade-A Corporate Floor",
    isDemoPlaceholder: true,
    purpose: "commercial",
    category: "Grade-A Office",
    locality: "Prahlad Nagar",
    city: "Ahmedabad",
    priceDisplay: "Lease / Sale Terms on Request (Demo)",
    budgetBucket: "2cr-5cr",
    bhk: "Commercial",
    areaSqFt: 5400,
    areaDisplay: "5,400 sq.ft. (Demo)",
    availability: "Demo Placeholder — Lease Ready",
    featured: true,
    heroImage: "/images/commercial-tower.jpg",
    gallery: [
      "/images/commercial-tower.jpg",
      "/images/hero-architecture.jpg",
    ],
    summary:
      "Phase 1 commercial showcase representing a full-floor Grade-A corporate suite on the SG Highway business belt.",
    description:
      "An illustrative commercial listing demonstrating how corporate office floors, retail showrooms, and institutional assets are presented on the Shreeji Realtors platform.",
    specifications: [
      { label: "Asset Class", value: "Grade-A Corporate Office (Demo)" },
      { label: "Floor Plate", value: "5,400 sq.ft. Contiguous (Placeholder)" },
      { label: "Ceiling Height", value: "12.5 ft Clear Slab-to-Slab" },
      { label: "Power Backup", value: "100% DG Redundancy" },
      { label: "Certifications", value: "Pending Live Building Specs" },
    ],
    amenities: [
      "Double-Height Arrival Lobby",
      "High-Speed Destination Elevators",
      "Executive Boardroom Zone",
      "Multi-Level Basement Parking",
      "24/7 Access Control",
      "Cafeteria & Breakout Terrace",
    ],
    floorPlans: [
      {
        id: "fp-03-a",
        label: "Typical Contiguous Office Plate",
        areaSqFt: 5400,
        configuration: "Open Workstation Grid, 4 Cabins, 2 Conference Rooms",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Commercial Developer (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Commercial asset specs will sync from Laravel backend.",
    },
    coordinatesPlaceholder: "Prahlad Nagar, SG Highway, Ahmedabad",
  },
  {
    id: "prop-demo-04",
    slug: "thaltej-executive-3bhk-residence",
    title: "Thaltej Sanctuary Residence",
    isDemoPlaceholder: true,
    purpose: "rent",
    category: "Sky Residence",
    locality: "Thaltej & Shilaj",
    city: "Ahmedabad",
    priceDisplay: "Monthly Lease on Request (Demo)",
    budgetBucket: "lease",
    bhk: "3 BHK",
    areaSqFt: 2650,
    areaDisplay: "2,650 sq.ft. (Demo)",
    availability: "Demo Placeholder — Lease Ready",
    featured: false,
    heroImage: "/images/hero-architecture.jpg",
    gallery: [
      "/images/hero-architecture.jpg",
      "/images/residential-sanctuary.jpg",
    ],
    summary:
      "Phase 1 executive rental placeholder illustrating curated long-term residential leasing in Thaltej.",
    description:
      "Demonstrates the residential leasing workflow for corporate expatriates and families seeking refined homes in Thaltej and Shilaj.",
    specifications: [
      { label: "Configuration", value: "3 BHK + Study (Demo)" },
      { label: "Area", value: "2,650 sq.ft. (Placeholder)" },
      { label: "Furnishing", value: "Semi-Furnished Architectural Finish" },
      { label: "Lease Tenure", value: "Minimum 11 / 24 Months (Demo)" },
    ],
    amenities: [
      "Landscaped Central Lawn",
      "Clubhouse & Fitness Studio",
      "2 Covered Parking Bays",
      "24/7 Gated Security",
    ],
    floorPlans: [
      {
        id: "fp-04-a",
        label: "3 BHK Residence Plan",
        areaSqFt: 2650,
        configuration: "Living–Dining, Balcony Deck, 3 Suites, Utility",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Developer Profile (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Verified leasing details will populate in Phase 2.",
    },
    coordinatesPlaceholder: "Thaltej–Shilaj Road, Ahmedabad",
  },
  {
    id: "prop-demo-05",
    slug: "science-city-pavilion-4bhk",
    title: "Science City Pavilion Residence",
    isDemoPlaceholder: true,
    purpose: "sale",
    category: "Sky Residence",
    locality: "Science City",
    city: "Ahmedabad",
    priceDisplay: "Price on Request (Demo Placeholder)",
    budgetBucket: "2cr-5cr",
    bhk: "4 BHK",
    areaSqFt: 3550,
    areaDisplay: "3,550 sq.ft. (Demo)",
    availability: "Demo Placeholder — Under Advisory",
    featured: false,
    heroImage: "/images/residential-sanctuary.jpg",
    gallery: [
      "/images/residential-sanctuary.jpg",
      "/images/ahmedabad-courtyard.jpg",
    ],
    summary:
      "Phase 1 demonstration residence in the Science City growth corridor with generous natural light.",
    description:
      "An illustrative 4 BHK residence showcase highlighting spacious family living in Ahmedabad's Science City micro-market.",
    specifications: [
      { label: "Configuration", value: "4 BHK Family Residence (Demo)" },
      { label: "Area", value: "3,550 sq.ft. (Placeholder)" },
      { label: "Balcony", value: "Wrap-Around Sunset Deck" },
    ],
    amenities: [
      "Indoor Swimming Pool",
      "Children's Sensory Park",
      "Banquet & Co-Working Lounge",
      "Jogging & Cycling Track",
    ],
    floorPlans: [
      {
        id: "fp-05-a",
        label: "4 BHK Typical Floor Plan",
        areaSqFt: 3550,
        configuration: "4 Bedrooms, 4 Baths, Family Lounge, Sit-Out",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Developer Profile (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Pending Phase 2 backend connection.",
    },
    coordinatesPlaceholder: "Science City Road, Ahmedabad",
  },
  {
    id: "prop-demo-06",
    slug: "sg-highway-flagship-retail-showroom",
    title: "SG Highway Flagship Retail Showroom",
    isDemoPlaceholder: true,
    purpose: "commercial",
    category: "Retail Showroom",
    locality: "SG Highway & GIFT Corridor",
    city: "Ahmedabad",
    priceDisplay: "Price / Lease on Request (Demo)",
    budgetBucket: "5cr-plus",
    bhk: "Commercial",
    areaSqFt: 7800,
    areaDisplay: "7,800 sq.ft. (Demo)",
    availability: "Demo Placeholder — Available",
    featured: false,
    heroImage: "/images/commercial-tower.jpg",
    gallery: [
      "/images/commercial-tower.jpg",
      "/images/hero-architecture.jpg",
    ],
    summary:
      "Phase 1 commercial retail showcase with double-height highway frontage on SG Highway.",
    description:
      "Demonstrates high-visibility retail and showroom advisory listings for flagship brands entering Ahmedabad.",
    specifications: [
      { label: "Asset Class", value: "High-Street Flagship Retail (Demo)" },
      { label: "Frontage", value: "65 ft Highway Facing (Placeholder)" },
      { label: "Area", value: "7,800 sq.ft. Ground + Mezzanine" },
    ],
    amenities: [
      "Double-Height Glass Facade",
      "Dedicated Valet Drop-Off",
      "Service Elevator Access",
      "High-Load Electrical Provision",
    ],
    floorPlans: [
      {
        id: "fp-06-a",
        label: "Ground + Mezzanine Retail",
        areaSqFt: 7800,
        configuration: "Showroom Floor, Mezzanine Gallery, Back-of-House",
        notes: "Illustrative Phase 1 floor-plan placeholder.",
      },
    ],
    builderPlaceholder: {
      name: "Commercial Developer (Pending Phase 2 Verification)",
      reraPlaceholder: "GUJRERA ID: Pending Live Inventory Sync",
      note: "Pending Phase 2 backend connection.",
    },
    coordinatesPlaceholder: "SG Highway, Ahmedabad",
  },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-demo-01",
    slug: "aurelia-courtyard-residences-ambli",
    name: "The Aurelia Courtyard (Demo Project)",
    isDemoPlaceholder: true,
    type: "Residential",
    locality: "Ambli–Bopal Road, Ahmedabad",
    status: "Phase 1 Showcase Placeholder",
    configurations: "4 & 5 BHK Sky Residences",
    areaRange: "4,200 – 6,800 sq.ft. (Demo)",
    heroImage: "/images/hero-architecture.jpg",
    gallery: [
      "/images/hero-architecture.jpg",
      "/images/residential-sanctuary.jpg",
      "/images/ahmedabad-courtyard.jpg",
    ],
    tagline: "Low-density architectural living framed by water courts and travertine.",
    description:
      "An illustrative flagship residential development concept for Phase 1. Showcases how Shreeji Realtors presents landmark Ahmedabad projects with spatial storytelling, floor-plan previews, and 3D experience integration.",
    amenities: [
      "Infinity Reflecting Pool",
      "Private Concierge & Valet",
      "Wellness Spa & Movement Studio",
      "Landscaped Sculpture Court",
      "Private Dining & Wine Lounge",
      "EV-Ready Basement Parking",
    ],
    floorPlans: [
      {
        id: "proj-fp-1",
        label: "Wing A — 4 BHK Sky Villa",
        areaSqFt: 4200,
        configuration: "4 Suites, Double-Height Living, Private Lift Lobby",
        notes: "Phase 1 illustrative floor plan.",
      },
      {
        id: "proj-fp-2",
        label: "Penthouse — 5 BHK Crown",
        areaSqFt: 6800,
        configuration: "5 Suites, Sky Pool Deck, Entertainment Pavilion",
        notes: "Phase 1 illustrative floor plan.",
      },
    ],
    builderName: "Partner Developer (Pending Phase 2 Verification)",
    availabilityNote:
      "Availability matrix and live unit inventory will connect to the Laravel backend in Phase 2.",
    has3DExperience: true,
  },
  {
    id: "proj-demo-02",
    slug: "meridian-one-commercial-prahlad-nagar",
    name: "Meridian One Tower (Demo Project)",
    isDemoPlaceholder: true,
    type: "Commercial",
    locality: "Prahlad Nagar, SG Highway",
    status: "Phase 1 Showcase Placeholder",
    configurations: "Grade-A Office Plates & Flagship Retail",
    areaRange: "2,800 – 18,000 sq.ft. (Demo)",
    heroImage: "/images/commercial-tower.jpg",
    gallery: [
      "/images/commercial-tower.jpg",
      "/images/hero-architecture.jpg",
    ],
    tagline: "Brushed bronze fins and column-free corporate plates on SG Highway.",
    description:
      "A Phase 1 commercial project placeholder demonstrating institutional-grade office and retail presentation for Ahmedabad's corporate corridor.",
    amenities: [
      "Double-Height Travertine Lobby",
      "Smart Destination Dispatch Lifts",
      "Rooftop Executive Lounge",
      "100% Power Backup",
      "Multi-Tier Security",
    ],
    floorPlans: [
      {
        id: "proj-fp-3",
        label: "Full Corporate Floor Plate",
        areaSqFt: 18000,
        configuration: "Column-Free Core, 4 Corner Executive Zones",
        notes: "Phase 1 illustrative floor plan.",
      },
    ],
    builderName: "Commercial Partner (Pending Phase 2 Verification)",
    availabilityNote:
      "Lease and acquisition schedules will populate from Phase 2 CRM.",
    has3DExperience: true,
  },
  {
    id: "proj-demo-03",
    slug: "vasundhara-jaali-villas-sbr",
    name: "Vasundhara Jaali Enclave (Demo Project)",
    isDemoPlaceholder: true,
    type: "Residential",
    locality: "Sindhu Bhavan Road, Ahmedabad",
    status: "Phase 1 Showcase Placeholder",
    configurations: "Bespoke Courtyard Villas",
    areaRange: "5,500 – 7,900 sq.ft. (Demo)",
    heroImage: "/images/ahmedabad-courtyard.jpg",
    gallery: [
      "/images/ahmedabad-courtyard.jpg",
      "/images/residential-sanctuary.jpg",
    ],
    tagline: "Modern-heritage bungalows celebrating Ahmedabad's craft and climate.",
    description:
      "A Phase 1 placeholder celebrating climate-responsive luxury residences with shaded verandas, carved stone jaalis, and serene water courts.",
    amenities: [
      "Private Plunge Pools",
      "Shaded Veranda Courtyards",
      "Residents' Clubhouse",
      "24/7 Perimeter Security",
    ],
    floorPlans: [
      {
        id: "proj-fp-4",
        label: "Courtyard Villa Type A",
        areaSqFt: 5500,
        configuration: "5 BHK, Central Water Court, Servant Quarters",
        notes: "Phase 1 illustrative floor plan.",
      },
    ],
    builderName: "Partner Developer (Pending Phase 2 Verification)",
    availabilityNote: "Pending Phase 2 live inventory integration.",
    has3DExperience: false,
  },
];

export const ADVISORY_SERVICES: ServiceItem[] = [
  {
    id: "srv-buying",
    slug: "residential-buying",
    title: "Residential Acquisition Advisory",
    subtitle: "Private Home & Penthouse Curation",
    description:
      "Bespoke property discovery, architectural evaluation, RERA due diligence, and confidential negotiation for luxury residences across Ahmedabad.",
    deliverables: [
      "Curated shortlisting aligned to lifestyle & orientation",
      "Title, RERA & developer track-record verification",
      "Private site visits & comparative valuation briefs",
    ],
    iconName: "Home",
  },
  {
    id: "srv-selling",
    slug: "exclusive-mandates-selling",
    title: "Asset Dispositions & Selling",
    subtitle: "Discreet Representation for Owners",
    description:
      "Strategic positioning, architectural photography direction, and qualified buyer outreach for high-value residential and land assets.",
    deliverables: [
      "Market benchmarking across West Ahmedabad micro-markets",
      "Qualified HNI & family-office buyer screening",
      "End-to-end documentation & closing coordination",
    ],
    iconName: "TrendingUp",
  },
  {
    id: "srv-renting",
    slug: "executive-leasing",
    title: "Executive & Corporate Leasing",
    subtitle: "Turnkey Residences for Leadership",
    description:
      "Tailored residential leasing for corporate executives, diplomatic missions, and relocating families seeking refined Ahmedabad addresses.",
    deliverables: [
      "Verified ready-to-move luxury inventory",
      "Structured lease agreements & compliance",
      "Ongoing tenancy coordination",
    ],
    iconName: "KeyRound",
  },
  {
    id: "srv-commercial",
    slug: "commercial-advisory",
    title: "Commercial & Retail Spaces",
    subtitle: "Grade-A Offices & Flagship Showrooms",
    description:
      "Location intelligence, floor-plate planning, and lease or acquisition structuring for corporate offices and high-street retail brands.",
    deliverables: [
      "SG Highway, Prahlad Nagar & GIFT corridor mapping",
      "Yield & fit-out feasibility analysis",
      "Institutional lease negotiation",
    ],
    iconName: "Building2",
  },
  {
    id: "srv-investment",
    slug: "investment-consultation",
    title: "Real Estate Investment Strategy",
    subtitle: "Long-Term Capital Preservation",
    description:
      "Data-informed portfolio advisory covering pre-launch opportunities, commercial yield assets, and land parcels across Gujarat's growth corridors.",
    deliverables: [
      "Micro-market appreciation & infrastructure outlook",
      "Risk-adjusted portfolio allocation",
      "Exit & liquidity horizon planning",
    ],
    iconName: "Landmark",
  },
];

export const PARTNER_PLACEHOLDERS: PartnerPlaceholder[] = [
  {
    id: "part-1",
    name: "Developer Partner Slot 01",
    category: "Luxury Residential — West Ahmedabad",
    note: "Verified builder partnership badge & RERA portfolio will sync in Phase 2.",
  },
  {
    id: "part-2",
    name: "Developer Partner Slot 02",
    category: "Grade-A Commercial — SG Highway",
    note: "Verified commercial developer profile pending Phase 2 backend data.",
  },
  {
    id: "part-3",
    name: "Developer Partner Slot 03",
    category: "Bespoke Villas — Ambli & Shilaj",
    note: "Verified developer partnership pending Phase 2 backend data.",
  },
  {
    id: "part-4",
    name: "Developer Partner Slot 04",
    category: "Mixed-Use Landmarks — GIFT Corridor",
    note: "Verified developer partnership pending Phase 2 backend data.",
  },
  {
    id: "part-5",
    name: "Developer Partner Slot 05",
    category: "High-Rise Residences — Science City",
    note: "Verified developer partnership pending Phase 2 backend data.",
  },
  {
    id: "part-6",
    name: "Developer Partner Slot 06",
    category: "Boutique Estates — Thaltej & SBR",
    note: "Verified developer partnership pending Phase 2 backend data.",
  },
];

export const TEAM_PLACEHOLDERS: TeamMemberPlaceholder[] = [
  {
    id: "team-1",
    name: "Managing Principal (Profile Placeholder)",
    role: "Founder & Principal Advisor",
    specialty: "Luxury Residential & Land Advisory",
    bio: "Verified leadership biography and credentials will be populated from the Phase 2 CMS.",
  },
  {
    id: "team-2",
    name: "Head of Commercial Advisory (Placeholder)",
    role: "Director — Commercial & Retail",
    specialty: "SG Highway & Institutional Leasing",
    bio: "Verified advisor profile pending Phase 2 CMS integration.",
  },
  {
    id: "team-3",
    name: "Private Client Advisor (Placeholder)",
    role: "Senior Residential Consultant",
    specialty: "Ambli–Bopal, SBR & Thaltej",
    bio: "Verified advisor profile pending Phase 2 CMS integration.",
  },
];

export const TESTIMONIAL_PLACEHOLDERS: TestimonialPlaceholder[] = [
  {
    id: "test-1",
    clientLabel: "Client Testimonial Placeholder 01",
    context: "Residential Acquisition — West Ahmedabad (Sample Format)",
    quote:
      "\"[Phase 1 Placeholder] Verified client testimonials from completed Shreeji Realtors mandates will be published here once connected to the Phase 2 review repository.\"",
    isPlaceholder: true,
  },
  {
    id: "test-2",
    clientLabel: "Client Testimonial Placeholder 02",
    context: "Commercial Leasing — SG Highway (Sample Format)",
    quote:
      "\"[Phase 1 Placeholder] Authentic client feedback and verified case reflections will replace this placeholder block in Phase 2.\"",
    isPlaceholder: true,
  },
  {
    id: "test-3",
    clientLabel: "Client Testimonial Placeholder 03",
    context: "Portfolio Advisory — Ahmedabad (Sample Format)",
    quote:
      "\"[Phase 1 Placeholder] Reserved for verified homeowner and institutional investor endorsements.\"",
    isPlaceholder: true,
  },
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "architectural-evolution-west-ahmedabad",
    title: "The Architectural Evolution of West Ahmedabad's Luxury Corridors",
    category: "Architecture & Urbanism",
    publishedAt: "Phase 1 Editorial Sample",
    readTime: "5 min read",
    excerpt:
      "How Sindhu Bhavan Road and Ambli–Bopal are shifting toward low-density, climate-responsive residences.",
    image: "/images/ahmedabad-courtyard.jpg",
    sections: [
      {
        heading: "Beyond Vertical Density",
        body: "Discerning homeowners in Ahmedabad increasingly prioritize natural cross-ventilation, shaded verandas, and quiet acoustic separation over sheer tower height. Contemporary developments along Ambli–Bopal and SBR are embracing travertine facades, deeper overhangs, and landscaped courtyards.",
      },
      {
        heading: "What to Evaluate Before Acquiring",
        body: "When reviewing any luxury residence, examine floor-plate efficiency, elevator-to-apartment ratios, solar orientation, and long-term maintenance governance alongside GUJRERA documentation.",
      },
    ],
  },
  {
    id: "blog-2",
    slug: "grade-a-commercial-outlook-sg-highway",
    title: "Evaluating Grade-A Commercial Plates Along SG Highway & GIFT",
    category: "Commercial Intelligence",
    publishedAt: "Phase 1 Editorial Sample",
    readTime: "4 min read",
    excerpt:
      "Key spatial, structural, and connectivity benchmarks for corporate occupiers in Ahmedabad.",
    image: "/images/commercial-tower.jpg",
    sections: [
      {
        heading: "The Flight to Quality",
        body: "Modern enterprises are consolidating into buildings that offer high-efficiency column grids, abundant natural daylight, destination-dispatch elevators, and seamless metro or highway access.",
      },
      {
        heading: "Advisory Checklist",
        body: "Before committing to a long-term corporate lease or floor acquisition, assess parking ratios, HVAC tonnage, DG backup capacity, and institutional building management.",
      },
    ],
  },
  {
    id: "blog-3",
    slug: "due-diligence-luxury-real-estate-gujarat",
    title: "Essential Due Diligence for High-Value Real Estate in Gujarat",
    category: "Advisory Guide",
    publishedAt: "Phase 1 Editorial Sample",
    readTime: "6 min read",
    excerpt:
      "A structured framework covering title clarity, RERA verification, and specification audits.",
    image: "/images/residential-sanctuary.jpg",
    sections: [
      {
        heading: "Clarity Before Commitment",
        body: "Every significant real estate acquisition begins with transparent legal and technical verification—from title chain continuity and approved FSI to carpet-area definitions under RERA.",
      },
      {
        heading: "The Role of an Independent Advisor",
        body: "An experienced consultancy acts as a fiduciary filter, comparing multiple developments objectively so your capital and lifestyle objectives remain aligned.",
      },
    ],
  },
];
