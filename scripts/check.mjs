// Compares processed rows with the raw sources and with facts published elsewhere, then writes the quality report.
import { read, json, write } from "./lib.mjs";
const films = json("data/processed/films.json"), ch = json("data/processed/characters.json"), heroes = json("data/processed/heroes.json"), F = json("data/findings.json").stats, issues = json("data/processed/issues.json");
const film = t => films.find(f => f.title === t), raw = read("data/raw/wikipedia/List_of_films_based_on_Marvel_Comics_publications.wiki"), csv = read("data/raw/fivethirtyeight/marvel-wikia-data.csv");
const page = p => read(`data/raw/wikipedia/${p}.wiki`), fmt = n => n.toLocaleString("en-US");
const T = [
  ["Spider-Man (2002): gross appears in the raw table", raw.includes("$" + fmt(film("Spider-Man").worldwide))],
  ["The Marvels: opening appears in the raw table", raw.includes("$" + fmt(film("The Marvels").opening))],
  ["Avengers: Doomsday: gross appears on the Phase Six page", page("MCU_Phase_Six").includes("$" + fmt(film("Avengers: Doomsday").worldwide))],
  ["Avengers: Endgame: original run is $2.799 billion on its own page", Math.abs(film("Avengers: Endgame").worldwide / 1e9 - 2.799) < .001 && /2\.799/.test(page("Avengers_Endgame"))],
  ["Doomsday US and Canada opening is about $365 million, as Disney announced", Math.abs(film("Avengers: Doomsday").opening / 1e6 - 365) < 1],
  ["Avengers: Infinity War has Metacritic 68 on the Phase Three page", film("Avengers: Infinity War").metacritic === 68 && /68 \(\d+ reviews\)/.test(page("MCU_Phase_Three"))],
  ["There are 39 MCU films, all with a score, gross and opening", films.filter(f => f.mcu).length === 39 && films.filter(f => f.mcu).every(f => f.metacritic && f.worldwide && f.opening)],
  ["Character rows with Year 1993 in the raw CSV match the processed count", csv.split("\n").filter(l => /,1993\s*$/.test(l)).length === ch.byYear.find(y => y.year === 1993).total],
  ["Yearly characters plus undated characters equal the file total", ch.byYear.reduce((t, y) => t + y.total, 0) + ch.noYear === ch.count],
  ["Spider-Man first appears in 1962", heroes.find(h => h.hero === "Spider-Man").comic === 1962],
  ["Perelman paid $82.5 million, as stated on the Marvel Entertainment page", /\$82\.5&nbsp;million/.test(page("Marvel_Entertainment"))],
  ["Marvel borrowed $525 million, as stated on the Marvel Studios page", /\$525&nbsp;million/.test(page("Marvel_Studios"))],
  ["Endgame leads after inflation", F.openings.top3Adj[0][0] === "Avengers: Endgame"]
];
const bad = T.filter(t => !t[1]); T.forEach(([n, ok]) => console.log(ok ? "ok  " : "FAIL", n));
write("data/quality-report.md", `# Quality report\n\nWritten by \`npm run check\`.\n\n## Spot checks (${T.length - bad.length} of ${T.length} passed)\n\n${T.map(([n, ok]) => `- ${ok ? "Pass" : "**FAIL**"}: ${n}`).join("\n")}\n\n## Problems found in the data, and what was done\n\n${issues.map(i => "- " + i).join("\n")}\n- Diamond year-end market shares were not found for 1994-2002, 2005, 2006 and 2016. The chart shows gaps.\n- Sources disagree on the 1968 sale price ($7 million to $15 million), and none was found for 1986. Both are blank.\n- Reports of the Sony deal for Spider-Man range from $7 million to $10 million. The page uses $7 million, from Wikipedia.\n- News reports first put Doomsday's worldwide opening at $975 million. Disney's announcement says $977.2 million, which the page uses.\n- SEC, market share and CPI figures were transcribed by hand into \`data/manual/\`, each with its source URL.\n`);
if (bad.length) process.exit(1);
