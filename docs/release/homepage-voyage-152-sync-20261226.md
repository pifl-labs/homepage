# Hangul Voyage 1.5.2 homepage sync, 2026-12-26

Hangul Voyage (낱말항해, `pipi-word-voyage`) 1.5.2 is public on both stores. This sync brings the app page and the archive in line.

| Platform | Public version | Evidence | Release day |
| --- | --- | --- | --- |
| iOS | 1.5.2 (40) | Apple Lookup KR, JP, US: `currentVersionReleaseDate` 2026-12-24T21:57:56Z; App Store Connect version `READY_FOR_SALE` | Dec 25 (KST) |
| Android | 1.5.2 (40) | Play Console production: completed, 100%, published 2026-12-24 (time of day not recorded); public listings KR, JP, US show 1.5.2, updated Dec 24 | Dec 24 |

Receipts: [both stores](../../public/archive-voyage-152-20261226.json) · [App Store listing media](voyage-152-listing-media-20261226.json).

What changed on the site:

- App page release line: 1.4.2 (Nov 16) → 1.5.2, iOS Dec 25 and Android Dec 24. The page had skipped 1.5.0 and 1.5.1; their archive records were already there and are unchanged. Source delta: [voyage-152-source-deltas-20261226.json](voyage-152-source-deltas-20261226.json).
- Store name, the same on both stores: 낱말항해: 한글 단어 퍼즐·초성 퀴즈 / ハングル航海：韓国語の単語パズル・ゲーム / Hangul Voyage—Korean Word Game. The former name PiPi Word Voyage stays as the searchable alias, and the earlier store names stay in the name history.
- “Screens submitted to the store”: 1.3.1 (34) → 1.5.2 (40) with the first three new listing images (one word completes another, a challenge with a friend, word search). The first image joins two frames of one play; the second is a cropped results screen whose heading area was cleared for the caption.
- Two replaced submission images are deleted (`20261023-2`, `20261023-3`); `20261023-1` stays because the archive's dated image uses it.
- App description: the daily puzzle entry now also says that you can challenge a friend on the same puzzle, with no account or server. The feature arrived in 1.2.0, 1.5.0 put it on the daily results screen, and it is in the current store description. Everything else is unchanged; 1.5.2 itself adds no feature.
- Archive: one shared card `pipi-word-voyage-shared-1.5.2`. Both stores carry the same notes in each language, from one build. The hints are called ad hints, as in the store notes.
- Archive app picker: the short name is cut at an unspaced em dash too, so the English button still reads “Hangul Voyage”.
- Japanese name on cards and the app page: 単語パズル is kept whole, so the longer name no longer breaks inside パズル on a 375 px screen.

Left out of the public card: the build tool change, which users do not see.
