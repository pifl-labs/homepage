# KanaSprout 1.1.4 on Google Play, 2026-12-30

Both stores now serve 1.1.4. Evidence: [the Play receipt](../../public/archive-hello-android-114-20261230.json), read at 14:42 KST on 2026-12-30, and [Apple Lookup](../../public/archive-hello-ios-114-20261228.json) from December 28.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play | 1.1.4 (39) | 2026-12-30 | Play Console: available on Google Play, published Dec 30, 2:36 PM; the KR, JP and US listings show 1.1.4 | Landing version and date; archive record |
| App Store | 1.1.4 | 2026-12-28 | Unchanged | Unchanged |

- The listing shows December 28 because the release was submitted that day at 10:30 KST. It still served 1.1.3 that day at 16:53 KST, and Play Console showed the release in review at 16:05, so the archive uses the Play Console publication date and keeps the listing date separately.
- The release notes are identical on both stores in each language, so the two records share one archive card. Each keeps its own date and source.
- The landing shows one shared "v1.1.4" again, and the structured data carries it.
- No new layout: the shared card and the version line are the same components as for 1.1.3, and only data changed. Landing texts, pictures and the privacy policy still hold.

Exact source changes to `src/data/apps.ts` are in [the delta layer](hello-android114-source-deltas-20261230.json).
