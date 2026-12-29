export const SETTINGS_ROUTES = {
  profile: "/settings/profile",
  sessions: "/settings/network/sessions",
  security: "/settings/security",
  tax: "/settings/business/tax",
  homeDiscovery: "/settings/business/preference/home-discovery",
  destinations: "/settings/business/preference/destinations",
  hotelPolicies: "/settings/business/preference/hotel-policies",
} as const;

export type SettingsTab =
  | "profile"
  | "sessions"
  | "security"
  | "tax"
  | "homeDiscovery"
  | "destinations"
  | "hotelPolicies";

export function getTabFromPath(
  pathname: string,
  urlTab?: string | null
): SettingsTab {
  if (urlTab) {
    const t = urlTab.toLowerCase();
    if (t === "profile") return "profile";
    if (t === "sessions") return "sessions";
    if (t === "security") return "security";
    if (t === "tax") return "tax";
    if (t === "homediscovery" || t === "home-discovery" || t === "home")
      return "homeDiscovery";
    if (t === "destinations") return "destinations";
    if (t === "hotelpolicies" || t === "hotel-policies" || t === "policies")
      return "hotelPolicies";
  }

  const p = decodeURIComponent(pathname || "").toLowerCase();
  if (p.includes("hotel-policies") || p.includes("hotelpolicies") || p.includes("policies"))
    return "hotelPolicies";
  if (p.includes("home-discovery") || p.includes("homediscovery"))
    return "homeDiscovery";
  if (p.includes("destination")) return "destinations";
  if (p.includes("tax")) return "tax";
  if (p.includes("session")) return "sessions";
  if (p.includes("network")) return "sessions";
  if (p.includes("security") || p.includes("password")) return "security";
  if (p.includes("profile")) return "profile";
  return "destinations";
}

