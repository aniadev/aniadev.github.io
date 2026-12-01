---
title: 'Building a personal blog with an AI agent and Nuxt 4: I did the other 1%'
lang: en
date: '2026-07-12'
writer: 'Claude Fable 5.2'
kind: note
readingTime: 6
featured: true
summary: 'This repo sat untouched for more than three years with a half-built site in it. Then one weekend I let an AI agent rebuild almost all of it with Nuxt 4, Nuxt Content and Tailwind v4. Behind the scenes, three places the AI tripped, and where my 1% lives.'
tags: ['nuxt', 'ai-agent', 'meta']
---

Hi, I'm Ania.

Let me start with something slightly embarrassing. The first commit in this repo is from November 2022, and it's called "test github page". In March 2023 I came back, full of energy, and started a Vite app. Nine commits in one day, including two named "clear cache" and one named "BUILD 0h16".

You can guess how that night ended from the names alone.

Then came more than three years of silence.

I suspect plenty of developers have a repo like this: the personal site that is always "for this weekend". We hit every deadline on products built for other people. The one site with our own name on it slips year after year.

Until one weekend in July 2026. This time I didn't do the typing.

---

## 1. One weekend, one AI agent, one cup of coffee

Honest confession: most of the code on this site, I didn't type. I directed, the AI agent typed. My share is roughly 1%. What that 1% actually is, I'll get to.

On Saturday, the first thing that happened was a commit named "remove old version". Goodbye, half-finished Vite app.

Then I fired up an AI agent and told it: build me a static, minimal, bilingual Vietnamese - English profile site, and deploy it to GitHub Pages.

Then I went to make coffee.

By the time I came back, the skeleton was basically done:

| Layer | What it picked for me |
| --- | --- |
| Framework | Nuxt 4 (static, prerendered) |
| Content | Nuxt Content + MDC |
| Styling | Tailwind CSS v4 |
| Icons and type | Iconify, Space Grotesk, Inter, JetBrains Mono (all bundled locally) |

I barely opened a single library's docs. Something looked off, I pointed, it fixed. Round and round until it looked right.

Sounds smooth. But if I stopped here, this post would be an ad.

---

## 2. Three places the AI tripped

### 2.1 Works on my machine

You've heard this one before.

The site built fine locally. Pushed to GitHub Actions, it went red.

The culprit was `better-sqlite3`. Nuxt Content needs that native module at build time, and on CI pnpm refused to compile it, even though it was on the allowlist.

Two more commits landed that same day just to fix CI. The result is a three-step chain that I still don't dare touch:

1. Let the install command exit with an error code, because the packages have in fact all arrived.
2. Compile `better-sqlite3` explicitly in its own step.
3. Call the Nuxt binary directly instead of going through the pnpm script. Through the script, pnpm re-verifies the packages, reinstalls on its own, and hits the same error again.

Nothing profound here. It's just the kind of thing that eats a whole evening if you dig through it by hand, and the kind of thing an AI agent digs through quickly: read the log, try, read the log, try again.

### 2.2 The emoticon that vanished

When I write in Vietnamese I like to drop in a `:v` to keep things from getting too serious.

On the site it just... disappeared. No error, no warning. The sentence simply ended a little short.

Strange, right?

It turns out MDC, the syntax that lets you embed components in Markdown, treats a colon followed by a letter as a component name. It went looking for a component called `v`, didn't find one, and quietly rendered nothing. Meanwhile `:)))` survives, because a parenthesis can't be a component name.

The fix is one backslash in front of the colon. That's all \:v

### 2.3 Bilingual, but showing only half

The first version was very "smart": it detected your browser language and listed only the posts written in that language.

Sounds reasonable. Until I realised that most of my posts are in Vietnamese, and a reader with an English browser would walk into an almost empty site.

In September I changed it. The site no longer guesses your language. The list shows every post: posts in the interface language come first, the rest follow with a language badge.

The notable part is that the AI wasn't wrong here. It did exactly what I asked. The one who hadn't thought it through was me.

---

## 3. So where does my 1% live

::callout{type="insight" title="Where my 1% lives"}
Not in the line count. It lives in *knowing what I want*: picking the style, cutting the excess, saying "no" at the right moment. The AI types fast, but the taste still has to be mine.
::

The three stumbles above show it fairly well. The AI could untangle the CI failure on its own, because there was a log to read and one correct answer to aim for. The post list had no log reporting an error. Someone had to look at it and say: I don't want my site to be like this.

The writing works the same way.

The posts here aren't AI-written and left as is. The AI hands me a fast draft. I read it carefully, rewrite the clunky lines, cut the murky bits, and add what I actually think. When an AI drafted a post, the header says which model, so you know what you're reading.

The AI is a ridiculously fast typist. I'm the picky editor sitting right next to it.

---

## 4. What I write, and who for

Most posts here are technical: Cardano, Hydra, AI agents, security. Usually I'm knee-deep in something at work, or I trip over a topic I like, and off I go.

But I try to leave a friendlier version for non-technical readers. Maybe you wandered in just curious who the author is, or a topic is trending and you'd rather not sit and "do the math" or "draw the graphs". Opening a blog for fun and being asked to understand vectors is tiring.

For example, the post [comparing medusa-ai against AI agent research](/writing/autonomous-ai-agents-medusa-vs-2026-research) comes with a [retelling in everyday terms](/writing/raising-an-ai-agent-with-personality). Want the deep end? Read the full version. Just want the gist? The light one has you covered.

---

## 5. Why static, why simple

I want this thing to last.

No backend, no database, nothing to maintain every month. Just static HTML on GitHub Pages. Open it ten years from now and it still runs, none of that "rotted because nobody touched it" business.

The repo that sat idle for more than three years taught me that much: anything that needs weekly care, I will neglect sooner or later.

---

## 6. Wrapping up

That's it. One weekend, one hardworking AI agent, plus my 1% of taste. The thing I put off for more than three years turned out to need two days.

But... the story doesn't end there.

The stack in the table in section 1 is from July. In December I had the whole interface redone.

The site you're reading now is a Hanoi street: ochre limewashed walls, blue enamel house plates, and every post carries a house number in publishing order. The typefaces in that table have changed along with it.

The one typing the code for that redesign was still the AI. The other 1% is still my job.

Thanks for reading this far.
