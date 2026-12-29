---
title: "Davish is on your phone: Android and iOS"
description: "Since 1.19, Davish runs on Android and iOS. How to install it, bring your servers over from the computer with a QR code, and give the phone an SSH key to log in with."
date: 2026-12-28
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover-en.jpg
coverAlt: "Davish on a phone: the welcome screen, scanning the computer's QR code, and a server's home screen"
---

Since version 1.19, Davish has an app for **Android and iOS**. It has the apps you know from the desktop (Terminal, Files, Monitor, Docker, logs, Database and more), laid out for a small screen. It still needs only SSH, and still installs nothing on the server.

This is a preview. This post goes from installing the app to logging in to a server with the phone's own key.

## Download and install

### Android

You need Android 8 or later on a 64-bit phone. Open this post on the phone and tap:

**[Download Davish 1.20.0 for Android (APK, 43 MB)](https://github.com/2hjaito/davish/releases/download/v1.20.0/Davish-v1.20.0-android.apk)**

Then open the file. Android asks once whether your browser may install apps. Davish is not on Google Play; the app tells you about new versions and installs them over the old one when you agree. Versions newer than 1.20.0, if there are any, are on the [releases page](https://github.com/2hjaito/davish/releases/latest).

**Using F-Droid?** On a phone with [F-Droid](https://f-droid.org) installed, tap **[Add the Davish repository](https://fdroid.link/#https://daeviz.github.io/fdroid-davish/repo?fingerprint=5670731583454E2C5FCC6BA112C8C4BA4F00680D8162C080A2ABCD3FEE8E64D8)**, then search for "Davish" and install it. F-Droid then tells you about new versions. This is Davish's own repository, not F-Droid's main catalogue. Its APK is the same file as the one above, so F-Droid can also update a Davish you installed from the file.

To check that the file is the project's, run `apksigner verify --print-certs` on the APK on a computer. The certificate's SHA-256 must be:

```text
9fe61a364198d7d2fe7898475c25462d33450f3019b7c725e55cfca2a6d363b3
```

### iOS

You need iOS 16 or later. Davish is not on the App Store yet, so you sign the app yourself with an Apple ID:

1. On a computer, download [Davish 1.20.0 for iOS (IPA, 12 MB)](https://github.com/2hjaito/davish/releases/download/v1.20.0/Davish-v1.20.0-ios-unsigned.ipa) and install [Sideloadly](https://sideloadly.io/).
2. Plug in the iPhone, drop the IPA into Sideloadly, type an Apple ID and press **Start**. A second Apple ID made for this is a good idea.
3. On the iPhone, open **Settings → General → VPN & Device Management** and trust that Apple ID. If iOS asks for **Developer Mode**, turn it on in **Settings → Privacy & Security**.

With a free Apple ID the signature lasts 7 days. After that, press Start again with the same file; the servers and keys in the app stay.

If you have 1.19.0 on an iPhone, replace it: that version opens to a black screen. Versions since 1.19.1 do not.

## Bring your servers over with a QR code

The computer needs Davish 1.19 or later too. The computer pictures here are from 1.20.0.

1. On the computer, open **All servers** and choose **Send to phone**, the arrow pointing up at the top right of the window. A QR code appears.
2. On the phone, tap **Scan from computer** on the welcome screen and point the camera at the code. If the app already has servers, open **All servers** and tap the camera.

![On the computer: the All servers window, with Send to phone in the row of buttons at the top right](./1-desk-servers-en.jpg)

![On the computer: a QR code that holds the list of servers](./1-desk-servers-qr-en.jpg)

![On the phone: the welcome screen, scanning the code, then the servers on the home screen](./2-phone-servers-en.jpg)

The code holds the servers' names, addresses and users, with the jump servers they need. It holds **no** password, passphrase or key. Still, don't post a screenshot of it anywhere: whoever scans it learns your servers' addresses.

**Want your settings and saved commands too?** The QR code moves only servers. The rest goes through sync (beta, optional): sign in to the same davish.app account on both devices and turn sync on in **Settings → Account**. Your data is encrypted before it leaves the device; passwords and private keys are never synced.

## Give the phone an SSH key

The servers are on the phone, but it has nothing to log in with yet. The way we recommend is to make a key on the phone itself, because that private key never leaves it.

**Step 1: log in once with the password.** Open the server and type its password when asked. If the server uses a key on your computer, touch and hold it in **All servers**, choose **Edit**, and switch to **Password** for now.

**Step 2: make the key.** Open **SSH keys → On this phone**, tap **+** and choose **Create a key on this phone**. Keep Ed25519, give it a name, and add a passphrase if you like.

![Making a key on the phone](./3-phone-key-make-en.jpg)

**Step 3: put the key on the server.** Tap the new key and choose **Copy to server**. Davish shows the command first and runs it only when you confirm. Then tap **Use to log in to this server**.

![The command shown before the key is added, then using the key to log in](./4-phone-key-server-en.jpg)

That's it. From now on the phone logs in with its own key. If you lose the phone, remove just that key in **SSH keys → Server logins** on the computer; your other devices are not affected.

### If the server doesn't allow passwords

1. On the phone, make a key as in step 2, tap it and choose **Copy public key**. Send that line to your computer any way you like: a public key is not a secret.
2. On the computer, connect to the server, open **SSH keys → Server logins**, click **+** and paste the line.
3. On the phone, tap the key and choose **Use to log in to this server**.

## Send a key from the computer with a QR code

If your computer already has a key the server accepts, you can send that key straight to the phone. This is new in **1.20.0**, and both the computer and the phone need it:

1. On the computer, open **SSH keys → On this computer**, pick the key and choose **Send to phone**.
2. On the phone, open **SSH keys → On this phone**, tap the camera and scan the code. The phone shows six digits.
3. Type those digits on the computer and press **Send the key**.

![On the computer: a key picked in SSH keys, with the Send to phone button](./6-desk-key-pick-en.jpg)

![The phone scans the code, then shows six digits](./5-phone-key-receive-en.jpg)

![Typing the phone's six digits on the computer](./6-desk-key-confirm-en.jpg)

The QR code does not hold the key. The key is sent only after you type the right six digits, and it is encrypted for that one phone; davish.app passes it on but cannot read it.

## Something wrong, or want more detail?

The full guide is at [Connect from your phone](https://davish.app/docs/start/phone/). This is a preview, so please [open an issue](https://github.com/2hjaito/davish/issues) when something is off, with your phone's model and its Android or iOS version.
