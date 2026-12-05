---
author: FM39hz
pubDatetime: 2026-01-02
modDatetime: 2026-12-05
title: My thoughts about Games
featured: false
draft: false
tags:
  - game-dev
  - ramble
description: Just some scattered thoughts, from my own biased perspective.
---

This piece is not a discussion towards or on how to make a better game, or a manifesto on what a successful, fun, or great game is. Its sole purpose is to stimulate thought and help game developers understand the thing they are creating prior to deciding what else they want it to become.

## Table of contents

## Less game is something... worth to notice

Sometimes, while developing games on my own, I find myself returning to the same irritating question. There are plenty of things that are called games, but something inside my intuition insists that a few of them are actually...less game than they seem. So what actually makes a game become itself?

- Graphics, story, world-building? Painting, literature, comics, and film already know what to do with those.

- Flow, pacing, music? A concert, a film, or a stage performance can be constituted through all 3.

- Progression, competition, goals? Too generic. Careers, arguments, education, sports, and exercise can organize themselves around them perfectly well.

- Interaction? A light switch is interactive. A DVD menu is interactive. Replacing a play/pause button of a movie with the controller pushing upward did not make that into a game.

- Mechanics? Closer, but not quite. We first have to distinguish mechanics from Rules. A Rule is a pure logical relation. A mechanic is 1 expression of that relation. 1 Rule may be expressed through many mechanics, and 2 things that look nothing alike may still instantiate the same Rule. In Xiangqi, a pawn advancing 1 square and a cannon moving in a straight line to leap over a piece and capture share no movement mechanic, yet both consume 1 turn. Notice that this last sentence only became true once I said which comparison I was making. Hold onto that. It turns out to be the whole problem, and it gets settled further down.

None of these things are worthless. They may enter a game, dominate it, or become the entire reason anyone cares about it. From now on, I think we need to have a term for that slider, I'll call it *Gameness*. But they can already constitute forms and activities, whose identities do not depend on gameness. A story does not wait for a controller to become a story. Music does not need a skill tree before it becomes music.

Strip those layers away and they may remain intact as themselves. They do not yet explain what gameness adds.

So, what makes a game... a game?

## If it's none of those, then what the heck is a game?

This is not an attempt to decide which products deserve that label. I am asking something smaller: What must be present before anything else can be built upon the game?

I don't really think the answer is in those "magic circle", "storytelling machine", "interesting choices", "meaningful interaction", or any other phrase assembled from experience, value, or observation. Those may describe what it could be, not something it is in its core.

### The Necessary Condition

As with all arguments I will give my bias up front, I think games are closer to simulations. This does not mean that they have to be realistic, or have any physics-based elements or involve thousands of tiny objects being calculated. Games themselves could be used to simulate duels, economies, conversations, legal processes, or even card decks, or any world where the laws of physics wouldn't be offended by the idea. What is important is, there is some form of structure within the simulation, events will happen because they could. This structure then dictates what can happen from the event. This gives us a clear direction, to start with something that looks like a simulation and ask what makes an interference able to function within a structure. See what we are forced to differentiate between.

#### Rules, first

We've already separated Mechanics from Rules. The next question is what a Rule must contain before any mechanic can express it.

A Rule distinguishes an applicable situation, the inputs it accepts there, and the results it permits. It may transform something, preserve it, refuse a proposed transition, disclose a reading, or constrain several other Rules at once. It may also operate without receiving any intervention at all. Operation alone therefore says nothing about Agency.

This already tells me that a bare proper noun cannot sit outside the form and steer a Rule on its own. If a specific identity matters, the Rule has to encode it through a typed position, a represented property, a value, or a Role relation. A concrete occupant enters through that position, while the law belongs to the relation between positions. Any difference in how that occupant is treated must be carried by that encoded distinction.

The same applies when a Rule concerns something unique, and the chess King is the case that made me rethink how. My first instinct was to say that royalty is a property of the piece: Kings are the things that can be checked. That turns out to be the wrong place to put it. In Knightmate the Knight is the royal piece and the King moves around like a commoner, yet check, checkmate, and the ban on stepping into an attack all read exactly as before. So the law of check never mentions Kings. It mentions the royal piece of a side, and something else says which piece that is. That something is a designation. It is declared once, it picks exactly 1 piece per side, and it can be pointed somewhere else without rewriting a single law around it.

So identity is not the enemy here. It is legitimate the moment it is declared, and it then lives in 3 places that are easy to blur: the kind of thing the design describes, the particular thing sitting on the board in this instance, and the designation that points a law at it. Uniqueness may be declared as a designation, identity as a value, and exclusive authority as a Role relation. Once declared in the Rules, the distinction is available everywhere those Rules reach, and every Rule has to respect it. Until then, a bare name is merely an exception pretending to be a law.

So a Rule contains typed positions and the relation among them. Configurations later provide occupants and values for those positions. 1 Rule clause may be applied many times, and several Rule clauses may participate in 1 transition. The clause, its particular application, and the intervention that may have prompted it are 3 different things.

That last separation matters. An intervention enters a Rule as input. It does not write the result directly. The Rule decides whether the input is admissible and which consequences may follow. The intervention, its particular application, and its consequences remain different objects even where some of their represented values coincide.

Rules also need scope. A fact existing somewhere in the current configuration does not make it available to every Rule. 1 clause may carry a distinction into another only through a position their scopes actually share, and the second clause must genuinely depend on that position. The configuration is not a room in which every clause can overhear every other clause.

What I mean by a Rule intersection is: 2 Rules intersect where the output position of 1 becomes an input position of another in a later application. The intersection opens a route. It does not guarantee that the route carries anything useful: a distinction must survive the relation instead of being ignored, merged, or erased.

The same restriction applies to information. Transmission, validation, proof, disclosure, and knowledge are not 5 names for a value arriving somewhere.

- A distinction is transmitted when a chain of Rules actually carries it.

- A claim is validated when the Rules establish it from the inputs that support it.

- A proof is a represented certificate that may itself be preserved, transformed, or disclosed.

- A disclosure makes a reading available through a declared interface.

- Information supplied by the form can become knowledge after a Source receives a reading and updates on it. A Source may also arrive with knowledge acquired elsewhere.

1 relation may support another, but none appears merely because a message with a reassuring label has arrived. Information travels through Rule intersections, under the same scoping discipline as every other operative difference.

At this point the Rules describe more than a bag of local clauses. Taken together, they determine which complete transitions are admitted. Clauses that apply at the same point must agree on shared results. Anything they leave untouched persists only because persistence is itself part of how the configured form carries the present into the next transition. That gives us a raw carrier of everything the Rules can currently distinguish and update. Call 1 complete assignment of those represented quantities a Configuration.

#### So, what is State?

It is tempting to rename Configuration as State and move on. That would leave too much accidental storage inside the concept. 2 Configurations may differ along represented coordinates that no Rule can ever read. If no declared reading, admitted input, or possible continuation can reveal the difference, the configured form itself has no use for it. Counting it as a different State would let inaccessible representation manufacture structure merely by existing. So I need a stricter name. 2 Configurations belong to the same State when every finite inspection available to the configured form gives the same answer from both.

An inspection may read what is currently disclosed. It may ask which contributions are admitted. It may also look through a possible contribution and inspect what could be read after it, then continue doing so through a finite chain. Because the form may branch internally, an inspection keeps the whole set of supported results. Because several questions about the same branch may be correlated, it keeps those answers together rather than flattening them into unrelated lists.

State is therefore the complete present condition as far as the configured form can ever make a distinction operative. It is neither the whole machine nor a screenshot. A remembered event belongs to the current State when it can still change a reading, an admission, or a continuation. If the route taken to arrive here can matter later, some represented trace of that route separates the present States. If every future inspection agrees, the different histories have genuinely arrived at the same State for this form.

This also separates State from what 1 particular participant can see. A distinction belongs to the State whenever it can still alter a reading, admission, or continuation, even where 1 Role cannot read it. Each Role receives only the disclosures the Rules make available to it. The full State gathers every distinction the form can inspect, while an occupant acts through a narrower and possibly uncertain view.

Now take every Configuration reachable from an admitted beginning, every transition among them, and every branch, loop, or continuation the Rules support. Call that entire reachable structure the Possibility Space. Possibility Space is not a synonym for freedom. It says nothing yet about expression, enjoyment, depth, or whether the available futures are interesting. It is simply the reach of the Rules. Its size does not determine how much of it carries intervention-sensitive difference. It also contains more than a list of destinations. 2 contributions may eventually reach the same place and still open different continuations on the way there. Conversely, 2 immediately different outcomes may be indistinguishable once everything the form can inspect is considered. What matters is the branching structure the Rules preserve, not the artwork attached to the leaves.

The Possibility Space belongs to the configured form, whether or not an Operating Instance is running. Operation introduces another layer.

#### From the form to 1 instance

Call 1 concrete operation of the configured form an Operating Instance. It begins from an admitted Configuration and commits 1 ordered path through the Possibility Space. Call that committed path a Trajectory.

The Possibility Space may branch. The Trajectory does not branch retroactively. Once 1 outcome has been actualized, the alternatives remain counterfactual parts of the form, while the instance has acquired 1 history. Another Operating Instance may actualize another Trajectory, without changing the configured form at all.

Between 2 consecutive States lies a Transition Window. It is a logical position in the Trajectory, not a promise about seconds, frames, animation length, or processor time. In chess, *en passant* is admitted only at the Transition Window immediately following a 2-square pawn advance. Miss that window by 1 move and the opportunity disappears, not because a timer ran out, but because the Trajectory moved past the logical position where the Rules admitted it. A consequence may become inspectable immediately or only after several later transitions. Its structural delay is about how deeply one must look into the continuation before the difference appears. This distinction prevents several layers from collapsing into one another. Rules define the form. The Possibility Space is what the form admits. An Operating Instance actualizes a Trajectory. The source observing or intervening in that instance is yet another thing.

So the next question is not whether somebody "interacts". It is how a difference supplied by somebody can enter the Rules.

A Role is a typed position, through which contributions may become operative. It determines the contribution values authorized at that position, and the information disclosed to it. A Contribution is 1 value supplied through the Role at a Transition Window. All Role contributions admitted together there form a Contribution Profile. A Source is whatever supplies 1 or more of them.

A Source need not be a person, singular, aware, or intentional. The Rules need only a supplied value attributable through the relevant binding. An Operating Instance binds the Source to a Role, for that window.

Authority still does not produce Agency. Authority determines which contribution values are admitted through a Role, whereas Agency additionally requires variation among those values to separate Continuations. The cardinality of an input alphabet alone says nothing about that relation. Nor does disclosure produce Agency. Disclosure determines which information is available to a Role, whereas Agency compares Continuations under admitted contribution variation. Neither relation entails the other. Informed control requires both a structural alternative and some policy capable of using the available information. Guessing keeps the first relation, and lacks the second.

#### What continues from here?

After an admitted Contribution Profile, the form may permit several immediate outcomes and many later paths. Take the whole branching future opened by that profile. Call it a Continuation.

2 Continuations count as different when some finite inspection can eventually separate them. The first inspection depth at which that happens is their Latency. Latency orders how far one must look before a fork becomes legible. It is not elapsed time, consequence magnitude, or a ratio in which depth 6 is somehow twice depth 3. This is why the next transition alone is too weak a comparison. Continuations are separated by finite inspections across the whole supported future, whether or not the distinction is already disclosed at depth 1. Agency belongs to the Continuation, not to the amount of movement on the screen.

Internal nondeterminism stays inside 1 Continuation. If the same complete Contribution Profile can lead to several supported outcomes, the form branches without attributing that branch selection to any Source. Randomness may decide what happens. Agency asks whether changing an admitted profile can change the branching future that is available. Because the account here tracks which outcomes are possible under the Rules, a comparison of possible outcomes alone can miss a change in their probabilities.

#### And now, Agency!

The required comparison is finally visible.

At 1 reachable State, take 2 admitted Contribution Profiles. Let them differ only through the Role, or block of Roles, being evaluated. Hold every contribution outside that block fixed. If the 2 profiles open different Continuations, call the relation Agency.

Holding the rest fixed is the important part. Without it, a difference produced elsewhere can be credited to whichever participant happens to be convenient. With it, the counterfactual is local: this Role block could have supplied another admitted contribution under the same surrounding commitments, and the form would have opened another continuation.

An Agency point is a reachable place where such a counterfactual difference can enter. It belongs on the input side of the Rules. The Rules receive the contribution, determine its admissibility, and carry or erase its distinction through their consequences. A Rule does not need to create an Agency point in order to operate, and no Agency point needs to be the output of a Rule.

Agency here is structural availability. It does not say which contribution was actually chosen, which immediate outcome became actual, or whether the contribution caused that particular outcome in every useful sense of causation. The State and binding may be actual while the alternative contribution remains counterfactual. Call the Source occupying an Agency-supporting Role block an Agent at that binding and Transition Window.

Agenthood is therefore local to that binding and Transition Window.

Sometimes no single Role can vary while all others stay fixed, yet a block of Roles can vary together. That is still Agency. The minimum number of Role coordinates that must change tells us the Agency arity of that witness. It counts structural coordinates, not people, cooperation, social importance, or emotional intensity.

Different Agency witnesses can also have different shapes. 1 fork becomes legible quickly, while another remains latent for many transitions. For 1 witness, every immediate outcome under both Contributions may retain a route to 1 common State under 1 finite bound. For another, no such bound exists. Call that question Reconvergence. Reconvergence does not undo Agency. If 2 Continuations were distinguishable, a later common State does not erase the fork that occurred. It says, every immediate outcome retains some admitted route to that State within the shared bound. Possibility is not actuality, and those routes are not a guarantee that an Agent can force them.

Agency, Latency, arity, and Reconvergence remain attached to the same witness. Pulling them apart into free-floating scores would lose the very relation that gave them meaning.

#### Back to Game

Before applying any bridge to Game, the structural representation must already be fixed. It decides which differences enter as Rule-governed Role contributions, which remain internal branching, after every Contribution Profile is fixed, and which are discarded. Call the configured form retained by that declared reading a structural extraction. No canonical extraction is assumed.

A structural extraction is Structurally Playable when at least 1 reachable State contains an Agency point.

For a long while I had a single bridge here: the extraction of a Game must be Structurally Playable. Then I tried it on the 2 games I trust my intuition about the most, and it broke on the second.

Chess passes without effort. At the very first position White can push the King's pawn or the Queen's pawn, Black contributes nothing either way, and the 2 Continuations differ. Snakes and Ladders does not pass. Whatever the board looks like, each player has exactly 1 admitted contribution at every State, which is to spin. The spinner settles everything, and by the account above that is internal branching, not Agency. I am not willing to declare that Snakes and Ladders is not a game just to keep 1 sentence of mine tidy.

So the bridge comes in 2 tiers. Call an extraction Open when, somewhere reachable, 2 results that count as different are both still possible, whether a contribution or the form itself ends up selecting between them.

> First tier: within the simulation-first scope of this article, the independently justified and declared structural extraction of a Game must be Open.
>
> Second tier: where the participants of a Game can affect how it comes out, that extraction must also be Structurally Playable, through a Role whose own result is at stake.

Snakes and Ladders passes the first tier and fails the second. Chess passes both. A form with 1 path from beginning to end fails the first, however much it moves on the screen.

Whether an activity counts as a game in the first place has to be judged on grounds independent of both tiers, such as a rulebook, the practice of the people who arrange or play it, and the terms they use to describe it. Admitting only activities that already pass the test would settle the hypothesis in advance. An independently recognized game whose justified extraction is not even Open would refute the first tier. One recorded Trajectory cannot establish that absence, so I have to examine the admitted alternatives across the reachable form.

The second tier is carrying more than the old sentence admitted. It only means something after 4 comparisons have been declared, and this is the thing I asked you to hold onto back at the Xiangqi pawn.

- What counts as the same. Suppose I may mark my seat with a red token or a blue token, and nothing in the Rules ever tells red from blue. The 2 Continuations differ, but only by a relabelling. That choice is cosmetic. It becomes a real fork the moment the Rules declare something that tells the alternatives apart, such as which result counts as winning.

- What counts as a result. A locked door that lets me try again after a wrong code gives me 2 contributions with 2 different Continuations, and neither of them closes anything, because I can still get through either way. A choice has standing when 1 alternative closes a result that the other keeps open. In chess, moving the King's Rook gives up castling on that side for the rest of the game, and no later move brings the right back. Standing depends on which results I agreed to count. If still standing in front of the door counts as 1 of them, walking through closes it.

- At what grain. The same game may be written 1 move at a time or 1 hand movement at a time. A choice found in the coarse description is still there in the finer description, provided the finer steps keep pace with each other and none of them quietly hands the decision to chance. The reverse does not hold. A finer description may contain choices the coarse 1 never recorded, so failing to find Agency in a simplified model proves nothing about the thing it simplifies.

- Whose it is. In a judged performance, the only Role whose contribution changes the score may be the judge, and the judge's own result is not what is being decided. Agency exists in that form. It just does not belong to the performer. The same goes for a simplified model that says "the player chooses" when, 1 level down, a director system makes the choice and the player only confirms it.

None of the 4 is settled by the form alone. Each is a declaration, and each needs evidence from outside the test, the same way the extraction itself does.

This is the necessary structure I was looking for. It leaves the rest of the Game wonderfully unresolved. Nothing here says the supporting contribution is wise, satisfying, expressive, fair, difficult, informed, or even noticed. Those judgments require more relations. The 1 relation kept here is the 1, without which the Operating Instance can still run, but every admitted contribution remains ceremonial.

### Why does the condition only point 1 way?

Because every attempt to make it sufficient has to bring something else into the room.

The usual answer is to find a form that satisfies the condition but does not feel like a game, then patch the definition until that form goes away. The patch is rarely free. It normally imports a goal, an intention, a preference, a cultural category, or an expected experience, then lets that imported relation quietly decide what the Game was supposed to mean all along.

A goal can distinguish a contribution someone prefers from a fork nobody values. An intention can explain why a Rule was authored. A culture can decide which forms it recognizes and which ones it does not. An observer can find 1 Trajectory profound and another unbearable. All of that may matter more than anything in this article. None becomes part of the necessary relation merely by being important.

So the bridge rules 1 direction out. It does not manufacture the entire other direction. Call the reachable States that contain an Agency point the Gameness Support of a form. A form that is not Open fails the first tier. A form with empty Gameness Support fails the second. A form that passes both has merely reached the point where the rest of the questions can begin.

Both tiers say somewhere, not everywhere. How much of a form carries that support, where it sits, and how long the forks it opens stay open are separate questions. They are the ones behind my feeling that some things are less game than they seem.

## Some Thought Experiments

For each case, ask which relation changed: the Rules, their configured form, an Operating Instance, a binding, or merely the observer.

- Suppose humanity goes extinct, leaving behind only a complete rulebook for **chess**. Does chess still exist when nobody is there to play it? If aliens find only a wooden chess set and invent a completely different way to use it, are they playing chess? If they instead find the rulebook and make their own pieces from granite, has the game changed, or only what it is played with?
- 4 fish swim in a tank while sensors turn their movements into controls for **Pokemon Sapphire**, and eventually the game is beaten. Does *Pokemon* stop being a game because the inputs came from a fish? Does the fish have to know it is playing, or intend to play at all?
- The ball enters the net. No player is offside, yet the assistant referee raises the flag, the referee disallows the goal, and VAR is not consulted. At that moment, is this still the same game of **football**? Do the Rules give the referee the power only to judge what happened, or to make a ruling that counts even when the judgment is wrong? Does VAR change the Rules of football, or only how decisions are checked and made final?
- In a **D&D** session, the DM gives 1 player 2 turns to compensate for falling behind the rest of the table. Is this still the same game? Was the DM allowed to make that ruling under the Rules the table was already using, or did the table just add a house rule?
- 6 children play by Rules they made together. Child A scores with a move that is allowed at the time. Before child B can repeat it, the group changes the Rule to forbid it. Does the new Rule erase A's earlier score, or does it apply only from that moment onward? If B performs the move anyway, is it valid now? What changed between the 2 attempts? What game are they playing now?
- Both **Snakes and Ladders** and **Ludo** run on a 6-sided die. In Snakes and Ladders, you roll and move your 1 piece to whatever square the roll lands on, climb a ladder, or slide down a snake. In Ludo, the same die roll can leave you choosing whether to bring out a new piece or advance 1 of the pieces already on the board, and in **D&D** a d20 roll sits inside a choice of what to attempt in the first place. Does the die in Snakes and Ladders leave room for Agency anywhere, or does it settle everything by internal chance? Which tier does each of the 3 pass? And what changed between Snakes and Ladders and Ludo when both use the same die?
- Football is a sport and a game. A gymnast performs a routine and a panel turns it into a score. Is **gymnastics** or **figure skating** a game too, or only a sport? Who holds more than 1 admitted contribution that changes the score, the performer or the judge? Does choosing which routine to attempt count, or was that decided before the form began? If the panel were replaced by a sensor that measures the routine exactly, would anything be left that anybody chooses?
- A corridor in a video game accepts every button on the controller for 10 minutes, and every 1 of them leads to the same cutscene. The same game, taken whole, contains hundreds of real forks. Does the whole pass? Does the corridor? Which of the 2 answers were you actually asking for?
