# Iterations

A running log of what shipped, what was decided, and what's next.

## v1 — 2026-08-13 — initial MVP

**Shipped**

- Static, build-free app: `index.html` + `css/style.css` + four vanilla JS files.
  Opens from the filesystem; zero network requests, zero dependencies.
- 40-biomarker reference catalog (`js/data.js`) across six panels — CBC,
  metabolic & liver, lipids, thyroid, vitamins & iron, hormones & inflammation —
  with units, typical adult ranges (sex-specific for Hgb/Hct/RBC, creatinine,
  HDL, ferritin, iron, testosterone, uric acid), open-ended range support
  (`null` bounds for "≤ 199"-style targets), and one-line explanations.
- Draw entry form generated from the catalog, grouped by collapsible panel;
  edit + delete for existing draws; values stored per-marker in the catalog's
  canonical unit so trends stay comparable.
- Hand-rolled SVG trend chart (`js/chart.js`): shaded reference band (open ends
  run to the plot edge), in-range points in the series blue, out-of-range points
  in status red *plus* an H/L letter (never color alone), latest-value direct
  label, nearest-point tooltip, nice 1/2/5 y-ticks, and a time axis that picks
  1/2/3/6/12-month steps (snapping to January for multi-year spans). Handles
  empty series, a single point (centered in a fabricated ±6-month window), and
  flat series (padded y-domain) without breaking. A data table below the chart
  doubles as the accessibility fallback.
- Dashboard: latest snapshot cards grouped by panel with in/high/low badges and
  delta vs previous draw; out-of-range count; "biggest movers since last draw"
  (top 5 by |%| change between each marker's two most recent results).
- JSON export/import (import validates shape and confirms before replacing) and
  a print stylesheet that renders a clean per-panel summary table for doctor
  visits (latest + previous value, status, typical range).
- Fictional demo dataset (`js/demo.js`): 6 draws over 3 years with an improving
  cholesterol arc (LDL 168 → 96), behind an explicit "Load demo data" button.
- Profile sex setting (optional) to pick sex-specific ranges; when unset,
  sex-specific markers show the combined span and say so.
- MIT license, README with demand evidence + contribution guide.

**Decisions**

- localStorage over IndexedDB: the entire realistic dataset is a few KB of JSON;
  simplicity and inspectability win. Single key `labtrail.v1`, versioned for
  future migration.
- One canonical unit per biomarker (US conventional units) instead of per-entry
  units — unit mixing inside one series is the #1 way trend charts silently lie.
  Unit-system support belongs in the catalog layer, not the entry form.
- Movers compare each marker's own last two values (not the last two draws),
  because real histories are sparse — a marker measured in draws 2 and 5 should
  still rank.
- Mover deltas are deliberately neutral-colored: for lab values, "up" isn't
  good or bad without context, so no green/red arrows.
- Committed light theme (warm paper / clinical teal) rather than auto dark mode
  — one look, explicit colors, calm on purpose.
- No diagnostic language anywhere; disclaimer in the footer, in the print
  report, and next to every range.

**Known gaps / next**

- [ ] SI / mmol-L unit catalog (biggest ask for non-US users) with conversion
      on import.
- [ ] Custom biomarkers and per-user range overrides ("my lab's range says…").
- [ ] Multi-profile support (partner, kids) — likely one localStorage key per
      profile.
- [ ] CSV import for people migrating from spreadsheets.
- [ ] Optional encrypted export (passphrase) for cloud-synced backup files.
- [ ] Small sparkline on dashboard cards.
- [ ] Age-aware range notes (eGFR, testosterone decline).
