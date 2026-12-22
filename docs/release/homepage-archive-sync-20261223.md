# Hanpok joins the site, December 23, 2026 (KST)

Hanpok (한 폭 / 一幅, slug `gathering-scroll`, called 모임 한 폭 / 集いの一幅 / Gathering Scroll until 1.1.0) now has a home card, a landing page in Korean, Japanese and English, and two archive records. It is on Google Play only.

It was kept off the site while its privacy policy covered iOS only. The Android policy went live on December 22, 2026, so the exclusion noted in [the December 9 sync](homepage-archive-sync-20261209.md) no longer applies.

| Version | Google Play date | Basis | Evidence |
| --- | --- | --- | --- |
| 1.1.0 | 2026-12-22 | Public listing update date, the same in KR, JP and US | [storefront check](../../public/archive-store-check-20261223.json) |
| 1.0.0 (build 5) | 2026-11-19 | Production release date shown in Play Console | [first-release receipt](../../public/archive-gathering-android-100-20261120.json) |

The three public listings were read on December 23 at 00:14 KST. They show 1.1.0, the new names, a free price, and no ads or in-app purchase label. Google Play does not show a build number, so the 1.1.0 record has none. The 1.0.0 listing showed November 16 as its update date; the record keeps that date separately.

The landing page uses the 1.1.0 store icon and the five store screenshots in each language. The 1080×2160 store images were scaled to 540 pixels wide, and their own background colour was extended at the top to fit the site's screenshot frame. The screens themselves are unchanged. File names carry the version because `/assets/*` is cached for a year.

The page says the art was prepared in advance. It makes no health or mood-tracking claim, and does not offer printing by post or an iPhone version. It says the postcard arrives in the app, and that a group picture holds 8 to 12 people depending on the style (`maxPeople` of each style in the app).

The headline breaks between its two sentences on this page only, and its Japanese phrases stay whole on phones. The shared landing template joins the lines of every other app's headline with a space, and that is unchanged.

Exact source changes to `src/data/apps.ts` and `src/components/AppLanding.astro` are recorded in [the delta layer](gathering-hanpok110-source-deltas-20261223.json).

Two shared archive details changed with it. The app picker now also shortens names at an em dash, which only the Japanese name 一幅 — 絵日記はがき uses. Japanese archive headings now break between phrases instead of inside words.
