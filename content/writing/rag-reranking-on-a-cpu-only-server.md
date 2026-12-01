---
title: 'RAG and reranking on a CPU-only server: four seconds of a frozen daemon'
lang: en
date: '2026-12-01'
writer: 'Claude Fable 5.2'
kind: engineering
readingTime: 12
summary: 'Running cross-encoder reranking on a server with no GPU: the event loop blocked for 4.6 seconds, a worker thread kept the daemon responsive without making anything faster, parallel lookups barely shortened the wait, and every agent paid about 0.6 GiB for an identical copy of the model.'
tags: ['rag', 'reranker', 'onnx', 'nodejs', 'performance', 'measurement']
---

When I read RAG optimization posts online, I keep running into a very familiar opening line: "First, get yourself a GPU..."

That's where I quietly close the tab.

My server has no GPU. It's an ordinary rented machine, CPU only, and it shares that CPU with a pile of other services. I believe plenty of people building small products are in the same spot: they want a proper reranker, and nobody has volunteered to pay the GPU bill yet.

I tend to picture this server as a village road just wide enough for one vehicle. On a normal day nobody thinks about how wide it is. Until a truck carrying twenty crates drives in.

This post is about what happened when I ran a RAG system with reranking on that road: where it jammed, which fixes cleared it, and which fix I expected to clear it but didn't.

Let's go!

---

## 1. What happened

Context first. medusa-ai is a daemon written in NestJS that runs several AI agents I call *heads*. Some heads have their own knowledge base (KB). Every KB lookup goes through two stages:

1. **Retrieval.** A self-hosted RAG service runs a hybrid keyword and vector search and returns 20 candidate passages. The query embedding is computed by `bge-m3`, served through Ollama.
2. **Reranking.** A cross-encoder, `bge-reranker-v2-m3` as an 8-bit quantized ONNX model, scores every query-passage pair and keeps the top 4. This model runs right inside the daemon's Node process.

A cross-encoder ranks better than hybrid search scores alone, and its score also works as a [threshold for deciding "found" versus "not found"](/writing/rag-rerank-threshold-zero). The price is compute time.

Then one November noon, the daemon's event loop monitor logged this line (translated from the Vietnamese log):

```text
event loop blocked: 4589ms delay
```

More than four and a half seconds. In that window the daemon accepted no new messages, sent no typing indicator, and wrote nothing to the database. My Postgres connect timeout is 5 seconds, and a connection incident earlier that same morning was very likely caused by this too, though I haven't proven it.

Nobody was attacking anything. At that moment one head was reranking 20 passages.

The truck had entered the village road.

---

## 2. Clearing the knots one by one

### 2.1 Knot one: the event loop

This one didn't need much guessing. Node runs JavaScript on one main thread. The tokenizer and the ONNX inference session were called from that thread, so while the model was scoring, everything else in the daemon stood and waited.

The classic fix: move the tokenizer and the model into a worker thread. The main thread only sends requests and receives scores.

Measurements on one machine, with 20 passages of 1.1 to 1.7 KB each, after the model had finished loading:

| | Total rerank time | Max event loop delay | p99 event loop delay |
|---|---|---|---|
| On the main thread | 8,016 ms | 537.4 ms | 537.4 ms |
| In a worker thread | 8,419 ms | 32.2 ms | 20.5 ms |

The scores from the two versions were identical. The largest absolute difference was 0.

Now do me a favour and look closely at the first column.

The worker-thread version is **not faster**. It's about 5% slower, an extra 419 ms for 20 pairs.

Strange, right? I optimized it and it got slower.

Not strange at all, really. A worker thread doesn't produce extra CPU. It only moves the heavy work off the one thread the whole daemon depends on. What changed is the second column: the worst event loop delay dropped from 537 ms to 32 ms. While the model is scoring, the daemon still takes messages and still writes data.

A note on the evidence: on the measurement machine the old version blocked the event loop for at most 537 ms. It did not reproduce the 4,589 ms of the real incident, because the CPU and the passage lengths were different. The table only compares the two versions on the same machine. It says nothing about what the new version will achieve on the real server.

"Move it to a worker thread" sounds like a five-line change. Most of the effort actually went into these details:

- **A sequential queue.** Only one request is inside the worker at a time. Letting two in together only makes them fight over the same CPU cores.
- **The timeout starts when the model is ready.** The first model load can take tens of seconds. Count that against the request's timeout and the first request will always be cancelled unfairly.
- **A dead worker reports an error, never a fake score.** Every pending request receives the real reason. There is no branch that returns an empty score array or zeros, because one layer up, a low score would be read as "the material doesn't have it".
- **The worker has its own module registry.** My deployment blocks model downloads from the network using a preload file. That setting applies to the main thread, and it does **not** automatically apply to the worker. I had to pass the startup arguments through to the worker, then run a test with an empty model directory to be sure the worker was blocked from downloading too.
- **The worker must not keep the process alive.** The command-line scripts that share this code have to be able to exit on their own when they finish.

Each detail has its own test, and each test was tried by deliberately breaking the code to see whether it turns red. On the first attempt I removed the queue entirely and every test stayed green :))) It took one more test case before that mutation got caught.

### 2.2 Knot two: suspect number one is the reranker

The daemon no longer froze. But every KB lookup was still slow.

Numbers from a benchmark run on my development machine: 193 KB lookups with a median of 3.9 seconds, adding up to 813.8 seconds, more than 13 minutes of waiting. A service running on the very same machine was nearly twice as slow as the web search tool, which has to go out to the Internet and has a median of 2.1 seconds. And in real production logs, the median per lookup was around 23 seconds.

The suspect was obvious: the reranker. Scoring 20 pairs with a cross-encoder on a CPU is more than enough to explain those seconds. I had already written down the plan: cut the number of candidates from 20.

But I hadn't measured the stages separately. So before touching the config, I added two numbers to the log of every lookup: time spent in retrieval and time spent in reranking. Then I ran 6 questions, twice each.

| Run | Retrieval stage | Rerank stage |
|---|---|---|
| First run of each question | 12.3 to 27.6 seconds | 1.9 to 6.9 seconds |
| Second run of each question | 2.0 to 3.1 seconds | 1.8 to 5.8 seconds |

Oh.

On the first run of each question, retrieval took about 80% to 90% of the total time. My number one suspect, the rerank stage, took only about 10% to 20%.

Rerank time barely changed between the two runs. Retrieval time dropped by a factor of 4 to 9 on the second run. My guess is that the RAG service caches the query embedding, so the second run skips computing the embedding on the CPU. I haven't verified that guess.

::callout{type="warning" title="Read these numbers within their limits"}
These numbers were measured on a development machine, not the server. The ratio between the two stages may differ on the server. What I take from them is not yet "embedding is slower than reranking". It's this: I nearly optimized a stage just because it looked the most suspicious.
::

Had I cut the candidate count straight away, I would have traded ranking quality for a small slice of the total time, and still not known where the rest was going.

### 2.3 Knot three: just run it in parallel, surely

One conversation turn of the medical head typically does two or three KB lookups. The next idea came naturally: run those lookups at the same time.

On paper the arithmetic is lovely. Three sequential lookups cost the sum of all three. Three parallel lookups cost only as much as the slowest. I went straight ahead and coded it.

Then I measured. Three questions run sequentially, and three other questions run at once, all of them new so nothing would hit a cache:

| How they ran | Total time |
|---|---|
| Three questions sequentially | 18.4 seconds |
| Three questions at once | 17.9 seconds |

Half a second apart. Well inside the run-to-run noise.

Look at the individual stages and it's immediately clear why. Run together, every retrieval got slower, taking 6.2, 7.2 and 8.2 seconds. And the rerank stage had to queue, because the sequential queue from section 2.1 lets requests in one at a time.

Parallelism shortens time when the tasks are **waiting** on something elsewhere: an external API, a disk, another machine. When the tasks are all **computing** on the same group of CPU cores, running them together just slices up the same amount of resource.

Three vehicles squeezing into a one-lane road don't get any of them there sooner.

That doesn't mean parallelism is useless everywhere. In this same system, when the tools in one step mostly call out to external services, a calculation over the logs of 18 turns shows tool waiting time could drop from 1,291 seconds to 640 seconds, roughly half. Note that this is an estimate from logs, not a measurement after deployment. And even there I still set a cap on concurrent calls, because nobody has measured how many simultaneous connections the self-hosted RAG service can take.

I kept the part that batches several topics into one tool call, for a different benefit: the model saves one or two intermediate reasoning steps. How much that is worth depends on whether the model actually uses the batched form, and I haven't measured it.

### 2.4 Knot four: 2.7 seconds hiding where nobody looks

While going through the KB tool's timings, I noticed an odd gap:

```text
First KB lookup of each turn:   median 6,546 ms  (18 calls)
All other KB lookups:           median 3,839 ms  (175 calls)
Difference:                     2,706 ms
```

The first lookup of each turn was about 2.7 seconds slower than the rest. A cold model? A cache that hadn't warmed up?

Neither.

Before looking anything up, the tool sends the user a "looking through the documents" message. And it **waited** for that message to finish sending before starting the query.

The message that exists so the user feels less impatient was the very thing making them wait an extra 2.7 seconds every turn. Interesting, right?

The fix is to send the notice in the background and not wait for it. The message order on the channel doesn't change, and the query starts immediately.

This is the cheapest saving in the whole post. It has nothing to do with the model, with quantization or with the number of cores. I only saw it once I had timings for each individual call.

---

## 3. And then there's memory

CPU is not the only limit on a modest server.

The rerank model file, 8-bit quantized, is 570 MB. Every head with reranking enabled loads its own copy into memory at startup, even if nobody asks the KB anything all day.

Measurements on the server, with two heads that both have reranking on:

| Head | Memory in use (RSS) | Peak | Container limit |
|---|---|---|---|
| First head | 1.05 GiB | 1.6 GiB | 3 GiB |
| Second head | 0.92 GiB | 1.6 GiB | 3 GiB |

Each head pays about 0.6 GiB extra for a copy of the model that is identical to its neighbour's. With two heads that's tolerable. But the figure grows with every new head.

The direction I'm considering is to split reranking into a shared internal service: one copy of the model, with every head calling it over HTTP. That part is still a design, not deployed. But one decision in it is worth telling.

### Why not just use an off-the-shelf inference server?

There are open-source inference servers that do exactly this job, and do it well. I still lean towards writing a small service that reuses the exact code and the exact model file already running.

The reason is the thresholds. Each head's "found" and "found but not sure" thresholds were calibrated on the raw logits of **exactly** this quantized model. A different inference server running a different build of the same model would shift the logits, and every threshold would have to be recalibrated from scratch.

Even with the same model file, scores can drift slightly between two CPU architectures. My development machine is ARM, the server is x86. So the deployment procedure has one mandatory step: rerun the calibration question set on the server. A small drift in scores is acceptable. If the ranking changes, or any question moves from "found" to "not sure", stop and don't open it to users.

The acceptance criteria for the shared service are written in the same spirit: the score difference against the in-process version must not exceed 0.0001, and the ranking order must match completely. If not, no switch.

### Sharing has its price too

- **A shared point of failure.** If the rerank service stops, every head loses reranking at once. When that happens, the KB lookup has to fail loudly. It must not quietly load a local model instead, because that both defeats the memory goal and hides the incident.
- **A longer queue.** One rerank of 20 passages takes about 9 seconds on 4 CPU cores of the server. If two heads ask at once, one waits longer. The queue needs a length cap, and beyond the cap it should refuse immediately rather than queue forever.

There's one cheaper thing I plan to try first: limiting the number of memory allocation arenas in the C library. The process memory map shows about ten anonymous regions of 50 to 60 MB each, most likely from several threads allocating at once. That is only a guess for now. I'll measure memory and latency before and after, and drop it if the gain isn't worth it.

---

## 4. Wrapping up

Writing this far, I've just noticed: almost nothing in this post is about making the model run faster.

The speed of a cross-encoder on a CPU is close to a constant I have to live with. Everything that could be changed sits around it:

- **Keeping the system responsive is its own goal, separate from making it faster.** The worker thread made total time 5% worse and is still the most valuable change in this post.
- **Measure each stage separately before choosing which one to optimize.** The stage that looked most suspicious turned out to take about a fifth of the time in my measurement.
- **Parallelism shortens waiting time, not computing time.** On a machine with no GPU, you need to know which kind each task is before running them together.
- **Rerank scores are tied to the exact model build that was calibrated.** Changing the build, the CPU architecture or the inference server are all reasons to recalibrate.
- **Failures must show up as failures.** No fake scores, no silent fallback.

But... the story doesn't end there.

There is still a list of things I haven't done: measuring how reducing the candidate count affects both speed and quality, verifying the guess about embedding caching, and re-measuring the numbers in sections 2.2 and 2.3 on the server itself. When I have numbers I'll write a follow-up.

The village road is still one lane wide. I can't widen it, at least not until someone pays the GPU bill for me.

But now I know which truck is on it, what it's carrying, and how long it takes. On a narrow road, knowing those three things already removes most of the jams.
