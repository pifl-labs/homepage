# KanaSprout 1.1.2 on the App Store, 2026-12-26

The App Store serves 1.1.2 in KR, JP and US since 2026-12-24 22:01 KST. Evidence: [Apple Lookup](../../public/archive-hello-ios-112-20261226.json), read on 2026-12-26. Google Play has served it since the same day ([record](homepage-hello-112-20261224.md)).

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| App Store | 1.1.2 | 2026-12-24 | Storefront release timestamp, the same in three markets | Landing; new record |
| Google Play | 1.1.2 | 2026-12-24 | Listing update date | Unchanged; its record joins the shared card |

- Both stores publish the same notes in each language, so the two records share one card and the structured data carries 1.1.2 again.
- Landing texts are unchanged.

Exact source changes to `src/data/apps.ts` are in [the delta layer](hello-ios112-source-deltas-20261226.json).

# Privacy policy: age range from the app store

From app version 1.1.3 the app checks the age range the store provides, only where the law requires it. The policy (ko, ja, en) now says what is checked, that nothing in the app changes with it, and what stays on the device. Effective 2026-12-26. It must be public before 1.1.3 is submitted to either store.
