# Syncord
Use a team invitation to join a live project, see teammates and reservations, exchange messages and coordinate changes. Requires a desktop host with Node.js 18+ and a reachable Syncord project. The local server starts with Node. In Codex it remembers one project at a time: joining another one replaces it. Check the project name before sharing anything.
The invite goes to the team host. Remote connections require HTTPS. The plugin stores session data under ~/.syncord/desktop-plugin. Remove the file there to forget a login and ask the host to revoke access. Project messages, filenames, file contents and task data may enter the conversation. Direct edits change the shared workspace immediately. Hosts control retention. File activity reporting uses Git and shares paths and line numbers.
Support morvek.org@gmail.com · https://morvek.website/legal/privacy · https://morvek.website/legal/terms

## Install from GitHub
Use a Codex CLI with plugin support, Git and Node.js 18+. In Terminal run

```sh
codex plugin marketplace add shishirbhat/syncord-downloads
codex plugin add syncord@syncord
```

Restart Codex. In your copy of the project's repository, ask it to join Syncord: it finds the teammate who has the project open and lets teammates join live, and is let in if your Git sign-in can push there. Otherwise give it a private invite, once. After that it comes back by itself until the host removes it. Ask who is working in the project to verify the connection. Never put an invite in the repository. The plugin itself needs no API key. Normal Codex usage limits still apply.

## Optional usage reporting

**Not switched on yet: this version sends no reports.** Once it is, it stays off by default. Under **Help → Usage privacy** in Syncord Desktop on the same computer, choose
the plugin to enable or disable reporting. A successful edit, message, assignment or task update
can send Morvek a random profile ID shared across opted-in installed clients and the plugin type.
The collector keeps one activity record per UTC day for 35 days. It receives no prompts, code,
credentials or project information in the report. Polling, joining and opening files do not count.
If you run the plugin without the desktop app, leave reporting off or remove the
`~/.syncord/usage/codex.enabled` file to revoke an earlier opt-in.
