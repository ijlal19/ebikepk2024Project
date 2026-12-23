type DatedBikeAd = {
  updatedAt?: string | number | Date | null;
  createdAt?: string | number | Date | null;
  id?: string | number | null;
};

function getUpdatedTime(ad: DatedBikeAd) {
  const value = ad?.updatedAt;
  if (value === undefined || value === null || value === '') return 0;
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortUsedBikeAdsNewestFirst<T extends DatedBikeAd>(ads: T[]): T[] {
  return [...ads].sort((a, b) => {
    const dateDifference = getUpdatedTime(b) - getUpdatedTime(a);
    if (dateDifference !== 0) return dateDifference;
    return (Number(b?.id) || 0) - (Number(a?.id) || 0);
  });
}
