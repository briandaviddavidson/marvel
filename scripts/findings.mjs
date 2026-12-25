// Every number, title and caption on the page comes from here. A claim that stops being true throws.
import { json, write } from "./lib.mjs";
const films = json("data/processed/films.json"), ch = json("data/processed/characters.json"), heroes = json("data/processed/heroes.json"),
  seg = json("data/processed/segments.json"), ms = json("data/processed/market-share.json"), own = json("data/processed/owners.json"), meta = json("data/processed/meta.json");
const claim = (ok, what) => { if (!ok) throw new Error("Claim no longer holds: " + what); };
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), by = (a, f) => [...a].sort((x, y) => f(y) - f(x));
const pct = (v, d = 0) => (v * 100).toFixed(d) + "%", bn = (v, d = 1) => "$" + (v / 1e9).toFixed(d) + " billion", mn = v => "$" + Math.round(v / 1e6) + " million";
const day = new Date(meta.retrieved + "T00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const S = {}, C = {};

{ const p = own.rows.find(o => o.owner === "Ronald Perelman"), d = own.rows.find(o => o.owner === "Disney");
  S.owners = { count: own.rows.filter(o => o.kind !== "court").length, perelman: p.price, disney: d.price, multiple: d.price / p.price, realMultiple: d.priceAdj / p.priceAdj, perelmanAdj: p.priceAdj, disneyAdj: d.priceAdj };
  C.owners = { title: `Marvel sold for $${p.price} million in 1989 and $${d.price / 1000} billion in 2009`, caption: `That is ${Math.round(S.owners.multiple)} times the price in 21 years, or about ${Math.round(S.owners.realMultiple)} times after inflation. A bankruptcy sits in between.` }; }

{ const y = Object.fromEntries(ch.byYear.map(r => [r.year, r.total])), full = ch.byYear.filter(r => r.year < 2013), top = by(full, r => r.total)[0], low = by(full, r => -r.total)[0];
  claim(top.year === 1993, "1993 is the peak year"); claim(y[1995] < y[1994] * .7, "sharp fall in 1995");
  S.characters = { count: ch.count, dated: ch.count - ch.noYear, peakYear: top.year, peak: top.total, lowYear: low.year, low: low.total, y1994: y[1994], y1995: y[1995], drop: 1 - y[1995] / y[1994] };
  C.characters = { title: `Marvel invented the most characters in ${top.year}, three years before it went bankrupt`, caption: `It added ${top.total} that year. In ${low.year} it added ${low.total}. After the comics boom ended, new characters fell ${pct(S.characters.drop)} in a single year, from ${y[1994]} in 1994 to ${y[1995]} in 1995.` }; }

{ const d = ch.byDecade, f = d.find(x => x.decade === 1940), l = d.at(-1), best = by(d, x => x.femaleShare)[0];
  claim(best.decade === 2010, "last decade has the highest share of women");
  S.women = { d1940: f.femaleShare, d1960: d.find(x => x.decade === 1960).femaleShare, last: l.femaleShare, lastYear: ch.byYear.at(-1).year };
  C.women = { title: "Even at the peak, fewer than one in three new characters was a woman", caption: `Women were ${pct(f.femaleShare)} of new characters in the 1940s, ${pct(S.women.d1960)} in the 1960s and ${pct(l.femaleShare)} in 2010–${String(S.women.lastYear).slice(2)}, where this dataset ends.` };
  claim(l.femaleShare < 1 / 3, "under one in three"); }

{ const r = Object.fromEntries(ms.rows.map(x => [x.year, x])), a = r[1992], b = r[1993], last = ms.rows.at(-1);
  claim(ms.rows.every(x => x.marvel > x.dc), "Marvel leads DC in every year we have");
  S.share = { y1992: a.marvel, y1993: b.marvel, closest: by(ms.rows, x => -(x.marvel - x.dc))[0], last };
  C.share = { title: `Marvel lost ${Math.round(a.marvel - b.marvel)} points of market share in one year`, caption: `Its share of comics shop sales fell from ${Math.round(a.marvel)}% in 1992 to ${Math.round(b.marvel)}% in 1993, just after star artists left to found Image Comics. By ${last.year} it was back to ${Math.round(last.marvel)}%. The closest DC came in the years we have was ${S.share.closest.year}, ${(S.share.closest.marvel - S.share.closest.dc).toFixed(1)} points behind.` }; }

{ const r = Object.fromEntries(seg.rows.map(x => [x.year, x])), sh = (y, k) => r[y][k] / r[y].total;
  claim(sh(1999, "Toys") > .7 && r[2008].Toys === 0, "toys collapse"); claim(by(["Toys", "Publishing", "Licensing", "Film", "Other"], k => r[2008][k])[0] === "Licensing", "licensing leads in 2008");
  S.segments = { toys1999: sh(1999, "Toys"), pub2008: sh(2008, "Publishing"), lic1999: r[1999].Licensing, lic2008: r[2008].Licensing, film2008: r[2008].Film, filmShare2008: sh(2008, "Film"), total2008: r[2008].total, low: by(seg.rows, x => -x.total)[0].year };
  C.segments = { title: "Marvel was a toy company, then a licensing company, then a film company", caption: `Toys were ${pct(sh(1999, "Toys"))} of sales in 1999. By 2008 licensing had grown from $${Math.round(r[1999].Licensing)} million to $${Math.round(r[2008].Licensing)} million, and Marvel's first two films brought in ${pct(S.segments.filmShare2008)} of all sales in their first year. Comics were ${pct(S.segments.pub2008)}.` }; }

const mcu = films.filter(f => f.mcu), doom = films.find(f => f.title === "Avengers: Doomsday"), endg = films.find(f => f.title === "Avengers: Endgame");
{ const early = films.filter(f => f.date < "2008-05-02"), late = films.filter(f => f.date >= "2008-05-02"), t = (a, m) => sum(a.filter(f => f.maker === m), f => f.worldwideAdj);
  const tot = sum(films, f => f.worldwideAdj); claim(!early.some(f => f.mcu), "no Marvel Studios film before Iron Man");
  S.makers = { earlyCount: early.length, earlyGrossAdj: sum(early, f => f.worldwideAdj), studioShareLate: t(late, "Marvel Studios") / sum(late, f => f.worldwideAdj), totals: Object.fromEntries(["Marvel Studios", "Sony", "Fox", "Others"].map(m => [m, t(films, m)])), total: tot, first2SpiderMan: sum(films.filter(f => /^Spider-Man( 2)?$/.test(f.title)), f => f.worldwide) };
  C.makers = { title: "Other studios got rich on Marvel first", caption: `Before Iron Man, ${early.length} films with Marvel characters took ${bn(S.makers.earlyGrossAdj)} in today's money. Every one was another studio's film. Since then, Marvel Studios films have taken ${pct(S.makers.studioShareLate)} of the total.` }; }

{ const r = by(mcu, f => f.worldwideAdj), avg = p => { const a = mcu.filter(f => f.phase === p); return sum(a, f => f.worldwideAdj) / a.length; }, rank = r.indexOf(doom) + 1, bnd = films.find(f => f.title === "Spider-Man: Brand New Day"), low = r.at(-1);
  claim(r[0] === endg, "Endgame leads after inflation"); claim(avg(5) < avg(3), "Phase Five average below Phase Three");
  S.mcu = { films: mcu.length, total: sum(mcu, f => f.worldwide + f.rerelease2026), totalAdj: sum(mcu, f => f.worldwideAdj), top: r.slice(0, 5).map(f => [f.title, f.worldwideAdj]), doomRank: rank, doom: doom.worldwide, lowest: [low.title, low.worldwideAdj], phaseAvg: [1, 2, 3, 4, 5, 6].map(avg), over1bnAdj: mcu.filter(f => f.worldwideAdj >= 1e9).length };
  C.mcu = { title: "After a slump, 2026 brought Marvel two billion-dollar films", caption: `After inflation, the average Phase Three film took ${bn(avg(3))} and the average Phase Five film took ${mn(avg(5))}. Then Spider-Man: Brand New Day took ${bn(bnd.worldwideAdj)}. Avengers: Doomsday already ranks ${rank}th of ${mcu.length} with ${bn(doom.worldwide, 2)} as of ${day}.` };
  claim(films.filter(f => f.mcu && f.year === 2026 && f.worldwide > 1e9).length === 2, "two billion-dollar MCU films in 2026"); }

{ const a = mcu.filter(f => f.metacritic != null), rk = (v) => { const s = [...v].sort((x, y) => x - y); return v.map(x => (s.indexOf(x) + s.lastIndexOf(x)) / 2); };
  const cor = (x, y) => { const mx = sum(x, v => v) / x.length, my = sum(y, v => v) / y.length; return sum(x.map((v, i) => (v - mx) * (y[i] - my)), v => v) / Math.sqrt(sum(x, v => (v - mx) ** 2) * sum(y, v => (v - my) ** 2)); };
  const rho = l => cor(rk(l.map(f => f.metacritic)), rk(l.map(f => f.worldwideAdj))), worst = by(a, f => -f.metacritic)[0];
  claim(worst === doom, "Doomsday has the lowest Metacritic score"); claim(a.length === mcu.length, "every MCU film has a score");
  S.reviews = { n: a.length, rho: rho(a), rhoWithoutDoomsday: rho(a.filter(f => f !== doom)), worst: worst.metacritic, best: by(a, f => f.metacritic)[0].title };
  claim(S.reviews.rho > .3, "positive link"); }
{ const r = S.reviews; C.reviews = { title: "Doomsday has the MCU's worst reviews. It set an opening record anyway.", caption: `Better-reviewed films do tend to earn more (rank correlation ${r.rho.toFixed(2)} across ${r.n} films). Doomsday scored ${r.worst} on Metacritic, the lowest of them all, and passed ${bn(1e9, 0)} in about a week.` }; claim(doom.worldwide > 1e9, "Doomsday over 1bn"); }

{ const names = ["The Avengers", "Avengers: Age of Ultron", "Avengers: Infinity War", "Avengers: Endgame", "Avengers: Doomsday"], a = names.map(t => films.find(f => f.title === t)), r = by(films, f => f.opening), ra = by(films, f => f.openingAdj);
  claim(r[0] === doom && ra[0] === endg, "record nominal, not real");
  S.openings = { rows: a.map(f => ({ title: f.title, year: f.year, opening: f.opening, openingAdj: f.openingAdj })), doomAdjRank: ra.indexOf(doom) + 1, top3Adj: ra.slice(0, 4).map(f => [f.title, f.openingAdj]) };
  C.openings = { title: "Doomsday broke the opening record. Adjust for inflation and Endgame keeps it.", caption: `Doomsday took ${mn(doom.opening)} in its first weekend in the US and Canada, ahead of Endgame's ${mn(endg.opening)} in 2019. In today's money, Endgame's was ${mn(endg.openingAdj)}.` }; }

{ const w = heroes.map(h => h.wait).sort((a, b) => a - b), med = (w[(w.length - 1) >> 1] + w[w.length >> 1]) / 2, top = heroes[0], bot = heroes.at(-1);
  S.wait = { n: heroes.length, median: med, longest: top, shortest: bot };
  C.wait = { title: `The typical Marvel hero waited ${Math.round(med)} years for the MCU`, caption: `${top.hero} waited longest: ${top.wait} years, from ${top.comic} to ${top.filmYear}. ${bot.hero} waited ${bot.wait}. Pick one to see its wait.` }; }

{ const sg = Object.fromEntries(seg.rows.map(r => [r.year, r])), im = films.find(f => f.title === "Iron Man"), op = seg.toys_operating_income;
  claim(op[2007] > op[2006] && sg[2007].Toys < sg[2006].Toys, "Hasbro deal: sales down, profit up");
  S.game = { spiderFirst2: bn(S.makers.first2SpiderMan), ironMan: mn(im.worldwide), toySales06: sg[2006].Toys, toySales07: sg[2007].Toys, toyOp06: op[2006], toyOp07: op[2007], mcuSinceDisney: bn(sum(mcu.filter(f => f.date > "2009-12-31"), f => f.worldwide + f.rerelease2026)) }; }
write("data/findings.json", { asOf: meta.retrieved, asOfText: day, stats: S, copy: C });
for (const [k, v] of Object.entries(C)) console.log(`${k}: ${v.title}\n   ${v.caption}`); console.log(JSON.stringify({ m: S.makers, mcu: S.mcu, r: S.reviews, o: S.openings.top3Adj, dr: S.openings.doomAdjRank, g: S.game, ow: S.owners }, null, 0));
