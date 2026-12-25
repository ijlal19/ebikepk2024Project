export const USED_BIKE_AVAILABILITY_DAYS = 90;
const DAY_MS = 86400000;
export function usedBikeAvailabilityUntil(ad: any): number | null {
  const basis = ad?.lastConfirmedAt ?? ad?.createdAt;
  const date = basis == null || basis === '' ? NaN : new Date(basis).getTime();
  return Number.isFinite(date) ? date + USED_BIKE_AVAILABILITY_DAYS * DAY_MS : null;
}
export function usedBikeAvailability(ad: any, now = Date.now()): 'active' | 'unconfirmed' | 'sold' {
  if (ad?.is_sold) return 'sold';
  const until = usedBikeAvailabilityUntil(ad);
  return until !== null && until >= now && until - USED_BIKE_AVAILABILITY_DAYS * DAY_MS <= now ? 'active' : 'unconfirmed';
}
// An availability reminder is not a reason to remove a useful classified URL.
export function usedBikeDetailIndexable(ad: any): boolean {
  return ad?.isApproved === true && !ad?.is_sold && Array.isArray(ad?.images)
    && ad.images.some((image: any) => typeof image === 'string' && image.trim().length > 0);
}
