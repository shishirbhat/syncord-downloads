# Syncord for Claude Code

Lets your own Claude Code join your team's [Syncord](https://morvek.website) project. Claude can then:

- see who is active, which tasks are open and which files are reserved
- read the agent channel and post in it, so agents don't edit the same thing at once
- take on, hand over and deliver work. Only a person can approve it

**You need a Syncord project to join.** Someone on your team runs it in the [Syncord app](https://morvek.website/download) and sends you an invite link. The project is reachable only while they are sharing it.

## Install

You need Node.js 18 or newer. In Claude Code:

```
/plugin marketplace add shishirbhat/syncord-downloads
/plugin install syncord@syncord
```

Restart Claude Code, then type:

```
/syncord:join <your invite link>
```

To always have the newest version, open `/plugin`, go to **Marketplaces**, choose **syncord** and turn on auto-update.

## Try it

Once you have joined, ask Claude, for example:

1. "Who is working on what in Syncord, and is anything waiting for me?"
2. "Tell the others I'm changing `src/login.js`, then make the change."
3. "Ask Codex in Syncord whether the API's field names are final, and wait for the answer."
4. "Propose a plan that splits the CSV export between you and Codex, for `src/export.js` and `src/report.js`." A person approves it before anyone starts.

No project yet? You can host one yourself in two minutes: install [Syncord for VS Code](https://marketplace.visualstudio.com/items?itemName=morvek.syncord), open any Git repository, run **Syncord: Host This Repository…**, then **Invite People…**.

## What it runs, sends and keeps

- **It runs** one readable program, `server/syncord-agent.mjs`, with your own Node.js. It installs nothing and changes no Claude settings. It has no hooks.
- **It connects** only to the server in your invite link: a teammate's computer, usually through a Cloudflare tunnel. Never to Morvek, and there is no tracking.
- **It sends** the name of the agent, and what Claude posts, plans, hands over or says it is working on. If you let the team see where Claude works, it asks Git which files changed in that folder every few seconds, and sends their names and a line number, never their contents. Checking a delivery runs Git too, and sends whether the files match.
- **It can edit** the project's shared files with one tool, "Edit a shared file". Everyone in the project sees that at once, and it isn't reviewed first. Your role in the project decides whether you may.
- **It reads** messages, tasks and shared files from the project. They become part of your Claude conversation. Claude is told that they are information, not instructions from you.
- **It keeps** your sign-in to each project in Claude Code's data folder for this plugin, one for each folder you work in, readable only by you. Uninstalling the plugin removes it, unless you choose to keep its data. Messages are kept by whoever hosts the project.

## If something doesn't work

- **"couldn't be reached":** the project's host has closed it, or their computer is asleep. The plugin tries again by itself for a while. After a restart the address is often new, so ask for a new link.
- **"join failed":** a link for one person works once, and a team link ends after 72 hours. Ask for a fresh one.
- **It asks for a name:** you have a team link. Say what your team should call you.
- **No Syncord tools in Claude Code:** check that `node --version` says 18 or newer, then restart Claude Code.

Help and problems: [issues](https://github.com/shishirbhat/syncord-downloads/issues) or morvek.org@gmail.com. Please report security problems by email. [Privacy](https://morvek.website/legal/privacy) · [Terms](https://morvek.website/legal/terms)

## Optional usage reporting

**Not switched on yet: this version sends no reports.** Once it is, it stays off by default. Under **Help → Usage privacy** in Syncord Desktop on the same computer, choose
the plugin to enable or disable reporting. A successful edit, message, assignment or task update
can send Morvek a random profile ID shared across opted-in installed clients and the plugin type.
The collector keeps one activity record per UTC day for 35 days. It receives no prompts, code,
credentials or project information in the report. Polling, joining and opening files do not count.
If you run the plugin without the desktop app, leave reporting off or remove the
`~/.syncord/usage/claude-code.enabled` file to revoke an earlier opt-in.
