# Readable city and brand filter URLs

- New query format: `/used-bikes?city=karachi&brand=honda`.
- Names with spaces use lowercase hyphenated slugs, e.g. `rahim-yar-khan` and `road-prince`.
- `cities.slug` and `bike_brands.slug` are unique, non-null fields. Existing IDs and foreign keys remain unchanged.
- Migration: backend `migrations/20261221120000-add-city-brand-slugs.js`. It backfills only the new columns in a transaction and handles duplicate names with stable suffixes. New records generate slugs automatically; renames retain the original slug.
- Server resolution converts slugs to the existing numeric API filter contract. Public facet options now include their persisted `slug` along with value, label and count.
- Existing `city_filter` and `brand_filter` ID queries remain accepted. Resolvable legacy queries receive a permanent 308 redirect to the readable equivalent. Other filters and pagination remain intact.
- Unknown/malformed slugs and conflicting slug/ID selections return 404 rather than silently returning all ads.
- Existing detail, legacy category and curated budget/model paths remain supported. Budget/model shortcuts still consolidate to their established clean paths.
- Arbitrary query filter combinations retain `noindex,follow`, with readable self canonicals and matching JSON-LD. This does not turn every filter combination into a new indexable landing page.

## Database execution

On 2026-12-21 the connected development database was backed up under the ignored `.local-backups/` directory, then migrated: 605 cities and 46 brands. All existing fields, including IDs, names and timestamps, were compared before/after and preserved. All directory slugs were checked for uniqueness and presence. No ad dates were changed by this migration.

For another environment, run the migration before deploying the updated models/facet query. The migration can safely run again against the backfilled schema. Take an environment-specific backup first. `down` removes the slug columns and should only be used together with a code rollback.

## Verification

Frontend unit/regression tests cover alias resolution, legacy IDs, conflicts, multiple selections and dependent filters. Browser checks cover redirects, canonical/robots metadata, auto-applied readable selections, invalid-slug 404s and existing category/budget paths. Backend tests cover slug generation, collisions and stability on rename. Read-only SQL confirmed that real inventory facet options carry valid persisted slugs.

Final checks: 57 frontend tests and 54 backend tests passed. An isolated production build with fixture API data passed (the initial unmocked build could not reach the stopped local backend). Real localhost API checks confirmed all 605 city and 46 brand slugs, listing facet slugs, the legacy 308 redirect, and a 200 readable page with the expected canonical. Desktop/mobile inventory-filter browser checks also passed. Frontend port 3006 was restarted after repairing a development cache conflict; backend was started on port 4000.
