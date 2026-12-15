import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { customAlphabet } from "nanoid";

import type { InsertLocation } from "../schema";

import db from "..";
import { location, locationLog, locationLogImage } from "../schema";

const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 5);

export async function findLocation(slug: string, userId: number) {
  return db.query.location.findFirst({
    where: and(
      eq(location.slug, slug),
      eq(location.userId, userId),
    ),
    with: {
      locationLogs: {
        orderBy(fields, operators) {
          return operators.desc(fields.startedAt);
        },
      },
    },
  });
}

export async function findLocations(userId: number) {
  const ratings = db
    .select({
      locationId: locationLog.locationId,
      averageRating: sql<number | null>`avg(${locationLog.rating})`.as("average_rating"),
      tripCount: sql<number>`count(*)`.as("trip_count"),
    })
    .from(locationLog)
    .where(eq(locationLog.userId, userId))
    .groupBy(locationLog.locationId)
    .as("ratings");

  const rows = await db
    .select({
      ...getTableColumns(location),
      averageRating: ratings.averageRating,
      tripCount: ratings.tripCount,
      coverImageKey: locationLogImage.key,
    })
    .from(location)
    .leftJoin(ratings, eq(ratings.locationId, location.id))
    .leftJoin(locationLogImage, eq(locationLogImage.id, location.coverImageId))
    .where(eq(location.userId, userId))
    .orderBy(desc(location.createdAt));

  return rows.map(row => ({
    ...row,
    averageRating: row.averageRating === null ? null : Number(row.averageRating),
    tripCount: Number(row.tripCount ?? 0),
  }));
}

export async function setLocationCoverImage(
  slug: string,
  imageId: number | null,
  userId: number,
) {
  const [updated] = await db.update(location).set({
    coverImageId: imageId,
  }).where(and(
    eq(location.slug, slug),
    eq(location.userId, userId),
  )).returning();
  return updated;
}

export async function findLocationByName(existing: InsertLocation, userId: number) {
  return db.query.location.findFirst({
    where: and(
      eq(location.name, existing.name),
      eq(location.userId, userId),
    ),
  });
}

export async function findLocationBySlug(slug: string) {
  return db.query.location.findFirst({
    where: eq(location.slug, slug),
  });
}

export async function findUniqueSlug(slug: string) {
  let existing = !!(await findLocationBySlug(slug));

  while (existing) {
    const id = nanoid();
    const idSlug = `${slug}-${id}`;
    existing = !!(await findLocationBySlug(idSlug));
    if (!existing) {
      return idSlug;
    }
  }

  return slug;
}

export async function insertLocation(
  insertable: InsertLocation,
  slug: string,
  userId: number,
) {
  const [created] = await db.insert(location).values({
    ...insertable,
    slug,
    userId,
  }).returning();
  return created;
}

export async function updateLocationBySlug(
  updates: InsertLocation,
  slug: string,
  userId: number,
) {
  const [updated] = await db.update(location).set(updates).where(and(
    eq(location.slug, slug),
    eq(location.userId, userId),
  )).returning();
  return updated;
}

export async function removeLocationBySlug(
  slug: string,
  userId: number,
) {
  const [removed] = await db.delete(location).where(and(
    eq(location.slug, slug),
    eq(location.userId, userId),
  )).returning();
  return removed;
}
