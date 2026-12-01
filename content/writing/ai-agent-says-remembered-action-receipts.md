---
title: 'An AI agent said "got it, remembered" without writing anything: looking for the receipt'
lang: en
date: '2026-12-01'
writer: 'Claude Fable 5.2'
kind: ai
readingTime: 10
summary: 'An agent claimed it had remembered something when it had no write tool at all, then the next morning denied a write it had just made. Two opposite failures, one root cause: conversation history keeps words, not actions. With measurements over 267 turns and a design for action receipts.'
tags: ['ai-agent', 'llm', 'memory', 'tool-use', 'measurement']
---

Once upon a time there was a very well-behaved AI agent. Whatever you told it, it said "yes". Whatever you asked it to remember, it said "remembered".

There was just one small problem: it remembered nothing.

I believe anyone who runs an agent with memory will meet this sooner or later. And the annoying part is that the agent doesn't throw an error, doesn't crash, doesn't print a single red log line. It answers politely and confidently. A few days later you ask again, and you get a blank.

This post is about the time I hit exactly that on medusa-ai, the system I use to run a handful of agents around the clock. Each agent there is called a *head*. There are real measurements, one fix I tried and had to drop, and one design that I think goes at the root.

---

## 1. What happened

The main character is Mizu, the medical-advice head. It talks to its operator in Vietnamese, so I'll quote it in the original and gloss it.

On the evening of 30 September, the operator told Mizu about an acquaintance. Mizu replied:

> "E nắm được rồi a, e nhớ thông tin của ... rồi."
>
> (Roughly: "Got it, I've remembered ...'s details.")

Sweet. Exactly the tone I had spent weeks tuning.

Except that turn contained not a single tool call. Which makes sense, because at that point Mizu **had no** write tool to call. It took credit for something it was technically unable to do.

That same night I added a note-taking tool. The next morning at 09:44, Mizu called the tool twice, and both calls succeeded. At this point I relaxed.

Three minutes later the operator asked again, with one extra instruction: get it from memory, not from the chat history. Mizu answered:

> "Lượt trước e mới chỉ ghi nhận trên đoạn chat chứ chưa lưu thực tế vào hệ thống."
>
> (Roughly: "Last turn I only acknowledged it in the chat, I haven't actually saved it to the system.")

Hold on.

The night before, it claimed a job it hadn't done. The next morning, it denied a job it had just finished, three minutes earlier.

Strange, right?

---

## 2. Hunting for the culprit

### 2.1 Hypothesis one: the model hallucinates at random

The easiest guess: hallucination again. I had previously measured a fabrication problem on another head, at around 6% of turns. That kind of failure is probabilistic. Some days it happens, some days it doesn't. If "remembered" belonged to the same family, the plan would be to change the model, adjust the prompt, and accept some leakage.

But a guess isn't enough. You have to count.

The data source was the turn ledger of two heads, Mizu and Mira, **267 turns** over about six weeks. I wrote a regex to find first-person claims of the kind "I've noted it", "I remember now", "I've saved it" (in Vietnamese). Every matching turn was read by eye and checked against the actual tool calls in that turn and the one before.

The regex matched 23 turns:

| Category | Turns |
|---|---|
| Grounded claim, a write tool succeeded in the same turn | 12 |
| Grounded claim, the fact came from an earlier turn or from memory | 2 |
| **Claimed to remember with no write tool at all** | **4** |
| **Claimed to have it after every write failed** | **1** |
| Soft acknowledgement, unclear whether it promised to save | 2 |
| Vocabulary false match, or ambiguous | 2 |

Add the denial from section 1 and you get **6 problem turns out of 267, about 2.2%**.

At first glance 2.2% fits the "low-rate probabilistic failure" story. Look at where those six turns sit and it doesn't.

All four false claims were Mizu's, and all four fell in the period before it had a write tool. In that period, the operator explicitly asked it to remember something twice, and both times Mizu said "remembered". After the tool existed, the one remember-request I observed made a real tool call.

To be fair up front: the sample is tiny, and the detector for remember-requests is also a regex with unknown recall. I treat this as a signal, not a rate. But the signal points clearly in one direction: without the tool, the agent over-claims **systematically**, not randomly at a few percent.

The fifth case was Mira's. Three write-tool calls in a row failed with a connection error, and the reply that went out was, translated, "I have fully grasped the context now". Not one word about the failure.

So hypothesis one is out. This isn't the model having good and bad days.

### 2.2 Hypothesis two: add an output filter and be done

The next engineering reflex: add a guard. Whenever the reply says "saved" and the turn has no successful write tool call, block it or rewrite the reply.

Sounds very reasonable. Luckily I had 267 turns to try the rule on before writing any code.

| Rule variant | Turns flagged | Real failures | False alarms | Precision |
|---|---|---|---|---|
| Current turn only | 10 | 5 | 5 | 50% |
| Skip if a write succeeded in the previous 30 minutes | 9 | 5 | 4 | about 55% |

Half. A guard that is right half the time and has permission to rewrite replies will also wreck half of the replies that were fine :)))

The reason is in the language itself. "I've saved the information about them" can be entirely true in a turn with no tool call, because the fact was already sitting in the memory injected into the prompt. To rule that case out, the guard has to understand who the sentence is about, which is already semantic judgement. And my first regex, before I anchored it to the first person, missed Mira's case entirely and falsely matched seven third-person medical sentences of the "the literature has recorded" kind.

Hypothesis two doesn't work the way I intended either. A regex guard is good enough to be a **shadow metric** that tracks the trend week by week. It is not good enough to touch a reply.

And one more thing: a guard catches the failure after it has happened. It doesn't answer why the model said it.

### 2.3 Following one turn end to end

Time to read the code and walk one turn step by step.

At the start of each turn, the model receives the conversation history: who said what, in what order. My history table holds only two things that matter to the model: the role and the text.

What about tool calls and tool results? They exist only in the context of **that very turn**. When the turn ends, they drop out of the model's view. The ledger records them in full, but the ledger is an audit channel for humans. It never flows back into the prompt.

So on the next turn, what does the model see when it looks back?

A line of text. "Got it."

It has no way to tell "said it did" apart from "did". Both leave the same trace.

There's the root cause. And both failures from section 1 fit:

- **Over-claiming.** With no matching tool, the most natural thing to say is still "remembered". Nothing in the context reminds the model that saying and doing are two different things.
- **Denial.** The user says "don't use the chat history", and the model obeys. Outside the chat history it has no evidence that anything was written. It picks the cautious answer, and the cautious answer is wrong.

The interesting bit: the second failure happened precisely because the model **did as it was told**.

Reading further I found a sibling hole. A turn that resumes after the operator approves an action is not written to history. All that remains is the line "I need to ask for approval". On the next turn the model only knows that approval was pending, not whether the action went out or was rejected.

---

## 3. The receipt

What the model lacks is evidence of an action, separate from the words about it.

At a bank counter, "I already transferred the money" and the receipt are two different things. People trust the receipt, because the person speaking didn't write it.

The design I chose follows that idea, and I call it an action receipt. Below is its contract.

**Receipts come only from code.** The kernel builds a receipt from the real result of a tool call. There is no path by which text written by the model becomes a receipt.

This is also why I didn't take the simpler route of appending a line like `[called X: ok]` to the reply in history. The model can perfectly well write a line of the same shape itself, and the next turn would read it as real. That puts us right back where we started.

**Tools declare their effect.** Every tool is one of three kinds:

```ts
export type ToolEffect = 'read' | 'write' | 'outward';

export type ActionStatus = 'ok' | 'failed' | 'rejected' | 'pending_approval';

export interface ActionReceipt {
  at: string;        // when the tool finished
  tool: string;
  status: ActionStatus;
  reason?: string;   // when failed or rejected
  summary?: string;  // short summary, supplied by the tool itself
}
```

Read tools produce no receipt. Write tools and outward-facing tools always produce one, including when they fail, when they are rejected and when they are waiting for approval. A receipt that says "tried, failed" is exactly what could stop Mira's case on the following turn.

**Three states must never blur.** Succeeded, failed and never attempted are three different things. No receipt means no effectful action was recorded. It must not be read as "done, but forgot to log it".

**Receipts live in their own table and are rendered at the end of the prompt.** Receipts are stored per conversation, in a table separate from the messages table. Each turn, the kernel puts the recent receipts into a block at the end of the prompt. The block's heading says so plainly: this is the system's automatic record of actions that ran, and it is the right source for "was it done or not", even when the user says not to rely on the chat history.

Putting it at the end has two benefits. The start of the prompt stays identical across turns, so the [prefix cache](/writing/prompt-caching-one-line-of-string-concat) is unaffected. And it's the spot the model reads right before answering.

**Code decides what is visible.** In a private conversation, a receipt includes a short content summary. In a group, a receipt is reduced to the time, the tool name and the status. The audience in a group is the whole group, and I don't want to hand confidentiality over to a sentence in a prompt.

::callout{type="insight" title="The principle behind the design"}
Detection is done by deterministic code. Judgement is left to the model. "Did this action run or not" is a fact, and a fact should come from the place that performed the action, not from the place that tells the story about it.
::

The receipts come with one capability-boundary sentence in the frame shared by every head: only say something is done when there is a successful tool result or a system receipt, and when no matching tool exists, say plainly that it can't be done yet.

That sentence carries no example reply. Hard-earned lesson: lower-tier models love copying example sentences verbatim into their answers.

On its own, the boundary sentence fixes the missing-tool case. It doesn't fix the denial case, because without a receipt the model still has nothing to lean on.

---

## 4. Wrapping up, and what I don't know yet

In short:

- An agent that over-claims and an agent that denies its own work are two faces of the same defect: conversation history keeps only words.
- Across 267 turns the overall rate was only about 2.2%, but the failures cluster in exactly the remember-requests made before the tool existed.
- A regex guard reaches about 50% precision and should only serve as a metric.
- The fix is a record of actions written by code, placed where the model can read it.

But... the story doesn't end there.

I have to be clear about one thing: the design in section 3 is a reviewed spec, and **not a single line of it is implemented yet**. The numbers in section 2 are real measurements on real logs. The effect of receipts has no measurement at all.

Things I haven't verified:

- The model may recite the receipt block back to the user instead of using it only as grounding.
- When several actions happen close together in time, the model may match a receipt to the wrong turn.
- These 267 turns are mostly medical advice with few write tools. A head that takes more actions may show a different rate.

The test I plan to run is three small paired comparisons: the missing-tool case, the denial case and the failed-write case, each with and without the new mechanism. The missing-tool case has a very high observed base rate, so a few dozen samples per arm may already show a difference. For the denial case I have exactly one observation, so I need to measure the base rate first and choose the sample size after. When I have numbers I'll write a follow-up.

For now, back to that line from the evening.

"Got it, remembered."

I no longer read it as a lie. The model wasn't trying to fool anyone. It did what a language-generating system does when its memory is made entirely of words: it picked the sentence that best fits the words in front of it.

An honest person still needs books and records. Any memory needs something to lean on that sits outside its own telling.

For an agent, that something is the receipt.
