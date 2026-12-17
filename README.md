# SECRET TALK — No Supabase version

## What changed
- Removed Supabase completely (no Supabase SDK, URL, key, or setup fields).
- First screen asks for a display name and offers **Create Chat** / **Join Chat**.
- Create Chat generates a 6-digit code.
- Your friend enters that code in Join Chat.
- Messages are sent live peer-to-peer using WebRTC through PeerJS.

## Run
Open `index.html` in a modern browser, or publish the folder using GitHub Pages. Both devices need internet access.

## Important limitations
- The app uses the public PeerJS signaling service to help the two browsers establish a WebRTC connection. There is no Supabase and no database/server owned by you in this version.
- Both users must be online at the same time. Messages are not stored for offline delivery and chat history is not persisted.
- The 6-digit code is a room identifier, not strong authentication. Anyone who obtains it may attempt to join. Use a fresh code for each chat and do not share it publicly.
- WebRTC encrypts data in transit, but this simple starter app has not implemented a separately audited end-to-end encryption identity/key verification system. Do not treat it as a production-grade private messenger.
- The free public signaling service is not guaranteed to be always available. For a production app, host your own signaling service and add robust room authorization, rate limits, and verified E2EE.



## Admin-only chat creation update

- Friends join with their name and the 6-digit code supplied by the admin.
- The Create Chat button is hidden until the admin password is accepted.
- Admin password currently configured in `index.html`: `Mughal..`.
- Supabase is not used. PeerJS is still used for peer discovery/signaling; an internet connection is required.

**Security note:** This is a front-end-only password gate. Anyone with access to the website source can inspect the password. For real admin-only access, move password verification and room creation to a server you control. Chat content travels peer-to-peer through PeerJS after connection; this build does not implement audited end-to-end encryption.


## WhatsApp-style update
Chat UI and features now follow WhatsApp: green header, bubbles with tails, day separators, ticks (sent ✓, delivered ✓✓, read blue ✓✓), typing indicator, online/offline status, reply, emoji reactions, delete for me / for everyone, emoji picker, photo sharing, voice notes, dark mode, and chat history saved on the device. Fixed: the 6-digit code check in Join Chat never matched before. Create Chat now asks for the admin password (set `ADMIN_PASS` at the top of the script).

## Offline sending
Messages sent while the friend is offline stay with one tick (✓) and are delivered automatically when both are online again. The chat and login are remembered on the device, so reopening the page resumes the chat. Delivered shows ✓✓ and read shows blue ✓✓.
