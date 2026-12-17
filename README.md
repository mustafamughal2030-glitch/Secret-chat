# Secret Talk

WhatsApp-style private chat for two. No server, no database: browsers connect directly (PeerJS).

## How to use
Both people open the page, type their name and the **same chat code**, then tap Open chat. Whoever opens first hosts; the other connects automatically. No admin password.

## Features
Ticks (sent, delivered, read), typing, last seen, reply, reactions, delete, photos, voice notes, emoji, themes (WhatsApp-style theme picker), offline queue, chat saved on device.

## Version
Change `VERSION` at the top of the script in `index.html` when you upgrade. It shows on the start screen and in the chat.

## 2.1
Fixed: old chat was wiped when reopening. History is now loaded before anything can save, saved safely when storage is full, and re-synced from the friend on every connect.
