# Hanpok 1.3.4, 2026-12-28

Google Play serves 1.3.4 in KR, JP and US. Evidence: [the public listings](../../public/archive-hanpok-134-20261228.json), read at 12:11 KST on 2026-12-28. On the App Store the app is in review, not public, so the landing stays Android only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.3.4 | 2026-12-28 | Public listing update date, the same in KR, JP and US | Landing version and date, pictures; archive card |

- What changed: after the first screen appears, Hanpok checks once per launch whether local law calls for asking the store for the user's age range; no screen or feature depends on the answer. The wine in the Chaekgado style is no longer offered, and days that have it keep it.
- Pictures: the postcard, the nine styles, the letter (postcard-134, worlds-134, letter-134) replace the 1.3.0 ones: the old styles and letter showed the wine or a line about it, and the postcard's front is of the same week as the new letter. They are made the same way as [the 1.1.0 set](homepage-archive-sync-20261223.md). The other pictures and all landing texts of [1.3.0](homepage-hanpok-130-20261224.md) still hold.
- Privacy: the policy named the age range before this version was public ([#324](https://github.com/pifl-labs/homepage/pull/324)); this change does not touch it. The result is kept on the phone and is not sent to the company.
- Two light points left from 1.3.3 are closed here: its note now says that nothing is sent to the company instead of "nothing leaves the phone", and the evidence test checks the address and name of each listing, the first version's included, and that no two versions carry the same notes. The home page test reads the Hanpok card itself.

Exact source changes to `src/data/apps.ts` are in [the delta layer](gathering-hanpok134-source-deltas-20261228.json).
