// Downloads the raw sources. Cached: files already on disk are kept.
// Refresh everything with:  npm run fetch-data -- --force
import { json, write, exists, mkdir } from "./lib.mjs";
const UA = "marvel-data-story/1.0 (https://briandaviddavidson.com)";
const force = process.argv.includes("--force");
const wait = ms => new Promise(r => setTimeout(r, ms));
const wiki = t => `https://en.wikipedia.org/wiki/${encodeURIComponent(t)}?action=raw`;
const name = t => t.replace(/[:()]/g, "").replace(/ /g, "_") + ".wiki";
const pages = ["List_of_films_based_on_Marvel_Comics_publications", "Marvel_Entertainment", "Marvel_Comics", "Marvel_Studios", "Avengers:_Doomsday",
  "The_Avengers_(2012_film)", "Avengers:_Age_of_Ultron", "Avengers:_Infinity_War", "Avengers:_Endgame", "Spider-Man:_Brand_New_Day", "Spider-Man_in_film"];
const heroPages = {"Black_Widow_Natasha_Romanova":"Black_Widow_(Natasha_Romanova)","Thor_Marvel_Comics":"Thor_(Marvel_Comics)","Loki_Marvel_Comics":"Loki_(Marvel_Comics)","Hawkeye_Clint_Barton":"Hawkeye_(Clint_Barton)","Falcon_comics":"Falcon_(comics)","Vision_Marvel_Comics":"Vision_(Marvel_Comics)","Ant-Man_Scott_Lang":"Ant-Man_(Scott_Lang)","Black_Panther_character":"Black_Panther_(character)","Valkyrie_Marvel_Comics":"Valkyrie_(Marvel_Comics)","Mantis_Marvel_Comics":"Mantis_(Marvel_Comics)","Shuri_character":"Shuri_(character)","Wolverine_character":"Wolverine_(character)","Daredevil_Marvel_Comics_character":"Daredevil_(Marvel_Comics_character)","Thing_Marvel_Comics":"Thing_(Marvel_Comics)","Sentry_Robert_Reynolds":"Sentry_(Robert_Reynolds)"};
const jobs = [
  ["data/raw/fivethirtyeight/marvel-wikia-data.csv", "https://raw.githubusercontent.com/fivethirtyeight/data/master/comic-characters/marvel-wikia-data.csv"],
  ...pages.map(t => ["data/raw/wikipedia/" + name(t), wiki(t)]),
  ...["One", "Two", "Three", "Four", "Five", "Six"].map(p => [`data/raw/wikipedia/MCU_Phase_${p}.wiki`, wiki(`Marvel_Cinematic_Universe:_Phase_${p}`)]),
  ...json("data/manual/heroes.json").rows.map(r => [`data/raw/characters/${r[3]}.wiki`, wiki(heroPages[r[3]] ?? r[3])])
];
for (const d of ["fivethirtyeight", "wikipedia", "characters"]) mkdir("data/raw/" + d);
let got = 0;
for (const [path, url] of jobs) {
  if (exists(path) && !force) continue;
  let res;
  for (let i = 0; i < 4; i++) {
    res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) break;
    await wait(15000);
  }
  if (!res.ok) { console.error(`FAILED ${res.status} ${url}`); process.exitCode = 1; continue; }
  write(path, await res.text()); got++; console.log("saved", path);
  await wait(2500); // be polite: Wikipedia rate-limits bursts
}
if (got) write("data/raw/retrieved.json", { retrieved: new Date().toISOString().slice(0, 10) });
console.log(`${got} downloaded, ${jobs.length - got} already cached`);
