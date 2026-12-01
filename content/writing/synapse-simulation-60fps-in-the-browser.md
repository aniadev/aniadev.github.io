---
title: 'Simulating a synapse at 60 FPS in the browser: the engine computes, the renderer draws'
lang: en
date: '2026-06-12'
writer: 'Claude Fable 5.2'
kind: engineering
readingTime: 6
summary: 'Architecture notes on bio-synapse-visual: simulating thousands of diffusing ion particles in the browser at 60 FPS with Vue and WebGL. The secret is one dividing line: the engine computes, the renderer draws, and neither touches the other''s job.'
tags: ['simulation', 'webgl', 'vue', 'architecture', 'neuroscience']
---

These are the technical notes for [bio-synapse-visual](https://github.com/aniadev/bio-synapse-visual), a tool that visualizes synaptic dynamics at the molecular level, running right in the browser. I tell it with everyday examples, so you can follow along without knowing any code. The biology behind the tool is in the post [The textbook lies](/writing/synaptic-failure-why-your-brain-misfires).

## The problem: drawing a miniature biochemical factory, 60 times a second

A synaptic cleft is roughly 10-40 nanometers wide. In that tiny space, every time a neuron "fires" an impulse, a whole series of things happens almost at once: calcium channels open, Ca²⁺ ions rush in, the vesicles holding neurotransmitter burst open, and thousands of molecules shoot across the cleft and hit the receptors on the other side.

If you want the viewer to *see* that scene instead of reading an equation, you have to redraw all of it **60 times a second**. Any slower and the human eye catches the stutter, and the illusion of "looking through a microscope" is gone.

> The problem isn't drawing it *beautifully*. The problem is drawing it *in time*.

## The first mistake: letting Vue track every particle

Vue, the project's UI framework, has a habit that is great in everyday life and terrible here: it **tracks everything**. You change one number, and it works out by itself which parts of the screen depend on it and redraws them. Wonderfully convenient for a sign-up form.

Now imagine you hire an extremely conscientious assistant. Every time *one* of thousands of ion particles shifts a little, he runs off to re-inspect the entire room to see whether anything needs to change. Multiply that by thousands of particles, sixty times a second. The assistant burns out. Frames drop.

The fix is to tell Vue: "don't track this part, leave it to me". In the project, the simulation data is kept in a "no tracking" drawer (`shallowRef`). Vue knows it's there, but doesn't watch every particle. The watch-and-draw job goes to someone more professional.

## The line that saved the whole project: the engine computes, the renderer draws

This is the root decision. Everything else grows out of it.

Picture two strictly separate departments:

- **The Physics department (the engine).** The only place allowed to *compute*. This is where the laws of biology, the state of every particle and the random number generator live. It doesn't care what colour anything is or how big it looks. Its job: keep a table of numbers that always matches physiological reality.
- **The Art department (the renderer).** The only place allowed to *draw*. It reads the table of numbers from the Physics department and turns it into a picture with WebGL, which talks directly to the graphics card. It is **not allowed** to change a single number of the simulation. No "rounding it to look nicer", no "nudging a particle for balance".

Why is this line so valuable? Because each department now has exactly one job, and can be optimized like crazy for that job alone. The Art department pushes thousands of particles down to the graphics card in a single pass, which is exactly what a graphics card was born to do. The Physics department, meanwhile, is *clean* enough to be tested like a pure math problem.

::callout{type="insight" title="The guiding principle"}
"Beauty obeys physiology." It sounds like a slogan, but it is an architectural constraint: when the picture and the numbers disagree, the numbers always win. The Art department has no veto.
::

## Causal order must never be reversed

Inside the Physics department there is a heartbeat: the central loop. Every tick runs exactly one sequence of steps, and **the order is inviolable**, because that is how biology works:

The impulse reaches the axon terminal → calcium channels open and Ca²⁺ floods in → neurotransmitter vesicles burst open → the molecules diffuse across the cleft → they bind to the receptors on the other side → the postsynaptic membrane sums the currents and works out the potential.

Swap any two steps and you get the wrong biology. So the loop is hard-coded to follow exactly this flow. Not because the code is tidier that way, but because it is *the law of the world being simulated*. Keeping the causal order right is what separates a simulation from an animation that is pretty but meaningless.

## Random, but repeatable

There is a pleasant paradox here. Real biology is full of randomness: for the same impulse, this time a vesicle bursts, next time it "misfires". To be honest to the biology you have to keep that randomness. But doing research means you need to **rerun it exactly** to compare.

The answer: the randomness here is *seeded randomness*. Every random number comes out of one small machine (`mulberry32`), started from a single "seed". The same seed and the same set of parameters reproduce **100%** of the events, down to each vesicle bursting at exactly the same moment as before.

So you get both. It looks as chaotic as the real thing, but press the button again and the film plays back exactly the same. The configuration and the seed can be exported to a JSON file. Send it to someone else, and when they open it they see exactly the scene you saw.

> Random for honesty. Seeded for verification. You don't have to pick one.

## An unexpected bonus: the Physics department can check itself

Because the Physics department has nothing to do with the picture, it becomes a pure box of numbers: parameters go in, numbers come out. And numbers **can be checked by a machine**.

Does the release law follow the right curve? Does the membrane potential spike and then reset at the right threshold? Each question becomes an automated test (Vitest) that runs in an instant. No need to open a browser, no need to squint at particles. If someone accidentally breaks a law of physiology, the test goes red immediately, before the mistake ever reaches the screen.

This advantage exists only *because of* the line above. Mix the physics into the drawing and you can't test this way, because to ask "are the numbers right yet" you would have to stand up the whole WebGL scene.

## Wrapping up

The whole architecture fits in one sentence: **one place is allowed to compute, one place is allowed to draw, and neither touches the other's job.**

It sounds simple enough to be easy to underestimate. But that thin line is what holds 60 FPS, keeps the biology correct, and opens the door to both exact replay and automated testing. Three things you would expect to have to trade against each other. Not thanks to any magic trick, but thanks to taking the trouble to draw the boundary at the first line of code, and then respecting it to the last.
