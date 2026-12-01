---
title: 'Synaptic failure: why your brain "misfires" constantly and still works'
lang: en
date: '2026-06-12'
writer: 'Claude Fable 5.2'
kind: note
readingTime: 5
summary: 'Textbooks draw the synapse as a switch: an impulse comes in, a signal goes out. In reality, a synapse transmits only 10-40% of the time. The story of synaptic failure, the role of calcium, and why bio-synapse-visual lets you work the controls with your own hands.'
tags: ['neuroscience', 'nervous-system', 'physiology', 'explainer']
---

This is the plain-language version behind one feature of [bio-synapse-visual](https://github.com/aniadev/bio-synapse-visual): the "Textbook ↔ Reality" toggle. You can follow it without any medical background. And after this post you may look at your own brain a little differently.

## The switch everyone was taught

Back in school, the synapse was usually drawn as an electrical switch. Neuron A "fires" an impulse, the signal crosses the cleft, neuron B receives it. An impulse means a transmission. Clean, tidy, easy to draw on the board.

That model is a convenient place to start. But it is **wrong** on one core point.

## The truth: the switch keeps jamming

At normal physiological calcium concentrations, each time an impulse arrives, the synaptic "switch" actually transmits a signal only about **10 to 40%** of the time. And the rest? The impulse arrives, but no neurotransmitter vesicle bursts open. The signal "misfires".

Scientists have their own name for this: **synaptic failure**. The most shocking part is that this is **not a bug**. Your brain is "misfiring" like this right now, billions of times a second, and still running smoothly.

> Not an on-off switch. A die, rolled again every time an impulse arrives.

## Why "misfiring" is a good thing

It sounds counterintuitive, but that unreliability is a feature.

- **Economy.** Releasing neurotransmitter is very expensive. Not "firing live rounds" for every impulse is how the brain saves energy.
- **The volume knob.** Because the transmission probability can change, a synapse has a "louder or quieter" knob. Learning and memory are largely a matter of turning this probability knob, not of plugging in more wires.
- **Noise resistance.** A system in which every single connection is unreliable, but which becomes dependable once pooled into a crowd. That is the kind of robust design every engineer craves.

## Calcium: the one behind it all, and a strange number

What decides whether a synapse "agrees to fire" or not is mainly the **calcium ions** that flood in when an impulse arrives. The more calcium, the higher the release probability. So far, so reasonable.

The interesting part is the *shape* of that relationship. It is not a straight line of the "double the calcium, double the probability" kind. It is a steep curve: release probability rises with the amount of calcium to **nearly the 4th power** (to be precise, an exponent of about 3.8 according to experimental data).

That means it takes **several** calcium ions joining hands before a neurotransmitter vesicle agrees to burst, like a safety lock that needs several keys turned at the same time. A little extra calcium on the steep part of the curve can make the probability jump. This is why neurophysiology is extremely sensitive to calcium, and why so many drugs and toxins aim straight at the calcium channels.

::callout{type="note" title="Where does this number come from?"}
The power curve with an exponent of about 3.8 and the 10-40% probability range in the tool were not made up to look good. Both are based on the experimental research of **Powers & Türker (2010)**. Every scientific note in the app points straight back to that source.
::

## The best part: you get to work the controls with your own hands

Up to this point it is still just words. So bio-synapse-visual does exactly one thing: **it turns this story into something you can drag with your hand.**

There is a toggle between two worlds.

- **Textbook mode.** The ideal switch. 100% of impulses transmit, and the relationship between calcium and probability is a straight line. Exactly as you were taught, and deliberately simplified.
- **Reality mode.** Turn the die on. The probability drops to 10-40%, and the curve becomes a power law. Sit and watch, and you will see the "misfires" with your own eyes: an impulse arrives and nothing bursts.

Then drag the **calcium** concentration slider and watch everything respond instantly. The number of calcium particles changes, the probability curve bends with it, and the rate of "misfires" goes up and down right in front of you. This is the moment a number in a book turns into something you can *feel*.

## If synapses misfire that often, how does the signal still get there?

Good question, and the tool answers it too.

The receiving neuron doesn't listen to just *one* synapse. It **sums**: it pools many small pushes over time, from many connections. Any single one may misfire. But add up enough of them and the membrane potential rises, hits the threshold, and the cell "fires" an impulse of its own, then resets to its resting level.

In the app, you watch this run in real time on the membrane potential graph: small bumps stacking on top of each other, now and then adding up to enough to set off a spike. Reliability does not live in any single connection. It **emerges from the crowd**. Just the way the brain does it.

## Wrapping up

The textbook isn't exactly lying. It tells a simple story so that you have somewhere to start. The truth is far more interesting: every synapse is a die, rolled with a weight that calcium sets along a surprisingly steep curve, and it misfires most of the time. And out of that unreliability, pooled across countless connections, grows the dependable thing we call thought.

The best way to believe that is not to reread the paragraph above. Take hold of the control, flip it to **Reality**, and sit and watch your brain "misfire". If you want to know how the tool manages to draw those thousands of particles at 60 FPS, see the [architecture notes](/writing/synapse-simulation-60fps-in-the-browser).
