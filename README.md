# LabTrail 🩸

**Your blood tests, tracked. Locally.**

LabTrail is a free, open-source blood-test / biomarker tracker that runs entirely in
your browser. Type in the numbers from your lab reports, and LabTrail turns a shoebox
of PDFs into trends: is my LDL actually coming down? What did my ferritin look like
two years ago? What moved since my last draw?

**Your data never leaves this browser.** No accounts, no server, no analytics, no
network requests at all. Everything is stored in your browser's local storage, with
one-click JSON export/import for backups.

## Why this exists

People keep asking for exactly this and not finding it:

- Ask HN: *"Is there a webapp to input/store your blood test results?"* — 45 points,
  and the answers were mostly "I use a spreadsheet."
- The existing options are closed-source, paid, mobile-only apps — and they want your
  lab results uploaded to their cloud.
- Blood work is some of the most sensitive data you have. A lot of people are
  (reasonably!) unwilling to hand it to a startup's database, but still want more
  than a spreadsheet: reference ranges, flags, and readable multi-year charts.

LabTrail's answer: a single static page you can run from anywhere — double-click it,
host it on any static host, or keep it on a USB stick. Local-first isn't a feature
tier; it's the architecture.

## Features

- **~40-biomarker reference catalog** built in: CBC, metabolic & liver panel, lipids,
  thyroid, vitamins & iron, hormones & inflammation. Each has units, a typical adult
  reference range (sex-specific where relevant), and a one-line plain-English
  explanation of what it measures.
- **Trend charts**: hand-rolled SVG (zero chart libraries) with the reference range
  shaded, points flagged H/L when outside it, direct value labels, tooltips, and a
  multi-year-aware time axis.
- **Dashboard**: latest snapshot grouped by panel, out-of-range flags at a glance,
  and "biggest movers since last draw."
- **Backups you own**: JSON export/import — a plain, readable file.
- **Printable summary**: one button produces a clean, tabular multi-panel summary to
  bring to your next appointment.
- **Demo mode**: a clearly-labeled fictional dataset (3 years, 6 draws, a cholesterol
  story that improves) so you can try everything before entering real data.

## Using it

1. Download or clone this repository.
2. Open `index.html` in any modern browser. That's it — no build step, no install,
   no dependencies, no CDN.
3. Press **Load demo data** to explore, or **Add results** to start entering your own.
4. Export a JSON backup from **Data & privacy** now and then — local storage is
   per-browser, and clearing site data erases it.

To move between machines/browsers: export on one, import on the other.

## Privacy stance

- The app is static HTML/CSS/JS and makes **zero network requests**. You can verify
  this in your browser's network tab, or by reading the source — it's small on purpose.
- Data lives in `localStorage` under a single key (`labtrail.v1`) on your device.
- There is no telemetry, no fonts CDN, no icon CDN, no "anonymous usage stats."
- Export gives you the entire raw state as JSON; delete works with two confirmations.

## Not medical advice

LabTrail is a record-keeping tool. The built-in ranges are *typical adult reference
ranges* compiled from commonly published intervals — individual labs calibrate their
own, and a value outside a typical range is not a diagnosis. Always compare against
the range printed on your own lab report and talk to your clinician.

## Contributing

Issues and PRs welcome. The codebase is deliberately boring: vanilla JS, no build
step, four small files under `js/`.

### Improving the biomarker catalog (most wanted!)

The catalog lives in [`js/data.js`](js/data.js) — one object per biomarker. Great
contributions:

- **New biomarkers** (e.g., ApoB, Lp(a), free testosterone, DHEA-S, homocysteine,
  insulin, A1c-adjacent markers, hormone panels). Copy an existing entry; each needs
  `id`, `name`, `panel`, `unit`, `decimals`, a `range` (or `sexRanges` where ranges
  differ by sex, with `null` for open-ended bounds), and a one-line plain-English
  `desc`. Please cite the source for the range in your PR.
- **Range corrections** with a citation (lab reference PDFs, clinical references).
- **Unit conventions** for non-US readers (mmol/L catalogs are a wanted feature —
  see ITERATIONS.md).
- **`rangeNote`s** that add honest context (fasting requirements, time-of-day
  effects, known controversies about a range).

Ground rules for catalog PRs: typical *adult* ranges only, keep `desc` to one
plain-English sentence, no diagnostic or treatment language anywhere.

### Everything else

- Keep it dependency-free and build-free. If a change needs npm, it doesn't fit.
- `node --check js/*.js` should pass; test by opening `index.html`.
- New features should degrade gracefully with 0 draws, 1 draw, and sparse data.

## License

[MIT](LICENSE) © 2026 LabTrail contributors
