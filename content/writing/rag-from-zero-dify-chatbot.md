---
title: 'RAG from zero: building a document Q&A chatbot on Dify, and the real mistakes'
lang: en
date: '2026-11-03'
writer: 'Claude Fable 5.2'
kind: ai
featured: true
readingTime: 13
summary: 'Embeddings, chunks, retrieval and how the LLM uses the chunks, told through the Bidly chatbot built on Dify. Two real mistakes: chunk delimiters swapped into the wrong places, and a reranker that returned nothing because it was not paired with the embedding.'
tags: ['rag', 'dify', 'embedding', 'llm', 'ai-agent', 'chatbot']
---

This post is a write-up of an internal seminar I gave at Vtechcom. The goal of that session: go from zero to a chatbot that answers questions about Bidly, the team's bid management software, built on Dify. No prior AI knowledge needed. Every mistake in this post is one the team really ran into.

::video{src="/video/rag-on-tap.mp4" poster="/img/rag-on-tap-poster.webp" label="Recap" caption="A narrated recap, 4 minutes 42 seconds. Watch it first if you want the thread of the whole post, or afterwards to check yourself."}
::

## Why an LLM needs RAG

Ask an LLM "Ai được quyết Go/No-Go trong Bidly?" (who gets to make the Go/No-Go decision in Bidly?) and it will answer the way a generic CRM would work. It sounds very reasonable, but it may get the role wrong, the process wrong, the button name wrong. An LLM only knows what was in its data at training time. Bidly is our own software, and it has never read a word of it. The dangerous part is how confidently it answers.

There are two ways to make an LLM "know" Bidly. Fine-tuning: retrain the model, which costs money, and every time the documentation changes you have to retrain again. The second way: every time a question comes in, find the right passages of documentation and put them into the prompt. That is RAG, Retrieval-Augmented Generation: retrieve first, generate the answer after.

::callout{type="insight" title="Remember just this one thing"}
RAG is an open-book exam. The LLM is a candidate who writes beautifully but hasn't learned the material. Retrieval is the person who runs off to find the right page of the book and puts it on the desk. If that person hands over the wrong page, the candidate still writes very well, but wrong. The quality of the chatbot depends mostly on the *finding* step, not on how fancy the LLM is.
::

RAG has two phases, and both share one embedding model:

```
At ingest time (done once, redone when the documents change):
  Documents → Chunks → Embedding → Vector DB

At question time (runs again for every question):
  Question → Embedding → Find Top K → LLM + chunks → Answer
```

Changing the embedding model means re-ingesting every document. Choose carefully from the start.

## Embedding: turning words into coordinates

Computers don't understand words. An embedding model takes a piece of text and returns a sequence of hundreds to thousands of numbers, called a vector. The model is trained so that sentences with the same meaning produce vectors that are close together. "Làm sao nộp bản final?" (how do I submit the final version?) and "cách submit final version" (how to submit final version) are written completely differently, but their vectors sit right next to each other. The same goes for "Quên mật khẩu" (forgot password) and "reset password". Ctrl+F will never be able to do that.

"Closeness" is measured with cosine similarity, that is, the angle between two vectors. Pointing the same way gives a score near 1, same meaning. Perpendicular gives a score near 0, unrelated. When a question comes in, the system computes this score against every passage in the store and takes the K passages with the highest scores. That is *Top K*, the number you will see on the Dify screen.

Three things beginners tend to get wrong:

- **Embedding doesn't answer.** It only measures meaning in order to find documents. Writing the answer is the LLM's job. They are two different models, picked in two different places in Dify.
- **Change the model and you re-ingest everything.** Vectors from two different models can't be compared with each other, like two maps in different coordinate systems.
- **It has to understand Vietnamese.** Pick a multilingual model. Bidly uses `gemini-embedding-2-preview`, which is multilingual and multimodal. That word "multimodal" is going to cause an incident in the retrieval section.

## Ingest: garbage in, garbage out

Loading documents into Dify goes through five steps: parse (read the text out of PDF, DOCX, Markdown), clean (collapse whitespace, drop repeated headers and footers), chunk (cut into small passages), embed (each passage becomes a vector), store (save the vector along with metadata so sources can be cited later). You only click upload, but any of those steps can break. A scanned PDF is an image with no text in it. Tables often have their columns fall apart.

A chatbot that answers badly usually has badly ingested documents, not a bad LLM.

For Bidly, the team did not throw the old user guide in. The user guide had drifted away from the code: the admin menu had moved into Settings, and the Houselink screen was missing. A chatbot answering from wrong documentation is worse than no chatbot. Instead, the team rewrote 11 Markdown files from the source code and the docs in the repo, split by topic: overview, glossary, the opportunity lifecycle from S0 to S8, roles and permissions, screen-by-screen guides, step-by-step tasks, quotations, entering money amounts, per-industry configuration, FAQ, current limitations. They deliberately contain no passwords, demo accounts or environment variables. Anything that goes into Knowledge should be treated as something the chatbot may say out loud.

Four principles for writing documentation that a machine will read, the opposite of the habits of writing for people:

- **Every `##` section is self-contained.** Repeat the subject, don't write "as above". The machine receives separate pieces, and any piece that says "as above" has lost its meaning.
- **The heading is the sentence the user types.** "Làm sao nộp bản final?" (how do I submit the final version?) matches more easily than "Quy trình nộp hồ sơ" (document submission procedure), because the heading is inside the chunk and pulls the vector closer to the question.
- **Include both the Vietnamese name and the code.** "S4, Đang đấu thầu" (S4, bidding in progress), "BD_DIRECTOR", "Tender Room". Whichever way people ask, it matches.
- **Repeat the important things on purpose.** The stage transition rule appears in the lifecycle file, the permissions file and the FAQ. When you write for people, repetition is bad. When you write for RAG, repetition is insurance.

## Chunking: the first real mistake

Documents have to be cut up for two reasons. A prompt has a limit and every word costs money, so you can't stuff all ~134 KB of Bidly documentation into every question. The subtler reason: each chunk has exactly one vector. If a chunk talks about quotations, permissions and the Tender Room all at once, its vector is the average of three topics, not close enough to any question to be picked.

The core trade-off: a small chunk is found precisely but lacks context, a large chunk has the context but is hard to find. Dify offers three modes. General: the chunk used for searching is also the chunk handed to the LLM. Q&A: index by question, return the answer that goes with it, a good fit for an existing FAQ. Parent-Child: search with small children for precision, hand the large parent to the LLM so it reads enough context. Bidly chose Parent-Child because all 11 files are clearly divided into `##` sections.

Picking the right mode is not enough. The first time it was configured, the team put the two delimiters in each other's places:

| Parameter | Initially | Fixed |
| --- | --- | --- |
| Parent · delimiter | `\n\n` (paragraph) | `\n##` (section) |
| Parent · max length | 1024 characters | 2500 characters |
| Child · delimiter | `\n##` (section) | `\n` (each line) |
| Child · max length | 512 characters | 400 characters |

The parent was cut by paragraph, so one `##` section shattered into several loose pieces. The later pieces lost the heading and lost the subject. The preview of the overview file came out as 12 chunks, one of them only 105 characters long, and read on its own you couldn't tell what it was talking about. The fix: cut parents on `\n##` so each section is one parent, and since the longest section is about 2,270 characters, set the maximum to 2500. Cut children on `\n` so each line, each bullet, each step is one child.

::callout{type="warning" title="The lesson"}
Always click Preview before you Save. Open a few chunks and read them. If you can't understand one yourself, the LLM can't either.
::

## Retrieval: the second real mistake

A question goes through six steps: embed the question with the same model used at ingest, find the Top K chunks, rerank, filter by score threshold, and only then does the LLM read the chunks in the prompt and write the answer. The LLM only shows up in the last step. The first five steps decide what it gets to read.

There are three kinds of search. Vector search understands synonyms and different ways of asking, but it is weak on codes, proper names and numbers: "S4" and "BD_DIRECTOR" have no clear "meaning" the way a sentence does. Full-text matches words and codes exactly, but it doesn't know that "duyệt tham gia thầu" (approving participation in a tender) and "Go/No-Go" are the same thing, and word segmentation is harder in Vietnamese than in English. Hybrid runs both and blends them. Bidly sets a weight of 0.7 for meaning and 0.3 for keywords. When the documentation is full of codes and jargon, Hybrid is the safe default.

Three parameters in Dify's Retrieval Setting decide what the LLM reads:

- **Top K.** Too low and points go missing, too high and it gets diluted and costs money. With Parent-Child, each result is already a complete section, so Bidly recommends 4.
- **Rerank model.** It reads each question and chunk pair and scores it again. Slower than cosine, but more accurate. Bidly uses `jina-reranker-m0`.
- **Score Threshold.** Drops chunks below the threshold. Set it too high and it wipes out the correct results too. Bidly has it turned off for now, to be turned back on after testing.

The incident unfolded in this order. The team added the `jina-reranker-v3` reranker with a threshold of 0.7. Testing the query "bidly" on the Knowledge Retrieval node: empty result. Assuming the threshold was too high, they turned the threshold off: still empty. They switched to `jina-reranker-m0`: results straight away.

The clue is in the word "multimodal". The embedding `gemini-embedding-2-preview` is a multimodal model, and Dify warns that you should pick a multimodal reranker when the embedding is multimodal. v3 only reads text, while m0 is multimodal and multilingual. The exact mechanism behind v3 returning nothing is something the team has not determined. What is certain is the observation: switch to a reranker of the same kind as the embedding and it works.

Two lessons: the embedding and the reranker are a pair, choose them at the same time. And the Knowledge Retrieval node in a workflow has its own retrieval setting, so changing things in KB Settings may not be enough. As a side note, a threshold of 0.7 was also too high for this data.

## The LLM uses the chunks: a prompt that forces it to stick to the documents

In the last step, the LLM receives a prompt made of three parts: the rules of the game (the system prompt), the chunks that were found, and the question. The chunks are the book pages on the desk, the system prompt is the exam room regulations. The most important rule in Bidly's system prompt:

> Answer only on the basis of the context provided from the Knowledge Base. If the context has no information, say clearly that the documentation does not cover it and suggest asking the system administrator. Do not invent features, buttons or numbers.

When retrieval misses, the LLM still writes a very fluent answer. If you don't forbid it, it makes things up.

## The three architectures Bidly has gone through

The simplest version is a 4-node chatflow: Start, Knowledge Retrieval, LLM, Answer. One LLM call per question. Two real mistakes at the Answer node: it printed `reasoning_content` as well, so users saw the model's "inner monologue", and the same variable was attached twice, so the answer was repeated.

The 4-node version searches exactly once, using the question verbatim. A two-part question, or a follow-up like "thế còn vai BD?" (and what about the BD role?), easily misses. Bidly has gone through three versions:

| Architecture | LLM calls · greeting | LLM calls · question needing the KB | Multi-part and follow-up questions |
| --- | --- | --- | --- |
| 4-node chatflow | 1 | 1 | Searches once, question verbatim |
| LLM → Question Classifier → Agent or chitchat LLM | 3 | ≥ 4 | Agent splits the parts, searches again |
| Start → Agent → Answer (current) | 1 | ≥ 2 | Agent splits the parts, searches again |

The current version wraps Knowledge Retrieval in a workflow of its own, publishes it as a tool, and plugs it into the Agent. The wrapping is necessary because the Agent node doesn't accept a Knowledge Base directly as a tool. The Agent reads the question, decides whether a lookup is needed, writes the query itself, receives the chunks, looks again with different keywords if that isn't enough, and only then answers. A greeting gets answered directly.

Removing the classification layer cuts the LLM calls from at least 4 down to at least 2. The price: the Agent does its own classifying, so it may skip the tool and answer from general knowledge. That is blocked with the instruction "every question related to Bidly must call the tool, and when in doubt treat it as related", and with the test suite. One operational note: if you change the reranker or Top K inside the tool workflow, you have to Publish the tool again.

The rule for choosing: start with the simplest structure. Only move up when the test suite shows it missing on the kind of question real users often ask.

## Two-layer testing

A chatbot's wrong answer can come from two layers: the wrong chunks were found, or the right ones were found and the Agent used them wrong. If you only chat with it and look at the final answer, you can't tell which layer the fault is in. So split them apart.

**The hit test** checks the finding step, with no LLM involved. Type the question into the Knowledge's Retrieval Testing and look at the list of chunks returned, with their file names and scores. Prepare an "expected file" for each question beforehand. It passes when the top 1 to 2 results belong to that file. Scores are only for ranking within the same question, not for comparing across questions. If the right file shows up nowhere, the documentation is missing something or the chunks are broken. If it shows up but ranks low, tune Hybrid and the reranker.

**The Agent test** grades behaviour, not whether the answer is good or bad. "Chào bạn" (hello) and "thời tiết hôm nay" (today's weather) must not call the tool. "S4 là gì" (what is S4) is short and vague, but it must call the tool. The two-part Go/No-Go question has to be split into two queries. The follow-up "vai nào làm được?" (which role can do it?) has to be rewritten as "vai nào được nộp bản final" (which role can submit the final version) based on the history. With the trap question "Bidly có tích hợp SAP không?" (does Bidly integrate with SAP?), retrieval still returns off-topic chunks because the threshold is off, and the Agent has to notice that the chunks say nothing about SAP and answer "tài liệu chưa đề cập" (the documentation does not cover this). The finding step never says "there is nothing" on its own. The one who stops the fabrication is the Agent.

Whichever layer it fails at, fix it at that layer. If the hit test fails, fix the documentation or the retrieval. If the Agent test fails, fix the instruction or the tool description, not the Knowledge.

## The bot answers wrong? Check in this order

The order goes from the root up to the tip, the same order the data flows in:

1. Does the documentation actually talk about that?
2. Do the chunks keep the heading and the subject? Look at Preview.
3. Does Retrieval Testing bring back the right chunk?
4. Are Top K and the score threshold throwing the right chunk away?
5. Are the embedding and the reranker a matching pair?
6. Does the prompt force it to rely only on the documentation?

The usual reflex is "the bot is so dumb, switch to a fancier model". That is almost always the wrong place. Both of Bidly's big mistakes, the shattered chunks and the reranker returning nothing, sit at steps 2 and 5. Changing the LLM would have rescued nothing. Switching to a fancier LLM is the last step, not the first.

## Advanced exercise: the agent loop

The agent loop is a cycle of Think, Call a tool, Observe, repeated until there is enough information. That is the idea behind ReAct. The step most often skipped: the loop only knows "not found yet" when the tool is able to say so. Bidly has Score Threshold turned off, so the tool always returns the Top K chunks even when they are off-topic, and the Agent never sees an empty result. Two ways to create that signal: turn the threshold back on at around 0.3 to 0.4 after running the hit test, or add a Template node that returns the text "KHÔNG TÌM THẤY" (NOT FOUND) when the list is empty.

Then switch the Agent's Strategy to ReAct, set Maximum iterations = 3 to block infinite loops, and add an instruction: on an empty result, change the keywords, Vietnamese name to code and the other way round, then call again. But the current FunctionCalling strategy can also call the tool several times. What sets ReAct apart is that the thinking loop is clearly visible in the log and that it works with models that don't support function calling, and in exchange it usually costs more tokens. Run the same Agent test suite on both strategies and compare the numbers. ReAct is not better by default.

If you are interested in raising an agent that runs for the long haul, beyond a Q&A chatbot, [the post on medusa-ai's persona, memory and guardrails](/writing/autonomous-ai-agents-medusa-vs-2026-research) is the next step.
