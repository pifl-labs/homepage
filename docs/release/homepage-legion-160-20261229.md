# Spinfantry (물레 군단) 1.6.0, 2026-12-29

Google Play serves 1.6.0 in KR, JP and US. Evidence: [the public listings](../../public/archive-legion-android-160-20261229.json), read at 16:17 KST on 2026-12-29. The homepage links Google Play and the browser demo only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.6.0 | 2026-12-29 | Public listing update date, the same in KR, JP and US | Landing version, date, texts and screenshots; support page; archive card |
| 1.5.0 | 2026-12-28 | [Public listings](../../public/archive-legion-android-150-20261228.json), read at 19:14 KST on 2026-12-28 | Archive card only |
| 1.4.0 | 2026-12-25 | [Public listings](../../public/archive-legion-android-140-20261225.json), read at 18:15 KST on 2026-12-25 | Archive card only; the landing goes from 1.3.0 straight to 1.6.0 |

- Texts follow the 1.6.0 release notes and store descriptions, and the game's own strings and rules (decisions D-88 to D-93 of its design book). There are still six cards. The second one is new: from about the third run, one of three soldiers leads each Campaign run on the Wooden Wheel. To make room, Granny's hero gift (1.5.0) moved to the odds card and Again! to the battle card.
- "About the third run" is the store's wording. The rule: two finished runs, one act boss defeated, no gift still to come, and nothing newly unlocked just before; the support page says so.
- The landing says that a skill *can* be used in the first fight, as the store does; the game's own simulation puts it at about 90 percent.
- Only free soldiers are named as leaders. No page says that the soldiers of the Full Version can lead, and a test keeps it so.
- The odds card and the support page name every certain result: the practice spins, which come again until they are finished, the two hero gifts, and on the support page the leader, who takes the field without a spin, and the three blank stones the Militia cells replace. The second hero gift depends on a choice: the Militia is certain to be offered, and the hero comes if you choose the Militia. Both pages say so.
- The eight landing screenshots in each language are the phone images on Google Play, in the store's order, scaled from 1080×1920 to 540×960 (`cwebp -q 80 -m 6 -sharp_yuv`, the settings of the earlier files). All 24 originals are the same pixels as the images the public listings served on 2026-12-29. The three cards and the leader's first skill are new; the hero gift and the loot are gone.
- Left over: the 24 files of 1.5.0 (`public/assets/apps/pipi-legion/{ko,en,ja}/*-150.webp`), `homepage-legion-150-20261228.md` and `legion-150-source-deltas-20261228.json`. No page or test uses them; they can be deleted, together with the filter for `-150` in `tests/legion-spinfantry-pages.test.mjs`.
- The support page says 1.6. New: when "Who leads today?" comes up and what it does, the practice that comes again until it is finished, and the boss of the first act, who differs from the last Campaign run. The hero gifts, the Last Drum, Again! and the question about a waiting run stay as written for 1.5.0; so does the Militia, apart from the blank stones. Names are the ones in the app.
- The browser demo is still 1.2.0 (its `version.json`, read on 2026-12-29), older than the app, and the note says so; take that sentence out when the demo reaches the app's version. The three pages answered 200.
- The privacy page does not change here.
- Nothing is said about the App Store.
- On the Japanese landing, ばあちゃん, 魔法使い, のみこんだ, くい止め, 第1章 and 第1ウェーブ, and now 第2ウェーブ and 「もう一度！」 too, stay in one piece in the intro, the picture texts and the cards (`src/components/AppLanding.astro` for this app only, `src/components/app-name-parts.mjs`). A word keeps its particle, so no line starts with one. No other app's page changes.

Exact source changes to `src/data/apps.ts` and `src/components/AppLanding.astro` are in [the delta layer](legion-160-source-deltas-20261229.json).
