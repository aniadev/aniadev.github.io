---
title: 'Leaderboard sharding on Cardano Hydra: 21 UTXOs for ten thousand players'
lang: en
date: '2025-09-02'
writer: 'Claude Fable 5.2'
kind: protocol
featured: true
readingTime: 3
summary: 'On eUTXO, a leaderboard that lives on a single UTXO can process only one update per block. Sharding the state into 21 UTXOs inside a Hydra Head solves both contention and throughput.'
tags: ['cardano', 'hydra', 'layer-2', 'eutxo', 'scaling', 'sharding']
---

In the eUTXO model, a piece of shared state is a UTXO. Each UTXO can be spent by only one transaction at a time. Putting the whole leaderboard on one UTXO means every score write competes for exactly one output. Throughput drops to one transaction per block.

This post is a short note on how I split the leaderboard into 21 UTXOs running inside a Hydra Head, and why that solves the contention problem.

::callout{type="insight" title="The central claim"}
The right question is not "how do I write faster". The right question is "how do two players update their scores at the same time without competing for the same UTXO".
::

## Why one UTXO is not enough

Consider a leaderboard that lives on a single output:

```haskell
-- State lives on exactly one UTXO → global serialization
data Leaderboard = Leaderboard
  { entries :: [(PlayerId, Score)]
  }
```

Every time a player posts a score, the transaction has to spend the current UTXO and create a new one. Two players in the same block will conflict. Only one transaction succeeds, and the other player has to retry. This is a limit of the model, not a bug in the code.

## Sharding the state: split it so nobody competes

The idea is to split the player space into *N* shards. Each shard is an independent UTXO. Two updates that land in two different shards no longer contend with each other.

| Design | Contended UTXOs | Throughput |
| --- | --- | --- |
| Single output | 1 | Low |
| Sharding into 21 shards | 21 in parallel | ~21× higher |

The number 21 is made up of 20 shards holding player scores and 1 global snapshot UTXO that merges the top-N from every shard. This UTXO count is fixed and does not grow with the number of players. Each shard has a limited capacity, about 200 wallets in the current configuration, so going beyond it means raising the number of entries per shard or adding shards.

## The role of Hydra

A Hydra Head moves transactions off-chain while keeping eUTXO semantics intact. Updates confirm with low latency, then settle back to Layer 1 when needed. Sharding *inside* the Head gives you both things at once: low latency thanks to Hydra, high throughput thanks to the shards.

## The trade-offs that remain

Sharding isn't free. There are three questions you have to answer when you apply it:

- **How many shards to pick.** More shards means less contention, but each shard is a UTXO that has to lock ADA and takes up memory on every Hydra node.
- **How to read the overall board.** The top-N is spread across 20 shards. You need a merge step (fan-in) to build the combined leaderboard, and the snapshot UTXO is where that merged result is kept.
- **How consistent it needs to be.** Between two merges, the overall board can lag behind the individual shards. For a game leaderboard, a few seconds of lag is acceptable. For assets, it isn't.

::callout{type="note" title="Read next"}
This architecture has run for real in [Hydra Fly](/writing/hydra-fly-realtime-game-build-log), with numbers on shard contention, the amount of ADA that has to be locked, and how to defend against fake UTXOs. On why Hydra needs enough L1 bandwidth, see [Leios and Hydra](/writing/leios-and-hydra-fast-and-cheap).
::
