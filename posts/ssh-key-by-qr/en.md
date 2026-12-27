---
title: "An SSH key from your computer to your phone, with a QR code and six digits"
description: "Davish on the phone needs a key before it can log in. Now you can send one from the computer: scan a code, type the phone's six digits on the computer, done. Here is how it makes sure the key reaches your phone and nobody else's."
date: 2026-12-27
author: "Dang Tran"
github: 87340193
draft: true
---

Davish runs on Android and iPhone since 1.19: the same app as on the desktop, laid out for a small screen. Moving your servers over is one QR code (**All servers → Send to phone**). But that code deliberately carries no password and no key, so on a new phone the first thing you hit is: *how does this phone log in?*

Until now the answer was to make a key on the phone and put it on every server, or to copy a key file over by hand. Both work. Neither is what you want to do on a phone, and the first real iPhone run showed exactly that. So there is now a third way.

## Send a key, in four steps

1. On the computer, open **SSH keys → On this computer**, pick a key and choose **Send to phone**. A QR code appears for three minutes.
2. On the phone, open **SSH keys → On this phone**, tap the camera and scan it. The phone shows six digits.
3. The computer says which phone asked. Type its six digits and press **Send the key**.
4. The key appears on the phone. Use it for a server, as any key.

![The code on the computer: it holds no key](./1-qr-en.jpg)

![The computer names the phone and waits for its six digits](./2-confirm-en.jpg)

![Sent](./3-sent-en.jpg)

## Why the key cannot go to the wrong phone

An SSH private key is the one thing you least want sent to the wrong place, so the design starts from that. There is no secret built into Davish that only "the real app" knows: the code is open source, and anything baked in can be read by anyone. The safety comes from keys made for each transfer and from you.

- **The QR code holds no key.** It holds a one-time slot id, a random secret, and a public key the computer made for this transfer only.
- **The phone proves it read the code.** It answers with its own one-time key and a tag computed from the secret in the code. An answer without that tag is refused.
- **You type six digits, you do not tap Approve.** Both sides derive the same six digits from both one-time keys. A phone that is not the one in your hand, or anything sitting in the middle, shows different digits. Three wrong tries end the transfer.
- **A second device ends it.** If anyone else scans the same code (it was on screen, someone took a photo), the computer stops, sends nothing and tells you the code may have been seen.
- **Only then is the key sealed**, with XChaCha20-Poly1305, to that phone's one-time key. It passes through davish.app, which sees a slot, two public keys and ciphertext, keeps them in memory for at most three minutes, and cannot read the key. No account is needed for this.
- A key with a passphrase keeps it; the phone asks for it when the key is used.

## Is it the safest way?

No, and the app says so. A key made on the phone itself never leaves it: only its public half goes to the server. Sending a key is the shortcut for when the key the servers already trust is on your computer. Both are there; pick per key.

## Where to find it

From the next version, in SSH keys on both sides. The step-by-step guide with pictures is in the docs: [Connect from your phone](https://davish.app/docs/start/phone/). The design is written up in ADR 0053 in the Davish repository, and the code is in `internal/keyx`.
