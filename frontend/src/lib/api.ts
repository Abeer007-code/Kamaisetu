export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  timestamp: string;
}

export interface RiderProfile {
  user_id: string;
  email: string;
  full_name: string;
  city: string;
  preferred_language: "en" | "hi";
  onboarding_completed: boolean;
  updated_at: string;
}

export interface PlatformItem {
  id: string;
  slug: string;
  name: string;
  is_active: boolean;
  sort_order: number;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string> | undefined) },
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errData = (await response.json()) as { detail?: string };
      if (errData.detail) detail = errData.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await response.json()) as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>("/api/health");
}

export function fetchPlatforms(): Promise<{ platforms: PlatformItem[] }> {
  return apiRequest<{ platforms: PlatformItem[] }>("/api/platforms");
}

export function fetchMe(token: string): Promise<{ user: { user_id: string; email: string }; profile: RiderProfile }> {
  return apiRequest("/api/me", {}, token);
}

export function updateProfile(
  token: string,
  payload: {
    full_name: string;
    city: string;
    preferred_language: "en" | "hi";
    onboarding_completed?: boolean;
  }
): Promise<{ profile: RiderProfile }> {
  return apiRequest(
    "/api/profile",
    { method: "PUT", body: JSON.stringify(payload) },
    token
  );
}
