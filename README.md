# Mayank Pallai's website

Mayank is a Sanskrit name for the moon, so one moon travels through the whole site. Built with Next.js, TypeScript and a WebGL shader, with no animation library.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

`npm run lint`, `npm run typecheck` and `npm run build` check it.

## Change it

| What | Where |
|---|---|
| Work, projects, tools, music and books | `src/data/` |
| Links, email and site address | `src/data/site.ts` |
| Posts | `content/posts/` |
| Post images | `public/posts/<slug>/` |
| Moon behaviour | `src/lib/sky.ts` |
| Moon looks | `src/lib/shaders.ts` |

## Write a post

Add `content/posts/my-post.md`. The file name becomes the address: `/writing/my-post`.

```md
---
title: "My post"
subtitle: "One line under the title"
description: "One or two sentences for search results and share cards"
date: "2027-01-15"
tags: ["llm", "python"]
draft: true
---

Write normal Markdown here.

![What the picture shows](/posts/my-post/1.webp)
```

- Remove `draft: true` to publish. Drafts only show in development.
- Name the file `.mdx` instead to use components such as `<TokenDemo />`.
- For a diagram with pale text, add `"dark"` after its path to put it on a dark card: `![Alt](/posts/my-post/1.webp "dark")`.

The page, contents list, reading time, share image, sitemap and RSS entry are made for you.

## Resume requests

The resume isn't on the site. The form under "Say hello" emails you whoever asked, and you reply with it.

It uses [Resend](https://resend.com). Sign up with the address that should get the requests, make an API key, and set `RESEND_API_KEY` in `.env.local` and in your host's settings. Without a key, the form offers people a normal email link instead.

## Copy a post to dev.to

Put `DEVTO_API_KEY` in `.env.local` (see `.env.example`). Deploy the post first, then:

```bash
npm run crosspost -- my-post
npm run crosspost -- my-post --send
```

The first shows what would be sent. The second creates an unpublished draft that names this site as the original.
