# Used-bike marketplace and category rollout

This extends `used-bike-attributes-rollout.md`. Code is local until explicitly deployed; neither migration has been executed against production by this work.

## Deploy in order

1. Back up and test a staging database with the same PostgreSQL version as production.
2. From `../ebike-server`, run the existing optional-attribute migration followed by `20261219120000-add-used-bike-marketplace.js` using the normal deployment environment:
   `npx sequelize-cli db:migrate --to 20261219120000-add-used-bike-marketplace.js`
3. Deploy the backend, verify its new read endpoints, then build/deploy the frontend. The old API does not provide the category registry, so deploying the frontend first is unsupported.
4. Verify real staging workflows, then repeat the deployment order for production. The repository's existing `sequelize.sync` must not be allowed to create these new tables before their migration runs.

The second migration adds five tables (models, category pages, redirect history, saved searches and ad reports) and 14 nullable ad columns. Combined with the first migration, there are 26 optional specification fields plus two availability timestamps. Existing ad titles, prices, URLs, publication dates and unknown attributes are not rewritten. PostgreSQL indexes can take locks; evaluate the migration on the actual database before production. No database integration test was possible locally without a PostgreSQL service.

## URLs and indexing

- Budget examples: `/used-bikes/under-50000`, `/used-bikes/under-100000`.
- Model example: `/used-bikes/honda-cd-70`.
- City extension: `/used-bikes/honda-cd-70/karachi` or `/used-bikes/under-50000/karachi`.
- Power/categories: `/used-bikes/electric-bikes`, `/used-bikes/electric-scooters`, `/used-bikes/petrol-scooters`, `/used-bikes/sports-bikes`, `/used-bikes/cruiser-bikes`, `/used-bikes/adventure-bikes`.
- Ordinary pagination uses `?page=2`, an SSR listing, a self canonical and real links.
- A category is indexable only when published, explicitly enabled for indexing and at or above its configured minimum active-ad count (default 3). This is an editorial quality guard, not a Google rule or a ranking guarantee. Editors must also consider demand and usefulness.
- Empty/thin published categories remain available with `noindex,follow`; invalid category/city/legacy IDs and out-of-range pagination return 404.
- Equivalent selected filter searches redirect to the curated category where a mapping exists. Other faceted searches remain functional and noindex. Additional filters on a category redirect to the corresponding faceted results.
- Known duplicate `/bikes/brand/all/city` URLs redirect to the existing preferred category. Genuine brand/year/city combinations keep their established routes and receive the shared SSR listing and inventory-based indexing guard.
- Existing ad-detail URLs remain unchanged. Numeric second segments resolve ads; nonnumeric city segments resolve category/city pages. Static posting routes retain precedence.
- Old category slugs redirect through a stable page ID to its latest slug, preserving city and pagination. Published slugs cannot reuse redirect history.
- Category rules may select a fixed city/area. Such pages do not generate a redundant city extension.

## Admin workflow

Open **Used Bikes → Categories / Models** (`/ebike-panel/dashboard/used-bike-marketplace`). Endpoints require an authenticated admin/editor, checked on the server.

1. Review the seeded model catalogue. Add models/aliases and brands as needed. Model names are explicit identities, not title-substring searches. The new-bike catalogue and its URLs are preserved; editors can add its relevant models to this used-bike catalogue.
2. Inspect candidate ads before selecting **Assign selected ads**. Candidates use normalized existing model names and the chosen brand; titles are never used to guess a model. Up to 100 selected ads are assigned per action. Older/unlisted models can also be filled directly in each ad's edit form.
3. Create a category with its slug, title, heading, useful introduction and allowlisted filter rules. For example `{"min_price":1,"max_price":50000}` or `{"modelId":1}`. Do not assume model ID 1 is Honda; check the actual catalogue ID.
4. Set related category slugs and minimum ads. Publish and enable indexing only for useful selections. Counts and seller asking-price ranges are calculated from available, approved, unsold listings with photos.
5. Use the quality review queue (latest 100 matching ads) and existing **Load older ads for backfill** list. Correct suspicious prices, missing photos and unknown attributes only after verification. This implementation does not repair unknown historical data automatically.
6. Review reported ads and mark reports resolved/dismissed after investigating. The report action does not automatically remove an ad.

The migration seeds budget/power/body pages and a small initial model set for Honda/Yamaha/Suzuki only when those existing brand names can be found. Model pages may initially have zero ads until verified backfill. Do not fabricate counts, specifications, reviews or verified-seller badges.

## Optional fields and availability

- All additional ad fields remain optional for users and are available expanded in admin edit.
- Added details: catalogue model, body type, colour, assembly, seller type, starting, documents, ownership, charger included, battery warranty, battery age and charging time.
- Changing brand clears the selected model. Catalogue models must belong to the actual ad brand; validated model names are stored consistently. Unknown free-text models remain supported.
- Areas remain city-scoped suggestions/free text, not an exhaustive national neighbourhood library.
- New ads get a 90-day availability window. Existing ads are not bulk renewed; NULL expiry remains unchanged until staff explicitly confirm availability.
- Panel staff call the seller and use **Availability & sold status** in Edit Classified Ad. Confirm availability sets server-generated `lastConfirmedAt`, a 90-day `expiresAt`, and `is_sold: false`; this is also the explicit recovery action for an incorrectly sold ad. Mark as sold sets `is_sold: true` without inventing a new availability confirmation date. Both actions save immediately and update the displayed status without discarding unsaved form details. Neither changes the ad ID, title, URL, creation date or approval.
- `POST /api/admin/used-bike-listings/:id/availability` accepts only a boolean `available`, requires JWT authentication and persisted panel access, and ignores caller-supplied dates/status/identity fields. The legacy renewal endpoint now requires panel access too and uses 90 days; sellers see status in My Ads without a self-confirmation button. Generic detail edits cannot write `lastConfirmedAt`, `expiresAt` or `is_sold`.
- After 90 days without confirmation, unsold ads remain in the same listing after active ads, with an availability-unconfirmed badge. SQL applies this ordering before pagination, including filters and curated categories. The former `/used-bikes/older-ads` URL permanently redirects to `/used-bikes`; approved, pictured individual ads keep their full content, original canonical URL, HTTP 200 and indexability. Age alone does not remove them from ad sitemaps. Sold ads leave the combined public listing and ad sitemaps and use noindex on their detail pages. See `used-bike-freshness.md` for SQL scope and legacy date handling.
- Deploy the backend routes before or together with the frontend buttons. No new database columns or bulk timestamp changes are required. Public caches can take up to 60 seconds to reflect an action.
- Related ads render in the server HTML, exclude the current ad and follow power/model/brand/vehicle constraints and public availability rules.

## Saved searches

Saving a search explicitly enables **in-app** new-ad notifications in **My Ads**. New matching ads are counted since `lastSeenAt`. Users can mark checked, pause, resume or delete. Limit: 20 searches per account. All reads/writes are bound to the authenticated user; supplied user IDs are ignored. There is no email/SMS sending, background notification worker or paid-service dependency in this release.

## Sitemaps

`/sitemap.xml` keeps core/new-bike/content routes and eligible used-bike categories. It no longer expands every brand×year×city combination or truncates ad coverage at 500.

`/used-bike-sitemaps.xml` is a sitemap index, declared in robots.txt. `/used-bike-sitemap/0`, `/used-bike-sitemap/1`, etc. partition ads into ID ranges of 10,000, with bounded cursor reads of 500 records. Approved, unsold ads with photos are included regardless of age; category pages still require useful matching inventory. Dates come from stored timestamps; API failures return 503 rather than a fabricated successful empty shard.

## Verification and launch acceptance

- Frontend: `node --test tests/*.test.cjs`, `npm run build`.
- Backend: `node --test test/unit/used-bike-listing.test.cjs test/unit/used-bike-attributes.test.cjs test/unit/used-bike-marketplace.test.cjs`.
- Browser QA uses local fixture API responses and intercepts all publishing/admin writes. It covers budget/model city URLs, SSR canonicals, legacy redirects, pagination, sitemap index/shard, category save, verified backfill, optional ad editing and saving a search.
- Recheck real staging minimal ad creation (petrol and electric), admin save/reopen, catalogue/brand mismatch rejection, noindex below threshold, sold exclusion, active/unconfirmed partitioning, old-ad indexability, unauthorized renewal and another user's saved-search denial.
- Measure actual production mobile performance and Search Console indexing after deployment; laboratory fixtures cannot establish live Core Web Vitals or a ranking improvement.
- Compare Pakistan query/page impressions, clicks, CTR and position against a saved pre-launch baseline. Category expansion alone does not establish why the earlier ranking dropped or guarantee top two.

## Local validation result (19 December 2026)

- Frontend suite: 42 passed.
- Backend suites in the actual sibling repository: 32 passed.
- Production build: passed. This repository's Next configuration skips build-time type/lint checks; the standalone typecheck still reports existing errors in other repository components and does not constitute a clean repository-wide typecheck.
- Fixture browser suites: clean category/model/city URLs, category and legacy pagination, sitemap index/shards, admin category editing/backfill, optional field editing, minimal electric posting, filtered refresh/noindex and in-app search saving passed with no page errors. All browser writes were intercepted.
- Shared frontend/backend specification descriptors match byte for byte; both repository diffs pass whitespace checks.
- The database migrations, actual inventory backfill and production deployments remain unexecuted.
