import { z } from "zod";

import { LOCATION_STATUSES } from "./location-status";

export const SearchSchema = z.object({
  q: z.string().min(1, "You must enter a search term."),
});

export type SearchSchema = z.infer<typeof SearchSchema>;

export const NameSchema = z.string().min(1).max(100);
export const DescriptionSchema = z.string().max(1000).or(z.null());
export const LatSchema = z.coerce.number().min(-90).max(90);
export const LongSchema = z.coerce.number().min(-180).max(180);
export const DateSchema = z.number({
  message: "Date is required",
});
export const LocationStatusSchema = z.enum(LOCATION_STATUSES).default("visited");
export const RatingSchema = z.number().int().min(1, "Rating must be between 1 and 5").max(5, "Rating must be between 1 and 5").nullable().optional();
