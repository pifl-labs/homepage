# Spinfantry (물레 군단) 1.5.0, 2026-12-28

> Never published. This describes a draft of the pages for 1.5.0; they went from 1.3.0 straight to 1.6.0, so read [the 1.6.0 note](homepage-legion-160-20261229.md) for what the site says. Only the 1.4.0 and 1.5.0 archive cards described here are in use.

Google Play serves 1.5.0 in KR, JP and US. Evidence: [the public listings](../../public/archive-legion-android-150-20261228.json), read at 19:14 KST on 2026-12-28. The homepage links Google Play and the browser demo only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.5.0 | 2026-12-28 | Public listing update date, the same in KR, JP and US | Landing version, date, texts and screenshots; support page; archive card |
| 1.4.0 | 2026-12-25 | [Public listings](../../public/archive-legion-android-140-20261225.json), read at 18:15 KST on 2026-12-25 | Archive card only; the landing goes from 1.3.0 straight to 1.5.0 |

- Texts follow the 1.5.0 release notes and store descriptions. There are still six cards. The second one is new: Granny's hero gift the first time you fight wave 2, what the game shows after a loss, Again!, and the Militia, who joins after the first loss. The first card says that the big button speaks up when a shift clearly gains more. To make room, the wheels and the road to the starlit ruins share one card, and how the waves come moved to the battle card, beside the 1.4.0 facts (archers and mages attack together, bosses leap into the line).
- The odds card no longer calls the practice spins the only certain results: the two hero gifts are certain too.
- The eight landing screenshots in each language are the phone images on Google Play, in the store's order, scaled from 1080×1920 to 540×960 (`cwebp -q 80 -m 6 -sharp_yuv`, the settings of the earlier files). All 24 originals are the same pixels as the images the public listings served on 2026-12-28. The hero gift is new and the market is gone; the labels of the ending, the pillar and the gift say what is in the new pictures. The 24 files of 1.3.0 are gone; nothing else used them.
- The support page says 1.5. New or corrected: the first hero, the big button that makes a clearly stronger shift and the small Keep button beside it, the two certain hero gifts, the Last Drum, Again!, how the Militia joins (after the first loss in a Campaign run; a lost Today's Game or Challenge does not count), and the question the game asks before a new run replaces a waiting one. Names are the ones in the app.
- The browser demo is still 1.2.0 (its `version.json`, read on 2026-12-28), older than the app, and the note says so; take that sentence out when the demo reaches the app's version. The three pages answered 200.
- The privacy page does not change here. Policy 1.2, which names the store's age range check of 1.5.0, went live before ([#321](https://github.com/pifl-labs/homepage/pull/321)).
- Nothing is said about the App Store.
- On the Japanese landing, ばあちゃん stays in one piece in the picture texts and the cards too, as it already did in the intro (`src/components/AppLanding.astro`, this app only). So do 魔法使い, のみこんだ, くい止め, 第1章 and 第1ウェーブ, which broke across lines. A word keeps its particle, so no line starts with one (`src/components/app-name-parts.mjs`; no other app's page changes).

Exact source changes to `src/data/apps.ts` and `src/components/AppLanding.astro` are in [the delta layer](legion-150-source-deltas-20261228.json).
