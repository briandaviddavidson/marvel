# Data schema

**`processed/films.json`**: one row per film. `title`, `distributor`, `date`, `year`, `opening` (US and Canada), `domestic`, `worldwide`, `mcu`, `phase`, `metacritic`, `cinemascore`, `maker` (Marvel Studios, Sony, Fox, Others), `rerelease2026`, `worldwideAdj` and `openingAdj` (2026 dollars). Scores are filled for MCU films only.

**`processed/characters.json`**: `count`, `noYear`, `noSex`, `byYear` and `byDecade` (`total`, `female`, `male`, `other`, `unknown`; decades add `known` and `femaleShare`).

**`processed/heroes.json`**: one row per hero. `hero`, `comic` (cover-date year), `film`, `filmYear`, `wait`, `note`.

**`processed/segments.json`**: yearly net sales by segment in USD millions. **`market-share.json`**: Marvel and DC share of retail dollars. **`owners.json`**: owner, dates, price where known.

**`findings.json`**: `stats` (every computed number) and `copy` (every chart title and caption).
