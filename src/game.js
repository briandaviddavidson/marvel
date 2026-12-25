import { F } from "./charts.js";
const g = F.stats.game, W = "https://en.wikipedia.org/wiki/", films = F.stats.mcu.films;
// `real` is the option Marvel actually took. Outcomes state what happened, never what would have happened.
const R = [
  { y: 1992, q: "Comics are booming and the stock is flying. What do you do with the money?", o: ["Stick to comics", "Buy other businesses"], real: 1,
    a: "Marvel bought trading card makers Fleer and SkyBox, the sticker maker Panini, Malibu Comics and a comics distributor. The boom ended, and Marvel filed for bankruptcy in December 1996.", s: W + "Marvel_Entertainment#Marvel_Entertainment_Group" },
  { y: 1997, q: "You're bankrupt and three parties want control. Who gets the company?", o: ["Ronald Perelman, the current owner", "Carl Icahn, who has been buying the debt", "Toy Biz, which makes your action figures"], real: 2,
    a: "Icahn won control of the board in 1997, but the toy company won the war. Toy Biz merged with Marvel in June 1998.", s: W + "Marvel_Entertainment#Marvel_Entertainment_Group" },
  { y: 1998, q: "Sony wants the film rights to Spider-Man, your biggest star. You need cash.", o: ["Sell Spider-Man", "Keep him and wait"], real: 0,
    a: `Sony got Spider-Man for $7 million. Marvel had reportedly offered nearly its whole roster for $25 million, and Sony said no. The first two films took ${g.spiderFirst2}.`, s: W + "Spider-Man_in_film" },
  { y: 2005, q: "You could make your own films, but a lender wants the film rights to ten characters as security.", o: ["Keep licensing. It's safe money", "Take the $525 million"], real: 1,
    a: `Marvel took the deal, putting up characters including Captain America, Black Panther and the Avengers. Its first film, Iron Man, made ${g.ironMan}.`, s: W + "Marvel_Studios" },
  { y: 2006, q: "Toys are a third of your sales. Hasbro offers to make them and pay you a cut.", o: ["Hand toys to Hasbro", "Keep making them"], real: 0,
    a: `Marvel handed them over. Toy sales fell from $${Math.round(g.toySales06)} million to $${Math.round(g.toySales07)} million the next year, but toy profit rose from $${Math.round(g.toyOp06)} million to $${Math.round(g.toyOp07)} million.`, s: "https://www.sec.gov/Archives/edgar/data/933730/000111667908000416/earnings.htm" },
  { y: 2009, q: "Iron Man was a hit. Disney offers about $4 billion for everything.", o: ["Stay independent", "Sell to Disney"], real: 1,
    a: `Marvel sold. The Marvel Studios films released since then have taken ${g.mcuSinceDisney} worldwide.`, s: W + "Marvel_Entertainment#Disney_subsidiary_(2009–2023)" }
];
export function game(el) {
  let i = 0, picks = [];
  const h = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const root = h("div", { className: "panel game" }); el.append(root);
  const focus = () => { const t = root.querySelector("h3"); t.tabIndex = -1; t.focus({ preventScroll: true }); t.scrollIntoView({ block: "nearest" }); };
  const intro = () => root.replaceChildren(h("h3", { textContent: "Your turn: run Marvel" }), h("p", { className: "q", textContent: `Make ${R.length} real decisions the company faced between 1992 and 2009, then see what it did.` }), h("button", { className: "next", textContent: "Take over in 1992", onclick: () => { i = 0; picks = []; ask(); focus(); } }));
  const ask = () => {
    const r = R[i], opts = h("div", { className: "opts" }), out = h("div"); out.setAttribute("aria-live", "polite");
    r.o.forEach((t, n) => opts.append(h("button", { textContent: t, onclick: () => {
      picks[i] = n; [...opts.children].forEach((b, m) => { b.disabled = true; if (m === r.real) { b.classList.add("real"); b.append(m === n ? " (your pick, and Marvel's)" : " (what Marvel did)"); } else if (m === n) b.append(" (your pick)"); });
      const last = i === R.length - 1, nx = h("button", { className: "next", textContent: last ? "See how you did" : `Go to ${R[i + 1].y}`, onclick: () => { i++; last ? end() : ask(); focus(); } });
      out.append(h("div", { className: "out" }, h("b", { textContent: n === r.real ? "Marvel did the same" : "Marvel went the other way" }), h("p", { textContent: r.a })), nx, h("p", { className: "src" }, "Source: ", h("a", { href: r.s, textContent: r.s.includes("sec.gov") ? "Marvel's 2007 results" : "Wikipedia" }))); nx.focus({ preventScroll: true });
    } })));
    root.replaceChildren(h("p", { className: "step", textContent: `Decision ${i + 1} of ${R.length}` }), h("h3", { textContent: r.y }), h("p", { className: "q", textContent: r.q }), opts, out);
  };
  const end = () => { const n = picks.filter((p, k) => p === R[k].real).length, l = h("ol");
    R.forEach((r, k) => l.append(h("li", { textContent: `${r.y}: ${r.o[picks[k]]}${picks[k] === r.real ? " (same as Marvel)" : ` (Marvel: ${r.o[r.real]})`}` })));
    root.replaceChildren(h("h3", { textContent: `You matched Marvel on ${n} of ${R.length}` }), h("p", { className: "q", textContent: "Matching isn't the same as being right. One of Marvel's own choices led to bankruptcy, and nobody can say how the others would have gone." }), l, h("button", { className: "next", textContent: "Play again", onclick: () => { intro(); focus(); } })); };
  intro();
}
