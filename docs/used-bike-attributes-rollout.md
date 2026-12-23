# Used-bike attributes rollout

For the category/model expansion, follow [the marketplace rollout](./used-bike-marketplace-rollout.md), which includes the second migration.

Applies to the frontend repository and its sibling `../ebike-server`.

## Deployment order

1. On staging, back up the database and run the backend migration using the existing deployment environment:
   `npx sequelize-cli db:migrate --to 20261219090000-add-optional-used-bike-attributes.js`
2. Deploy the backend with the updated model, attribute validation, listing helper and suggestion endpoint.
3. Deploy the frontend. Repeat the same order for production after staging acceptance.

The migration adds 14 nullable fields and four indexes. It does not modify existing ad titles, URLs, publication dates, prices or unknown attributes. Index creation is transactional; plan the migration window accordingly. No production migration is run by the code changes themselves.

## User and admin behavior

- All additional details, including power type, are optional. Electric ads do not require or store combustion CC.
- Users can expand optional details. Admin edit displays them expanded and supports clearing incorrect values.
- Admins should backfill only verified information. The list can show loaded ads with unknown power type and fetch older ads using an ID cursor.
- Models and areas are optional normalized text fields, with suggestions drawn from approved ads scoped to the selected brand/city. This is not an exhaustive national neighbourhood catalogue. Unlisted localities can be entered.
- City lists use the existing Pakistan city API with the bundled list as a fallback.
- Range and condition are seller-reported. Nothing is automatically inferred from ad titles.

## SEO behavior

- `/used-bikes`, existing ad detail URLs, canonical redirects, city/brand URLs and standard pagination remain available.
- Custom GET filter combinations have self canonicals and `noindex, follow`, consistently in generic and Googlebot directives.
- Forms navigate to server-rendered filtered results; parameters survive refresh and pagination. No exhaustive faceted URL combinations are added to the sitemap.
- The default anonymous list keeps its 60-second cache. Filtered lists are uncached. Explicit price/mileage ordering is not reordered in the client.
- Detail specifications and truthful structured data contain only supplied values; unknown fields are omitted.

## Acceptance checks

Run `node --test test/unit/used-bike-listing.test.cjs test/unit/used-bike-attributes.test.cjs` in the backend and `node --test tests/*.test.cjs` plus `npm run build` in the frontend.

Verify staging workflows: minimal petrol/unknown ad; electric ad without CC; optional electric specs; admin save, reopen and clear; unknown legacy ad; model/area scoped suggestions; combined filters and empty results; price sort; filtered page 2 and refresh; base and filtered robots/canonical/schema; existing ad redirects. Browser tests must use fixtures for publish/edit to avoid real ad creation.
