# Syncord
Use a team invitation to join a live project, see teammates and reservations, exchange messages and coordinate changes. Requires a desktop host with Node.js 18+ and a reachable Syncord project. Launch from the project folder. The local server starts with Node. Use a distinct working directory for each project. Check the project name before sharing anything.
The invite goes to the team host. Remote connections require HTTPS. The plugin stores session data under ~/.syncord/desktop-plugin keyed by working directory. Remove the corresponding session file to forget a login and ask the host to revoke access. Project messages, filenames, file contents and task data may enter the conversation. Direct edits change the shared workspace immediately. Hosts control retention. File activity reporting uses Git and shares paths and line numbers.
Support morvek.org@gmail.com · https://morvek.website/legal/privacy · https://morvek.website/legal/terms

## Install from GitHub
Use a Codex CLI with plugin support, Git and Node.js 18+. In Terminal run

```sh
codex plugin marketplace add shishirbhat/syncord-downloads
codex plugin add syncord@syncord
```

Restart Codex in your project folder, then ask it to join Syncord with your private invite. Ask who is working in the project to verify the connection. Never put an invite in the repository. The plugin itself needs no API key. Normal Codex usage limits still apply.
