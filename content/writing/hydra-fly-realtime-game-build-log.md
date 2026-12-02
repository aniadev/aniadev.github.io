---
title: 'A realtime on-chain game on Cardano Hydra: a log of four breakdowns'
lang: en
date: '2026-04-01'
writer: 'Claude Fable 5.2'
kind: engineering
readingTime: 7
summary: 'Hydra Fly is a realtime game on Cardano Hydra. Four assumptions broke when they met real numbers: a physics-simulating bot, 20,000 ADA locked up as dead capital, fake UTXOs and shard contention.'
tags: ['cardano', 'hydra', 'eutxo', 'scaling', 'anti-cheat', 'game-on-chain']
---

Hydra Fly is a Flappy Bird-style skill game with wagers, running on Cardano Hydra. Sounds simple. In practice, building it meant four times that an assumption I thought was sound broke on contact with real numbers. Each break exposed another limit of the eUTXO model.

This post retells those four in the order they happened. If you're planning to put a wagering game on Cardano, these are the questions you'll have to answer sooner or later.

::callout{type="insight" title="The central claim"}
The problem of an on-chain wagering game is not "connect a wallet and send ADA". It is three constraints that must hold at once: confirmation fast enough not to ruin the experience, fees low enough that small stakes still turn a profit, and *provably fair*: players can verify the result themselves instead of trusting the server.
::

## Why Hydra instead of Layer 1

Cardano Layer 1 confirms a transaction after about 20 seconds and charges a fixed fee for each one. For in-game microtransactions, neither number is acceptable.

A Hydra Head solves all three constraints at once. Inside the Head, transactions confirm in under 1 second and fees are 0. The state can still be settled back to L1 at any time. The rest of this post is about where that theory broke when it ran for real.

## Breakdown 1: the cheater doesn't need to hack

During internal testing, a hole showed up without anyone touching a single line of anti-cheat. The attacker doesn't inject scores or forge signatures. They just read `mapSeed` from the API, rebuild the map on their own machine, run a physics simulation to find the optimal tap sequence, then send exactly that tap sequence over the socket like a real player.

Every anti-cheat layer reported green, because each tap was valid and looked natural. The flaw wasn't in the transactions. The flaw was that the server assumed the person on the other end was actually playing.

::callout{type="danger" title="Physics Simulation Attack"}
No signature was forged. The bot wins by the real rules of the game, the only difference being that it "plays" with a solver instead of a finger. This is the hardest class of cheating to stop: valid at every layer of technical checks.
::

Two lines of defense got the highest priority. Both go for the root: taking away the ability to know the map in advance.

- **A seeded PRNG for obstacle positions.** The server keeps the entire layout, generated from a secret seed. A bot can't pre-compute a flight path without running the real game.
- **Anomaly detection on the score distribution.** A bot always lands near the maximum score, while real people have far higher variance. Tracking the score distribution per wallet over time gives a signal that is very hard to disguise.

## Breakdown 2: locking 20,000 ADA to do nothing

The on-chain leaderboard originally had three layers. The bottom layer gave each player their own UTXO. Sounds reasonable, until you work out the real operating cost:

```
1,000 players   → 2,000 ADA locked indefinitely in the Hydra Head
10,000 players  → 20,000 ADA locked
```

All of that ADA has to be committed into the Head by the admin before it opens, and it can't be withdrawn until the Head closes. For any operator, this is dead capital sitting idle just to hold a place. Not practical.

The fix was to drop the per-player layer entirely. The admin signs directly into the 20 shard UTXOs, an approach I call **Direct Shard Submit**. The result at the 10,000-player mark:

| Metric | Before | After |
| --- | --- | --- |
| ADA locked in the Head | ~20,724 | **724** |
| UTXOs in the Head | 21 + N (keeps growing) | **21, fixed** |
| Change | - | **-96.5%** |

Fewer UTXOs doesn't just save ADA. Snapshots confirm faster and every Hydra node uses less memory. One decision, three layers of benefit. That's usually a sign you've just untied the right knot.

## Breakdown 3: 20 shards, one address, one hole

After the layers were merged, the 20 shards still shared a single validator address. That is an open door for a poisoning attack. Anyone can send ADA to that address and create a fake UTXO carrying a `shard_id` that matches a real shard. If the admin spends the fake UTXO by mistake, that shard's data disappears and is replaced with the attacker's data.

The way to block it is to make `shard_id` a compile-time parameter of the validator. Each shard now has its own Cardano address: 20 shards, 20 addresses. Nobody can create a valid UTXO for shard 5 at shard 7's address, and there is no more cross-contamination between shards.

One more layer on top: an off-chain registry as the single source of truth. Only UTXOs created by the admin and recorded in the registry are recognized. That closes the "create a fake UTXO before initialization" attack vector too.

## Breakdown 4: two players scoring at the same time

This is where the eUTXO model comes to collect. Each UTXO can be spent by exactly one transaction at a time. If two transactions reference the same shard UTXO, only one succeeds and the other is rejected.

With 20 shards and wallets assigned by `keccak256(wallet) % 20`, the collision probability climbs very quickly:

```
5 games/second   → ~2.5% collisions
20 games/second  → ~47.5%
50 games/second  → more than 1 collision per second (unsustainable)
```

This is *shard contention*, the number one enemy of throughput in eUTXO. The fix is a dedicated queue per shard with `concurrency = 1`. There are never two transactions competing for the same shard UTXO.

The key point is why this works on Hydra but not on L1. A sequential queue is only viable when each step confirms extremely fast. On L1, 20 seconds per confirmation turns the queue into a hard jam. On Hydra, under 1 second turns the very same architecture into a high-throughput system:

```
Phase 1: 20 shards × 1 score/second          → ~20 scores/second
Phase 2: batch 10 scores per transaction     → ~222 scores/second (enough for more than 4,400 concurrent players)
```

::callout{type="note" title="Details of the sharding mechanism"}
Why 21 shards, the merge strategy for reading the overall board, and the consistency trade-offs are dissected separately in [21 UTXOs for ten thousand players](/writing/hydra-leaderboard-sharding-21-utxos). On the relationship between Hydra and L1 bandwidth, see [Leios and Hydra](/writing/leios-and-hydra-fast-and-cheap).
::

## The architecture after four breakdowns

```
Hydra Head state (fixed, independent of the number of players):
  20 Shard UTXOs        - each shard holds up to ~200 wallets with their high scores
  1  GlobalSnapshot     - top-N merged from every shard
  ─────────────────────────────────────────────────────────
  Total: 21 UTXOs, 724 ADA locked, ~4 ADA one-time L1 fee
```

The ~200 figure is the capacity of one shard in the current configuration: each entry takes about 40 bytes, so 200 entries come to about 8 KB. Twenty shards can therefore track about 4,000 wallets. When a shard fills up there are two ways to expand: raise the number of entries per shard, or go from 20 shards to 40. The 10,000-player mark earlier in this post is used to compare how much ADA has to be locked, and actually running at that scale needs one of those two expansions. At that point the UTXO count and the locked ADA grow with the number of shards, not with the number of players.

Whenever a player sets a personal best, the flow goes like this. The backend verifies it through anti-cheat and the replay hash. The admin signs a transaction into the right shard. Hydra confirms in under 1 second. The score and its replay hash are recorded permanently. Players can go to the Trust Center and verify every result themselves, with no need to trust the server and no need to trust the team.

## The takeaway

There is no magic trick here. Every breakdown started from an assumption that looked obvious: "give each player a UTXO", "one validator is enough", "just write in parallel". They only broke when they met real numbers.

The value isn't in the tidy final architecture. It's in the chain of questions you're forced to answer to get there.
