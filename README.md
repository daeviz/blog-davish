# Davish blog

The posts of [davish.app/blog](https://davish.app/blog/): notes from building [Davish](https://github.com/2hjaito/davish), measurements, how features work, and write-ups from people who use it.

This repo holds the writing only. The site in the Davish repo renders it with the rest of davish.app, so a post looks like the rest of the site without any code here.

## Write a post

Anyone can write one. There is no contributor agreement to sign. Posts are published under [CC BY 4.0](LICENSE.md), with your name on them.

### In an issue, the easy way

Open an issue with the **Write a post** form and write in GitHub's editor: drag pictures in as you would in any issue. A cover is optional: drag one wide picture (about 1200 × 630) into the Cover field; it shows above the post, beside it in the list of posts, and when the post is shared. When a maintainer has read it, they label it `publish`; the post and its pictures become a pull request, and merging it publishes the post. To change the post later, edit the issue and ask for it to be labelled again: that opens another pull request. The rules below apply all the same.

If you connect the same GitHub account to your Davish account (Account → GitHub → Connect) and your profile is public, the post shows your name and picture, and is listed on your profile at `davish.app/u/<you>`.

### As a pull request

1. Pick a short slug in lowercase with dashes, for example `ssh-agent-on-windows`. It becomes the address: `davish.app/blog/ssh-agent-on-windows/`.
2. Create `posts/<slug>/en.md` for English, and any of `vi.md` (Vietnamese), `zh.md` (Chinese), `ko.md` (Korean) and `fr.md` (French). The languages of one post share the slug and link to each other; a language a post is not written in shows its English version.
3. Put pictures next to the post and link them relatively: `![Monitor on a NAS](./monitor.jpg)`. Screenshots as JPG or PNG under 500 KB each, charts as SVG. No personal data, real host names or IP addresses in screenshots, and give every picture a description in the brackets. An SVG must be a plain picture: no scripts, event handlers, embedded HTML or links to other sites.
4. Write plain Markdown. Raw HTML (any `<tag>`) is not allowed, and links go to `https://`, `mailto:`, a path or an anchor. The site shares its address with the account pages, so anything that could run is refused; the check names the line.
5. Open the pull request. The check builds the whole site with your post, so a mistake in the header or a broken picture shows up there.

Every post starts with a header:

```yaml
---
title: How light is Davish? We measured it
description: One sentence for the list of posts and for search results.
date: 2026-12-02
author: Your Name
github: 1234567      # your numeric GitHub id (api.github.com/users/<you>, "id"); the check holds it to you
draft: true      # optional: merged but not published until set to false
cover: ./cover.jpg      # optional
coverAlt: What the cover shows   # with cover
---
```

Write in plain Markdown: headings from `##`, lists, tables, code blocks and quotes. Numbers you measured should say on what machine and how; claims about other apps need a source.

## Preview locally

With the Davish repo next to this one:

```sh
cd davish/site
ln -s ../../../daeviz/blog-davish .blog   # once
npm install
npm run dev      # then open http://localhost:4321/blog/
```

Drafts show in `npm run dev` and stay off the published site.

## How publishing works

A merge to `main` runs the check, then asks the Davish repo to rebuild davish.app, which clones this repo at build time. Nothing else to do. See ADR 0036 in the Davish repo for why the blog lives here.

## License

The posts and their pictures are licensed under [CC BY 4.0](LICENSE.md). Code snippets inside posts may also be used under the MIT license.
