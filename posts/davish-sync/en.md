---
title: "Sync in Davish: optional, end-to-end encrypted, and davish.app now has its own server"
description: "Sync keeps the same servers, settings and saved commands on all your computers. It is entirely optional, the server cannot read what it stores, and this is how it is kept safe."
date: 2026-12-16
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover-en.jpg
coverAlt: "Two computers joined through a padlock: sync between your computers, end-to-end encrypted"
---

Davish has been **local-first** from the start: every server, setting and saved command lives on your computer, and the app is complete without any account. That does not change.

What is new: if you use Davish on more than one computer, there is now a way to keep **the same servers, the same settings and the same saved commands** on all of them, without exporting a file and copying it across. That is sync. This post covers what it does, what it does not do, and why Davish's server cannot read your data.

## Sync is optional

First, to be clear:

- **You do not need an account to use Davish.** If you never sign in, nothing changes: the app sends no request to the sync server and reads nothing from the keychain for sync.
- **An account only keeps your computers alike.** It unlocks no feature and is not needed to connect to a server.
- **A switch turns every account feature off** in the app.
- To take your setup to another computer without an account, **File → Export setup to an encrypted file…** (a `.davish` file) is still there, as before.

![The davish.app sign-in page, saying an account is optional](./sign-in-en.jpg)

## What syncs, and what never does

**Syncs**, one item at a time, never whole files:

- **Servers**: name, address, user, group, tags, jump hosts, proxy command.
- **Some appearance settings**, from an allowlist. A setting nobody has marked as "syncs" goes nowhere.
- **Saved commands.**

**Never leaves your computer:**

- Passwords, SSH key passphrases, private keys. A server that logs in with a password asks for it again on the new computer.
- Host key fingerprints. A changed host key is always a red warning; synced data is never taken as proof that a key is right.
- The settings that guard the app: the app lock, the sudo prompt, updates.

And what arrives from another computer is not trusted blindly either:

- **A saved command that arrives by sync never runs by itself**, only when you press run.
- **A proxy command that arrives by sync needs your confirmation** the first time you connect, as with an import.
- **Deletions are limited**: one sync cannot wipe everything, replaced copies are kept, and there is Undo.
- The app shows you **exactly what it will send** before it does.

## Security: the server only holds blobs it cannot read

Sync is **end-to-end encrypted**: your data is locked on your computer before it is sent, and can only be opened on your computers.

- **The sync passphrase is not your login password.** The login password gets you into the account, and you can reset it by e-mail. The passphrase opens your data, and **is never sent to the server**.
- **Secret Key**: when you first turn sync on, the app makes a random 128-bit key and keeps it in each computer's keychain; it is never sent to the server either. The key that opens your data needs **both the passphrase and the Secret Key** (Argon2id, then HKDF). So even someone holding a copy of the server's database cannot sit and guess your passphrase: they would also have to guess 128 random bits.
- **Each item is encrypted on its own** with XChaCha20-Poly1305. The item's type, the host name and every field are inside the encrypted part. The server sees only a random id, a size (rounded up to buckets so it says little), a version number and timestamps.
- **No silent edits.** An item that is changed, or moved to another id, version or account, fails to open, and the app skips it instead of overwriting your data.
- **No key swaps.** Each computer remembers the key it has checked. If the server, or someone who took over the account, offers a different key without proof signed by the old one, every linked computer stops syncing and writes and sends nothing.

Two things to keep safe, printed or offline, are in the **Emergency Kit** shown once when you turn sync on: the **Secret Key** and the **recovery key**.

> If you lose both the passphrase and the recovery key, Davish **cannot recover** your synced data. That is the price of a server that reads nothing. Your original data stays on your computers.

A few more layers on the account side:

- **When a new computer signs in, your other computers are told**, and it shows in the list of devices. If you do not recognise it, sign it out from another computer, then change the keys so that it cannot read anything written after that.
- **Two-step verification** with an authenticator app (Google Authenticator, 1Password, Authy…) for signing in on the web. No SMS, no codes by e-mail. You get 10 recovery codes, each usable once.
- A computer that has been stolen keeps what it already downloaded. Changing the keys protects only what is written **after** that. The app says so, and promises no more.

## davish.app now has its own server

To make sync possible, davish.app is no longer only a static site. Behind it is `api.davish.app`, a server of its own running PostgreSQL, backed up every day. What runs on it:

- **Accounts**: sign up with e-mail, or continue with GitHub. Passwords are hashed with Argon2id. Two-step verification, a list of devices, a download of your account data, and account deletion.
- **A public profile**, if you want one: `davish.app/u/<name>`, with a picture, a few lines about you and your links. Private by default. A public profile never shows your e-mail, your devices or anything synced.

![A public profile on davish.app](./profile-en.jpg)

- **Comments** under every blog post, every changelog version and every docs page: one level of replies, edit, delete, report. A comment reported by three accounts is hidden until it is reviewed.

![The comments under a blog post](./comments-en.jpg)

- **A blog written on GitHub**: anyone can write a post for this blog, right in an issue of [daeviz/blog-davish](https://github.com/daeviz/blog-davish), dragging pictures in as usual. A post is reviewed before it is published, and shows on its author's profile.

What the server knows about you: your e-mail, how many devices you have and their names, how many items you sync and when you sync. It does not know the content of any server, setting or command. Logs keep no request bodies, tokens or passwords, and no full IP addresses.

## When you can use it

The core of sync is done and being tested before it opens. It comes in the next beta, under **Settings → Account**: sign in, confirm in the browser where you are already signed in to davish.app, choose a passphrase, keep the Emergency Kit, done. You do not need to export, delete or "start over": the data already on your computer stays as it is.

Questions, or something in this design that looks wrong? Leave a comment below.
