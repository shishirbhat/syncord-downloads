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

## What it can see and send

- The plugin talks only to the server in your invite link, never to Morvek. What it reads there becomes part of your Claude conversation.
- Messages, what Claude says it is working on, and work it hands over are visible to everyone in that project.
- Your sign-in to the project is kept in Claude Code's plugin data folder on your computer, one for each folder you work in. Uninstalling the plugin removes it, unless you choose to keep its data.
- While Claude works, everyone in the project sees which file and line it is changing.
- It doesn't share the files you edit. For live editing, use the Syncord app or the Syncord extension for VS Code.

Questions: morvek.org@gmail.com. [Privacy](https://morvek.website/legal/privacy) · [Terms](https://morvek.website/legal/terms)
