---
title: How light is Davish? We measured it
description: Download size, start time, memory and frame rate of Davish 1.15, measured over real SSH with up to twelve apps open.
date: 2026-12-02
author: Dang Tran
github: 87340193
draft: false
---

Davish draws a whole desktop for your servers: a menu bar with live readings, a Dock, and windows for Terminal, Files, Monitor, Docker and more, all over SSH with nothing installed on the server. A fair question is what that costs on your own machine. So we measured it.

![Davish connected to a test server over SSH, with Docker open and live readings in the menu bar](./connected.jpg)

## The short version

- **Under 20 MB to download**: 8 MB for Linux (`.deb`), 9.6 MB for Windows, 18.9 MB for macOS (one build for both Intel and Apple Silicon).
- **About a quarter of a second** from launch to the first screen on a Mac.
- **About 155 MB of memory** at rest, **under 400 MB with twelve apps open**.
- **60 frames per second** while scrolling a long list or dragging a window, with no dropped frames, in all three looks.
- **No memory growth** over a 22-minute run with four apps open.

## How we measured

- **Machine:** Apple M5 Pro with 24 GB of RAM, macOS 26.5, a 60 Hz display. Davish 1.15 built from `main`.
- **Server:** a throwaway Ubuntu server with systemd and OpenSSH in Docker on the same Mac, reached over real SSH. Never a production server.
- **No clicking:** each run starts Davish with a fresh profile that already holds the server, its host key and a saved window layout, so it connects and reopens its windows on its own. That keeps runs identical.
- **Memory** is what Activity Monitor calls Memory (the physical footprint) of Davish **plus** the WebKit processes macOS starts for it: the page, the GPU and the network process. Counting only the app's own process would look better and be wrong.
- **CPU** is a percentage of one core, over 10 seconds (60 seconds at rest).
- Every number is the **median of three runs**.

## Memory and CPU

| What is open | Memory | CPU, one core |
|---|---|---|
| Davish, no server yet | 154 MB | 0.2% |
| Connected to one server | 202 MB | 3% |
| Five Terminal tabs, each after 10,000 lines of output | 352 MB | 4.6% |
| Terminal, Monitor, Files and Docker | 358 MB | 6% |
| Twelve apps at once | 395 MB | 4% |
| Four apps, Davish hidden (⌘H) | 396 MB | 1.9% |

![Memory by what is open: Davish's own process stays around 40 to 55 MB, the rest is WebKit](./memory-en.svg)

Davish's own process, written in Go, holds 40 to 56 MB of that. The rest is the WebKit engine macOS uses to draw the interface. Its GPU process alone moves between about 40 and 125 MB depending on what is on screen, which is most of the spread between samples.

A Terminal tab with 10,000 lines of history adds 20 to 25 MB.

![Five Terminal tabs, each after printing 10,000 lines](./five-tabs.jpg)

Connected, Davish reads the server's CPU, memory, disk and network every two seconds for the menu bar and Monitor. That is the 3 to 6% of one core. Hidden, it slows to every 30 seconds, still enough for alerts.

## Speed

Davish reached its first screen in **about 250 ms** on every run, connected or not. On a Windows test machine it took about 0.9 seconds, and about 6 seconds the very first time, while Windows warmed up its WebView2 engine.

We also timed every frame while Davish scrolled a long list and dragged a window, in each of its three looks (Beautiful, Balanced and Light), with and without widgets and a picture as the wallpaper. Every combination held **60 frames per second**: frames averaged 16.7 ms, 95% stayed under 19 ms, and none went past 25 ms.

## Over time

A long-running app that slowly eats memory is worse than one that starts big. With Terminal, Monitor, Files and Docker open for 22 minutes, Davish's own process stayed flat at 41 to 43 MB and the page's memory went up and down in the saw-tooth of normal garbage collection, without climbing.

![Memory over 22 minutes: Davish's own process stays flat, the page goes up and down, nothing climbs](./long-run-en.svg)

## What we have not measured yet

- **Linux and Windows on real hardware.** Our Linux and Windows numbers come from CI machines without a GPU, which makes them look worse than real desktops. On Linux in particular, drawing without a GPU is expensive: with no GPU to help, the live charts can take most of a CPU core. That is what happens on some NVIDIA setups too, where Davish turns the GPU off for stability, and it is the first thing we are working on.
- **Slower machines.** An M5 Pro is fast. If you run Davish on an older laptop, we would love your numbers.
- **Many servers at once.**

The Davish repo has the scripts that measure start time, memory and frame rate (`scripts/bench.sh` and the `perf` workflow), and we will run them again before releases. If something feels slow on your machine, [open an issue](https://github.com/2hjaito/davish/issues) with your hardware and what you were doing.
