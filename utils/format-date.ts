// Dates are stored as UTC midnight (that's what <input type="date"> produces),
// so format them in UTC too. Using local time shows the previous day west of UTC.
export default function formatDate(value: number | string) {
  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = date.getUTCDate().toString().padStart(2, "0");
  const formatted = `${year}-${month}-${day}`;
  return formatted;
}
