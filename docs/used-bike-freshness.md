# Used bike freshness

Public used-bike collections return ads whose `updatedAt` is between server time minus 90 × 24 hours and server time, inclusive. Missing and future update dates do not match. This predicate runs in SQL before pagination and counts, including fallback queries, curated category statistics, facets and sitemaps. Direct ad URLs remain accessible, with a stale notice, so existing links do not become 404s solely because of age.

The detail-page availability warning appears when `updatedAt` is more than 60 days old (two months), independently of the 90-day public listing window. Missing or invalid update dates also show the warning.

Content edits, approval/feature/sold changes and explicit renewal save a server-generated update timestamp, including an explicit edit that changes no other values. Bulk model rename/backfill uses Sequelize timestamps. View-count increments use `silent: true` and never renew freshness. Creation and edit payloads cannot choose their own creation/update dates.

`posted_days` remains a backwards-compatible request key but now narrows the *update* window to 1, 7 or 30 days. Default and legacy `createdAt` listing sort now use `updatedAt`. Frontend labels say **Last update**; dates display in Pakistan time without substituting `createdAt` when missing.

Admin panel uses `POST /api/admin/used-bike-listings` with `x-access-token`; only admin/editor users or users with a persisted panel role assignment may include old records (the same membership used by panel login). Public request flags cannot bypass the 90-day rule. My Ads continues to include old records for renewal/editing.

Deploy the backend and frontend together. No schema migration or bulk timestamp rewrite is required. Existing listing/category caches may retain a previous response for up to 60 seconds.
