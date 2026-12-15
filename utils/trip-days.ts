const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Trips are counted inclusively: the 2nd to the 7th is 6 days, a same-day trip is 1 day.
export function tripDays(startedAt: number, endedAt: number) {
  return Math.round((endedAt - startedAt) / DAY_IN_MS) + 1;
}

export function formatTripDays(startedAt: number, endedAt: number) {
  const days = tripDays(startedAt, endedAt);
  return `${days} ${days === 1 ? "day" : "days"}`;
}
