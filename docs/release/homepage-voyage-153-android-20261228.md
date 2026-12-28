# Hangul Voyage 1.5.3 on Google Play, 2026-12-28

Google Play serves 1.5.3 (41) in KR, JP and US. Evidence: [the Play receipt](../../public/archive-voyage-android-153-20261228.json), read at 10:20 KST. The App Store still serves 1.5.2, so nothing about iOS changes.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play | 1.5.3 (41) | 2026-12-28 | Play Console production release published; public listings show 1.5.3 and "Dec 28, 2026" | Landing version and date; new archive card |
| App Store | 1.5.2 | 2026-12-25 | Unchanged | Unchanged |

- The landing shows "iOS v1.5.2 · Android v1.5.3", and the structured data carries no shared version until both stores match.
- 1.5.3 adds an age range check where the law requires it. Puzzles, screens and listing pictures are the same, so the landing texts and pictures stay. The privacy policy already covers the check (pifl-labs/homepage#316).
- The card adds one sentence from the policy: the limit may not apply on devices that do not support age checks. It is recorded under `cardClarification`, apart from the quoted notes.
- When iOS 1.5.3 goes public: add its receipt and pair the two cards. Both stores publish the same notes.

Exact source changes to `src/data/apps.ts` are in [the delta layer](voyage-android153-source-deltas-20261228.json).
