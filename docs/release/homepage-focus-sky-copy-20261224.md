# Focus and Skylayer landing copy, 2026-12-24

The version lines were updated in #283. This change brings the landing texts up to those versions in Korean, Japanese and English.

| App | Change | Basis |
| --- | --- | --- |
| Focus | Treasure rule corrected in the lede: one per 25 minutes of completed focus, not one per session | App 1.3.0 gives a treasure per 25 completed minutes and carries the rest over, so a five-minute session earns none by itself |
| Focus | The "motivation" card now covers ship growth and steering, and keeps treasure and islands. "Achievements" became "medals", the word the app uses | [Public 1.3.0 notes](../../public/archive-store-check-20261224.json) for the ship; app strings for the medals |
| Skylayer | New card for the small plane, labelled Android 1.2.0 | Public Google Play 1.2.0 notes; iOS is on 1.1.5, which does not have it |

- When Skylayer 1.2.0 reaches the App Store, the Android label must go. `tests/focus-sky-copy-20261224.test.mjs` fails until it does.
- The treasure caption in `shots` has the same correction, but the Focus page shows the submitted store screens instead, so visitors do not see that text.
- No screenshots change. The existing Focus pictures are from earlier versions and are not presented as 1.3.0.

Exact source changes to `src/data/apps.ts` are in [the delta layer](focus-sky-copy-source-deltas-20261224.json).
