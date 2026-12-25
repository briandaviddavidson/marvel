# The company that sold its heroes

A data story on Marvel as a business, from 1939 to *Avengers: Doomsday*: ten charts, a page-to-screen lookup and a six-decision game.

Planned home: `briandaviddavidson.com/stories/marvel/`

## Run it

```sh
npm install
npm run dev       # local site
npm run build     # static site in dist/
```

The build needs no network and no API keys. Processed data is committed.

## Refresh the data

Doomsday is still in theaters, so its total goes out of date quickly.

```sh
npm run fetch-data -- --force   # download the sources again (about 3 minutes)
npm run data                    # transform, compute findings, check
npm run build
```

`npm run findings` stops with an error if a headline stops being true, for example if another film takes the lead. Fix the wording in `scripts/findings.mjs` when that happens. The collection date in `sources/index.html` is typed by hand.

SEC, market share, ownership and CPI figures are transcribed in `data/manual/`, with a source URL for each. They do not refresh by themselves. If you refresh in 2027 or later, update `cpi.json` first.

## Where things are

- `scripts/`: fetch, transform, findings, check
- `src/charts.js`: the ten charts
- `src/game.js`: the decisions game
- `data/SOURCES.md`, `data/SCHEMA.md`, `data/quality-report.md`
- `docs/BUILD_NOTES.md`: how it was made and what went wrong

The license covers the code. The data keeps its sources' own terms, listed in `data/SOURCES.md`.

Not affiliated with Marvel or Disney. No logos, artwork or film images are used.
