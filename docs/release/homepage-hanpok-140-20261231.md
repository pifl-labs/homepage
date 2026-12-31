# Hanpok 1.4.0, 2026-12-31

Google Play serves 1.4.0 in KR, JP and US. Evidence: [the public listings](../../public/archive-hanpok-140-20261231.json), read at 10:02 KST on 2026-12-31. On the App Store the app is waiting for review, not public, so the landing stays Android only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.4.0 | 2026-12-31 | Public listing update date, the same in KR, JP and US | Landing version and date, one new picture, texts; archive card |

- What changed: in three of the nine styles the day's thing can be made by hand. Paper-cut snips a folded sheet, Kamon turns one petal into a crest, the blue tiles take a pot that is painted and fired. A gathering guest can have one, too.
- Picture: `handmade-140` is new, in third place. It was prepared for the 1.4.0 Google Play listing (the listing itself still showed the 1.3.4 pictures when this was written) and made the same way as [the 1.1.0 set](homepage-archive-sync-20261223.md). The other six still show what 1.4.0 shows and stay.
- Texts: the intro says that a piece can be made by hand in three of the nine styles. The English page says "your records" and no longer "everything" of what one file carries to a new phone: unfinished gatherings and unused pieces stay behind. "The art was prepared in advance; nothing is generated on your phone" was true while there was nothing to draw; it now speaks of the built-in art and of AI, as the app's own About screen does.
- Privacy: the policy named hand-made pieces before this version was public ([#345](https://github.com/pifl-labs/homepage/pull/345)); this change does not touch it.
- Two light points left from 1.3.4 are closed here: its note now says that the age check runs once per launch and that the store may prompt only where required, and the evidence test looks for the age range in the notes of every version, the first included, in all three languages.

Exact source changes to `src/data/apps.ts` are in [the delta layer](gathering-hanpok140-source-deltas-20261231.json).
