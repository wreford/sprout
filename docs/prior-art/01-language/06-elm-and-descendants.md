# Chapter 6: Elm, and the architecture its descendants copied

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

The Elm Architecture is a way to organize an interactive program around three things.

- **Model**: all the state, in one value.
- **Update**: a function from a message and the current model to a new model (and, in Elm, a command describing any outside work to do).
- **View**: a function from the model to what is drawn.

Every click, key press, timer and reply from the network becomes a message. The program never changes the screen directly; it changes the model, and the view follows. The effect of each message is therefore in one place, and the state at any time is one value that can be printed, stored or replayed.

Elm is also known for a second idea: a compiler whose messages are written for the person who made the mistake.

## 2. Where it came from

Elm is a functional language for web user interfaces created by Evan Czaplicki; his Harvard thesis, dated 30 March 2012 on the copy at elm-lang.org (Wikipedia gives April 2012), introduced it as a language for concurrent functional reactive programming of graphical interfaces; I read only its search-result abstract. Early Elm built programs from signals, values that change over time. On 10 May 2016 the post *A Farewell to FRP* announced that Elm 0.17 had removed signals in favour of The Elm Architecture, on the argument that people had become proficient Elm programmers without really learning signals.

Redux, by Dan Abramov and Andrew Clark, appeared in 2015 (Wikipedia gives 2 June 2015 as the first release). Its own documentation says it evolves Flux but takes cues from Elm, and Abramov's own history of Redux says he built it to demonstrate time-travel debugging in a conference talk, *Hot Reloading with Time Travel*, at React Europe 2015. A reducer function takes a state and an action and returns a new state, which is Elm's update with commands moved elsewhere (thunks and sagas were added later to do effects).

On compiler errors, the Elm blog's *Compiler Errors for Humans* appeared on 30 June 2015 for Elm 0.15.1, and *Compilers as Assistants* on 19 November 2015 for Elm 0.16.

## 3. How it works

```elm
type Msg = Increment | Decrement

update : Msg -> Model -> Model
update msg model =
    case msg of
        Increment -> model + 1
        Decrement -> model - 1

view : Model -> Html Msg
view model = button [ onClick Increment ] [ text (String.fromInt model) ]
```

The type `Msg` lists every message the program can receive. The `case` must handle each one: if a message is added and a branch is missing, the compiler refuses to build. This is exhaustiveness checking, and it is what makes adding a feature safe: the compiler lists every place that must now change.

Outside work (a server call, a random number) is not done inside `update`. `update` returns a description of it, a command, and the runtime carries it out and later sends the result back as another message. Because the functions are pure, you can record every message and replay them against the same starting model: this is how Elm's debugger and Redux DevTools offer time travel (chapter 12).

## 4. What it got right, and where it falls short

**Right.** One state value, one update function and a log of messages make programs easy to follow and to test. The architecture needs no framework magic and it travelled: Redux, many mobile and desktop frameworks and a good deal of server code use the same shape. Elm's compiler messages changed expectations of what a compiler should say (chapter 10).

**Falls short.** Everything that happens must be a message, so small local things (a hover) can feel heavy. Big models make the update function long, and splitting it takes care. Commands make some things awkward: you cannot use an effect's result in the same step, and straight-line waiting becomes a state machine over several messages. The architecture says what a good program looks like but not how to keep the model small.

## 5. What TaskIAP or Sprout took, changed or left alone

**Took: one loop, one update.** `docs/PROPOSAL-SPROUT-CORE.md` (the assistant's proposal) lists Elm (commands) and re-frame (effect maps) as prior art for effects as data and records the complaints against it: a work order built and dropped does nothing silently; an effect's result is not available in the same step; straight-line waiting gets harder; it is wordier; errors point at the loop; and it says Redux bolted effects on afterwards and was worse for it. Decision 63 (04DEC2026) records that effects are data and that the loop carries them out; decision 49 says the loop's wiring is compiled and triggers only enqueue (`docs/EVENT-LOOP.md`). Every 2.0 app is one Sprout page with its own `update`; PULSE and TODAY drive an app by sending the app's own events through the app's own page, so there is no second copy of the logic (`notes/why-sprout-is-getting-better.html`; decision 85).

**Changed: effects are written where they happen.** The review's Owner ruling (04DEC2026) replaced the `[state : …, do : […]]` shape with effects written cell first: `rfi save`, `rfi owner notify`. The run pauses and the loop answers. The reason recorded is that the `do` list is ugly and an effect left out of it silently never happens, which is the first complaint in the proposal's list. So Sprout keeps Elm's rule that a turn is all or nothing (effects held until it finishes cleanly) but not its command list.

**Changed: waiting is straight-line.** `wait` ends the turn and resumes from a log (chapter 5), which answers the third complaint, in a way Elm does not.

**Took: errors for people.** The standard for Sprout's messages is stated in `docs/SPROUT-IMPROVEMENTS.md` (“after Elm and Rust”); chapter 10 covers it. A related check built on 07DEC2026 is a direct answer to the first complaint: an effect written in a step of a held cell is an error when the page is read, at that step, saying the save waits until the cell is read so it might never happen, and where to move it (`docs/rounds/27-held-brackets-trial.md`).

**Not found: an exhaustive event check.** Elm refuses a program that does not handle every message. I searched `docs/`, `2/sprout/NOTES.md` and `core.js` on 07DEC2026 for a check that a page's update handles every event its page can receive and did not find it recorded or built. What exists is smaller: `match` with no matching key and no `any`, or an odd number of items, is an error at run time (review, Errors), and an event nothing listens to is marked done (`NOTES.md`, question 22). The assistant's view is that a read-time check would be a worthwhile addition; I have not found the owner ruling on it and none is claimed.

**Left alone: signals.** Elm dropped them and so did we, in a different way: held fields and cells follow versions of the names they read (chapter 9), and there is no separate signal type.

**Left alone: the type system.** Elm's checks work because it has static types. Sprout has no type annotations (chapter 8) and so cannot offer the same compile-time guarantee; its checker looks at names, brackets and missing fields.

**What is ours.** The store: the model is rows in SQLite, the message queue is a table, and the log of changes is the same log that gives every app its time machine (decision 94). Elm's model lives in memory; ours persists and is shared.

## 6. Exercises

1. **Explain.** Why does an update function that returns a description of an effect, instead of doing the effect, make replay possible?
2. **Try.** Read the RFI page in `2/apps/` and find its `update` cases. List each event it handles. Then add a new event name in your head and say what Elm's compiler would do and what Sprout does today.
3. **Argue.** Elm removed signals because newcomers did not need them. Sprout has held brackets that follow versions. Is that one idea too many for a site engineer who writes one line a month?

## 7. Sources

Found by search on 07DEC2026:
- Czaplicki, E., *Compiler Errors for Humans*, 30 June 2015: https://elm-lang.org/news/compiler-errors-for-humans ; *Compilers as Assistants*, 19 November 2015: https://elm-lang.org/blog/compilers-as-assistants
- Czaplicki, E., *A Farewell to FRP*, 10 May 2016: https://elm-lang.org/news/farewell-to-frp
- Redux documentation, prior art: https://redux.js.org/introduction/priorart ; interview with Dan Abramov: https://survivejs.com/blog/redux-interview/
- Czaplicki, E., *Concurrent FRP for Functional GUIs*, Harvard thesis, 2012: https://elm-lang.org/assets/papers/concurrent-frp.pdf (record checked by search 07DEC2026; PDF not opened)
- Redux history, including the React Europe 2015 talk: https://redux.js.org/understanding/history-and-design/history-of-redux (checked by search 07DEC2026)
- Elm's guide to the architecture: https://guide.elm-lang.org/architecture/ (not opened)

The four dated blog posts above, and the Redux prior-art page, are checked by search 07DEC2026.

In the repository: `docs/PROPOSAL-SPROUT-CORE.md`, `docs/REVIEW-SPROUT-2.md`, `docs/EVENT-LOOP.md`, `docs/rounds/27-held-brackets-trial.md`, decisions 49, 63, 85, 94.
