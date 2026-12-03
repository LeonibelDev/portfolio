# Leonibel Segura — Portfolio

Editorial portfolio for a backend developer focused on APIs, data models and the systems behind
products that need to stay reliable.

## Overview

A complete redesign built around a savee-inspired layout: warm neutrals, oversized type, a serif
italic accent, a live 3D network in the hero and motion that stays out of the way.

Highlights:

- Interactive Three.js "system core" hero (mouse parallax, orbiting rings, reduced-motion support)
- 3D tilt project cards with live GitHub metadata
- Scroll reveals, marquee stack, custom cursor and scroll progress
- Live GitHub projects pulled from `github.com/leonibeldev` at build time
- X / Twitter signals pulled from `x.com/srLeonibel` at build time, with a cached fallback
- Markdown blog at `/blog` with a generated table of contents, syntax highlighting and reading time

## Stack

- Astro
- Tailwind CSS
- TypeScript
- Three.js
- Onest + Instrument Serif (Fontsource)

## Blog

Posts are plain Markdown files in `src/content/blog/`. To publish a new one, create a file such as
`src/content/blog/my-new-post.md` and add the frontmatter:

```yaml
---
title: "My new post"
description: "One sentence that explains what the reader will learn."
pubDate: 2026-12-03
tags: ["Backend", "Security"]
cover: "/blog/my-cover.svg"
coverAlt: "Description of the cover image"
featured: false
draft: false
---
```

Then write the article with normal Markdown. Headings (`##` and `###`) become the table of
contents automatically, and fenced code blocks are highlighted with Shiki.

- Put images in `public/blog/` and reference them as `/blog/image.png`.
- Set `draft: true` to keep a post out of the index and routes.
- Set `featured: true` to make a post the lead card on `/blog`.
- Run `npm run dev` and open `/blog` to preview.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:4321`.

## Production build

```bash
npm run build
npm run preview
```

## Live data

Both integrations run at build time and degrade gracefully if the network or a rate limit gets in
the way.

### GitHub

`src/lib/github.ts` fetches the public profile and repositories, merges live metadata (language,
stars, last push) with the curated project copy, and falls back to a cached snapshot. Add a
`GITHUB_TOKEN` environment variable to raise the API rate limit:

```bash
GITHUB_TOKEN=ghp_xxx npm run build
```

### X / Twitter

`src/lib/x.ts` reads the public profile page for `@SrLeonibel`, extracts recent posts, quote posts
and media, and falls back to a cached selection if X is unavailable. The profile details also fall
back to FxTwitter. There is no private API key required.

## Structure

```text
src/
  components/    Hero, About, Projects, Experience, XFeed, Contact, Header
  content/       Blog collection schema
  content/blog/  Markdown posts
  layouts/       Layout with global scripts and metadata
  lib/           GitHub, X and blog helpers
  styles/        Global design tokens, motion and prose styles
  pages/         index, blog index and blog post routes
public/blog/     Blog images and diagrams
```

## Contact

- LinkedIn: https://www.linkedin.com/in/leonibel-segura-ramirez-14a7392a9/
- GitHub: https://github.com/leonibeldev
- X: https://x.com/srLeonibel
- Email: leonibel.ramirez@gmail.com
