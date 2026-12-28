import * as Plot from "@observablehq/plot";
import * as d3 from "d3";
import films from "../data/processed/films.json";
import chars from "../data/processed/characters.json";
import heroes from "../data/processed/heroes.json";
import seg from "../data/processed/segments.json";
import share from "../data/processed/market-share.json";
import own from "../data/processed/owners.json";
import F from "../data/findings.json";

export const col = { red: "#e01b22", blue: "#1f6fe0", yellow: "#e5a000", violet: "#6b4fc0", grey: "#c4c4c4", ink: "#111111", soft: "#4a4a4a", panel: "#ffffff", rule: "#dddddd" };
const inked = { stroke: "#111111", strokeWidth: 1.5 };
const bn = v => "$" + d3.format(".2f")(v / 1e9) + "B", mn = v => "$" + d3.format(",.0f")(v / 1e6) + "M", money = v => v >= 1e9 ? bn(v) : mn(v);
const base = w => ({ width: w, style: { background: "none", fontSize: w < 500 ? "12px" : "13px", color: col.ink } });
const small = w => w < 560;
const grid = o => Plot.gridY({ stroke: col.rule, strokeOpacity: 1, ...o });
const tip = { fill: col.panel, stroke: col.ink, fontSize: 13 };
const mcu = films.filter(f => f.mcu), short = t => t.replace(/^Avengers: /, "").replace(/^Spider-Man: /, "").replace(/^Captain America: /, "Cap: ").replace("The Fantastic Four: ", "F4: ").replace("Guardians of the Galaxy", "Guardians").replace("Ant-Man and the Wasp: ", "").replace(" and the Legend of the Ten Rings", "").replace("Doctor Strange in the ", "").replace("Black Panther: ", "").replace(" in the Multiverse", "");

// Plot only takes constant offsets, so labels are drawn one mark per placement.
const labels = (d, x, y, place) => d.map(f => { const [anchor, dx, dy] = place(f); return Plot.text([f], { x, y, text: v => short(v.title), textAnchor: anchor, dx, dy, fontWeight: 600, fill: col.ink, stroke: col.panel, strokeWidth: 4 }); });
const today = new Date(F.asOf);
export const charts = {
  owners: {
    alt: "Timeline of Marvel's owners from 1939 to today, with known sale prices.",
    src: `<a href="https://en.wikipedia.org/wiki/Marvel_Entertainment">Wikipedia</a>. Prices for the 1968 and 1986 sales are left out because sources disagree or give none.`,
    draw: w => {
      const d = own.rows.map(o => ({ ...o, s: new Date(o.start), e: o.end ? new Date(o.end) : today })), m = small(w);
      const priced = d.filter(o => o.price);
      return Plot.plot({ ...base(w), height: d.length * 46 + 40, marginLeft: 8, marginRight: m ? 14 : 30, marginTop: 24, marginBottom: 28, x: { type: "utc", domain: [new Date("1939-01-01"), new Date("2027-06-01")], label: null, ticks: m ? 4 : 8, tickSize: 0 }, y: { domain: d.map(o => o.owner), axis: null, padding: .62 },
        marks: [Plot.gridX({ stroke: col.rule, strokeOpacity: 1, ticks: m ? 4 : 8 }),
          Plot.ruleX([new Date(own.events[0].date)], { stroke: col.soft, strokeWidth: 1.5, strokeDasharray: "6,4" }),
          Plot.text([own.events[0]], { x: e => new Date(e.date), text: () => "Bankruptcy, Dec 1996", frameAnchor: "top", dy: -20, fill: col.ink }),
          Plot.barX(d, { x1: "s", x2: "e", y: "owner", fill: o => o.kind === "court" ? col.grey : col.red, dy: 7, ...inked, title: o => `${o.owner}\n${o.start.slice(0, 4)} to ${o.end ? o.end.slice(0, 4) : "now"}\n${o.detail}`, tip }),
          Plot.text(d, { x: o => o.s, y: "owner", text: o => `${o.owner}${o.price ? `, paid ${o.price < 1000 ? "$" + o.price + "M" : "$" + o.price / 1000 + "B"}` : ""}`, dy: -13, textAnchor: "start", fontWeight: 600, fill: col.ink, stroke: col.panel, strokeWidth: 4, filter: o => o.s < new Date("1985-01-01") }),
          Plot.text(d, { x: o => o.e, y: "owner", text: o => `${o.owner}${o.price ? `, paid ${o.price < 1000 ? "$" + o.price + "M" : "$" + o.price / 1000 + "B"}` : ""}`, dy: -13, textAnchor: "end", fontWeight: 600, fill: col.ink, stroke: col.panel, strokeWidth: 4, filter: o => o.s >= new Date("1985-01-01") })] });
    },
    table: [["Owner", "From", "To", "Price"], own.rows.map(o => [o.owner, o.start.slice(0, 4), o.end ? o.end.slice(0, 4) : "now", o.price ? "$" + d3.format(",")(o.price) + "M" : "not stated"])]
  },
  characters: {
    alt: "Columns of new Marvel characters by year, 1939 to 2013, peaking in 1993.",
    src: `<a href="https://github.com/fivethirtyeight/data/tree/master/comic-characters">FiveThirtyEight</a>, from the Marvel fan wiki. The data ends in 2013, and ${chars.noYear} characters have no year.`,
    draw: w => Plot.plot({ ...base(w), height: 320, marginLeft: 36, marginTop: 26, x: { type: "band", label: null, tickFormat: "d", ticks: (small(w) ? [1940, 1960, 1980, 2000] : d3.range(1940, 2014, 10)), tickSize: 0, padding: .18 }, y: { label: null, ticks: 5, tickSize: 0 },
      marks: [grid(), Plot.barY(chars.byYear, { x: "year", y: "total", fill: d => d.year === F.stats.characters.peakYear ? col.red : col.grey, stroke: col.ink, strokeWidth: small(w) ? .5 : 1, title: d => `${d.year}\n${d.total} new characters`, tip }), Plot.ruleY([0], { stroke: col.ink }),
        ...[[1993, -9], [1958, -44]].map(([y, dy]) => Plot.text(chars.byYear.filter(d => d.year === y), { x: "year", y: "total", text: d => `${d.year}: ${d.total}`, dy, fontWeight: 600, fill: col.ink, stroke: col.panel, strokeWidth: 4 }))] }),
    table: [["Year", "New characters"], chars.byYear.map(d => [d.year, d.total])]
  },
  women: {
    alt: "Share of new characters who are women, by decade.",
    src: `<a href="https://github.com/fivethirtyeight/data/tree/master/comic-characters">FiveThirtyEight</a>. Characters with no recorded sex are left out. The 1930s are left out because the data covers only 1939.`,
    draw: w => { const d = chars.byDecade.filter(x => x.decade > 1930), lab = x => x.decade === 2010 ? "2010–13" : x.decade + "s";
      return Plot.plot({ ...base(w), height: 270, marginLeft: 40, marginTop: 24, x: { type: "band", domain: d.map(lab), label: null, tickSize: 0, padding: .5, tickFormat: s => small(w) ? s.replace("19", "’").replace("2010–13", "’10s").replace("2000s", "’00s") : s }, y: { domain: [0, .5], label: null, tickFormat: ".0%", ticks: 5, tickSize: 0 },
        marks: [grid({ ticks: 5 }), Plot.barY(d, { x: lab, y: "femaleShare", fill: col.red, ...inked, title: x => `${lab(x)}\n${d3.format(".1%")(x.femaleShare)} women\n${d3.format(",")(x.female)} of ${d3.format(",")(x.known)} characters`, tip }), Plot.ruleY([0], { stroke: col.ink }), Plot.text(d, { x: lab, y: "femaleShare", text: x => d3.format(".0%")(x.femaleShare), dy: -9, fontWeight: 600, fill: col.ink }),
          Plot.ruleY([.5], { stroke: col.soft, strokeWidth: 1.5, strokeDasharray: "6,4" }), Plot.text(["Equal share, 50%"], { frameAnchor: "top-right", dy: -14, fill: col.soft })] }); },
    table: [["Decade", "Women", "Known sex", "Share"], chars.byDecade.map(d => [d.decade + "s", d.female, d.known, d3.format(".1%")(d.femaleShare)])]
  },
  share: {
    legend: [["Marvel", col.red], ["DC", col.blue]],
    alt: "Market share of Marvel and DC in comics shops, 1992 to 2019, with gaps.",
    src: `Capital City Distribution for 1992–93, via <a href="https://comichron.com/blog/?p=5316">Comichron</a>; <a href="https://www.diamondcomics.com/Article/100122-Market-Share-Archives">Diamond</a> after that. They served different shops, so the two periods are not exactly comparable. Gaps are years with no figure found.`,
    draw: w => { const d = share.rows.flatMap(r => [{ ...r, who: "Marvel", v: r.marvel }, { ...r, who: "DC", v: r.dc }]);
      const g = r => r.year <= 1993 ? 0 : r.year <= 2004 ? 1 : r.year <= 2015 ? 2 : 3;
      return Plot.plot({ ...base(w), height: 320, marginLeft: 40, marginRight: 58, marginTop: 18, x: { domain: [1991, 2020], label: null, tickFormat: "d", ticks: small(w) ? [1995, 2005, 2015] : [1995, 2000, 2005, 2010, 2015], tickSize: 0 }, y: { domain: [0, 50], label: null, tickFormat: v => v + "%", ticks: 5, tickSize: 0 },
        marks: [grid({ ticks: 5 }), Plot.ruleY([0], { stroke: col.ink }), Plot.text(["No year-end figures found"], { x: 1998, y: 27, fill: col.soft, text: d => d, lineWidth: small(w) ? 7 : 14 }),
          Plot.lineY(d, { x: "year", y: "v", z: r => r.who + g(r), stroke: r => r.who === "Marvel" ? col.red : col.blue, strokeWidth: 3 }),
          Plot.dot(d, { x: "year", y: "v", r: 4.5, fill: r => r.who === "Marvel" ? col.red : col.blue, stroke: col.ink, strokeWidth: 1.5, title: r => `${r.who}, ${r.year}\n${r.v}% of sales\n${r.dist}`, tip }),
          Plot.text(d.filter(r => r.year === 2019 || r.who === "Marvel" && r.year === 1992), { x: "year", y: "v", text: r => r.year === 2019 ? `${r.who} ${Math.round(r.v)}%` : `${Math.round(r.v)}%`, dx: 9, textAnchor: "start", fontWeight: 600, fill: col.ink })] }); },
    table: [["Year", "Marvel", "DC", "Distributor"], share.rows.map(r => [r.year, r.marvel + "%", r.dc + "%", r.dist])]
  },
  segments: {
    legend: [["Toys", col.yellow], ["Licensing", col.blue], ["Comics", col.red], ["Films", col.violet]],
    alt: "Marvel's yearly sales from 1998 to 2008, split by toys, licensing, comics and films.",
    src: `Marvel's annual reports to the <a href="${seg.sources.fy2008}">SEC</a>, in the dollars of the day. Comics and licensing joined in October 1998. In 2008 Marvel stopped reporting toys separately. $3 million of other sales that year is not drawn.`,
    draw: w => { const map = { Toys: "Toys", Licensing: "Licensing", Publishing: "Comics", Film: "Films" }, c = { Toys: col.yellow, Licensing: col.blue, Comics: col.red, Films: col.violet };
      const d = seg.rows.flatMap(r => ["Toys", "Licensing", "Publishing", "Film"].filter(k => r[k]).map(k => ({ year: r.year, k: map[k], v: r[k], total: r.total })));
      return Plot.plot({ ...base(w), height: 350, marginLeft: 48, marginTop: 24, x: { type: "band", label: null, tickSize: 0, padding: .3, tickFormat: y => small(w) ? "’" + String(y).slice(2) : String(y) }, y: { label: null, tickFormat: v => v ? "$" + v + "M" : "$0", ticks: 6, tickSize: 0, domain: [0, 700] },
        marks: [grid({ ticks: 6 }), Plot.barY(d, Plot.stackY({ order: ["Toys", "Licensing", "Comics", "Films"] }, { x: "year", y: "v", fill: x => c[x.k], ...inked, title: x => `${x.year} ${x.k}\n$${Math.round(x.v)} million\n${d3.format(".0%")(x.v / x.total)} of sales`, tip })), Plot.ruleY([0], { stroke: col.ink }),
          Plot.text(seg.rows.filter(r => [1999, 2004, 2008].includes(r.year)), { x: "year", y: "total", text: r => "$" + Math.round(r.total) + "M", dy: -9, fontWeight: 600, fill: col.ink })] }); },
    table: [["Year", "Toys", "Licensing", "Comics", "Films", "Total ($M)"], seg.rows.map(r => [r.year, ...["Toys", "Licensing", "Publishing", "Film", "total"].map(k => r[k] ? r[k].toFixed(1) : "–")])]
  },
  makers: {
    legend: [["Marvel Studios", col.red], ["Sony", col.blue], ["Fox", col.yellow], ["Others", col.grey]],
    alt: "Yearly worldwide box office of films with Marvel characters, by studio, in 2026 dollars.",
    src: `<a href="https://en.wikipedia.org/wiki/List_of_films_based_on_Marvel_Comics_publications#Box_office">Wikipedia</a>, in 2026 dollars, by release year. The MCU Spider-Man films count as Marvel Studios, though Sony released them. Howard the Duck (1986) is in the table but not drawn.`,
    draw: w => { const c = { "Marvel Studios": col.red, Sony: col.blue, Fox: col.yellow, Others: col.grey };
      const d = d3.rollups(films.filter(f => f.year >= 1998), v => ({ v: d3.sum(v, f => f.worldwideAdj), t: v.map(f => f.title) }), f => f.year, f => f.maker).flatMap(([year, m]) => m.map(([k, o]) => ({ year, k, ...o })));
      return Plot.plot({ ...base(w), height: 350, marginLeft: 42, marginTop: 16, x: { type: "band", domain: d3.range(1998, 2027), label: null, tickSize: 0, padding: .22, tickFormat: "d", ticks: small(w) ? [2000, 2010, 2020] : [1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026] }, y: { label: null, tickFormat: v => v ? "$" + v / 1e9 + "B" : "$0", ticks: 6, tickSize: 0 },
        marks: [grid({ ticks: 6 }), Plot.barY(d, Plot.stackY({ order: ["Marvel Studios", "Sony", "Fox", "Others"] }, { x: "year", y: "v", fill: x => c[x.k], stroke: col.ink, strokeWidth: small(w) ? .75 : 1.25, title: x => `${x.k}, ${x.year}\n${money(x.v)}\n${x.t.join("\n")}`, tip })), Plot.ruleY([0], { stroke: col.ink })] }); },
    table: [["Film", "Year", "Made by", "Worldwide", "2026 dollars"], films.map(f => [f.title, f.year, f.maker, money(f.worldwide), money(f.worldwideAdj)])]
  },
  mcu: {
    alt: "Every Marvel Studios film by release date and inflation-adjusted worldwide gross.",
    src: `<a href="https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films#Box_office_performance">Wikipedia</a>, in 2026 dollars. Theaters were still recovering from the pandemic in 2021. Endgame includes ${mn(films.find(f => f.rerelease2026).rerelease2026)} from its 2026 re-release.`,
    draw: w => { const m = small(w), d = mcu.map(f => ({ ...f, d: new Date(f.date) })), pick = m ? ["Avengers: Endgame", "Spider-Man: Brand New Day", "Avengers: Doomsday", "The Marvels", "Iron Man"] : ["Iron Man", "The Avengers", "Black Panther", "Avengers: Infinity War", "Avengers: Endgame", "Spider-Man: No Way Home", "The Marvels", "Deadpool & Wolverine", "Spider-Man: Brand New Day", "Avengers: Doomsday"];
      const ph = d3.rollups(d, v => ({ a: d3.min(v, f => f.d), b: d3.max(v, f => f.d), avg: d3.mean(v, f => f.worldwideAdj) }), f => f.phase).map(([p, o]) => ({ p, ...o }));
      return Plot.plot({ ...base(w), height: 420, marginLeft: 42, marginRight: m ? 16 : 40, marginTop: 24, x: { type: "utc", domain: [new Date("2007-10-01"), new Date("2027-04-01")], label: null, tickSize: 0, ticks: m ? 4 : 8 }, y: { label: null, tickFormat: v => v ? "$" + v / 1e9 + "B" : "$0", domain: [0, 4e9], ticks: 5, tickSize: 0 },
        marks: [grid({ ticks: 5 }), Plot.ruleY([0], { stroke: col.ink }),
          Plot.ruleY(ph, { x1: "a", x2: "b", y: "avg", stroke: col.soft, strokeWidth: 3 }),
          Plot.dot(d, { x: "d", y: "worldwideAdj", r: 6, fill: f => f.title === "Avengers: Doomsday" ? col.blue : col.red, stroke: col.ink, strokeWidth: 1.5, title: f => `${f.title}, ${f.year}\n${money(f.worldwideAdj)} in 2026 dollars\n${money(f.worldwide)} reported`, tip }),
          ...labels(d.filter(f => pick.includes(f.title)), "d", "worldwideAdj", f => f.title === "The Marvels" ? ["end", -10, 0] : f.title === "Iron Man" ? ["start", -5, -15] : f.year >= 2024 ? ["end", f.title === "Avengers: Doomsday" ? 12 : 8, f.title === "Avengers: Doomsday" ? 16 : -14] : ["middle", 0, -14])] }); },
    legend: [["One film", col.red], ["Doomsday, still in theaters", col.blue], ["Average for each MCU phase", col.soft]],
    table: [["Film", "Phase", "Worldwide", "2026 dollars"], d3.sort(mcu, f => -f.worldwideAdj).map(f => [f.title, f.phase, money(f.worldwide), money(f.worldwideAdj)])]
  },
  reviews: {
    alt: "Metacritic score against inflation-adjusted worldwide gross for every Marvel Studios film.",
    src: `Metacritic scores and grosses as listed on <a href="https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films#Critical_and_public_response">Wikipedia</a>. A correlation does not show that reviews cause ticket sales.`,
    draw: w => { const m = small(w), p = m ? ["Avengers: Doomsday", "Black Panther", "Avengers: Endgame"] : ["Avengers: Doomsday", "Black Panther", "Avengers: Endgame", "Avengers: Infinity War", "The Marvels", "Captain America: Brave New World", "Deadpool & Wolverine", "Shang-Chi and the Legend of the Ten Rings", "Spider-Man: Brand New Day"];
      return Plot.plot({ ...base(w), height: 400, marginLeft: 42, marginBottom: 42, marginTop: 24, marginRight: 24, x: { domain: [35, 92], label: "Metacritic score", labelAnchor: "center", labelArrow: "none", tickSize: 0, ticks: 6 }, y: { domain: [0, 4e9], label: null, tickFormat: v => v ? "$" + v / 1e9 + "B" : "$0", ticks: 5, tickSize: 0 },
        marks: [grid({ ticks: 5 }), Plot.ruleY([0], { stroke: col.ink }), Plot.dot(mcu, { x: "metacritic", y: "worldwideAdj", r: 6, fill: f => f.title === "Avengers: Doomsday" ? col.blue : col.red, stroke: col.ink, strokeWidth: 1.5, title: f => `${f.title}\nMetacritic ${f.metacritic}, CinemaScore ${f.cinemascore}\n${money(f.worldwideAdj)} in 2026 dollars`, tip }),
          ...labels(mcu.filter(f => p.includes(f.title)), "metacritic", "worldwideAdj", f => f.metacritic < 45 ? ["start", -6, f.title === "Avengers: Doomsday" ? -14 : 16] : f.metacritic > 85 ? ["end", 6, -14] : f.title === "Spider-Man: Brand New Day" ? ["end", -10, 0] : f.title === "Avengers: Infinity War" ? ["start", 10, 0] : f.title === "Avengers: Endgame" ? ["start", 10, 0] : f.title === "Shang-Chi and the Legend of the Ten Rings" ? ["start", 10, 0] : f.title === "The Marvels" ? ["start", 10, 0] : ["middle", 0, -14])] }); },
    table: [["Film", "Metacritic", "CinemaScore", "2026 dollars"], d3.sort(mcu, f => -f.metacritic).map(f => [f.title, f.metacritic, f.cinemascore, money(f.worldwideAdj)])]
  },
  openings: {
    toggle: ["Reported", "2026 dollars"],
    alt: "Opening weekends of the five Avengers films in the US and Canada.",
    src: `<a href="https://en.wikipedia.org/wiki/List_of_films_based_on_Marvel_Comics_publications#Box_office">Wikipedia</a>, US and Canada. Worldwide, Disney reports a <a href="https://thewaltdisneycompany.com/news/avengers-doomsday-record-box-office-opening/">$977.2 million</a> opening for Doomsday, second to Endgame.`,
    draw: (w, mode) => { const d = F.stats.openings.rows, k = mode ? "openingAdj" : "opening", lead = d3.max(d, x => x[k]);
      return Plot.plot({ ...base(w), height: 300, marginLeft: small(w) ? 104 : 124, marginRight: 58, marginTop: 6, marginBottom: 8, x: { domain: [0, 480e6], axis: null }, y: { domain: d.map(x => x.title), label: null, tickSize: 0, padding: .5, tickFormat: t => { const x = d.find(y => y.title === t); return `${short(t)}\n${x.year}`; } },
        marks: [Plot.barX(d, { x: k, y: "title", fill: x => x[k] === lead ? col.red : col.grey, ...inked, title: x => `${x.title}\n${mn(x.opening)} reported\n${mn(x.openingAdj)} in 2026 dollars`, tip }), Plot.ruleX([0], { stroke: col.ink }), Plot.text(d, { x: k, y: "title", text: x => mn(x[k]), dx: 8, textAnchor: "start", fontWeight: 600, fill: col.ink })] }); },
    table: [["Film", "Year", "Reported", "2026 dollars"], F.stats.openings.rows.map(x => [x.title, x.year, mn(x.opening), mn(x.openingAdj)])]
  },
  wait: {
    picker: true,
    alt: "Lines from each hero's comics debut year to their first MCU film year.",
    src: `Debut years from <a href="https://github.com/fivethirtyeight/data/tree/master/comic-characters">FiveThirtyEight</a>, checked against Wikipedia. Counts MCU films only, not TV shows or other studios' films. ${heroes.length} major characters, chosen by hand.`,
    draw: (w, _, sel) => Plot.plot({ ...base(w), height: heroes.length * 17 + 50, marginLeft: small(w) ? 112 : 138, marginRight: 14, marginTop: 24, marginBottom: 6, x: { domain: [1936, 2029], axis: "top", label: null, tickFormat: "d", ticks: small(w) ? 4 : 9, tickSize: 0 }, y: { type: "point", domain: heroes.map(h => h.hero), label: null, tickSize: 0, tickFormat: n => n.replace("Ant-Man (Scott Lang)", "Ant-Man") },
      marks: [Plot.gridX({ stroke: col.rule, strokeOpacity: 1, ticks: small(w) ? 4 : 9 }), Plot.ruleY(heroes, { x1: "comic", x2: "filmYear", y: "hero", stroke: h => h.hero === sel ? col.red : col.grey, strokeWidth: h => h.hero === sel ? 4 : 1.5 }),
        Plot.dot(heroes, { x: "comic", y: "hero", r: h => h.hero === sel ? 6 : 3, fill: h => h.hero === sel ? col.red : col.grey, stroke: col.panel }), Plot.dot(heroes, { x: "filmYear", y: "hero", r: h => h.hero === sel ? 6 : 3, fill: h => h.hero === sel ? col.red : col.ink, stroke: col.panel }),
        Plot.tip(heroes, Plot.pointerY({ x: "comic", y: "hero", title: h => `${h.hero}\nComics ${h.comic}, ${h.film} ${h.filmYear}\n${h.wait} years`, ...tip }))] }),
    table: [["Hero", "Comics debut", "First MCU film", "Year", "Wait"], heroes.map(h => [h.hero, h.comic, h.film, h.filmYear, h.wait])]
  }
};

// Cover art: a city where every building is a year and its height is that year's new characters.
export function skyline(el) {
  const d = chars.byYear, W = 1200, H = 330, c = W / d.length, y = d3.scaleLinear([0, F.stats.characters.peak], [16, H - 24]);
  const rnd = d3.randomLcg(39); let b = "", win = "";
  d.forEach((r, i) => { const h = y(r.total), x = i * c, top = H - h;
    b += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(c + .6).toFixed(1)}" height="${h.toFixed(1)}"/>`;
    if (i % 4 === 1 && h > 90) b += `<rect x="${(x + c / 2 - 1).toFixed(1)}" y="${(top - 16).toFixed(1)}" width="2.5" height="17"/>`;
    for (let wy = top + 9; wy < H - 8; wy += 11) for (const wx of [3.2, 9.4]) if (rnd() < .34) win += `<rect x="${(x + wx).toFixed(1)}" y="${wy.toFixed(1)}" width="3.6" height="5.4"/>`; });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><g fill="#111">${b}</g><g fill="#ffd21f">${win}</g></svg>`;
}
// Burst callouts. The big value always comes from findings.json.
const S = F.stats, pc = v => Math.round(v * 100) + "%";
export const bursts = {
  owners: [Math.round(S.owners.multiple) + "×", "the price"],
  share: ["−" + Math.round(S.share.y1992 - S.share.y1993), "points"],
  segments: [pc(S.segments.toys1999), "toys, 1999"],
  reviews: [String(S.reviews.worst), "out of 100"]
};
export function burst([big, sub], fill, ink) {
  const n = 15, pts = d3.range(n * 2).map(i => { const a = i / n * Math.PI - Math.PI / 2, r = i % 2 ? 67 : [96, 86, 99, 89][(i / 2) % 4]; return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * .9 * Math.sin(a)).toFixed(1)}`; }).join(" ");
  return `<svg viewBox="0 0 200 200"><polygon points="${pts}" transform="translate(6 7)" fill="#111"/><polygon points="${pts}" fill="${fill}" stroke="#111" stroke-width="5" stroke-linejoin="round"/><text x="100" y="112" font-size="58" fill="${ink}">${big}</text><text x="100" y="134" font-size="21" fill="${ink}">${sub}</text></svg>`;
}
export { F, heroes };
