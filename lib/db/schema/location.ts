import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import type { z } from "zod";

import { relations } from "drizzle-orm";
import { int, real, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";

import type { SelectLocationLog } from "./location-log";

import { LOCATION_STATUSES } from "../../location-status";
import { DescriptionSchema, LatSchema, LocationStatusSchema, LongSchema, NameSchema } from "../../zod-schemas";
import { user } from "./auth";
import { locationLog } from "./location-log";
import { locationLogImage } from "./location-log-image";

export const location = sqliteTable("location", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  slug: text().notNull().unique(),
  description: text(),
  status: text({ enum: LOCATION_STATUSES }).notNull().default("visited"),
  lat: real().notNull(),
  long: real().notNull(),
  coverImageId: int().references((): AnySQLiteColumn => locationLogImage.id, { onDelete: "set null" }),
  userId: int().notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: int().notNull().$default(() => Date.now()),
  updatedAt: int().notNull().$default(() => Date.now()).$onUpdate(() => Date.now()),
}, t => [
  unique().on(t.name, t.userId),
]);

export const locationRelations = relations(location, ({ many, one }) => ({
  locationLogs: many(locationLog),
  coverImage: one(locationLogImage, {
    fields: [location.coverImageId],
    references: [locationLogImage.id],
  }),
}));

export const InsertLocation = createInsertSchema(location, {
  name: NameSchema,
  description: DescriptionSchema,
  status: LocationStatusSchema,
  lat: LatSchema,
  long: LongSchema,
}).omit({
  id: true,
  slug: true,
  coverImageId: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLocation = z.infer<typeof InsertLocation>;
export type SelectLocation = typeof location.$inferSelect;
export type SelectLocationWithLogs = SelectLocation & {
  locationLogs: SelectLocationLog[];
};
export type SelectLocationWithSummary = SelectLocation & {
  averageRating: number | null;
  tripCount: number;
  coverImageKey: string | null;
};
