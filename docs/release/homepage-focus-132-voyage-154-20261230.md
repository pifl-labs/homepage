# Pomodoro at Sea 1.3.2 and Hangul Voyage 1.5.4 on both stores, 2026-12-30

Both apps are public on the App Store and Google Play in KR, JP and US, read at 16:26 KST. Evidence: [Focus 1.3.2](../../public/archive-focus-132-20261230.json), [Focus 1.3.1](../../public/archive-focus-131-20261230.json), [Voyage 1.5.4](../../public/archive-voyage-154-20261230.json) and [Voyage 1.5.3 on the App Store](../../public/archive-voyage-ios-153-20261230.json).

| App | Version | App Store (KST) | Google Play (KST) | Homepage |
| --- | --- | --- | --- | --- |
| Pomodoro at Sea (`pipi-focus`) | 1.3.2 (64) | 2026-12-30 04:15 | 2026-12-29 23:39 | Landing versions and dates; new archive card |
| Pomodoro at Sea | 1.3.1 (63) | 2026-12-27 10:10 | 2026-12-26 22:03 | New archive card (this version was not recorded while it was live) |
| Hangul Voyage (`pipi-word-voyage`) | 1.5.4 (42) | 2026-12-30 15:29 | 2026-12-30 08:54 | Landing versions and dates; new archive card |
| Hangul Voyage | 1.5.3 (41) | 2026-12-28 15:49 | 2026-12-28 | App Store record added to the existing card |

- Basis: Apple Lookup for the current App Store versions, the version history on the App Store pages for the replaced ones, Play Console production releases for Google Play days, and the public Google Play listings for the current versions.
- Each version is one card. The notes match on both stores in every language; Focus 1.3.1 differs only in the names of each system's accessibility features.
- Focus 1.3.1 on Google Play has no public listing of its own any more, so that record names no region. Its card adds one sentence from the privacy policy (devices that do not support age checks), kept apart under `cardClarification`.
- Focus now shows its App Store day in Korean time, like most other app pages, the home cards and the archive. It used the UTC day before, which would have read December 29.
- Landing texts, pictures and the privacy policies are not changed: both updates only change how ad choices are handled. The Voyage screenshots stay labelled 1.5.2 (40), the version they were made for.

Exact source changes to `src/data/apps.ts` are in [the delta layer](focus-voyage-source-deltas-20261230.json).

## Deployment

Merged as `51327d6` (pifl-labs/homepage#343). The first production build stopped after about five minutes, while the same files had built as the pull request preview and recent builds took under a minute. This note starts a new production build of the same site files.
