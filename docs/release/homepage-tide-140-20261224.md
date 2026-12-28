# Tidewalk 1.4.0 on Google Play, 2026-12-24

Google Play Korea serves 1.4.0 (19). Evidence: [the public listing and the Play Console production release](../../public/archive-tide-android-140-20261224.json), read at 22:21 KST on 2026-12-24. The Korean App Store still served 1.3.1 at 22:18 KST; iOS 1.4.0 is in review and is not shown anywhere on the site.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play (KR) | 1.4.0 (19) | 2026-12-24 20:51 | Play Console production, "Available on Google Play" | Home card, landing, new archive card |
| App Store (KR) | 1.3.1 | 2026-12-17 | Unchanged | Unchanged |

- New in this build: save sea road visits (up to 5, days in the week ahead; Home lists the next 3 while a Korean station is shown) and the notification permission message that covered the bottom of Settings.
- The landing's closing line and the home card describe saved visits as Android only. The opening text, forecast caveat and pictures still hold and stay. The closing line's older tip about refreshing the location made room for it; the 1.3.1 archive cards keep that change.
- Tool updates in 1.4.0 (Flutter, Gradle) have no visible effect and are not listed. The high-tide caution for sea roads was merged after build 19 and is not part of 1.4.0.
- When iOS 1.4.0 goes public: add its receipt, pair the two cards (both stores publish the same notes) and drop "Android" from the saved-visits sentences.

Exact source changes to `src/data/apps.ts` are in [the delta layer](tide-android140-source-deltas-20261224.json).
