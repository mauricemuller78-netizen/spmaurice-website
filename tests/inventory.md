# Translation inventory

Regenerate from the website root with Playwright and Chrome installed. Run `node tests/inventory.cjs chrome ../review.json tests/inventory.md`. The JSON contains English source text, available translations and unresolved strings by page.

Navigation and footer links share stable keys defined in `uiCopy`. The existing articles keep their original dictionary lookup. English remains visible where a translation is missing.

The first count includes repeated text nodes containing two consecutive Latin letters. Review counts are distinct strings per route without a dictionary or inline translation. They include proper names, contact details and intentionally unchanged terms. These figures do not measure translation quality.

| Route | EN nodes | Review DE | Review ES |
| --- | ---: | ---: | ---: |
| /about/ | 56 | 3 | 3 |
| /analysis/bayern-2020/ | 123 | 87 | 87 |
| /analysis/champions-league-series/ | 51 | 20 | 20 |
| /analysis/chelsea-2021/ | 104 | 80 | 80 |
| /analysis/ | 65 | 23 | 23 |
| /analysis/liverpool-2019/ | 156 | 108 | 108 |
| /analysis/manchester-city-2023/ | 82 | 63 | 63 |
| /analysis/psg-2024-26/ | 113 | 3 | 3 |
| /analysis/real-madrid-2022/ | 87 | 70 | 70 |
| /analysis/real-madrid-2024/ | 104 | 82 | 82 |
| /contact/ | 42 | 2 | 2 |
| / | 114 | 26 | 28 |
| /scouting/gilberto-mora/ | 141 | 113 | 113 |
| /scouting/ | 30 | 7 | 7 |
| /services/custom/ | 28 | 3 | 3 |
| /services/ | 40 | 3 | 3 |
| /services/match/ | 28 | 3 | 3 |
| /services/monthly/ | 28 | 3 | 3 |
| /services/opponent/ | 28 | 3 | 3 |
| /services/scouting-clips/ | 28 | 3 | 3 |
| /services/scouting/ | 28 | 3 | 3 |
