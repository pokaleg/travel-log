import { z } from "zod";

import { setLocationCoverImage } from "~/lib/db/queries/location";
import { findLocationImage } from "~/lib/db/queries/location-log-image";
import defineAuthenticatedEventHandler from "~/utils/define-authenticated-event-handler";
import sendZodError from "~/utils/send-zod-error";

const CoverImageSchema = z.object({
  imageId: z.number().int().positive().nullable(),
});

export default defineAuthenticatedEventHandler(async (event) => {
  const result = await readValidatedBody(event, CoverImageSchema.safeParse);

  if (!result.success) {
    return sendZodError(event, result.error);
  }

  const slug = getRouterParam(event, "slug") as string;
  const { imageId } = result.data;

  if (imageId !== null) {
    const image = await findLocationImage(imageId, slug, event.context.user.id);
    if (!image) {
      throw createError({
        statusCode: 404,
        statusMessage: "Image not found.",
      });
    }
  }

  const updated = await setLocationCoverImage(slug, imageId, event.context.user.id);

  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Location not found.",
    });
  }

  return updated;
});
