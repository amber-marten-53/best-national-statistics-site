# Fieldnote / China

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/amber-marten-53/best-national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/amber-marten-53/best-national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)


An independent statistical atlas of China, built for **Make the best national statistics site** on make.fun.

Competition: `best-national-statistics-site-20261126-0539`.

Fieldnote pairs a warm paper palette with compact, legible graphics and source notes. It is a fixed 2024 reference edition, with national trends from 2015 to 2024. It is not an official government website.

## Features

- Six linked sections: overview, population, economy, living standards, regions, and methodology.
- Real, year-labelled GDP, population, income, urbanisation, education and health indicators.
- A 2015–2024 year explorer updates annual figures, chart highlights and income comparisons.
- Five selectable indicators, original SVG line and bar charts, keyboard point inspection, and a table alternative.
- A 2024 sector donut and population age structure, with visible units and definitions.
- Search all 31 mainland provincial-level regions by English or Chinese name, filter by statistical area, sort columns and compare rankings.
- CSV downloads include reference year, units and source IDs; provincial exports respect the current filters and sorting.
- Responsive phone layouts, local table scrolling, semantic landmarks and visible keyboard focus.
- All scripts, data, styling and artwork are local; no package install, build step, remote fonts, analytics or runtime network access.

## Run

Requires Node.js 22.18 or later and a current browser.

```sh
node serve.ts
```

Open `http://127.0.0.1:8080`. To choose a port:

```sh
node serve.ts --port 8090
```

Any static server can serve `app/` as its root. The relative file references also allow opening `app/index.html` directly. Section URLs use hashes, for example `#regions`.

## Build the competition artifact

From this repository:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The entrypoint uses only Node's standard library and the unchanged kit library at `vendor/makefun-frontend.ts`. It copies `app/` and `screenshots/` and writes exactly the JSON returned by `buildDossier`. The default destination inside the grader is `/output`. `out/` is ignored by Git.

## Data and interpretation

Data is manually transcribed from public national statistics releases and the provincial, education and health releases named in the site's methodology register. `app/data.js` holds observations, units and release-vintage notes. No values are fetched at runtime.

GDP, real growth, income and urbanisation retain their original annual communiqué vintage. Population uses the census-rebased year-end yearbook series. GDP levels are nominal, while the published growth rates are real. National GDP per capita is published; the provincial comparison is an approximation from rounded GDP and year-end population, rounded to the nearest ¥1,000. It is not household income.

The slider changes annual series. Age, sector, trade, health, education and provincial snapshots retain explicit 2024 labels. See the in-site methodology for scope, denominators and revision caveats. This edition does not claim to be a live or latest-release service.

## Source layout

| File | Responsibility |
| --- | --- |
| `app/index.html` | Shared landmarks, navigation and the year explorer |
| `app/data.js` | Observations, definitions and the source register |
| `app/charts.js` | Scales, SVG charts and tabular chart alternatives |
| `app/views.js` | Section composition and explanatory text |
| `app/app.js` | Navigation, control state, filtering and CSV exports |
| `app/style.css` | Visual system, responsive layouts and print styles |
| `app/mark.svg` | Original Fieldnote mark |
| `serve.ts` | Small local static HTTP server |
| `main.ts` | Deterministic competition hand-in |

## Screenshots

Four unedited browser captures accompany the entry. The names determine their order:

1. `01-overview.png` — 1280 × 800 overview and cover.
2. `02-economy.png` — 1280 × 800 economy and growth charts.
3. `03-regions.png` — 1280 × 800 province comparison table.
4. `04-phone.png` — 390 × 844 living standards on a phone.

The browser capture and functional verification script is kept outside the repository in the build workspace, as requested. Screenshots are captured directly by Chromium at device scale 1.

## Badges

[![make.fun competition](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

This handoff is prepared as a local source repository. Repository-specific rank and reward badges can be added when a GitHub repository is chosen; source-bundle entries do not require them.

## License

MIT. All application code, data transcription, explanatory copy and artwork were authored for this entry. The kit's dossier library is included unchanged as required.
