# Tidewalk 1.4.1 on Google Play, 2026-12-25

Google Play Korea serves 1.4.1 (20). Evidence: [the public listing and the Play Console production release](../../public/archive-tide-android-141-20261225.json), read at 09:42 KST on 2026-12-25. The Korean App Store still served 1.4.0; iOS 1.4.1 is in review and is not shown anywhere on the site.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play (KR) | 1.4.1 (20) | 2026-12-25 09:26 | Play Console production, "Available on Google Play" | Home card, landing, new archive card |
| App Store (KR) | 1.4.0 | 2026-12-25 07:29:08 | Unchanged | Unchanged |

- New in this build: a caution when the forecast high tide stops just short of flooding a sea road, an earlier head-back time around such tides, and the day on head-back times that fall on another day.
- This is a safety feature that can miss a flood. The landing card and the archive summary both say so and put official closures and local guidance first. The app shows no caution for sea roads whose times it does not calculate, so the landing card says "days or places" where the published notes say "days".
- The landing now has two cards: saved visits (moved from the closing line, same text) and the caution, marked Android. The closing line only says where to get the app. The opening text, forecast caveat, home card and pictures are unchanged.
- When iOS 1.4.1 goes public: add its receipt, pair the two cards if the notes match, and drop "Android" from the caution card.

Exact source changes to `src/data/apps.ts` are in [the delta layer](tide-android141-source-deltas-20261225.json).
