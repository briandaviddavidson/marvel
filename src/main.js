import "./style.css";
import { charts, F, heroes, skyline, bursts, burst } from "./charts.js";
import { game } from "./game.js";
const h = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
document.querySelectorAll("[data-f]").forEach(e => { e.textContent = e.dataset.f.split(".").reduce((o, k) => o[k], e.dataset.f === "asOfText" ? F : F.stats); });
skyline(document.querySelector("#skyline"));
for (const slot of document.querySelectorAll("[data-chart]")) {
  const id = slot.dataset.chart, c = charts[id], t = F.copy[id]; let mode = 0, sel = "Spider-Man", width = 0;
  const plot = h("div", { className: "plot" }), panel = h("article", { className: "panel", id }, h("h3", { textContent: t.title }), h("p", { className: "cap", textContent: t.caption }));
  plot.setAttribute("role", "img"); plot.setAttribute("aria-label", c.alt + " The full data is in the table below.");
  if (bursts[id]) { const hot = id === "share" || id === "reviews", b = h("div", { className: "burst", innerHTML: hot ? burst(bursts[id], "#ffd21f", "#111") : burst(bursts[id], "#e01b22", "#fff") }); b.setAttribute("aria-hidden", "true"); panel.classList.add("has-burst"); panel.append(b); }
  const draw = () => { if (width) plot.replaceChildren(c.draw(width, mode, sel)); };
  if (c.toggle) { const s = h("div", { className: "seg" }); c.toggle.forEach((n, i) => { const b = h("button", { type: "button", textContent: n, onclick: () => { mode = i; [...s.children].forEach((x, j) => x.setAttribute("aria-pressed", j === i)); draw(); } }); b.setAttribute("aria-pressed", i === 0); s.append(b); }); panel.append(s); }
  if (c.picker) {
    const s = h("select", { id: "hero" }), out = h("div", { className: "big" }); out.setAttribute("aria-live", "polite");
    [...heroes].sort((a, b) => a.hero.localeCompare(b.hero)).forEach(x => s.append(h("option", { textContent: x.hero, selected: x.hero === sel })));
    const show = () => { sel = s.value; const x = heroes.find(y => y.hero === sel); out.replaceChildren(h("b", { textContent: `${x.wait} years` }), h("p", { textContent: `Comics in ${x.comic}, then ${x.film} in ${x.filmYear}.${x.note ? " " + x.note : ""}` })); draw(); };
    s.onchange = show; panel.append(h("label", { htmlFor: "hero", textContent: "Choose a hero" }), s, out); show();
  }
  if (c.legend) { const l = h("ul", { className: "legend" }); c.legend.forEach(([n, k]) => { const i = h("i"); i.style.background = k; l.append(h("li", {}, i, n)); }); panel.append(l); }
  const [head, rows] = c.table, num = head.map((_, i) => rows.every(r => /^[$–\d.,%-]/.test(String(r[i])) || r[i] === "not stated" || r[i] === "now"));
  const tr = (r, tag) => h("tr", {}, ...r.map((v, i) => { const e = h(tag, { textContent: v, className: num[i] ? "n" : "" }); if (tag === "th") e.scope = "col"; return e; }));
  const box = h("div", { className: "tbl", tabIndex: 0 }, h("table", {}, h("thead", {}, tr(head, "th")), h("tbody", {}, ...rows.map(r => tr(r, "td"))))); box.setAttribute("role", "region"); box.setAttribute("aria-label", "Data table");
  panel.append(plot, h("p", { className: "src", innerHTML: "Source: " + c.src }), h("details", {}, h("summary", { textContent: "Show the data" }), box));
  slot.append(panel);
  new ResizeObserver(([e]) => { const w = Math.floor(e.contentRect.width); if (w && w !== width) { width = w; draw(); } }).observe(plot);
}
game(document.querySelector("#game"));
