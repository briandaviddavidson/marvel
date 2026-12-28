# Build notes

**Starting prompt:** "I want to do one on the history of Marvel as a company. It should have at least 8 charts and reference the creation, all the way up to Doomsday and the MCU."

**Decisions from the brief:** the business story leads, both interactives are in, the story gets a card on the stories page, and all ten proposed charts stay.

## What went wrong, and how it was caught

- **Endgame's total hid a re-release.** Wikipedia adds its 2026 re-release to the 2019 gross in one table and not the other. Comparing the two tables showed a 5% gap. The re-release is now counted separately, in 2026 dollars.
- **Endgame first landed in "Others".** Its table row is wrapped in template markup the parser did not expect, so it lost its MCU label. A count of 38 films instead of 39 gave it away.
- **A caption named the wrong film.** The draft called Spider-Man: Brand New Day the second biggest MCU film. After inflation it is Infinity War, and the generated text exposed the mistake.
- **Thor's debut was 1950 in the dataset.** That was a different character with the same name. Loki had the same problem. Checking all 42 heroes against Wikipedia caught both.
- **Every labeled dot vanished from two charts.** The chart library ignores per-point label offsets, so the labels sat on top of the dots. It showed up in screenshots.

## The second look (December 28)

The first version looked like old newsprint, and the feedback was that it didn't feel like Marvel. The redesign uses comic book language: a burst cover, inked panels, narration boxes and callouts. The skyline on the cover is data, with one building for each year of new characters. Lettering moves from comic (Bangers) to film title (Anton) in the last chapter. Marvel's logo, its lettering and its characters are not used.

## Trade-offs

- **Metacritic over Rotten Tomatoes.** Wikipedia stores most Rotten Tomatoes scores outside the page text, so Metacritic was the complete set.
- **A chart with holes.** Market share has no 1994-2002 figures. The drop just before that gap is the point of the chapter, so the chart stays, with the gap labeled.
- **The game never says what would have happened.** It reports what Marvel did and what followed.
- **Reported sales, not adjusted, for the company accounts.** That chart is about the mix of businesses.

Time per phase was not recorded.
