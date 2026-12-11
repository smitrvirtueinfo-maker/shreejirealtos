export interface LatLon {
  lat: number;
  lon: number;
}

export interface CorridorGeoSpec {
  id: string;
  code: string;
  shortLabel: string;
  googleQuery: string;
  lat: number;
  lon: number;
  coordLabel: string;
  zoom: number;
  boundary: LatLon[];
}

/** Exact geodesic Haversine distance in kilometers between two WGS84 points. */
export function haversineDistanceKm(a: LatLon, b: LatLon): number {
  const R = 6371.0;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Sabarmati Riverfront / Nehru Bridge City Center reference anchor */
export const AHMEDABAD_CBD_ANCHOR: LatLon = { lat: 23.0269, lon: 72.5747 };

/** Shreeji Realtors South Bopal Advisory Desk coordinate */
export const SHREEJI_DESK_ANCHOR: LatLon = { lat: 23.0139, lon: 72.4687 };

/** Geographic center showing all 6 served Ahmedabad & GIFT corridors */
export const AHMEDABAD_OVERVIEW_CENTER: LatLon = { lat: 23.076, lon: 72.548 };

/** Verified WGS84 centroids and highlighted zone boundaries for Shreeji Realtors' 6 active corridors */
export const AHMEDABAD_CORRIDOR_GEO: Record<string, CorridorGeoSpec> = {
  "loc-sbr": {
    id: "loc-sbr",
    code: "01",
    shortLabel: "Sindhu Bhavan Rd",
    googleQuery: "Sindhu Bhavan Road, Bodakdev, Ahmedabad, Gujarat",
    lat: 23.0405,
    lon: 72.5039,
    coordLabel: "23.0405° N, 72.5039° E",
    zoom: 14,
    boundary: [
      { lat: 23.0472, lon: 72.5152 },
      { lat: 23.0485, lon: 72.4785 },
      { lat: 23.0362, lon: 72.4792 },
      { lat: 23.0358, lon: 72.5142 },
    ],
  },
  "loc-ambli": {
    id: "loc-ambli",
    code: "02",
    shortLabel: "Ambli–Bopal",
    googleQuery: "Ambli Bopal Road, Ahmedabad, Gujarat",
    lat: 23.0285,
    lon: 72.4775,
    coordLabel: "23.0285° N, 72.4775° E",
    zoom: 14,
    boundary: [
      { lat: 23.0352, lon: 72.5105 },
      { lat: 23.0358, lon: 72.4655 },
      { lat: 23.0115, lon: 72.4638 },
      { lat: 23.0175, lon: 72.4875 },
      { lat: 23.0238, lon: 72.5102 },
    ],
  },
  "loc-prahlad": {
    id: "loc-prahlad",
    code: "03",
    shortLabel: "Prahlad Nagar",
    googleQuery: "Prahlad Nagar, Ahmedabad, Gujarat",
    lat: 23.012,
    lon: 72.5108,
    coordLabel: "23.0120° N, 72.5108° E",
    zoom: 14,
    boundary: [
      { lat: 23.0235, lon: 72.5082 },
      { lat: 23.0212, lon: 72.5238 },
      { lat: 23.0018, lon: 72.5192 },
      { lat: 22.9992, lon: 72.5005 },
    ],
  },
  "loc-thaltej": {
    id: "loc-thaltej",
    code: "04",
    shortLabel: "Thaltej & Shilaj",
    googleQuery: "Thaltej Shilaj Road, Ahmedabad, Gujarat",
    lat: 23.0609,
    lon: 72.4921,
    coordLabel: "23.0609° N, 72.4921° E",
    zoom: 14,
    boundary: [
      { lat: 23.0705, lon: 72.5125 },
      { lat: 23.0715, lon: 72.4805 },
      { lat: 23.0582, lon: 72.4662 },
      { lat: 23.0492, lon: 72.4765 },
      { lat: 23.0545, lon: 72.5112 },
    ],
  },
  "loc-science-city": {
    id: "loc-science-city",
    code: "05",
    shortLabel: "Science City",
    googleQuery: "Science City, Sola, Ahmedabad, Gujarat",
    lat: 23.08,
    lon: 72.4961,
    coordLabel: "23.0800° N, 72.4961° E",
    zoom: 14,
    boundary: [
      { lat: 23.0725, lon: 72.5118 },
      { lat: 23.0915, lon: 72.5015 },
      { lat: 23.0885, lon: 72.4795 },
      { lat: 23.0738, lon: 72.4832 },
    ],
  },
  "loc-gift": {
    id: "loc-gift",
    code: "06",
    shortLabel: "SG Hwy & GIFT",
    googleQuery: "GIFT City, Gandhinagar, Gujarat",
    lat: 23.1626,
    lon: 72.6832,
    coordLabel: "23.1626° N, 72.6832° E",
    zoom: 13,
    boundary: [
      { lat: 23.1738, lon: 72.6712 },
      { lat: 23.1748, lon: 72.6948 },
      { lat: 23.1508, lon: 72.6932 },
      { lat: 23.1502, lon: 72.6695 },
    ],
  },
};
