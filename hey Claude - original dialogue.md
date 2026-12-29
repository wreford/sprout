# Hey Claude — Chrono Traveller original dialogue

Please contribute a dialogue-only content pass against the latest main. Start with a 30-line pilot, then expand to roughly 1,000 distinct short, original lines after the pilot is accepted. Keep all lines in a dedicated data module and tests; avoid changing game rules, UI, rendering, assets, or other contributors' files. No copied or closely paraphrased dialogue from protected books, films or television. Public-domain fiction is welcome when identified; use original wording.

## Pilot
- 10 Atlas internal thoughts, 8 companion reactions, 6 rival/diplomatic lines, 6 actual gateway discoveries.
- Each entry: stable id, speaker or speaker class, trigger key, required known state facts, optional world/era, text, optional source title/year for public-domain allusions. One sentence, normally 8–16 words. Use the existing `chronicle/atlas-dialogue.js` event vocabulary wherever it applies; propose any new trigger, don't invent mechanics.
- No line asserts a victory, failure, travel, artifact, treaty, person or place that isn't in the current known state. Do not reveal hidden map or future timeline information. No repeated filler for routine moves or turns. No dialogue borrowed from Sliders or Stargate; use the general concept of original alternate Earths.
- Mystery: Atlas Jackson suspects the gate preserves histories that would otherwise disappear. Reveal evidence in stages; no ending spoilers. No invented real-world history presented as fact. For a historical counterfactual, distinguish the historical prompt and the fictional divergence. Keep late-game atomic themes nontechnical and human-focused.

## Larger contribution
- Approximately 300 Atlas reflections, 250 companion dialogues, 150 rival diplomacy, 150 city/governor/reactive moments, 100 literary-world observations, 50 historic turning-point lines.
- Seeded selection should remain deterministic and quiet, with a per-event/turn display budget and deduplication. Every line must be valid for its trigger; no unearned achievements, no future leak, no chatter for routine turns.
- Add tests for duplicate ids/text, required trigger fields, unknown facts, original content, selection determinism and no new notifications. Keep the data lazy loaded if needed, and report size and runtime. Do not claim work is integrated until tests pass from the current source. Leave feedback in a separate named note; keep changes scoped to the dialogue module and its tests.
