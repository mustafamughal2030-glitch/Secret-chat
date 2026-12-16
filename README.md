# SECRET TALK — Friend invite-code chat

This version adds a 6-digit room code and live browser-to-browser messaging through Supabase Realtime Broadcast. It preserves the original interface.

## Important: one-time online setup

A code by itself cannot connect two devices without a shared online realtime server. This project uses Supabase (free tier is sufficient for testing).

1. Create a project at https://supabase.com/.
2. In the project dashboard, open **Project Settings → API** (or API Keys). Copy the **Project URL** and the **anon/public** or **publishable** key. Never use a `service_role` or secret key in the browser.
3. In Supabase, open **Project Settings → Realtime** and make sure Realtime is enabled. Public Broadcast channels must be allowed for this simple invite-code demo.
4. Publish this folder with GitHub Pages, or open `index.html` locally for testing.
5. On both your device and your friend's device, open the same website, click **Connect with a friend**, enter the same Project URL and public key, then save settings.
6. You click **Create my code** and send the 6-digit code to your friend. Your friend enters it and clicks **Join room**.

## Current limits — please read

- Messages are live only while both people are connected to the room. This starter version does not store messages on a server for offline delivery; each browser stores its own local chat history.
- The room code is a shared secret, not a user account or strong authentication. Anyone who gets the code may join. Do not share sensitive information.
- This is **not end-to-end encrypted**. Do not describe it as E2EE or use it for highly private conversations.
- For a production WhatsApp-like app, add authenticated accounts, database-backed message history, strict authorization/RLS, abuse controls, and a reviewed E2EE protocol.

## Run locally

Open `index.html` in a modern browser. Internet access is required for the Supabase JavaScript library and Realtime connection.
