# Spinfantry (물레 군단) 1.4.0, 2026-12-25

Google Play serves 1.4.0 in KR, JP and US. Evidence: [the public listings](../../public/archive-legion-android-140-20261225.json), read at 18:15 KST on 2026-12-25. The homepage links Google Play and the browser demo only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.4.0 | 2026-12-25 | Public listing update date, the same in KR, JP and US | Landing version, texts and screenshots; support page version; archive card |

- 1.3.0 and 1.4.0 came out on the same day, so the date on the landing stays 2026-12-25. The archive keeps both cards, 1.4.0 first.
- Texts follow the 1.4.0 release notes. The second card now says that archers and mages stand in ranks and attack together, that bosses raise their arms or claws, leap into the line and slam down, and that boss blows and squad attacks have sounds of their own. How the waves come moved to the third card. Winning Today's Game shows the next rule and soldier.
- The eight landing screenshots in each language are the phone images on Google Play, in the store's order, scaled from 1080×1920 to 540×960 (`cwebp -q 80 -m 6 -sharp_yuv`, the settings of the 1.3.0 files). At 18:15 KST the public listing still showed older images; at 18:28 KST all 24 were the 1.4.0 ones, the same pixels as the files used here. The labels of the wheat field, the Gulp King and the yeti say what is in the new pictures. The 24 files of 1.3.0 are gone; nothing else used them.
- The browser demo is still 1.2.0 (its `version.json`, read on 2026-12-25), older than the app, and the note says so; take that sentence out when the demo reaches the app's version. The three pages answered 200.
- The support page says 1.4. The buttons and settings it names, and the rules it states, did not change between 1.3.0 and 1.4.0.
- The privacy page does not change here. 1.4.0 asks for no new permission; the store rating window it can now open is already in the policy (version 1.1). One line there is not complete: it says a shared card holds only the legion, the wave or score and the date. The card also shows the chapter and levels, and since 1.4.0 the web address of the browser demo. None of that is personal information; new wording is a separate change that waits for the owner.
- Nothing is said about the App Store.

Exact source changes to `src/data/apps.ts` are in [the delta layer](legion-140-source-deltas-20261225.json).
