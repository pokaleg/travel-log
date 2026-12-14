import { count, eq } from "drizzle-orm";

import db from "..";
import { location, locationLog, locationLogImage } from "../schema";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export type TripSummary = {
  id: number;
  name: string;
  startedAt: number;
  locationName: string;
  locationSlug: string;
};

export type LocationHighlight = {
  name: string;
  slug: string;
  value: number;
};

export type TravelStats = {
  visitedCount: number;
  wishlistCount: number;
  tripCount: number;
  daysTraveled: number;
  photoCount: number;
  averageRating: number | null;
  firstTrip: TripSummary | null;
  latestTrip: TripSummary | null;
  topRatedLocation: LocationHighlight | null;
  mostVisitedLocation: LocationHighlight | null;
};

export async function findStats(userId: number): Promise<TravelStats> {
  const [locations, logs, [photos]] = await Promise.all([
    db.query.location.findMany({
      where: eq(location.userId, userId),
      columns: { id: true, name: true, slug: true, status: true },
    }),
    db.query.locationLog.findMany({
      where: eq(locationLog.userId, userId),
      columns: { id: true, name: true, startedAt: true, endedAt: true, rating: true, locationId: true },
    }),
    db.select({ value: count() }).from(locationLogImage).where(eq(locationLogImage.userId, userId)),
  ]);

  const locationsById = new Map(locations.map(l => [l.id, l]));

  const toTripSummary = (log: typeof logs[number] | undefined): TripSummary | null => {
    const parent = log && locationsById.get(log.locationId);
    if (!log || !parent) {
      return null;
    }
    return {
      id: log.id,
      name: log.name,
      startedAt: log.startedAt,
      locationName: parent.name,
      locationSlug: parent.slug,
    };
  };

  const sortedLogs = [...logs].sort((a, b) => a.startedAt - b.startedAt);
  const ratedLogs = logs.filter(log => log.rating !== null);

  const logsPerLocation = new Map<number, typeof logs>();
  for (const log of logs) {
    logsPerLocation.set(log.locationId, [...(logsPerLocation.get(log.locationId) ?? []), log]);
  }

  let topRatedLocation: LocationHighlight | null = null;
  let mostVisitedLocation: LocationHighlight | null = null;
  for (const [locationId, locationLogs] of logsPerLocation) {
    const parent = locationsById.get(locationId);
    if (!parent) {
      continue;
    }
    const rated = locationLogs.filter(log => log.rating !== null);
    if (rated.length) {
      const average = rated.reduce((sum, log) => sum + (log.rating ?? 0), 0) / rated.length;
      if (!topRatedLocation || average > topRatedLocation.value) {
        topRatedLocation = { name: parent.name, slug: parent.slug, value: average };
      }
    }
    if (!mostVisitedLocation || locationLogs.length > mostVisitedLocation.value) {
      mostVisitedLocation = { name: parent.name, slug: parent.slug, value: locationLogs.length };
    }
  }

  return {
    visitedCount: locations.filter(l => l.status === "visited").length,
    wishlistCount: locations.filter(l => l.status === "wishlist").length,
    tripCount: logs.length,
    daysTraveled: logs.reduce((total, log) => total + Math.round((log.endedAt - log.startedAt) / DAY_IN_MS) + 1, 0),
    photoCount: photos?.value ?? 0,
    averageRating: ratedLogs.length
      ? ratedLogs.reduce((sum, log) => sum + (log.rating ?? 0), 0) / ratedLogs.length
      : null,
    firstTrip: toTripSummary(sortedLogs[0]),
    latestTrip: toTripSummary(sortedLogs.at(-1)),
    topRatedLocation,
    mostVisitedLocation,
  };
}
