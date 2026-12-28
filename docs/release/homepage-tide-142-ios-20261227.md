# Tidewalk 1.4.2 on the App Store, 2026-12-27

The Korean App Store serves 1.4.2. Evidence: [Apple Lookup](../../public/archive-tide-ios-142-20261227.json), read in Korean and English at 23:21 KST on 2026-12-27. Google Play published 1.4.2 on [2026-12-26](homepage-tide-142-android-20261226.md).

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| App Store (KR) | 1.4.2 | 2026-12-27 06:50:52 | Apple Lookup `currentVersionReleaseDate` 2026-12-26T21:50:52Z | Home card, landing version, new archive card |
| Google Play (KR) | 1.4.2 (21) | 2026-12-26 16:44 | Play Console production | Unchanged |

- Both stores now serve 1.4.2, so the landing shows one version. The introduction texts, the high-tide caution and its limits are unchanged.
- The archive keeps one card per platform. The sea-road notes are the same, but the App Store notes add that the app does not ask to track in protected cases. Android has no such request, and the sync guide separates platform-specific changes.
- The iOS card says ads are not shown and tracking is not requested if the user is under 18 or the range is unavailable, only in regions where the law requires the check. It never says ads are adjusted.
- 2026-12-28: both 1.4.2 cards (iOS and Android) now add that the ad limit may not apply on devices that do not support age checks. The app keeps its usual behaviour when the store cannot say whether the check is required, and the policy already says so in Section 6. The published notes do not have this sentence, so both receipts record it under `cardClarification`, apart from the quoted notes.
- The privacy policy is unchanged here. It already covers the age check from 1.4.2 (effective 2026-12-28, homepage #316), including when ads and the tracking request stay off.

Exact source changes to `src/data/apps.ts` are in [the delta layer](tide-ios142-source-deltas-20261227.json).
