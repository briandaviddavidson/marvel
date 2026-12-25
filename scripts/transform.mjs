import { parse } from "csv-parse/sync";
import { read, json, write, mkdir } from "./lib.mjs";
mkdir("data/processed");
const issues = [];
const clean = s => s.replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "").replace(/<!--[\s\S]*?-->/g, "");
const plain = s => s.replace(/\{\{efn[\s\S]*?\}\}/g, "").replace(/\{\{sort\|[^|]*\|([\s\S]*?)\}\}/g, "$1").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/''+/g, "").replace(/&nbsp;/g, " ").trim();
const usd = s => { const m = /\$([\d,]+)/.exec(s ?? ""); return m ? +m[1].replace(/,/g, "") : null; };

// ---- inflation: everything to 2026 dollars
const cpi = json("data/manual/cpi.json");
const cpi2026 = cpi.monthly2026.reduce((a, b) => a + b) / cpi.monthly2026.length;
const adj = (v, y) => v == null ? null : y === 2026 ? v : v * cpi2026 / cpi.annual[y];

// ---- all Marvel films (one row = one film in the box office table)
const src = clean(read("data/raw/wikipedia/List_of_films_based_on_Marvel_Comics_publications.wiki"));
const table = src.slice(src.indexOf("===Box office===")).split("\n|}")[0];
const films = []; let carry = { left: 0, text: "" };
for (const row of table.split(/\n\|-[^\n]*/).slice(1)) {
  if (/^\s*!/.test(row)) continue;
  let cells = row.split(/\n\|(?!\})/).slice(1).map(c => c.trim());
  if (cells.length < 7) { if (cells.length) issues.push(`Skipped short film row: ${plain(cells[0]).slice(0, 60)}`); continue; }
  const title = plain(cells[0]);
  let dist;
  const isDate = c => /[A-Z][a-z]+ \d{1,2}, \d{4}/.test(c);
  if (carry.left > 0 && isDate(cells[1])) { dist = carry.text; carry.left--; cells.splice(1, 0, dist); }
  else { const m = /rowspan="?(\d+)"?\s*\|\s*([\s\S]*)/.exec(cells[1]); dist = plain(m ? m[2] : cells[1]); carry = m ? { left: +m[1] - 1, text: dist } : { left: 0, text: "" }; }
  const date = new Date(plain(cells[2]) + " UTC"), n = cells.length;
  if (isNaN(date)) { issues.push(`Unparseable date for ${title}`); continue; }
  films.push({ title, distributor: dist, date: date.toISOString().slice(0, 10), year: date.getUTCFullYear(), opening: usd(cells[4]), domestic: usd(cells[5]), worldwide: usd(cells[7]) });
}
// ---- MCU membership, gross and reviews from the six phase pages
let rerelease = null;
const PH = ["One", "Two", "Three", "Four", "Five", "Six"], mcu = new Map();
PH.forEach((p, i) => {
  // Wikipedia shows different numbers on this page (noinclude) and where the table is reused (includeonly).
  // For Endgame the includeonly total quietly adds the 2026 re-release, so keep the original run here.
  const full = clean(read(`data/raw/wikipedia/MCU_Phase_${p}.wiki`));
  const w = full.replace(/<includeonly>[\s\S]*?<\/includeonly>/g, "").replace(/<\/?noinclude>/g, "");
  if (p === "Three") rerelease = usd(/re-released in theaters[\s\S]{0,200}?added an additional (\$[\d,]+)/.exec(full)?.[1]);
  const sec = k => (new RegExp(`<section begin="?${k}"? ?/>([\\s\\S]*?)<section end="?${k}"? ?/>`).exec(w) ?? [, ""])[1];
  const rows = s => s.split(/\n?\|-/).map(r => ({ t: plain((/! scope="row"[^|]*\|([^\n]*)/.exec(r) ?? [, ""])[1]), c: r.split(/\n(?:<includeonly>)?\|/).slice(1).map(x => x.trim()) })).filter(r => r.t);
  for (const { t, c } of rows(sec("BoxOffice"))) mcu.set(t, { phase: i + 1, gross: usd(c[3]) });
  for (const { t, c } of rows(sec("Response"))) {
    const m = mcu.get(t); if (!m) { issues.push(`Review row without box office: ${t}`); continue; }
    const mc = c.map(x => /^(\d+) \(\d+ reviews\)/.exec(x)).find(Boolean), g = c.map(x => /sort grade\|([^}]+)/.exec(x)).find(Boolean);
    m.metacritic = mc ? +mc[1] : null; m.cinemascore = g ? g[1].replace(/[−–]/, "-") : null;
  }
});
const group = f => f.mcu ? "Marvel Studios" : /Sony/.test(f.distributor) ? "Sony" : /20th Century/.test(f.distributor) ? "Fox" : "Others";
const out = [];
for (const f of films) {
  if (f.title === "Inhumans") { issues.push("Left out Inhumans (2017): an IMAX showing of a TV pilot, not a feature film."); continue; }
  const m = mcu.get(f.title);
  const isMcu = !!m && !(f.title === "Fantastic Four");
  if (isMcu) {
    m.used = true;
    const d = Math.abs(m.gross - f.worldwide) / m.gross;
    if (d > .01) issues.push(`Gross differs ${(d * 100).toFixed(1)}% between Wikipedia tables for ${f.title}: ${f.worldwide} vs ${m.gross}. Used the MCU phase page.`);
    f.worldwide = m.gross;
  }
  f.rerelease2026 = f.title === "Avengers: Endgame" ? rerelease : 0;
  if (f.title === "Avengers: Endgame" && !rerelease) throw new Error("Endgame re-release figure not found");
  Object.assign(f, { mcu: isMcu, phase: isMcu ? m.phase : null, metacritic: isMcu ? m.metacritic : null, cinemascore: isMcu ? m.cinemascore : null });
  f.maker = group(f); f.worldwideAdj = Math.round(adj(f.worldwide, f.year) + f.rerelease2026); f.openingAdj = Math.round(adj(f.opening, f.year));
  out.push(f);
}
for (const [t, m] of mcu) if (!m.used) issues.push(`MCU film missing from the main table: ${t}`);
issues.push(`Avengers: Endgame: the ${(rerelease / 1e6).toFixed(1)} million dollars from its September 2026 re-release are counted in 2026 dollars, not inflated from 2019.`);
write("data/processed/films.json", out);

// ---- characters (one row = one year)
const chars = parse(read("data/raw/fivethirtyeight/marvel-wikia-data.csv"), { columns: true });
const years = {}; let noYear = 0, noSex = 0;
for (const c of chars) {
  const y = +c.Year; if (!y) { noYear++; continue; }
  const r = years[y] ??= { year: y, total: 0, female: 0, male: 0, other: 0, unknown: 0 }; r.total++;
  if (/^Female/.test(c.SEX)) r.female++; else if (/^Male/.test(c.SEX)) r.male++; else if (c.SEX) r.other++; else { r.unknown++; noSex++; }
}
const byYear = Object.values(years).sort((a, b) => a.year - b.year), dec = {};
for (const r of byYear) { const d = Math.floor(r.year / 10) * 10, k = dec[d] ??= { decade: d, total: 0, female: 0, male: 0, other: 0, unknown: 0 }; for (const f of ["total", "female", "male", "other", "unknown"]) k[f] += r[f]; }
const byDecade = Object.values(dec).map(d => ({ ...d, known: d.total - d.unknown, femaleShare: d.female / (d.total - d.unknown) }));
write("data/processed/characters.json", { count: chars.length, noYear, noSex, byYear, byDecade });
issues.push(`${noYear} of ${chars.length} characters have no first-appearance year and are left out of the yearly chart.`, `${noSex} dated characters have no recorded sex and are left out of the share-of-women chart.`, "The 1930s hold one year (1939) and the 2010s stop in 2013.");

// ---- heroes: comics debut to first MCU film
const H = json("data/manual/heroes.json"), heroes = [];
for (const [hero, match, film, page, note] of H.rows) {
  const row = chars.find(c => c.name.toLowerCase().startsWith(match.toLowerCase())), o = H.overrides[hero];
  const raw = row && +row.Year || null, comic = o?.year ?? raw;
  if (o) issues.push(`${hero}: debut year set to ${o.year}. ${o.why}`);
  const f = out.find(x => x.title === film && x.mcu);
  if (!comic || !f) throw new Error(`Cannot resolve ${hero}: comic ${comic}, film ${film} ${!!f}`);
  const box = /\|\s*debut\s*=([\s\S]{0,700})/.exec(clean(read(`data/raw/characters/${page}.wiki`)));
  const ys = box ? [...box[1].matchAll(/\b(19[3-9]\d|20[0-2]\d)\b/g)].map(m => +m[1]) : [];
  if (!ys.includes(comic)) issues.push(`${hero}: using ${comic}, but the years in Wikipedia's debut field are ${ys.slice(0, 3).join(", ") || "not listed"}.`);
  heroes.push({ hero, comic, film, filmYear: f.year, wait: f.year - comic, note: note ?? null });
}
write("data/processed/heroes.json", heroes.sort((a, b) => b.wait - a.wait || a.hero.localeCompare(b.hero)));

// ---- transcribed tables
const seg = json("data/manual/segments.json");
for (const r of seg.rows) { const s = r.Toys + r.Publishing + r.Licensing + r.Film + r.Other; if (Math.abs(s - r.total) > .15) issues.push(`Segments for ${r.year} add to ${s.toFixed(1)}, filing total is ${r.total}.`); }
write("data/processed/segments.json", seg); write("data/processed/market-share.json", json("data/manual/market-share.json"));
const own = json("data/manual/owners.json"); for (const o of own.rows) o.priceAdj = o.price ? adj(o.price, +o.end?.slice(0, 4) === 1997 ? 1989 : 2009) : null;
write("data/processed/owners.json", own);
write("data/processed/meta.json", { retrieved: json("data/raw/retrieved.json").retrieved, cpi2026: +cpi2026.toFixed(3) });
write("data/processed/issues.json", issues);
console.log(out.length, "films,", out.filter(f => f.mcu).length, "MCU;", chars.length, "characters;", heroes.length, "heroes"); issues.forEach(i => console.log(" -", i));
