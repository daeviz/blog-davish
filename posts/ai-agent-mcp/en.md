---
title: "AI agents read your servers through Davish (MCP), and how a disk went from 89% to 75%"
description: "Davish 1.18 lets Claude Code, Codex and Cursor look at your servers over MCP, read-only. How to turn it on, what an agent can see, and a session with one that found 8.5 GB of stuck Docker build cache."
date: 2026-12-24
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover-en.jpg
coverAlt: "AI agents read your servers; the disk of davi-server at 89% before and 75% after"
---

Davish 1.18 has a new page in Settings: **AI agents (MCP)**. Turn it on, tick some servers, and the agent you already use (Claude Code, Codex, Cursor…) can look at them through Davish. It can look, and it can't change anything.

On release day I added it to Claude Code, then asked the agent to check a VPS whose disk was 89% full. By the end it was at 75%. This post covers both: what the feature does, and how that session went.

> The server names in this post and its pictures (`davi-server`, `davish-api`, `NAS`) are made up. The numbers are real.

## What MCP in Davish does

MCP is a common way for an AI agent to call outside tools. Here the tool is the Davish open on your computer: the agent asks, Davish reads the server over the SSH connection it already has, and answers.

![Diagram: the AI agent calls Davish over MCP; Davish reads davi-server and davish-api, which are ticked, and not NAS, which is not](./how-it-works-en.svg)

The agent gets 11 tools, all read-only:

- **The machine:** the list of servers, an overview (CPU, memory, swap, load), processes, disks.
- **Services:** containers and their logs, systemd services and their journal.
- **The rest:** nginx sites, listening ports, cron.

The limits are built in:

- **Off by default.** You turn it on and tick each server yourself.
- A server must be **connected**, and Davish **unlocked**.
- No tool runs arbitrary commands, writes, reads files or uses sudo.
- Every command an agent causes is in the **command log**.
- Davish talks to no AI provider and opens no network port.

One thing to keep in mind: what the tools return goes to the AI provider your agent uses. Logs and process command lines can hold passwords or tokens, so tick only the servers you are comfortable with.

## Turn it on in a minute

1. Open **Settings → AI agents (MCP)** and allow AI agents on this computer.
2. Tick the servers an agent may read.
3. Copy the setup text for your agent.

![AI agents (MCP) settings in Davish, with davi-server and davish-api ticked and NAS not](./settings-mcp-en.jpg)

For Claude Code, that is one line starting with `claude mcp add davish`: press **Copy** and paste it into a terminal.

Two things that caught me out:

- That command only applies to **the folder you are in**. To have it in every project, add `-s user` right after `add`.
- The tools load in a **new session**. Reopen Claude Code after adding it.

## Cleaning up the disk

To be clear first: I had only just added it and had not opened a new session, so the agent **was not using Davish's MCP tools yet**. It ran commands over the SSH access already on my computer. Further down I compare which of its steps MCP can cover.

![The conversation in short: asking about the disk, doubting the answer, finding the stuck cache, down to 75% after the cleanup](./chat-en.jpg)

*The chat is shortened and translated from Vietnamese, with the server names changed.*

### The first answer was wrong

`davi-server` has a 58 GB disk, 89% used, with 6.5 GB left. The agent found a few old files that would win back a few percent at most, and concluded there was next to nothing to clean in Docker: `docker system df` showed 8 GB of build cache, with 0 B reclaimable.

That did not sound right to me. The machine used to sit at around 70%, the database could not have grown that fast, and the backups all go to a NAS. So I told it exactly that.

### The second look found it

The server already had a script that records disk use every 5 hours. The agent rebuilt the history from its log:

![Disk use from 25 November to 24 December: 73% rising to 81% in early December, a peak of 94% on 17 December, 90% on 24 December, and 75% after the cleanup](./disk-timeline-en.svg)

Then it matched every Docker layer against the images and containers that exist. **31 folders, 8.5 GB, belonged to none of them.** They were build cache from `npm ci` and `apt-get install` steps, created between 27 November and 23 December, which matches the jumps in the chart.

![Of 21.6 GB of Docker layers: images 12.1 GB, stuck build cache 8.5 GB, containers 1.0 GB](./docker-layers-en.svg)

Docker still marked that cache as in use, so the cleanup script kept running `prune` and freeing 0%. We have not proven why it got stuck. The likely cause is builds that failed or were cancelled halfway.

### The fix

The agent explained the fix and its risk, and waited for my yes before running it:

1. `systemctl restart docker`
2. `docker builder prune -af`

The result: **89% down to 75%, with 16 GB free.** All 18 containers kept running throughout, because Docker's `live-restore` was already on. Without it, restarting Docker stops your containers, so check first:

`docker info -f '{{.LiveRestoreEnabled}}'`

The agent then fixed the monitoring script too: if more than 1 GB of build cache is left after a cleanup, it now sends a warning instead of quietly reporting that it freed 0%.

## Which steps MCP can cover

Afterwards I had Davish's MCP tools called on that same server, and compared:

| Step | Through Davish's MCP |
|---|---|
| How full the disk is | Yes |
| Which containers are running | Yes |
| Which scripts run on a schedule | Yes, from cron |
| How long Docker has been up | Yes, from the service |
| Which folders are heavy, how big Docker's cache is | Not yet, needs SSH |
| Reading the script's own log file | No, MCP does not read files |
| Restarting Docker, clearing the cache, editing the script | No, on purpose |

I think that is the right line to draw. "Is the server all right?" is an everyday question, and an agent can now answer it without holding the power to run commands there. Deleting and restarting should still take a separate path, with a person saying yes.

## What I took from it

- **Don't stop at the first answer.** An agent reads numbers quickly, but you are the one who knows it used to be 70%.
- **Prune saying 0 B does not mean there is nothing to clean.** If the build cache is large and none of it is reclaimable, suspect stuck cache.
- **Record disk use over time.** Without that log, it would have been hard to tell when the growth began.

You need Davish 1.18 or later, from [davish.app](https://davish.app/). If you would like MCP to read something more, such as Docker's disk use, leave a comment below.
