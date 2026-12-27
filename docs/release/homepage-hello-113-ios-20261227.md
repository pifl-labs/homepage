# KanaSprout 1.1.3 on the App Store, 2026-12-27

Both stores now serve 1.1.3. Evidence: [Apple Lookup](../../public/archive-hello-ios-113-20261227.json) for KR, JP and US, read at 23:17 KST on 2026-12-27, and [the Google Play listings](../../public/archive-hello-android-113-20261226.json) from the day before.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| App Store | 1.1.3 | 2026-12-27 | Apple release time 2026-12-26T21:48:30Z, the same in KR, JP and US | Landing version and date; archive record |
| Google Play | 1.1.3 | 2026-12-26 | Unchanged | Unchanged |

- The release notes are identical on both stores in each language, so the two records share one archive card. Each keeps its own date and source.
- The landing shows one shared "v1.1.3" again, and the structured data carries it.
- No new layout: the shared card and the version line are the same components as for 1.1.2, and only data changed. The card text was checked on screen for #312 (KO at 1024, JA at 375, EN at 375); dark/light and 200% text were not repeated for that reason.
- Lessons and screens are the same as in 1.1.2, so the landing texts and pictures stay. The privacy policy already covers the age range check (pifl-labs/homepage#305).

Exact source changes to `src/data/apps.ts` are in [the delta layer](hello-ios113-source-deltas-20261227.json).
