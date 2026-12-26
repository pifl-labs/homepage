# Tidewalk 1.4.2 on Google Play, 2026-12-26

Google Play Korea serves 1.4.2 (21). Evidence: [the public listing and the Play Console production release](../../public/archive-tide-android-142-20261226.json), read at 16:45 KST on 2026-12-26. The Korean App Store still served 1.4.1; iOS 1.4.2 is in review and is not shown anywhere on the site.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play (KR) | 1.4.2 (21) | 2026-12-26 16:44 | Play Console production, "Available on Google Play" | Home card, landing version, new archive card |
| App Store (KR) | 1.4.1 | 2026-12-26 05:14:43 | Unchanged | Unchanged |

- New in this build: a note that a road may reopen later than forecast, shown only while a high tide that barely covers it keeps it closed; clearer text on sea roads without calculated full-day times; and the store age check.
- The age check turns ads off when the user is under 18 or the range is unavailable, in regions where the law requires it. It does not tailor ads, so the card never says ads are adjusted, and it says nothing changes elsewhere.
- The introduction texts are unchanged, including the high-tide caution and its limits. Only the version line moves, to "iOS v1.4.1 · Android v1.4.2".
- The privacy policy is unchanged here. The age-check wording is handled for all apps together.
- When iOS 1.4.2 goes public: its notes also mention the tracking prompt, so compare them before pairing the two cards.

Exact source changes to `src/data/apps.ts` are in [the delta layer](tide-android142-source-deltas-20261226.json).
