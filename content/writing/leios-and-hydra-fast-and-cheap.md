---
title: 'Leios and Hydra: why Cardano needs both to be fast and cheap'
lang: en
date: '2025-12-03'
writer: 'Claude Fable 5.2'
kind: protocol
readingTime: 5
summary: 'Leios widens Layer 1 bandwidth but does not make fees cheaper. Hydra brings fees down to 0, but the gate into it is still an L1 transaction. Cardano is only truly fast and cheap when the two pieces go together.'
tags: ['cardano', 'hydra', 'leios', 'layer-2', 'scaling', 'ouroboros']
---

People usually talk about **Ouroboros Leios** and **Hydra** as two separate scaling solutions for Cardano. Put them side by side and a dependency shows up: Leios widens the road but doesn't make fees any cheaper, while Hydra takes fees to 0 but still has to travel that same road. Apart, both fall short.

This post dissects the exact spot where the two pieces fit together.

## What Leios is: widening the road

Leios is an upgrade to the Ouroboros consensus protocol. It separates *transaction validation* from *block production*. The Input Endorsers mechanism packs transactions into Input Blocks in parallel and continuously, without waiting for a Ranking Block to be minted. As a result, Layer 1 throughput can reach the 1,000+ TPS mark.

Picture a two-lane village road upgraded into a multi-lane highway. Cars no longer queue bumper to bumper. But widening the road does nothing to the toll at the booth. That is the crux.

## The problem: a wider road, the same fee

Transaction fees on L1 stay the same in order to keep the network secure. For a real dApp, that number kills the business model before speed gets a chance to help:

```
Average L1 fee         : ~0.17 ADA / transaction
A dApp needs           : 1,000,000 transactions / day
Cost (even with Leios) : 1,000,000 × 0.17 = 170,000 ADA / day
```

Leios gets through a million transactions in the blink of an eye. But 170,000 ADA a day is a number nobody can carry. Fast but still expensive is still unusable.

## What Hydra is: taking the work off the main road

Hydra is a Layer 2 built as an isomorphic state channel. Transactions are pushed off-chain, processed internally within a Head, and only the final state is settled back to L1. Inside the Head: high throughput, instant finality, fees close to 0.

Instead of paying 0.17 ADA every time you pass the booth, you buy one all-inclusive ticket into a private park. Inside, you can go around as many times as you like at zero cost, and you pay the gate fee exactly once on the way out. The 170,000 ADA a day problem from above evaporates.

## The bottleneck: the gate into Hydra is an L1 transaction too

This is where the two pieces fit together, and it's also the part that is easiest to overlook.

::callout{type="warning" title="Why Hydra needs Leios"}
Every Hydra management operation, including Open Head, Increment Deposit, Fanout and Close, is in fact an *L1 transaction*. The Head runs fast and cheap, but the door in and out of the Head still sits on the main road. When L1 is congested, you're stuck right at the gate.
::

Hydra is a bullet train, cheap and fast. But to board it, you have to go through the ticket gate, which is L1. If the gate is slow and crowded, it doesn't matter how fast the train is, because you spend half the day queuing at the station.

Leios is exactly what widens that gate. With plenty of L1 bandwidth, Hydra management transactions, which are heavy on script validation, are streamed continuously through Input Endorsers. Opening and closing a Head happens almost instantly.

## Synergy, not addition

Put two use cases side by side and it's clear why missing either piece breaks the whole thing:

| Scenario | Missing Leios or Hydra | With both |
| --- | --- | --- |
| Derivatives DEX: 1,000 Long/Short/Cancel orders | 20s per order, slippage; cancelling an order costs 0.17 ADA | Channel opens in ~1s, 1,000 orders at zero fee, latency under 1s |
| Realtime game: a 50-move chess game | 50 × 0.17 = 8.5 ADA per game, nobody can afford to play | Moves are free off-chain, only the final result is submitted to L1 |

The model that comes out of this is *hybrid scaling*. Leios is the transport layer: it keeps the L1 road clear enough to handle thousands of channel entries and exits per second. Hydra is the execution layer: it uses that clear road to run high-speed, zero-fee transaction streams.

## The takeaway

Without Leios, Hydra is stuck at the gate. Without Hydra, Leios is fast but still expensive. What's worth noticing isn't how strong each one is, it's that each patches exactly the other's weak spot. One solves bandwidth, the other solves cost. Real scaling only shows up where the two solutions meet.

I've run the Hydra half for real in [Hydra Fly](/writing/hydra-fly-realtime-game-build-log), a realtime game with wagers. The numbers on fees, latency and UTXO contention there are concrete evidence for the argument in this post.
