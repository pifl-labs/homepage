# Korean Bridge 1.2.3 homepage sync, 2026-12-26

Korean Bridge (`pipi-bridge`) 1.2.3 (32) is public on both stores. This sync brings the app page, the archive and the topic cards in line.

| Platform | Public version | Evidence | Release day |
| --- | --- | --- | --- |
| iOS | 1.2.3 | Apple Lookup KR, JP, US: `currentVersionReleaseDate` 2026-12-24T02:49:59Z | Dec 24 (KST) |
| Android | 1.2.3 (32) | Play Console production: available on Google Play, full rollout, published 2026-12-25 08:41 KST; public listings KR, JP, US show 1.2.3 | Dec 25 (KST) |

Receipt: [both stores](../../public/archive-bridge-123-20261226.json). The public Play listing gives December 23 as its update day. That is not the release day, so the archive shows it only as the listing update.

What changed on the site:

- App page release line: 1.2.2 → 1.2.3, iOS Dec 24 and Android Dec 25. Two feature entries gain one sentence each (ko, ja, en): Today’s Korean at the end of the day’s activities, and the meaning of math, nature and feelings questions in the help language. Source delta: [bridge-123-source-deltas-20261226.json](bridge-123-source-deltas-20261226.json).
- Archive: the iOS record of 1.2.3 (`pipi-bridge-ios-123-20261224`) was already public and is unchanged. The new Android record `pipi-bridge-android-123-20261225` joins it in one shared card, `pipi-bridge-shared-1.2.3`. The card text is the reviewed homepage text of the app’s `docs/release/1.2.3.md`.
- Topic cards: the app rewrote 24 English grown-up tips and 17 off-screen missions between d495661 (1.2.2) and a4019f5 (1.2.3). The cards quote them, so they now carry the 1.2.3 text, and the note says which versions read differently. Topics, items, practice pools and tags are the same in both versions. The store notes count the 16 nature and feelings missions; the 17th is the “안녕” mission.

Checked and left as they are:

- Library guide: the 33 button and screen names it marks are the same in d495661 and a4019f5, so “version 1.2.2 or later” stays true.
- English meanings on the cards: they are the site’s own corrected glosses (#212). The app now shows meanings of its own that say the same thing in slightly different words.
- “Screens submitted to the store”: still the 1.2.2 (31) set, and the page says so. Version 1.2.4 is in preparation, so the images move with that release.
- Store names, price, permissions, network use, age range and help languages: no change in 1.2.3.
