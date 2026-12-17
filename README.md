# SECRET TALK — Admin-only build

## How to use
1. Extract the ZIP.
2. Open `secret-talk-no-supabase/index.html` in a modern browser, or host the folder on a static HTTPS website.
3. Admin enters a display name (optional), enters the admin password `Mughal..`, unlocks Admin, then selects **Create Chat**.
4. Share the generated six-digit room code with the friend.
5. Friend enters their name and the six-digit code, then selects **Join Live Chat**.

## Chat history
Messages are saved in browser `localStorage` on each participant's own device, per room code. The most recent 500 messages are retained on that device and reappear when the same browser joins that room again. This is local-only storage: it does not synchronize history between devices, and clearing browser site data deletes that local history.

## Technical and security notes
- Supabase is not included.
- PeerJS is used for peer discovery/signaling; an internet connection is required.
- Both participants must be online at the same time to exchange live messages.
- The admin password is embedded in the front-end JavaScript, so this is a convenience gate, not secure server-side admin authentication. Anyone who can inspect the source can discover it.
- This build does not provide audited end-to-end encryption or server-backed message backups. Do not use it for sensitive information.
