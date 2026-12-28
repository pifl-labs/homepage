# Hanpok 1.3.3, 2026-12-25

Google Play serves 1.3.3 in KR, JP and US. Evidence: [the public listings](../../public/archive-hanpok-133-20261225.json), read at 12:30 KST on 2026-12-25. The app is on Google Play only.

| Version | Google Play date | Basis | Homepage |
| --- | --- | --- | --- |
| 1.3.3 | 2026-12-25 | Public listing update date, the same in KR, JP and US | Landing version and date; archive card |

- This version only fixes things: a letter stays when an app is picked but nothing is sent, reminders follow the local time, and a week emptied and written again arrives as a postcard. The landing texts and pictures of [1.3.0](homepage-hanpok-130-20261224.md) still hold and stay.
- The archive card says that reminders follow the local time once the app has been opened after the update; the store notes, quoted as published, leave that out.
- Privacy: no new permission, and nothing is sent to the company. One additional detail is stored on the phone: a scheduled reminder carries the phone's time zone (its offset, or after a change its name, such as America/Los_Angeles). The policy's row on scheduled reminders names their time, wording, postcard number and date, not the time zone. This change does not touch the policy; its new wording is a separate change that waits for the owner.

Exact source changes to `src/data/apps.ts` are in [the delta layer](gathering-hanpok133-source-deltas-20261225.json).
