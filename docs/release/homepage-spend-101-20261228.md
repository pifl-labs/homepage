# Spending Log (pipi-spend) 1.0.1, 2026-12-28

Google Play serves 1.0.1 in KR, JP and US. Evidence: [the public listings](../../public/archive-spend-android-101-20261228.json), read at 14:05 KST on 2026-12-28. The App Store has no public version, so the landing stays Android only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.0.1 | 2026-12-28 | Public listing update date, the same in KR, JP and US. Submitted at 11:39 KST and public at 14:05 KST the same day, so it was published on this date | Landing version and date; archive card |

- What changed: fixes to pasted amounts, double saves, recurring payment days, backup restore, undo and the Pro purchase check, plus the store's age range check where the law asks for it. No new feature, so the landing texts stay.
- Recurring payment days: the store notes, quoted as published, say that changing the day no longer skips a month. The app keeps a record that is still due that month, however often the day changes; a day that has already passed starts next month. The archive card says the narrower thing.
- Privacy: the policy named the age range before this version was public ([#316](https://github.com/pifl-labs/homepage/pull/316)); this change does not touch it.
- Not on the page: this version is the app's first update, and 1.0.0 keeps its own archive record.

Exact source changes to `src/data/apps.ts` are in [the delta layer](spend-android101-source-deltas-20261228.json).
