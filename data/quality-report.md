# Quality report

Written by `npm run check`.

## Spot checks (13 of 13 passed)

- Pass: Spider-Man (2002): gross appears in the raw table
- Pass: The Marvels: opening appears in the raw table
- Pass: Avengers: Doomsday: gross appears on the Phase Six page
- Pass: Avengers: Endgame: original run is $2.799 billion on its own page
- Pass: Doomsday US and Canada opening is about $365 million, as Disney announced
- Pass: Avengers: Infinity War has Metacritic 68 on the Phase Three page
- Pass: There are 39 MCU films, all with a score, gross and opening
- Pass: Character rows with Year 1993 in the raw CSV match the processed count
- Pass: Yearly characters plus undated characters equal the file total
- Pass: Spider-Man first appears in 1962
- Pass: Perelman paid $82.5 million, as stated on the Marvel Entertainment page
- Pass: Marvel borrowed $525 million, as stated on the Marvel Studios page
- Pass: Endgame leads after inflation

## Problems found in the data, and what was done

- Left out Inhumans (2017): an IMAX showing of a TV pilot, not a feature film.
- Gross differs 2.0% between Wikipedia tables for Black Panther: 1346913161 vs 1374959729. Used the MCU phase page.
- Gross differs 5.1% between Wikipedia tables for Avengers: Endgame: 2942750967 vs 2799439100. Used the MCU phase page.
- Avengers: Endgame: the 142.7 million dollars from its September 2026 re-release are counted in 2026 dollars, not inflated from 2019.
- 815 of 16376 characters have no first-appearance year and are left out of the yearly chart.
- 795 dated characters have no recorded sex and are left out of the share-of-women chart.
- The 1930s hold one year (1939) and the 2010s stop in 2013.
- Iron Man: using 1963, but the years in Wikipedia's debut field are 1962, 2008.
- Thor: debut year set to 1962. FiveThirtyEight lists Nov-50, an earlier unrelated use of the name. The Marvel hero debuts in Journey into Mystery #83, August 1962 (Wikipedia).
- Loki: debut year set to 1962. FiveThirtyEight lists Aug-49, an earlier version. The Thor villain debuts in Journey into Mystery #85, October 1962 (Wikipedia).
- America Chavez: debut year set to 2011. Not in FiveThirtyEight. Wikipedia: Vengeance #1, September 2011.
- Namor: debut year set to 1939. Year is blank in FiveThirtyEight. Wikipedia: first appears in 1939, in Marvel Comics #1 (October 1939) among others.
- Ms. Marvel: debut year set to 2013. Year is blank in FiveThirtyEight. Wikipedia: Captain Marvel #14, August 2013.
- Diamond year-end market shares were not found for 1994-2002, 2005, 2006 and 2016. The chart shows gaps.
- Sources disagree on the 1968 sale price ($7 million to $15 million), and none was found for 1986. Both are blank.
- Reports of the Sony deal for Spider-Man range from $7 million to $10 million. The page uses $7 million, from Wikipedia.
- News reports first put Doomsday's worldwide opening at $975 million. Disney's announcement says $977.2 million, which the page uses.
- SEC, market share and CPI figures were transcribed by hand into `data/manual/`, each with its source URL.
