// Client for the existing Spring Boot backend. Endpoints and payload shapes
// are preserved exactly as the original app used them.
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://localhost:8080";

export interface Story {
  id: number;
  title: string;
  content: string;
  latitude: number;
  longitude: number;
  tags?: string;
  userId?: number;
  createdAt?: string;
}

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  userId?: number;
  email?: string;
  fullName?: string;
}

export async function fetchStories(): Promise<Story[]> {
  const res = await fetch(`${API_BASE_URL}/api/stories`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = (await res.json()) ?? [];
  return normalizeStories(raw);
}

/**
 * Backends occasionally return latitude/longitude as strings, or as
 * `lat`/`lng` instead of `latitude`/`longitude`. Coerce everything to real
 * numbers and drop rows whose coordinates are missing or out of range so the
 * map can trust every pin.
 */
function normalizeStories(rows: unknown[]): Story[] {
  const out: Story[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const rec = r as Record<string, unknown>;
    const latRaw = rec.latitude ?? rec.lat;
    const lngRaw = rec.longitude ?? rec.lng ?? rec.lon;
    const lat = typeof latRaw === "string" ? parseFloat(latRaw) : (latRaw as number);
    const lng = typeof lngRaw === "string" ? parseFloat(lngRaw) : (lngRaw as number);
    if (
      typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90 ||
      typeof lng !== "number" || !Number.isFinite(lng) || lng < -180 || lng > 180
    ) {
      continue;
    }
    out.push({
      id: Number(rec.id),
      title: String(rec.title ?? ""),
      content: String(rec.content ?? ""),
      latitude: lat,
      longitude: lng,
      tags: rec.tags == null ? undefined : String(rec.tags),
      userId: rec.userId == null ? undefined : Number(rec.userId),
      createdAt: rec.createdAt == null ? undefined : String(rec.createdAt),
    });
  }
  return out;
}

export async function createStory(payload: {
  title: string;
  content: string;
  latitude: number;
  longitude: number;
  tags: string;
  userId: number;
}): Promise<Story> {
  const res = await fetch(`${API_BASE_URL}/api/stories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let msg = "Failed to post story";
    try {
      const err = await res.json();
      msg = err.message ?? msg;
    } catch {}
    throw new Error(msg);
  }
  return await res.json();
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return await res.json();
}

export async function register(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fullName, email, password }),
  });
  return await res.json();
}

// ---------- Helpers preserved from original app ----------

export const LOCATION_BOUNDS: Record<
  string,
  { minLat: number; maxLat: number; minLng: number; maxLng: number } | null
> = {
  all: null,
  india: { minLat: 6, maxLat: 36, minLng: 68, maxLng: 98 },
  asia: { minLat: -10, maxLat: 80, minLng: 25, maxLng: 150 },
  europe: { minLat: 35, maxLat: 72, minLng: -25, maxLng: 45 },
  namerica: { minLat: 7, maxLat: 83, minLng: -170, maxLng: -50 },
  samerica: { minLat: -56, maxLat: 13, minLng: -82, maxLng: -35 },
  africa: { minLat: -35, maxLat: 37, minLng: -20, maxLng: 55 },
  oceania: { minLat: -50, maxLat: 0, minLng: 110, maxLng: 180 },
};

export function getRegionFromCoords(lat?: number, lng?: number): string {
  if (lat == null || lng == null) return "Unknown";
  for (const [key, bounds] of Object.entries(LOCATION_BOUNDS)) {
    if (key === "all" || !bounds) continue;
    if (
      lat >= bounds.minLat &&
      lat <= bounds.maxLat &&
      lng >= bounds.minLng &&
      lng <= bounds.maxLng
    ) {
      return key.charAt(0).toUpperCase() + key.slice(1);
    }
  }
  return "Unknown";
}

export function matchesLocationFilter(
  story: Story,
  filterKey: string,
): boolean {
  if (!filterKey || filterKey === "all") return true;
  const bounds = LOCATION_BOUNDS[filterKey];
  if (!bounds) return true;
  const { latitude: lat, longitude: lng } = story;
  if (lat == null || lng == null) return false;
  return (
    lat >= bounds.minLat &&
    lat <= bounds.maxLat &&
    lng >= bounds.minLng &&
    lng <= bounds.maxLng
  );
}

export function getInitials(name?: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2)
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name[0].toUpperCase();
}

export function getTimeLabel(timestamp?: string): string {
  if (!timestamp) return "Recently";
  const date = new Date(timestamp);
  const diff = Date.now() - date.getTime();
  const m = 60_000, h = 3_600_000, d = 86_400_000;
  if (diff < m) return "Just now";
  if (diff < h) return `${Math.floor(diff / m)}m ago`;
  if (diff < d) return `${Math.floor(diff / h)}h ago`;
  if (diff < 7 * d) return `${Math.floor(diff / d)}d ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function truncate(text: string | undefined, max: number): string {
  if (!text) return "";
  return text.length > max ? text.slice(0, max) + "…" : text;
}
