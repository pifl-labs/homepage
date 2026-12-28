# KanaSprout 1.1.4 on the App Store, 2026-12-28

Evidence: [Apple Lookup](../../public/archive-hello-ios-114-20261228.json) for KR, JP and US, read at 16:04 KST. Google Play has 1.1.4 set to 100% in production (10:30 KST), but Play Console still showed it in review at 16:05 KST and the public listing shows 1.1.3 in KR, JP and US, so Android stays as it is.

| Store | Public version | Date (KST) | Basis | Homepage |
| --- | --- | --- | --- | --- |
| App Store | 1.1.4 | 2026-12-28 | Apple release time 2026-12-28T06:55:06Z | Landing version and date; new archive card |
| Google Play | 1.1.3 | 2026-12-26 | Public listing | Unchanged |

- The landing shows "iOS v1.1.4 · Android v1.1.3" and the structured data carries no shared version until both listings match.
- This version changes the restore message, the first language choice and the age range check. Lessons and screens are the same, so the landing texts and pictures stay. The privacy policy does not state a check interval and still holds.
- No new layout: the card and the version line are the same components as before, and only data changed.
- When Google Play shows 1.1.4: add its receipt and pair the two cards, since both stores publish the same notes.

Exact source changes to `src/data/apps.ts` are in [the delta layer](hello-ios114-source-deltas-20261228.json).
