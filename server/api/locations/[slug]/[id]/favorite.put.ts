import { z } from "zod";

import { findLocation } from "~/lib/db/queries/location";
import { setLocationLogFavorite } from "~/lib/db/queries/location-log";
import defineAuthenticatedEventHandler from "~/utils/define-authenticated-event-handler";
import sendZodError from "~/utils/send-zod-error";

const FavoriteSchema = z.object({
  isFavorite: z.boolean(),
});

export default defineAuthenticatedEventHandler(async (event) => {
  const result = await readValidatedBody(event, FavoriteSchema.safeParse);

  if (!result.success) {
    return sendZodError(event, result.error);
  }

  const slug = getRouterParam(event, "slug") as string;
  const location = await findLocation(slug, event.context.user.id);

  if (!location) {
    throw createError({
      statusCode: 404,
      statusMessage: "Location not found.",
    });
  }

  const id = getRouterParam(event, "id") as string;

  if (!z.coerce.number().int().positive().safeParse(id).success) {
    throw createError({
      statusCode: 422,
      statusMessage: "Invalid id.",
    });
  }

  const locationLog = await setLocationLogFavorite(Number(id), location.id, result.data.isFavorite, event.context.user.id);

  if (!locationLog) {
    throw createError({
      statusCode: 404,
      statusMessage: "Location log not found.",
    });
  }

  return locationLog;
});
