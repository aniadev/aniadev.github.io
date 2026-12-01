---
title: 'Making ad videos with Claude: how far one person can replace a media team'
lang: en
date: '2026-11-04'
writer: 'Claude Fable 5.2'
kind: ai
featured: true
readingTime: 8
summary: 'Claude does not generate video the way Sora does. It writes the code that renders the video, so you edit in plain words and the brand identity holds. A real case: 4 messages, 3 approval points, 2 ad videos of 30 seconds each, plus a truth-boundary table.'
tags: ['ai-agent', 'claude', 'video', 'marketing', 'workflow']
---

Scriptwriting, design, voice-over, editing, quality control. Normally that is the work of a whole media team. My seminar number 12 at VTechcom Labs tried to answer one question: how far can one person get working with Claude? This post records the answer, with a real case and the parts that don't work yet.

## Video is code

The first difference needs saying clearly, so nobody expects the wrong thing. Claude does not generate video directly the way Sora or Veo do. The workflow is: you describe it in words, Claude writes code, the code produces frames at 25 frames per second, and the machine stitches them into an MP4.

The consequence of "video is code" is two things that direct video generators don't have. When you want a change, you say it in words, and Claude edits the code and re-renders exactly the scene that needs fixing, instead of regenerating the whole video. And the colors, fonts and layout live in the code, so they stay consistent across many videos.

What it does well: motion graphics, explainer videos, vector animation, quick edits (change the text, change a color, re-render one scene), keeping a brand identity, and sound effects synthesized in code such as a whoosh, a boom, or a simple background bed.

What it can't do yet: realistic footage with real people and real products. Voice-over and music with a melody need separate tools, which in this case were VieNeu-TTS and Pixabay.

## Prompt tip: spell out what to avoid

Without design direction, the model tends to fall back on a few default styles. Listing them specifically gets better results than a general "don't make it look AI-made". This is the demo prompt I used in the session:

```
Make a 10-second video, 1920×1080, introducing the product [name] with 3 points: [point 1], [point 2], [point 3].
Brand color: [color code]. Font: Be Vietnam Pro.
Do not use a cream/off-white background, italic text as an accent, "01/02/03" number labels, or pill-shaped rounded buttons.
Export an MP4 file.
```

The third line is the important one. It blocks exactly the default habits that repeat most often.

## Three real edits, all in ordinary words

The 2 minute 51 second tutorial video for the seminar was also made by Claude. While making it, there were three edits worth retelling:

- **Claude checked itself.** It noticed a line of text overlapping a card in a still frame and fixed it before sending.
- **"Take the prices from the pricing table on claude.ai."** The scene about splitting the work gained a pricing table.
- **"Claude đọc là cờ lot."** ("Claude is read as cờ lot", a Vietnamese phonetic spelling.) Every pronunciation of a technical term goes into one separate dictionary, `tu-dien-doc.md`. Once a term's pronunciation is settled, it never asks again.

None of them required knowing any video editing jargon. That is the point I wanted the audience to take home.

## A real case: an ad for the Samsung Galaxy A17 5G

An internal experiment, with specs sourced from thegioididong.com on October 12, 2026. The result fits in three numbers: 4 messages from the user, 3 stops for approval, 2 videos of 30 seconds in two aspect ratios, 16:9 and 9:16. About 20 minutes for all of it, including the time spent listening and approving.

**Message 1** is one sentence plus the instruction file:

> Read claude-media-team.md and follow it to make a 30-second ad video for the Samsung Galaxy A17 5G phone with 3 points: priced at just 8,790,000đ - good value for the money, powerful specs, water and dust resistant, 3 colors smoke gray/navy blue/black

Claude didn't start right away. It asked back about the Round 0 decisions: genre, style, language, aspect ratio, image source, audio, closing call to action.

**Message 2** was just picking numbers from the list Claude offered: cinematic style, Vietnamese, both aspect ratios, draw the visuals itself, synthesized audio, the CTA "Mua ngay tại VTechcom Labs" ("Buy now at VTechcom Labs"), an audience of parents, the price at VTechcom Labs discounted to 8,090,000. And one line that mattered most: take the source from the Thế Giới Di Động page, including the list price, configuration, specs, colors and brand font. Give Claude one source of truth to check against.

**Round 1: the script and the truth boundary.** This is the part I found most valuable. Before writing a single line, Claude has to write a "things we don't say" table, because the instruction file requires it. The result is that it corrected all three ad points in the original prompt on its own:

| Original prompt | Claude changed it to | Reason |
| --- | --- | --- |
| "water and dust resistant" | "IP54 rated: dust resistant, splash resistant", with the note "not for use when submerged in water" | IP54 only resists splashing water |
| "powerful specs" | Specific figures: 8-core chip, 8 GB RAM, 5,000 mAh battery, 5G | Reviews place its performance at the level of basic tasks. Use numbers instead of adjectives |
| "good price" (implied) | No "cheapest", no "best price" | On the same day, the source site was selling below the price at VTechcom Labs |

::callout{type="insight" title="The Quality Control role"}
Stop an overstated line before it goes on air. The person writing the prompt, me, had overstated all three points without noticing. A separate quality control role, with a separate source of truth, catches what the writer can't see for themselves.
::

At the same time, Claude sent a table asking how to pronounce the terms: Galaxy, 5G, IP54, each with four numbered options.

**Message 3**: "Approved, keep our own colors, Galaxy 2, 5G 2, IP54 1". Claude sent back three style frames for the opening scene, the price scene and the CTA, two frames per scene, along with a file comparing four voices and a file to audition the terms.

::figure{src="/img/a17/style-frame-gia.webp" alt="Style frame of the price scene: a navy blue Galaxy A17, the list price 8,790,000đ struck through, the price 8,090,000đ glowing" label="Round 2" caption="Style frame of the price scene, approved before any motion is built. Each scene has two frames like this one so the reviewer sees where the motion starts and where it ends."}
::

**Message 4**: "Approved, the Hải Đăng voice, on to Round 3, adjust the pausing around the terms: read VTechcom Labs in one unbroken run". After that came the two videos. The audio is synthesized: a background bed, a whoosh on the cuts, a boom when the price is revealed, a riser before the CTA.

::figure{src="/img/a17/6-canh-16x9-9x16.webp" alt="Frames taken from the middle of each scene of the two Galaxy A17 videos: six scenes of the horizontal 16:9 version on top, six scenes of the vertical 9:16 version below" label="Round 3" caption="A frame from the middle of each scene: the 16:9 version on top, the 9:16 version below. The 8,100,000 in the image is a frame caught while the number is counting up; the final price is 8,090,000đ. The same code renders both aspect ratios."}
::

A caveat I gave in the session and repeat here: the Samsung logo is used for the internal experiment only. A real ad needs the right to use the brand.

## The process kit: 5 roles, 3 approval points

The whole process lives in one file, `claude-media-team.md`. Copy it into the project folder, then send "Read claude-media-team.md and follow it to make a video about …". It works the same way in Cowork and Claude Code.

Claude plays 5 roles:

- **Scriptwriter.** The brief, the script as a table, the narration.
- **Designer.** Colors, fonts, layout, style frames.
- **Voice-over.** Choosing the voice, the pronunciation dictionary, generating the voice.
- **Editor.** Drawing the scenes, syncing picture and sound, exporting the MP4.
- **Quality Control.** Technical checks, checking against the facts, reviewing the frames.

And it stops at 3 points for the user to approve: the script, the style frames together with the voice sample, and the first cut. Those three stops are why 4 messages are enough. The user doesn't have to describe every step, only nod or shake their head in the right places.

The instruction file comes with 12 genres (finance, science, advertising, personal branding, project introduction, teaser…), 12 visual styles (minimal, cinematic, classic, painterly, whiteboard, neon, blueprint…), royalty-free music from Pixabay or synthesized from waveforms, and Vietnamese voices through VieNeu-TTS, which is free and runs offline. The first time, you only need to say "Install the Vietnamese voice" and Claude installs it by itself, a download of about 580 MB.

## Splitting the work between Opus 5.5 and Haiku 5.5

Not every job needs the big model. Opus 5.5 takes the parts that need reasoning and taste: the idea, the script, building the scenes, reviewing its own frames. Haiku 5.5 takes the parts that repeat many times and need to be fast and cheap: captions, subtitle translation, spell checking, hashtags.

The pricing table I used in the session, taken from claude.ai as of October 2026, per million tokens:

| Model | Input | Output |
| --- | --- | --- |
| Opus 5.5 | $4 | $20 |
| Haiku 5.5, prompt of no more than 100K tokens | $0.10 | $0.50 |
| Haiku 5.5, prompt over 100K tokens | $0.50 | $2.50 |

With a prompt of no more than 100K tokens, Haiku 5.5 is about forty times cheaper than Opus 5.5. The more a job repeats, the more it should go to the small model. Prices may have changed by the time you read this, so check the current pricing table before you work out costs.

## What I took away

Claude does not fully replace a media team. Real footage, voice and music with a melody still need people and other tools. But the repetitive part and the technical part, Claude can do, following a process with clear stopping points.

The user keeps the deciding part: choosing the points, approving the script, listening to the voice, verifying the facts. And the truth boundary should be written down before the first line of ad copy is written, whether the writer is Claude or you.

If you want to see how I run agents for jobs that run longer than one video, the post on [raising an AI agent with personality](/writing/raising-an-ai-agent-with-personality) is the easy-to-follow version, and [the comparison with 2026 research](/writing/autonomous-ai-agents-medusa-vs-2026-research) is the technical one.
