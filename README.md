# Secret Talk

Private chat for two (PeerJS, no server). Web page + Android APK, both built by GitHub.

- Page: https://USERNAME.github.io/REPO/
- APK:  https://github.com/USERNAME/REPO/releases/latest/download/SecretTalk.apk

## Update
Replace `index.html` (change `VERSION` at the top of the script), commit. GitHub rebuilds the page in 1-2 minutes. The APK and installed web-apps load the page, so they update the next time they are opened with internet. No reinstall needed.

## Phone <-> PC on different networks (TURN)
Chat between two different networks (e.g. mobile data and home wifi) often needs a TURN relay. Sign up free at https://www.metered.ca/tools/openrelay/ , then paste your credentials URL into `TURN_API` (or the server list into `TURN_STATIC`) at the top of the script in `index.html`, bump `VERSION`, commit.
