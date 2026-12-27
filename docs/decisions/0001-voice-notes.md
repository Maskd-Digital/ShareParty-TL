# Voice notes and moderation

Decided 27 December 2026. The client confirmed audio messages.

- **One message per family per toy, voice or written.** It fits the one-time message pass.
- **Staff type the transcript** while reviewing, and a voice note can't be approved without one (checked in the app and in the database). No outside service hears the recordings.
- **Recordings live in a private Supabase Storage bucket** (`voice-notes`). The public link checks approval on every play, then redirects to a signed link that lasts 10 minutes. After a takedown, a link already opened can work for up to 10 more minutes.
- **MP4 first, WebM otherwise.** Every phone plays MP4; older iPhones may not play WebM. We don't convert recordings, so when one won't play, the page shows the transcript.
- **Staff are rows in `staff_members`**, checked on every staff read and action, so removing someone works at once.
- **Vitest 4**, not 5: version 5 needs Node 22, and the project supports 20.9.

Still open: how long recordings are kept (rejected ones included), and a privacy review of the consent line for children's voices.
