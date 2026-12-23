export function formatUsedBikeLastUpdate(value?: string | number | Date | null) {
  if (value === undefined || value === null || value === '') return 'Not available';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }).format(date);
}
export function isUsedBikeUpdateStale(value?: string | null, now = Date.now()) {
  if (!value) return true;
  const timestamp = new Date(value).getTime();
  return !Number.isFinite(timestamp) || timestamp < now - 60 * 86400000;
}
