# Dialogos 1.1.4 homepage sync, 2026-12-15

Dialogos 1.1.4 is public on both stores. The archive already carried it (cards `dialogos-ios-114-20261212` and `dialogos-android-114-20261213`, shared as `dialogos-shared-1.1.4`, both dated Dec 11); this sync brings the app page in line.

| Platform | Public version | Evidence | Release day |
| --- | --- | --- | --- |
| iOS | 1.1.4 (24) | Apple lookup KR, JP, US: `currentVersionReleaseDate` 2026-12-11T14:36:16Z; App Store Connect version `READY_FOR_DISTRIBUTION` | Dec 11 (KST) |
| Android | 1.1.4 (24) | Play Console production: available on Google Play, published 2026-12-11 08:01 KST; public listings KR, JP, US show 1.1.4, updated Dec 11 | Dec 11 |

Receipts: [Android Play production](../../public/archive-dialogos-android-114-20261215.json) · [App Store listing media](dialogos-114-listing-media-20261215.json).

What changed on the site:

- App page release line: Android moves from 1.1.3 (Dec 9) to 1.1.4 (Dec 11), so both platforms now share one `v1.1.4` label. Source delta: [dialogos-android114-source-deltas-20261215.json](dialogos-android114-source-deltas-20261215.json).
- “Screens submitted to the store”: the record moves from 1.1.1 (21), still marked under review, to the public 1.1.4 (24) listing. App Store Connect shows that the 1.1.4 en-US iPhone 6.9" listing carries the same four images as the 1.1.1 set (each `sourceFileChecksum` equals the md5 in the 1.1.1 receipt), so the WebP files stay; only the version, the review notice and the asset URLs change.
- A one-line note under the listing images says they are still the 1.1.1 screens, so the 1.1.4 message box (▶ Keep listening) is not shown (shown only while the record is 1.1.4 (24); source delta in the same file).
- The home page's store-observation range now ends on Dec 15 (this receipt).
- App description: unchanged. Keep listening (▶) is a control inside a conversation and does not change what the app is; the archive card already describes it.

Archive cards and their dates are unchanged. The Android card keeps its `play-updated` basis; the Play Console production date checked here is the same day.

## Follow-up the same day: Android card basis

The archive card `dialogos-android-114-20261213` now rests on the Play Console production receipt (`public/archive-dialogos-android-114-20261215.json`) instead of the Dec 13 listing check: source `play-console`, publication basis `play-console-published` (2026-12-11, published 08:01 KST), build 24, checked Dec 15. The date is unchanged; the Dec 13 listing date stays as `storeUpdated`. `public/archive-evidence.json` is regenerated from the data, so its `checkedAt` moves to Dec 15.
