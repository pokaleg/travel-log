import { and, eq } from "drizzle-orm";

import type { InsertLocationLogImage } from "../schema";

import db from "..";
import { location, locationLog, locationLogImage } from "../schema";

export async function insertLocationLogImage(
  locationLogId: number,
  insertable: InsertLocationLogImage,
  userId: number,
) {
  const [inserted] = await db.insert(locationLogImage).values({
    ...insertable,
    userId,
    locationLogId,
  }).returning();

  return inserted;
}

export async function deleteLocationLogImage(
  imageId: number,
  userId: number,
) {
  const [deleted] = await db.delete(locationLogImage).where(
    and(
      eq(locationLogImage.id, imageId),
      eq(locationLogImage.userId, userId),
    ),
  ).returning();

  return deleted;
}

export async function findLocationImage(
  imageId: number,
  locationSlug: string,
  userId: number,
) {
  const [found] = await db
    .select({ id: locationLogImage.id })
    .from(locationLogImage)
    .innerJoin(locationLog, eq(locationLog.id, locationLogImage.locationLogId))
    .innerJoin(location, eq(location.id, locationLog.locationId))
    .where(and(
      eq(locationLogImage.id, imageId),
      eq(locationLogImage.userId, userId),
      eq(location.slug, locationSlug),
    ));

  return found;
}
