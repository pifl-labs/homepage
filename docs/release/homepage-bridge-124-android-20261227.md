# Korean Bridge 1.2.4 on Google Play, 2026-12-27

Google Play serves 1.2.4 (33) in KR, JP and US. Evidence: [the public listings and the production release](../../public/archive-bridge-android-124-20261227.json), read on 2026-12-27 (KST). The App Store still serves 1.2.3 in the same three countries; iOS 1.2.4 is waiting for review and is not shown anywhere on the site.

| Store | Version | Release day (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play | 1.2.4 (33) | 2026-12-26 | Play Console production, full rollout, published 17:12; the public listings give the same day | Landing version and date; new archive card |
| App Store | 1.2.3 | 2026-12-24 | Apple Lookup KR, JP, US unchanged | Unchanged |

- App page: the release line reads "iOS v1.2.3 · Android v1.2.4", and the structured data carries no shared version until both stores match. Source delta: [bridge-android124-source-deltas-20261227.json](bridge-android124-source-deltas-20261227.json).
- Archive: one Android card, `pipi-bridge-android-124-20261226`. Its text is the homepage text of the app’s `docs/release/1.2.4.md`, except that the English card says “the app’s games”: on a Google Play record, “Play games” would read as Google Play Games. The shared 1.2.3 card is unchanged.

Checked and left as they are:

- App introduction text: it speaks for both stores, so a line about the sound effects waits for the iOS release. Everything it says today also holds for 1.2.4.
- Topic cards: the app’s `lib/data` is identical in 1.2.3 (a4019f5) and 1.2.4 (19ea76e).
- Library guide: every button and screen name it marks exists unchanged in 1.2.4, so “version 1.2.2 or later” stays true.
- “Screens submitted to the store”: still the 1.2.2 (31) set, and the page says so.
- Privacy policy: version 1.5 already covers the age range check (pifl-labs/homepage#303).

When iOS 1.2.4 is public:

1. Add its Apple Lookup receipt and its own archive record, named like `pipi-bridge-ios-124-<release day>`.
2. Pair it with `pipi-bridge-android-124-20261226` in `src/data/archive-release-cards.mjs`. The two then show as one card, `pipi-bridge-shared-1.2.4`.
3. Move the iOS row in `src/data/apps.ts` and, if wanted, add one sentence about the sound effects to the introduction.
