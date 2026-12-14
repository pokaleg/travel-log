import { findStats } from "~/lib/db/queries/stats";
import defineAuthenticatedEventHandler from "~/utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  return findStats(event.context.user.id);
});
