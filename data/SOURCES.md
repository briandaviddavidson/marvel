# Sources

All retrieved December 25, 2026.

| Source | Used for | How | Terms |
|---|---|---|---|
| [Wikipedia](https://en.wikipedia.org/wiki/List_of_films_based_on_Marvel_Comics_publications): Marvel films list, six MCU phase pages, Marvel Entertainment, Marvel Comics, Marvel Studios, five film pages, Spider-Man in film, 42 character pages | Box office, reviews, ownership, comic debuts | `npm run fetch-data` | CC BY-SA 4.0 |
| [FiveThirtyEight comic characters](https://github.com/fivethirtyeight/data/tree/master/comic-characters) | New characters by year and sex, comic debuts | `npm run fetch-data` | CC BY 4.0 |
| SEC EDGAR, Marvel filings (URLs in `manual/segments.json`) | Sales by segment, 1998-2008 | Transcribed | Public filings |
| [Comichron](https://comichron.com/blog/?p=5316) | Capital City shares, 1992-93 | Transcribed, two years | Site terms bar commercial use |
| Diamond Comic Distributors year-end reports (URLs in `manual/market-share.json`) | Market share, 2003-2019 | Transcribed, Marvel and DC only | Pages say not to reproduce without permission |
| [Disney](https://thewaltdisneycompany.com/news/avengers-doomsday-record-box-office-opening/) | Check on Doomsday's opening | Read | Cited |
| [US Inflation Calculator](https://www.usinflationcalculator.com/inflation-calculator-information/consumer-price-index-and-annual-percent-changes-from-1913-to-2008/), from BLS CPI-U | Inflation | Transcribed | BLS data is public domain |
| [SlashFilm](https://www.slashfilm.com/556316/sony-marvel-deal/), citing the Wall Street Journal | The $25 million offer to Sony | Read | Cited |

**Worth a look before launch:** Diamond's pages carry a no-reproduction notice. The chart plots 14 of its yearly figures with credit. If that is a concern, remove the `share` chart from `index.html`.
