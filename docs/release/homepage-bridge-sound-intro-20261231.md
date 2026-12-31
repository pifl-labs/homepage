# Korean Bridge introduction names the sound effects, 2026-12-31

The introduction speaks for both stores, so [the 1.2.4 note for Google Play](homepage-bridge-124-android-20261227.md) held this sentence back until iOS 1.2.4 was public. The App Store has served 1.2.4 since 2026-12-29 14:56 KST; the version, date, structured data and shared archive card were already updated on 2026-12-30 ([evidence](../../public/archive-company-audit-20261230.json)).

- Changed: one sentence at the end of the audio card (`fa-volume-high`) of `pipi-bridge` in ko, ja and en. Nothing else on the page. Source delta: [bridge-sound-intro-source-deltas-20261231.json](bridge-sound-intro-source-deltas-20261231.json).
- Basis in the released app (pipi_bridge 19ea76e): all 16 games in the Play tab have sound effects of at most 0.84 s; an effect does not start while the Korean voice plays, and a voice that starts stops a ringing effect.
- Left out on purpose: "no sound after a wrong answer" (Echo Drums replays its pattern), "the app is silent with sound off" (Android keeps its own touch clicks), and the store age check, which is a legal duty in some regions and not a feature.
