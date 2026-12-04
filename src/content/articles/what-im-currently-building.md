---
author: FM39hz
pubDatetime: 2026-12-04
modDatetime: 2026-12-04
title: What I'm currently building
featured: true
draft: false
tags:
  - game-dev
  - samsara
  - project

description: About my game ideas
---

I'm currently building **CODENAME: SAMSARA**, a systemic sandbox game about knowledge, life, and understanding.

> The body dies. The player remembers. The world keeps going.
> A systemic pixel-art sandbox about living many lives in one persistent world. What you learn travels with you, and what you did stays behind.

| What | How |
| --- | --- |
| Genre | Systemic sandbox (part roguelite, part deckbuilder) |
| Visuals | 2D top-down pixel art |
| Controls | Controller-first |
| Platform | PC first, Mobile under consideration |
| Status | Core design locked (October 2026), early prototype running, no public demo yet |

## The premise

In SAMSARA, the character dies and the player remembers.

You play a flawed soul dropped into a world like ours, except souls and magic have been real since the beginning of life. Each lifetime, you wake up inside an ordinary creature that has already lived its childhood, learned a language, and formed relationships of its own. When that body dies, you are projected into another creature under different circumstances, while the world moves forward from whatever actually happened.

Knowledge is the only cheat. A blacksmith's eye for a cracked blade, a sound chemical model, or a half-remembered rumor travels with you across lives. Whether a new body can act on any of it is a separate question.

The world remembers too. What you leave in the soil, water, buildings, bloodlines, laws, and stories outlasts your control. Some traces survive, some rot, and some are misread by people who never met you, with no scoreboard grading good or evil.

## Three pillars and the loop

Everything in SAMSARA is filtered through three pillars:

- **Curiosity** pulls you across lifetimes without artificial quests or XP carrots.
- **Research** lets you record, test, and organize what you learn, knowing that memories can be wrong and fade like real memory.
- **Understanding** happens in your own head when you connect the pieces yourself, and no system can hold it for you.

```text
Observe -> set your own goal -> find the means -> act
-> consequences on the body and the world -> new understanding
-> keep living, or end this life -> meet that history from another incarnation
```

About 90% of progress lives in what you know, and the remaining 10% is the goals you set for a single life. There is no soul XP, no account-wide unlock, and no endgame to reach.

## How the systems fit together

Every creature is built from three coupled parts running under one set of rules:

- **Body** holds innate traits, survival needs, injury, aging, and reflexes. It stays in the world when you die.
- **Mind** holds your knowledge graph, build, and workbench. For the player it crosses lives, though weakly anchored memories fade in the gap between bodies.
- **Soul** holds strain, elastic deformation, practiced limits, and inscribed spells. It is re-projected into a new creature at birth.

### Knowledge as your build

Everything you learn, from a sword stance or a language to a spell or a trade skill, is stored as a graph of knowledge blocks and grouped into editable **schemas**. Loading a build means managing finite cognitive load across two tiers: **System 1** (pinned reflexes that shrink in cost as you drill them) and **System 2** (deliberate, slower to ready). Load too many overlapping schemas and they interfere, slow down recall, or cause you to slip into the wrong move under stress.

You connect blocks on a **workbench**, either in your head in real time (limited by working memory) or at a physical desk with paper, diagrams, and specimens. Physical notes stay in the world when you die, and someone else can read, copy, or misinterpret them.

### Embodied action and healthbar-less combat

You supply intent by choosing a **stance** and committing to an action, while physics, leverage, fatigue, and your body's reflexes decide the outcome. A crouched start drives a higher jump, a planted stance steadies a thrust, and a roll leaves you in a recovery stance that favors a dagger over a heavy polearm.

Combat runs in real time with no health bars and no invulnerability frames on roll. Damage depends on where a strike lands and what it hits. Because raw pixel art cannot show every subtle shift in posture, a trained **warrior's eye** schema reads visible cues and projects a predictive animation overlay onto opponents, limited by lighting, sightlines, pain, and what your incarnation actually knows.

### Physics-grounded magic

Magic has no fixed spell list. A spell is a schema that stretches the soul to tear a rift and draw energy across a dimensional membrane, at a steep dimensional penalty. Understanding real-world physics and chemistry cuts out wasted steps and lowers soul strain.

Real materials act as reactants or catalysts inside a spell's wave, wherever they sit. Sulfur in an ignition wave reacts in your hand, where you threw it, or inside your pack. Spells can also be drawn as physical circles on objects to hold their structure outside the mind, and souls behave like elastic bodies that harden with disciplined practice or deform when pushed past their limits.

### Real-time social and a living world

Dialogue runs in real time without pre-written lines. You choose your **attitude** when speaking and when listening, while lines are generated from what each character actually knows, wants, and remembers. Lies, rumors, trades, and spoken promises all follow the same knowledge-transfer rules.

NPCs run on the same mind and body simulation, driving a bottom-up micro-economy of survival goods, spell reactants, and scarce information. Between your lifetimes, a macro simulation bridges the gap so the world you return to is continuous with the one you left behind.

## Where it stands

The core design was locked in October 2026. **There is no public demo yet.**

The first systems prototype, **P-001**, is running on an in-house C# framework built on Arch 2.1.0, using MonoGame as the initial renderer stack. Right now it puts two bodies and one pushable object in a bare scene to prove the core simulation rules before layering pixel art on top.

![Early character-layering and pixel-art test in Godot 4.7.1 Mono](/articles/asset/samsara-godot-prototype.jpg)

*Early character-layering and pixel-art test from an earlier Godot prototype, before moving the simulation core to my own under development framework based on MonoGame and Arch.*

## What comes next

The first playable slice focuses on **a single complete lifetime** to prove all three pillars together: embodied control and stance feeding into perception, a working mindspace and workbench, and the first set of magic interactions. Multi-life reincarnation and the macro simulation between lifetimes come once that single-life loop holds together.
