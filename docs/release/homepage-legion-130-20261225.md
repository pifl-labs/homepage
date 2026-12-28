# Spinfantry (물레 군단) 1.3.0, 2026-12-25

Google Play serves 1.3.0 in KR, JP and US. Evidence: [the public listings](../../public/archive-legion-android-130-20261225.json), read at 08:49 KST on 2026-12-25. The homepage links Google Play and the browser demo only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.3.0 | 2026-12-25 | Public listing update date, the same in KR, JP and US | Landing version, date, texts and screenshots; browser demo link; archive card |

- Texts follow the public store descriptions and the 1.3.0 release notes: the front squads march out and hold a line, every wave comes in its own way, and there are four wheels (one free, three in the Full Version). The yeti is met in Chapters 3–8 of the Full Version; the older screens said 6–8.
- The Full Version alone adds 4 new foes and 2 new bosses. The wheat field, its foes and the scarecrow king are in free Chapter 2.
- The eight landing screenshots in each language are the phone images on Google Play, in the store's order, scaled from 1080×1920 to 540×960. Each was compared byte for byte with the image the public listing serves; the screens themselves are unchanged. File names carry the version because `/assets/*` is cached for a year. The label of each picture says what is in it and is also its alternative text. The first one is the social card image.
- The home card says roguelike defense and uses the store's word for the wheel (물레, 糸車), as the landing does.
- The button under the store badge opens the free browser demo in the page's language: `https://mohajing.com/spinfantry/{ko,en,ja}/`. The three pages answered 200 on 2026-12-25. The demo is 1.2.0, older than the app, and the note says so; take that sentence out when the demo reaches the app's version.
- The support page described 1.0. Names of buttons and screens, how Auto and Speed are turned on, the training camp, the chapters and the pending-payment texts now match 1.3.0.
- The home pages still announced the cancelled naval game as coming. Those two clauses are gone in each language.
- The archive already has the 1.2.0–1.2.3 cards, so only 1.3.0 is added. Nothing is said about the App Store.

Exact source changes to `src/data/apps.ts` and `src/components/AppLanding.astro` are in [the delta layer](legion-130-source-deltas-20261225.json).
