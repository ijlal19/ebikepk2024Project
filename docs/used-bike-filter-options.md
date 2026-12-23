# Available used-bike filters

`POST /api/classified/get-custom-ads` accepts `include_facets: true`. Its response includes a `facets` object alongside `data`, `total` and pagination. Main frontend listing requests set this flag, so filters render with their CSS and data in the initial HTML. Curated category requests use `?include_facets=true` and receive metadata in `listing.facets`.

Legacy callers may use `POST /api/classified/filter-options` with the same filters to retrieve `{facets}` without listing rows. No authentication or write is involved. Requests use the existing filter validator. Admin archive requests do not perform facet queries.

Example (abbreviated):

```json
{
  "facets": {
    "version": 1,
    "city_filter": {"options": [{"value": "1", "label": "Karachi", "count": 3}]},
    "cc": {"options": [{"value": "70", "label": "70", "count": 2}]},
    "min_price": {"min": 25000, "max": 80000, "count": 3},
    "max_price": {"min": 25000, "max": 80000, "count": 3}
  }
}
```

Metadata comes from one PostgreSQL aggregate query over all eligible ads, before pagination. Eligibility always enforces approved, unsold, unexpired, pictured ads updated in the past 90 days. Client flags cannot bypass those rules. A facet excludes its own selected constraint, while preserving the other filters, so valid alternatives remain available. City changes also clear area; brand changes clear model; model ID and legacy model-name choices are mutually exclusive. Counts are matching ads per option, not mutually exclusive totals.

Only positive-count options appear. Empty enum, area/model, numeric, year and electric groups are hidden. Min/max preset choices must admit actual data and respect the opposing bound. Previously selected values remain removable even when they no longer match. City selection continues to hide other cities until removed. Missing specifications remain unknown; data is never inferred from titles or the current page's cards.

Deploy/restart the backend before the updated frontend. No migration or data rewrite is required. If metadata fails to load, the frontend offers retry instead of showing fabricated filter options. URL paths, canonical/indexing rules and existing saved filter parameters are retained.
