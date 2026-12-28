# KanaSprout 1.1.3 on Google Play, 2026-12-26

Google Play serves 1.1.3 in KR, JP and US. Evidence: [the public listings](../../public/archive-hello-android-113-20261226.json), read at 17:28 KST on 2026-12-26. The App Store still serves 1.1.2; iOS 1.1.3 is waiting for review and is not shown anywhere on the site.

| Store | Version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| Google Play | 1.1.3 | 2026-12-26 | Public listing update date, the same in KR, JP and US; Play production release `completed` at 14:56 | Landing version and date; new archive card |
| App Store | 1.1.2 | 2026-12-24 | Unchanged | Unchanged |

- The landing shows "iOS v1.1.2 · Android v1.1.3" and the structured data carries no shared version until both stores match.
- This version adds a store age range check where the law requires it. Lessons and screens are the same, so the landing texts and pictures still hold and stay. The privacy policy already covers the check (pifl-labs/homepage#305).
- When iOS 1.1.3 goes public: add its receipt and pair the two cards, since both stores publish the same notes.

Exact source changes to `src/data/apps.ts` are in [the delta layer](hello-android113-source-deltas-20261226.json).
