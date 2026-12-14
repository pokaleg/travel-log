import type { LngLatLike } from "maplibre-gl";

export const CENTER_USA = [-98.5795, 39.8283] as LngLatLike;

export const LOCATION_PAGES = new Set(["dashboard", "dashboard-add", "dashboard-stats"]);
export const TIMELINE_PAGES = new Set(["dashboard-timeline"]);
export const CURRENT_LOCATION_LOG_PAGES = new Set([
  "dashboard-location-slug-id",
  "dashboard-location-slug-id-edit",
  "dashboard-location-slug-id-add",
  "dashboard-location-slug-id-images",
]);
export const CURRENT_LOCATION_PAGES = new Set([
  "dashboard-location-slug",
  "dashboard-location-slug-edit",
  "dashboard-location-slug-add",
]);
export const EDIT_PAGES = new Set([
  "dashboard-add",
  "dashboard-location-slug-edit",
  "dashboard-location-slug-add",
  "dashboard-location-slug-id-edit",
]);
// Pages shown as a fixed-width panel beside the map instead of above it.
export const SIDE_PANEL_PAGES = new Set([
  ...EDIT_PAGES,
  ...TIMELINE_PAGES,
]);

export const LOCATION_FILTERS = ["all", "visited", "wishlist"] as const;
export type LocationFilter = typeof LOCATION_FILTERS[number];

export const LOCATION_SORTS = {
  newest: "Newest",
  name: "Name (A-Z)",
  rating: "Highest rated",
} as const;
export type LocationSort = keyof typeof LOCATION_SORTS;
