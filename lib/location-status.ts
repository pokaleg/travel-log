export const LOCATION_STATUSES = ["visited", "wishlist"] as const;

export type LocationStatus = typeof LOCATION_STATUSES[number];

export const LOCATION_STATUS_LABELS: Record<LocationStatus, string> = {
  visited: "Visited",
  wishlist: "Wishlist",
};
