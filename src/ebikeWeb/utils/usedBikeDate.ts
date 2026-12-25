export function formatUsedBikeLastUpdate(value?: string | number | Date | null) {
  if (value === undefined || value === null || value === '') return 'Not available';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }).format(date);
}
