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
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  (import.meta.env.DEV ? "" : "http://127.0.0.1:8000");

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

export type VehicleType = "petrol_bike" | "electric_scooter" | "electric_bike";

export interface VehicleSettings {
  vehicle_type: VehicleType;
  petrol_mileage_km_per_l: number;
  petrol_price_paise_per_l: number;
  electricity_price_paise_per_kwh: number;
  ev_efficiency_km_per_kwh: number;
  daily_working_hours: number;
  daily_km: number;
  monthly_maintenance_paise: number;
  monthly_mobile_data_paise: number;
  working_days_per_month: number;
  min_desired_hourly_paise: number;
  updated_at?: string;
}

export interface FuelStatus {
  city: string;
  petrol_price_paise_per_l: number;
  source: "manual" | "live";
  is_live: boolean;
  last_updated_at: string;
}

export interface ProfitSummary {
  gross_paise: number;
  energy_paise: number;
  energy_source: "actual" | "estimated";
  maintenance_paise: number;
  data_paise: number;
  other_expenses_paise: number;
  total_expenses_paise: number;
  operating_profit_paise: number;
  net_hourly_paise: number | null;
  expense_pct: number;
  daily_profit_paise: number;
  monthly_projected_profit_paise: number;
  waiting_opportunity_cost_paise: number;
}

export function fetchVehicleSettings(token: string): Promise<{
  vehicle: VehicleSettings;
  language: "en" | "hi";
  onboarding_completed: boolean;
  fuel_status: FuelStatus;
}> {
  return apiRequest("/api/vehicle", {}, token);
}

export function saveVehicleSettings(
  token: string,
  payload: VehicleSettings & { language: "en" | "hi" }
): Promise<{ vehicle: VehicleSettings; daily_cost_preview: ProfitSummary }> {
  return apiRequest(
    "/api/vehicle",
    { method: "PUT", body: JSON.stringify(payload) },
    token
  );
}

export function calculatePreview(payload: {
  gross_paise: number;
  work_km: number;
  online_hours: number;
  idle_hours: number;
  vehicle: VehicleSettings & { language: "en" | "hi" };
}): Promise<{ summary: ProfitSummary }> {
  return apiRequest("/api/calculate-preview", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type PlatformSlug = "zomato" | "swiggy" | "blinkit" | "zepto" | "rapido" | "independent";
export type EarningSource = "ocr" | "manual" | "edited";

export interface EarningRecord {
  id: string;
  user_id?: string;
  platform_slug: PlatformSlug;
  record_date: string;
  gross_paise: number;
  incentives_paise: number;
  bonuses_paise: number;
  other_payout_paise: number;
  completed_orders: number;
  source: EarningSource;
  is_demo?: boolean;
  notes: string;
}

export interface OcrUploadResponse {
  screenshot_id: string;
  is_duplicate: boolean;
  duplicate_reasons: string[];
  tesseract_available: boolean;
  extracted: {
    platform_slug: PlatformSlug;
    record_date: string;
    gross_paise: number;
    incentives_paise: number;
    bonuses_paise: number;
    other_payout_paise: number;
    completed_orders: number;
    confidence: Record<string, number>;
  };
}

export function fetchEarningsSummary(
  token: string,
  platform = "all",
  source = "all"
): Promise<{
  records: EarningRecord[];
  totals: { daily_paise: number; weekly_paise: number; monthly_paise: number; total_paise: number };
  by_platform: Record<string, number>;
}> {
  return apiRequest(
    `/api/earnings/summary/overview?platform=${encodeURIComponent(platform)}&source=${encodeURIComponent(source)}`,
    {},
    token
  );
}

export function createEarning(
  token: string,
  payload: Omit<EarningRecord, "id" | "user_id">
): Promise<{ record: EarningRecord }> {
  return apiRequest("/api/earnings", { method: "POST", body: JSON.stringify(payload) }, token);
}

export function updateEarning(
  token: string,
  id: string,
  payload: Omit<EarningRecord, "id" | "user_id" | "source">
): Promise<{ record: EarningRecord }> {
  return apiRequest(`/api/earnings/${id}`, { method: "PUT", body: JSON.stringify(payload) }, token);
}

export function deleteEarning(token: string, id: string): Promise<{ deleted: boolean }> {
  return apiRequest(`/api/earnings/${id}`, { method: "DELETE" }, token);
}

export function duplicateEarning(token: string, id: string): Promise<{ record: EarningRecord }> {
  return apiRequest(`/api/earnings/${id}/duplicate`, { method: "POST" }, token);
}

export async function uploadOcrScreenshot(
  token: string,
  file: File
): Promise<OcrUploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE_URL}/api/earnings/ocr-upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = (await res.json()) as { detail?: string };
      if (err.detail) detail = err.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return (await res.json()) as OcrUploadResponse;
}

export function confirmOcrScreenshot(
  token: string,
  payload: Omit<EarningRecord, "id" | "user_id" | "source"> & {
    screenshot_id: string;
    was_edited: boolean;
    keep_image: boolean;
  }
): Promise<{ record: EarningRecord; image_deleted: boolean }> {
  return apiRequest("/api/earnings/ocr-confirm", { method: "POST", body: JSON.stringify(payload) }, token);
}

export type ExpenseCategory = "fuel" | "charging" | "maintenance" | "data" | "other";

export interface ExpenseRecord {
  id: string;
  expense_date: string;
  category: ExpenseCategory;
  amount_paise: number;
  notes: string;
  is_demo?: boolean;
}

export interface SessionRecord {
  id: string;
  session_date: string;
  online_minutes: number;
  active_minutes: number;
  restaurant_wait_minutes: number;
  dark_store_wait_minutes: number;
  travel_without_order_minutes: number;
  work_km: number;
  empty_return_km: number;
  is_demo?: boolean;
}

export interface DashboardResponse {
  period: "daily" | "weekly" | "monthly";
  start_date: string;
  end_date: string;
  summary: ProfitSummary;
  online_minutes: number;
  active_minutes: number;
  idle_minutes: number;
  work_km: number;
  platform_totals: Record<string, number>;
  best_platform: { platform_slug: string; gross_paise: number; is_estimate: boolean } | null;
  per_platform_profit_is_estimate: boolean;
  days_active: number;
  chart_series: Array<{
    date: string;
    label: string;
    gross_rupees: number;
    expenses_rupees: number;
    profit_rupees: number;
  }>;
  daily_card: {
    date: string;
    summary: ProfitSummary;
    online_minutes: number;
    idle_minutes: number;
    platform_totals: Record<string, number>;
    best_platform: { platform_slug: string; gross_paise: number; is_estimate: boolean } | null;
    whatsapp_status: { sent: boolean; configured: boolean; detail: string };
  };
  has_demo_data: boolean;
}

export function fetchExpenses(token: string): Promise<{ records: ExpenseRecord[] }> {
  return apiRequest("/api/expenses", {}, token);
}

export function createExpense(
  token: string,
  payload: Omit<ExpenseRecord, "id" | "is_demo">
): Promise<{ record: ExpenseRecord }> {
  return apiRequest("/api/expenses", { method: "POST", body: JSON.stringify(payload) }, token);
}

export function updateExpense(
  token: string,
  id: string,
  payload: Omit<ExpenseRecord, "id" | "is_demo">
): Promise<{ record: ExpenseRecord }> {
  return apiRequest(`/api/expenses/${id}`, { method: "PUT", body: JSON.stringify(payload) }, token);
}

export function deleteExpense(token: string, id: string): Promise<{ deleted: boolean }> {
  return apiRequest(`/api/expenses/${id}`, { method: "DELETE" }, token);
}

export function fetchSessions(token: string): Promise<{ records: SessionRecord[] }> {
  return apiRequest("/api/sessions", {}, token);
}

export function createSession(
  token: string,
  payload: Omit<SessionRecord, "id" | "is_demo">
): Promise<{ record: SessionRecord }> {
  return apiRequest("/api/sessions", { method: "POST", body: JSON.stringify(payload) }, token);
}

export function deleteSession(token: string, id: string): Promise<{ deleted: boolean }> {
  return apiRequest(`/api/sessions/${id}`, { method: "DELETE" }, token);
}

export function fetchDashboard(
  token: string,
  period: "daily" | "weekly" | "monthly"
): Promise<DashboardResponse> {
  return apiRequest(`/api/dashboard?period=${period}`, {}, token);
}

export function loadDemoData(token: string): Promise<{ loaded_days: number }> {
  return apiRequest("/api/demo/load", { method: "POST" }, token);
}

export function clearDemoData(token: string): Promise<{ removed_records: number }> {
  return apiRequest("/api/demo/clear", { method: "DELETE" }, token);
}

export interface OrderCheckPayload {
  platform_slug: PlatformSlug;
  payout_paise: number;
  pickup_km: number;
  delivery_km: number;
  return_km: number;
  delivery_minutes: number;
  return_minutes: number;
  extra_cost_paise: number;
  vehicle_type: VehicleType;
  petrol_mileage_km_per_l: number;
  petrol_price_paise_per_l: number;
  electricity_price_paise_per_kwh: number;
  ev_efficiency_km_per_kwh: number;
  monthly_maintenance_paise: number;
  working_days_per_month: number;
  daily_km: number;
  min_desired_hourly_paise: number;
}

export interface OrderCheckResult {
  payout_paise: number;
  pickup_km: number;
  delivery_km: number;
  return_km: number;
  total_km: number;
  delivery_minutes: number;
  return_minutes: number;
  total_minutes: number;
  energy_cost_paise: number;
  maintenance_cost_paise: number;
  extra_cost_paise: number;
  operating_cost_paise: number;
  profit_paise: number;
  hourly_profit_paise: number | null;
  verdict: "green" | "yellow" | "red";
  reason: string;
}

export function evaluateOrderCheck(
  payload: OrderCheckPayload
): Promise<{ result: OrderCheckResult; disclaimer: string }> {
  return apiRequest("/api/order-check/evaluate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveOrderCheck(
  token: string,
  payload: OrderCheckPayload
): Promise<{ record: OrderCheckResult & { id: string; platform_slug: PlatformSlug; created_at: string }; result: OrderCheckResult }> {
  return apiRequest(
    "/api/order-check/save",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export function fetchOrderCheckHistory(token: string): Promise<{
  records: Array<OrderCheckResult & { id: string; platform_slug: PlatformSlug; created_at: string }>;
}> {
  return apiRequest("/api/order-check/history", {}, token);
}

export interface LeakAnalysis {
  online_minutes: number;
  active_minutes: number;
  idle_minutes: number;
  unpaid_waiting_minutes: number;
  restaurant_wait_minutes: number;
  dark_store_wait_minutes: number;
  travel_without_order_minutes: number;
  work_km: number;
  empty_return_km: number;
  active_pct: number;
  idle_pct: number;
  waiting_pct: number;
  dead_mile_fuel_cost_paise: number;
  opportunity_cost_paise: number;
  hourly_rate_used_paise: number;
  hourly_rate_source: "historical" | "assumed";
  insights: string[];
}

export function fetchLeaksSummary(token: string): Promise<{
  analysis: LeakAnalysis;
  sessions: SessionRecord[];
}> {
  return apiRequest("/api/leaks/summary", {}, token);
}

export function analyzeLeakSession(
  token: string,
  payload: {
    session_date: string;
    online_minutes: number;
    active_minutes: number;
    restaurant_wait_minutes: number;
    dark_store_wait_minutes: number;
    travel_without_order_minutes: number;
    work_km: number;
    empty_return_km: number;
    save_session: boolean;
  }
): Promise<{ analysis: LeakAnalysis; session: SessionRecord | null }> {
  return apiRequest("/api/leaks/analyze", { method: "POST", body: JSON.stringify(payload) }, token);
}

export interface EvOptionBreakdown {
  option_key: "current_petrol" | "electric_scooter" | "rented_ev" | "owned_ev";
  energy_paise: number;
  rental_paise: number;
  maintenance_paise: number;
  battery_paise: number;
  total_monthly_paise: number;
  upfront_paise: number;
  monthly_savings_paise: number;
  annual_savings_paise: number;
  breaks_even: boolean;
  break_even_months: number | null;
}

export interface EvComparisonResult {
  monthly_km: number;
  options: EvOptionBreakdown[];
  best_option_key: string;
  insight: string;
}

export function comparePetrolVsEv(payload: {
  monthly_km: number;
  petrol_mileage_km_per_l: number;
  petrol_price_paise_per_l: number;
  petrol_maintenance_paise: number;
  ev_efficiency_km_per_kwh: number;
  electricity_price_paise_per_kwh: number;
  ev_maintenance_paise: number;
  ev_battery_monthly_paise: number;
  ev_rental_monthly_paise: number;
  owned_ev_upfront_paise: number;
}): Promise<{ result: EvComparisonResult }> {
  return apiRequest("/api/ev-simulator/compare", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface MonthlyReportPreview {
  rider_name: string;
  report_month: string;
  start_date: string;
  end_date: string;
  incentives_paise: number;
  bonuses_paise: number;
  includes_demo: boolean;
  disclaimer: string;
  summary: ProfitSummary;
  online_minutes: number;
  platform_totals: Record<string, number>;
}

export interface MonthlyReportHistoryItem {
  id: string;
  report_month: string;
  total_gross_paise: number;
  total_expenses_paise: number;
  operating_profit_paise: number;
  net_hourly_paise: number | null;
  includes_demo: boolean;
  created_at: string;
}

export function fetchReportPreview(token: string, month: string): Promise<MonthlyReportPreview> {
  return apiRequest(`/api/reports/preview?month=${encodeURIComponent(month)}`, {}, token);
}

export function fetchReportHistory(token: string): Promise<{ reports: MonthlyReportHistoryItem[] }> {
  return apiRequest("/api/reports/history", {}, token);
}

export async function downloadReportPdf(token: string, month: string): Promise<Blob> {
  const res = await fetch(
    `${API_BASE_URL}/api/reports/download?month=${encodeURIComponent(month)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.blob();
}

export interface HeatmapZone {
  zone_code: string;
  zone_name: string;
  lat: number;
  lng: number;
  is_simulated: boolean;
  real_stats_available: boolean;
  observation_count?: number;
  distinct_rider_count?: number;
  avg_net_hourly_paise: number | null;
  avg_earnings_paise: number | null;
  avg_distance_km: number | null;
  avg_fuel_cost_paise: number | null;
  avg_wait_minutes: number | null;
}

export function fetchHeatmapZones(params: {
  mode: "simulated" | "real";
  platform: string;
  time_slot: string;
  vehicle_type: string;
  date?: string;
}): Promise<{
  mode: "simulated" | "real";
  city: string;
  zones: HeatmapZone[];
  insights: string[];
  notice: string;
}> {
  const qs = new URLSearchParams({
    mode: params.mode,
    platform: params.platform,
    time_slot: params.time_slot,
    vehicle_type: params.vehicle_type,
    ...(params.date ? { date: params.date } : {}),
  });
  return apiRequest(`/api/heatmap/zones?${qs.toString()}`);
}

export function fetchHeatmapConsent(token: string): Promise<{ opt_in: boolean }> {
  return apiRequest("/api/heatmap/consent", {}, token);
}

export function updateHeatmapConsent(token: string, opt_in: boolean): Promise<{ opt_in: boolean }> {
  return apiRequest("/api/heatmap/consent", { method: "PUT", body: JSON.stringify({ opt_in }) }, token);
}

export function withdrawHeatmapContributions(token: string): Promise<{ withdrawn: boolean; deleted_count: number }> {
  return apiRequest("/api/heatmap/contributions", { method: "DELETE" }, token);
}

export function askAssistant(
  token: string,
  question: string,
  language: "auto" | "en" | "hi" | "hinglish" = "auto"
): Promise<{ answer: string; language: string }> {
  return apiRequest(
    "/api/assistant/ask",
    { method: "POST", body: JSON.stringify({ question, language }) },
    token
  );
}

export function startJudgeDemoSession(): Promise<{
  access_token: string;
  user: { id: string; email: string };
}> {
  return apiRequest("/api/demo/judge-session", { method: "POST" });
}

export async function exportAccountData(token: string): Promise<Blob> {
  const res = await fetch(`${API_BASE_URL}/api/account/export`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.blob();
}

export function deleteAccountData(token: string): Promise<{ deleted: boolean; removed_records: number }> {
  return apiRequest("/api/account", { method: "DELETE" }, token);
}
