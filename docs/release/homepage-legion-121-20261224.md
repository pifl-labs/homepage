# Spinfantry (물레 군단) 1.2.1, 2026-12-24

Google Play serves 1.2.1 in KR, JP and US. Evidence: [the public listings](legion-store-20261224.json), read at 08:45 KST. The homepage links Google Play only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.2.1 | 2026-12-23 | Public listing update date, the same in KR, JP and US | Landing version, date, texts and screenshots; browser demo link |

- Texts follow the public store descriptions. The game has been in Japanese since 1.0.8, so the sentences saying it is only in Korean and English are gone from the Japanese landing and support pages.
- The home card says roguelike defense and uses the store's word for the wheel (물레, 糸車), as the landing does.
- The eight landing screenshots in each language are the phone images on Google Play, in the store's order, scaled from 1080×1920 to 540×960. Each was compared with the image the public listing serves; the screens themselves are unchanged. File names carry the version because `/assets/*` is cached for a year. The first one is also the social card image.
- The button under the store badge opens the free browser demo in the page's language: `https://mohajing.com/spinfantry/{ko,en,ja}/`. The three pages answered 200 at 08:46 KST. Their own descriptions name Chapters 1–2, Today's Game and the Challenge.
- The archive already has the 1.2.0 and 1.2.1 cards ([#274](https://github.com/pifl-labs/homepage/pull/274)), so this change adds none.
- The privacy policy page is unchanged. Its Japanese summary still says the game is offered in Korean and English; correcting it belongs with a policy update.

Exact source changes to `src/data/apps.ts` and `src/components/AppLanding.astro` are in [the delta layer](legion-121-source-deltas-20261224.json).
