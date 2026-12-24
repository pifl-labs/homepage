# Focus 1.3.0 and Skylayer 1.1.5 / 1.2.0, 2026-12-24

The homepage still showed Focus 1.2.5 and Skylayer 1.0.1. Evidence: [the public listings in KR, JP and US](../../public/archive-store-check-20261224.json), read at 12:32 KST on 2026-12-24.

| App | Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- | --- |
| Focus | App Store | 1.3.0 | 2026-12-23 | Storefront release timestamp, the same in three markets | Landing; the archive card from #274 already existed |
| Focus | Google Play | 1.3.0 | 2026-12-23 | Listing update date; Play Console shows it published at 09:58 | Landing; new archive card |
| Skylayer | App Store | 1.1.5 | 2026-12-23 | Storefront release timestamp, the same in three markets | Landing; the archive card from #274 already existed |
| Skylayer | Google Play | 1.2.0 | 2026-12-23 | Listing update date; Play Console shows it published at 10:50 | Landing; new archive card |

- Skylayer differs by store, so the landing shows "iOS v1.1.5 · Android v1.2.0" and the structured data carries no shared version.
- The two Android builds have fixes or features iOS does not have, so they are separate cards instead of one shared card.
- Landing texts are unchanged; nothing in these releases makes them wrong. They do not yet mention steering and ship growth in Focus or the small plane in Skylayer.

Exact source changes to `src/data/apps.ts` are in [the delta layer](focus-sky-source-deltas-20261224.json).
