# Sprout for games — improvement ledger

Target: 1,000 meaningful improvements across Sprout and Sprout Studio. Keep iterating beyond that target.
Baseline: exact Atlas Classic r220 runtime, published Sprout Studio. Count starts at 0 after the new directive. Each entry is a user-visible, working capability or language/library improvement, not a test count.

## Batch 1 — Game lab (6/1000)
1. Fixed-step movement and explicit input replay template, with pure immutable states.
2. AABB collision and point containment templates with defined edge semantics.
3. Clamped smoothstep tween and sampled animation curve template.
4. Explicit-state seeded dice and reproducible roll sequence template (non-cryptographic).
5. Game template test fixtures are preloaded and preserved with workspace files.
6. Point replay inspector: actual Sprout [x,y] results plotted at uniform scale, with frame stepping, scrubbing, and playback.

Evidence: 17 distinct fixture cases (34 engine evaluations), each passing on desktop 1440×900 and phone 393×852 in the standalone offline HTML; replay stepped and scrubbed on both. Zero network requests and page errors in these tests. Original first-file run, compiled/reference comparison, actual trace (26 events), Atlas tile-yield and 255 library annotations regression-tested offline. All ten baseline source hashes unchanged. These are original game-library examples and IDE tooling, not a claim that the core engine changed.

Next: pinned Atlas-compatible runtime plus independently versioned opt-in game runtime; prioritize proven host APIs for deterministic input/ticks and replay, performant numeric kernels, better editor/workspace ergonomics, and measured comparisons.

## Batch 2 — Graphite palette (7/1000)
7. Green UI accents and surfaces removed from Studio, replay and experiments index; neutral graphite, cool blue accents, retained differentiated syntax colors. Exact runtime untouched; game fixtures and replay tested again on phone and desktop.

## Batch 3 — Sprout Game Host 0.1 (16/1000)
8. Independently versioned opt-in Game Host ABI: three Sprout words load once into a persistent sandboxed session; no changes to the pinned r220 evaluator.
9. Atomic game transitions: portable JSON state and bounded view validation, invalid input or view leaves prior state unchanged; explicit seed including zero.
10. Live game-view SVG circles are derived entirely from the current Sprout state, without application-side gameplay logic or arbitrary host effects.
11. Keyboard and touch single-tick input controls (including wait), explicit state step.
12. Nominal 10 Hz playback with held keyboard input, pause and visibility/focus cleanup; simulation advances by discrete input ticks, not wall-clock delta.
13. Timeline scrub and branch: select any retained snapshot, then advance from it and discard the abandoned future.
14. Replay verification recreates every retained frame using the other Sprout engine; reports mismatch tick or matched frame count.
15. Portable replay export includes source, seed, input sequence, engine and final state.
16. Reproducible source kit (ZIP): exact baseline runtime, all Studio and Game Host source, bundler and checksums, rebuilds the shipped single-file browser IDE byte-for-byte.

Evidence: tested offline on desktop 1440×900 and phone 393×852; both engines, controls, timeline branching, replay verification and exported state/input confirmed; nominal playback pauses. Separate edge checks validated rollback on invalid view, invalid input, missing ABI and seed zero. A 100-tick explicit-input sequence produced exactly [50,50,100] on both engines; all 101 frames verified in both directions. One local browser run measured 194 ms compiled and 106 ms reference inclusive of 100 worker request round trips (not a speedup versus reference). Existing 17 fixture cases and baseline run/trace/compiler/Atlas/library tests passed; runtime hashes unchanged. No network or page errors in host browser tests. Source ZIP independently unpacked and rebuilt exact HTML. Game Host is a host extension to the pinned core, not a new compiler release.

## Batch 4 — Game Host 0.2 (28/1000)
17. Import portable replay files in Studio, reconstructing each frame from the recorded source, seed and inputs, including old 0.1 files.
18. Reject inconsistent replay files by comparing the reconstructed final state with the stored claim; preserve the active session when validation fails.
19. Atomic worker-side input batches of up to 120 ticks: a failure at any tick commits none, and every intermediate frame remains inspectable.
20. Ten-tick fast-forward control on the Game panel.
21. Bound retained replay storage to eight million serialized frame characters; branching releases discarded future frames and history usage is visible (not a heap measurement).
22. Explicitly colored circles with validated dimensions and hexadecimal colors, while legacy three-number circles remain supported.
23. Colored rectangle scene primitives.
24. Colored line scene primitives with explicit stroke widths.
25. Plain-text scene labels, bounded and rendered as text rather than executable markup.
26. Incremental SVG scene reconciliation: unchanged shapes retain their DOM identity and attributes are only written when changed.
27. Squared-distance range query in Sprout, tested at and beyond the radius.
28. Playable Courier example entirely in Sprout: wall collision, key pickup, gated exit and terminal state. No browser-side game rules.

Evidence: 8 Courier fixtures pass on both engines at 1440×900 and 393×852. A complete 36-input imported route reaches the exit, retains the victory state and verifies all 37 frames on the alternate engine; tampered final state rejected without replacing the current game. Older replay schema with seed zero works. Invalid batch input or a later invalid frame rolls back the entire batch. 100 × 90 KB frames exceed the replay limit and roll back; a 50-frame branch remains within the budget. On one local Chromium run, 100 trivial worker-mediated ticks took 49.5 ms individually vs 4.9 ms batched on compiled, 49.3 vs 7.5 ms reference; both engines produced the same state and 101 matching frames. These timings measure one workload including worker messages, not a universal language speedup. Existing game-host, fixture and baseline regression suites rerun. Exact r220 language core unchanged.

## Batch 5 — Sprout Games 0.1 language profile (45/1000)
29. Independently versioned, opt-in fourth library ring: literal `#game-ring : "0.1"` in source selects Games 0.1, including in game/replay execution. Both pinned r220 engines and three original rings remain exact; previously illustrated clamp, interpolation, easing, distance, overlap and seeded-roll routines are now reusable library words rather than copied templates (not counted a second time).
30. Bounded scalar approach toward a target (`g-approach`).
31. Half-open wrapping with negative input support (`g-wrap`).
32. Reusable 2D vector addition.
33. Reusable 2D vector scaling.
34. Fixed-step semi-implicit Euler integration, returning position and velocity as explicit cells.
35. Row-major one-based grid coordinate to index conversion.
36. Row-major index to coordinate conversion.
37. Saturating cooldown countdown in simulation ticks.
38. Stable due/pending event queue partition; events are data, not ambient effects.
39. Seeded selection of a list element, returning updated seed and result.
40. Games library browser sourced from all 17 actual annotations, with runnable opt-in examples.
41. Enable Games profile in the current file with a single editor action.
42. Runtime profile indicator in syntax and live-game status.
43. Physics well example: interactive acceleration, gravity, clamping and floor bounce implemented in Sprout using the shared ring.
44. Ring test bench template with all 29 portable expected-result cases executable in Studio on both engines.
45. Preserve explicit zero seed in regular Studio execution, instead of replacing it with the default.

Evidence: all 29 ring fixtures and 17 documentation examples matched on compiled and reference engines; unsupported profiles and invalid ranges rejected; baseline cannot see specialty words, and the original library index remains 255 notes. Actual 1440×900 and 393×852 offline UI: game-ring browse/try, 29-case ring bench, four physics cases, 10-step simulation, alternate-engine verification and saved replay import. Reconstructed profile is read from source. Fixed-step position/velocity benchmark: 2,000 updates (10 × 200) produced [[200,-4725],[2,-97]] for compiled, reference and handwritten JS. An isolated local run took 120.2 ms compiled, 484 ms reference, 1.1 ms direct JS; a concurrent run was noisier (235.2 ms, 1,054.9 ms, 15.2 ms). No claim of beating JS; this identifies cell/vector allocation and interpreter overhead as a next optimization target. All legacy host, fixture and baseline tests rerun; exact original ten hashes and independently rebuilt offline HTML verified. This is a real language-library profile, not a forked compiler or native physics engine.

## Batch 6 — Games compiler 0.2 (56/1000)
46. Independently generated, isolated opt-in compiler/runtime module graph for `#game-ring : "0.2"`, with its own hold/read/compiled/Wasm state. Atlas r220 and Games 0.1 remain selectable and unchanged.
47. Fused scalar integration in the 0.2 Sprout library itself, eliminating intermediate vector calls; reference implementation still plain Sprout.
48. Guarded compiled numeric kernel for 2D vector addition.
49. Guarded compiled numeric kernel for 2D vector scaling.
50. Guarded compiled numeric kernel for squared distance.
51. Guarded compiled fixed-step integration kernel.
52. All four specializations require the marked exact library body, eager positional numeric cells, core arithmetic, finite intermediates and safe evaluation context. Tracing, held and named inputs, malformed values, custom words, overflow and deep calls retain normal Sprout execution and diagnostics.
53. Games 0.2 selectable in the actual library browser with runnable examples and explicit source marker; same 17-word API, no silent version migration.
54. Real cross-profile benchmark command in Studio: same source/message, only version marker changes, warm-up, three alternating measurement samples per profile, capped calls and output equality check; ratio suppressed when results differ.
55. Compiler output reports actual specialization hits and guarded fallbacks; profile benchmark counts only measured calls, not initial execution.
56. Live game panel reports actual specialization hits on the retained replay branch, including replay reconstruction.

Evidence: 100 deterministic varied integration inputs match reference and independent JS; all four accelerated kernels verified to actually hit. Named input, invalid input, overflow and user-defined same-body function match ordinary diagnostics or results; trace disables the specialization. Native Wasm in the isolated 0.2 compiler ran sum-squares(1000) = 333833500. A 200-step simulation repeated 10 times produced [[200,-4725],[2,-97]] for 0.1, 0.2, reference and handwritten JS. First isolated comparison: old compiled 96.8 ms, new compiled 42.7 ms, direct JS 2.5 ms. The final alternating three-sample profile benchmark (600 steps per sample): 0.1 median 20.8 ms, 0.2 median 9.6 ms, exact matching output, 600 specialization hits per new sample; 2.17× for this workload, not a universal speed claim. Other sample medians varied; direct JS remains faster. Actual desktop 1440×900 and phone 393×852 offline regression: both versions' 29 ring fixtures, physics, library example, profile benchmark UI, replay import and cross-engine verification, old host/lab/baseline suites passed. All ten pinned source hashes unchanged; standalone source ZIP rebuilds byte-for-byte.

## Batch 7 — Packed cells and actual SIMD (68/1000)
57. Explicit Games 0.3 language profile: existing 0.1, 0.2 and pinned r220 remain selectable, while 0.3 adds one new library word.
58. Pure Sprout `g-integrate-packet` advances arbitrary equal-length flat position, velocity and acceleration cells in one message, useful for groups of actors, particles and numeric simulations.
59. Native scalar packet compiler specialization avoids the individual cell/call costs of looping over actors.
60. Genuine WebAssembly SIMD128 f64x2 packet integration in Wasm mode, generated from a tiny dependency-free binary builder. No f32 approximation or external compiler toolchain.
61. Bounded 4096-lane fast paths, odd-lane padding, lazy SIMD availability detection and scalar fallback; invalid/named/held/observed/oversize inputs and non-finite intermediate results retain normal Sprout semantics and diagnostics.
62. Games 0.3 library browsing and runnable examples, including the exact packed word and its source marker.
63. Compiler output exposes real SIMD packets, scalar packets and processed lane counts.
64. Packet scalar-vs-SIMD backend benchmark in Studio, alternating warm measured samples on identical source and input; ratio only appears with equal portable outputs and observed SIMD execution.
65. Live 24-particle steerable field template, authored entirely in Sprout with the packed word and explicit deterministic state.
66. Game Host can now run Games 0.3 on Wasm, with the same sandbox, state/input and bounded shape protocol.
67. Wasm replay schema 0.3 reopens on the saved backend and verifies every retained frame against the independent reference engine; old replay schemas continue to import.
68. Game panel counts actual SIMD packets in the current retained branch, including replay reconstruction, without adding to old host frame storage budgets.

Evidence: 11 packet lengths from 0 through 511 checked on reference, native scalar and real SIMD against independent direct JS; 4095/4096 lanes ran within the fixed Wasm memory, 4097 preserved output through normal Sprout fallback. Invalid lengths/types, overflow, named inputs, tracing, unmarked user definitions and pre-0.3 visibility checked. At 256 two-dimensional actors × 20 calls, five alternating measured samples returned exactly equal position and velocity cells: median 0.2 per-actor vector loop 294.7 ms, 0.3 scalar packet 3.2 ms, 0.3 SIMD packet 5.8 ms, handwritten JS 1.7 ms. About 92× for this particular vector-loop-to-packet refactor; SIMD itself was slower than native scalar with cell-to-memory marshalling included, so the default is scalar. Both desktop 1440×900 and phone 393×852 in offline Chromium verified 18 real notes, runnable example, four packet fixtures, real SIMD comparison, live 24-particle scene, 10 ticks, reference replay parity and imported 0.3 Wasm replay. Original ten hashes verified and standalone source archive rebuilt byte-for-byte.

Regression: existing baseline offline, host, edge, 0.2 replay/budget, game lab, ring, both prior profiles and next-runtime suites passed.

## Batch 8 — Clockwork scheduling and state inspection (83/1000)
69. Opt-in Games 0.4 profile adds seven documented timer/phase words while keeping the previous 18 words and actual packet backends available.
70. Exact bounded integer tick validation, with no wall-clock dependency.
71. Explicit timer constructor for one-shot and repeating events: ordinary portable cells, no hidden callback or runtime queue.
72. Agenda insert/replace by structural ID, preserving a replaced timer's position for deterministic ties.
73. Agenda cancellation by ID, including an immutable no-op for missing IDs.
74. Agenda lookahead: ticks until the next event, zero for overdue, -1 for an empty agenda.
75. Agenda delivery in stable due-time order, coalescing missed repeated occurrences into a count and preserving their original phase without drift or a catch-up event storm.
76. Tick-based animation phase, clamped to 0..1 and well-defined for instantaneous durations.
77. Actual guarded compiler specialization for agenda delivery up to 4096 plain rows with primitive payloads and exact bounded-integer or text IDs.
78. Preserve ordinary Sprout scheduling semantics for complex IDs/payloads, held/observed values, duplicate IDs, malformed rows and time-range overflow; trace disables native agenda acceleration.
79. Games 0.4 browsing and runnable examples for all 25 annotated words.
80. Compiler inspector reports actual agenda calls and number of timer rows processed.
81. Playable Clockwork station template authored entirely in Sprout with a one-shot signal, repeating train, explicit dispatch/cancel, observable arrivals/misses and portable named state.
82. Previous/next tick controls step through retained history without advancing the simulation or accidentally creating a branch.
83. Read-only adjacent-frame inspection shows actual changed state paths, additions/removals, recorded input and shape counts, with one-based list paths, bounded value previews and up to 60 displayed changes; it clears on state changes and leaves the raw state accessible.

Evidence: all 25 library examples match the independent reference engine. Fifty seeded varied agendas match reference and independent JS; malformed rows, duplicate IDs, invalid fractional/negative ticks, overflow, complex IDs/payloads, tracing and user-owned definitions tested. A 128-timer agenda fired ten times per sample, five alternating measured samples: the identical pure Sprout body in a regular compiled 0.3 file (without specialization) took median 204.2 ms; marked 0.4 native agenda 0.7 ms, with equal returned cells and ten actual agenda hits per sample. Separate three-sample comparison gave ordinary reference 9631.6 ms, compiled native 1.0 ms, Wasm-mode native 1.0 ms and direct JS 0.8 ms, for this workload only. Native path handled 4096 rows. Games 0.4 preserved real SIMD packet execution. Actual 1440×900 and 393×852 offline tests: five clockwork fixtures, signal timing, train cancellation/reschedule, previous/next tick, actual state diff, independent replay verification and replay import; no network or page errors. Adjacent diff tested for added/removed values, one-based paths, initial frame and accurate >60-row cap. Ten pinned source hashes unchanged; standalone source archive rebuilt byte-for-byte.

Regression: baseline offline, game host and edge, 0.2 replay/budget, game lab, ring examples, both older profiles, next compiler and 0.3 scalar/SIMD and live UI suites passed. Games 0.4 live Wasm particle replay also produced ten real SIMD packets, verified all eleven frames and restored the saved backend and tick.

## Batch 9 — Procedural grids, pathfinding and IDE word assistance (100/1000)
84. Explicit opt-in Games 0.5 profile, inheriting the 25 existing words and prior guarded compiler paths; older profiles and Atlas r220 remain available.
85. Orthogonal grid neighbors with fixed up/left/right/down order and no row wrapping, using one-based row-major coordinates.
86. A pure Sprout shortest-distance flood across 0/1 walkable grids; unreachable tiles are -1.
87. A pure Sprout shortest-route word returning endpoints and deterministic ties, or an empty route for blocked/unreachable destinations.
88. Seeded procedural grid generator returning both new explicit PRNG state and tiles, with a controllable integer obstacle percentage.
89. Guarded native flood with a bounded dense distance vector and queue, replacing repeated whole-grid frontier scans.
90. Guarded native route reconstruction using the same flood and neighbor order, without repeatedly allocating Sprout path intermediates.
91. Guarded native grid generation, preserving the portable 16-bit PRNG sequence exactly.
92. Bound grid dimensions to 1..64, validate binary tile data and exact indices/seed, and retain the ordinary Sprout path for held/observed/named/malformed inputs, custom contexts and tracing.
93. Twenty-nine actual Games 0.5 library annotations, browsable and runnable with the selected profile.
94. Compiler inspector reports actual flood, route, generated grid calls and processed grid cells (no claim of GPU execution).
95. Replayable Route finder example: reproducible 8×8 maze, guaranteed carved corridor, arrow-key movement, and shortest-path hint derived from live Sprout state. Explicit eager route bindings avoid the held-state slow path.
96. Profile-aware completion catalog derived from actual parsed library declarations, including kind-specific words and signatures rather than an invented list.
97. Prefix completion with token-bounded replacement and stale revision/selection checks, available by touch and Ctrl+Space; comments, quoted strings, numeric literals and multi-token selections are protected.
98. Containing top-level word's actual declared arguments appear as explicitly labeled completion candidates.
99. Definition navigation for current-file top-level declarations, available by touch or F12.
100. Read-only library definition viewer with original excerpt, source line, scope, signature and available documentation, without altering the pinned library.

Evidence: all 29 documented examples compare exactly with the independent reference engine. Seventy-two seeded cases (24 each of route, flood and generator) match reference and independent handwritten JS, and all used the actual native kernels. Six invalid grid/seed/index/percentage cases preserved identical diagnostics; tracing disabled route specialization. The full 64×64 (4096 cells) native generator and flood match handwritten JS; the 64×64 open route is exactly 127 cells including endpoints. Same 8×8 route workload (20 calls; five alternating samples) using identical Sprout body in an unmarked 0.4 file versus marked 0.5 native BFS: median 3654 ms → 0.8 ms, matching all output cells; direct independent JS was 2.2 ms in that run, timings of such small kernels are noisy and not universal speed claims. Actual route demo moved through five consecutive ticks with all route kernels hitting after eager binding (15.3, 24.0, 9.1, 12.9, 13.0 ms); the previous held-field version had no new kernel hits and took 122–224 ms per tick. Real offline Chromium at 1440×900 and 393×852 tested 29 notes, profile-specific example, token-safe completion, argument completions, local/library definition, six maze fixtures, live movement/hint, reference replay verification and saved replay import. The parsed catalog contains 224 base bindings and 259 in 0.5, including scoped overloads and internal helpers, not 259 unique public library words; old profiles do not expose later words. Original ten hashes unchanged and the source kit rebuilt offline byte-for-byte.

Regression: all previous offline baseline, game host/edge/budget/lab, library rings, 0.1/0.2 compiler, 0.3 scalar/SIMD, 0.4 timers/Clockwork/Wasm replay, and 0.5 notes passed. Final token-boundary fix reran the current desktop and phone UI, including numerical and unfinished-quoted-string guards.

## Batch 10 — Embedded sprite art, smooth drawing and real held input (121/1000)
101. Explicit opt-in Games 0.6 profile with seven new documented animation/draw words; all prior words and guarded compiler paths remain available.
102. Explicit tick-based looping frame selection with positive frame duration and count.
103. Explicit non-looping frame selection, holding at the last frame instead of restarting.
104. Degree-angle wrapping to a portable 0..360 range.
105. Shortest-arc angle interpolation with deterministic half-turn tie behavior.
106. Portable sprite draw-record constructor with bounded opacity and wrapped rotation.
107. Portable ellipse draw-record constructor for effects, shadows and scenery.
108. Keyed sprite-instance constructor and unique per-frame key validation, giving animation an explicit object identity rather than guessing from art or draw order.
109. Game Host 0.4 optional game-assets word with an embedded, seed-derived still-PNG manifest; model files contain their own art and sprite IDs.
110. Bounded PNG validation including base64, signature, chunks/CRC, dimensions, aggregate pixel/byte budgets, duplicate IDs, APNG rejection and actual browser-worker image decoding where supported. Remote URLs and SVG markup cannot be supplied as sprite assets.
111. Actual SVG image rendering with validated PNGs, sprite dimensions, centre rotation and opacity; unchanged image nodes are retained.
112. Actual ellipse primitives in the scene renderer, with coordinate and colour validation.
113. Send art only on open/import; per-tick snapshots contain lightweight draw records and asset counts, not retransmitted PNG bytes.
114. Replay schema 0.4 reconstructs and validates final state, view and manifest; independent engine verification compares assets and every frame. Older schemas and profiles remain compatible.
115. Local PNG import in Studio creates a reusable named art binding and, if missing, the manifest; existing manifests are not blindly rewritten, and malformed art cannot modify source.
116. Embedded art inspector displays actual thumbnails, decoded dimensions and file sizes without recreating the list on each tick.
117. Display-only requestAnimationFrame interpolation for explicitly keyed sprite poses, including position, size, opacity and shortest angular movement; no separate simulation or modifications to the action tape.
118. Smooth-sprite toggle, reduced-motion support, and immediate snap to the exact recorded pose on pause, seek or leaving the view.
119. Real held touch pointers and keyboard input combine in the live loop, including multi-touch diagonals, neutral release and cancellation; no artificial extra click action while holding.
120. Selectable 5, 10, 20 or 30 Hz fixed-step game clock, with explicit input capture and no hidden catch-up steps.
121. Live Sprite flight template with two original embedded PNGs, a sprite frame loop, turn interpolation, shadow ellipse, four fixtures and complete asset-aware replay.

Evidence: all 36 annotated library examples agree with the independent reference evaluator. The two original 32×32 PNGs decode with actual opaque pixels and were rendered as SVG image nodes; frame IDs switch without replacing the node. Asset manifest and final view/state replay tampering rejected without replacing the existing session; duplicate IDs/instance keys, invalid opacity/key, remote URI, SVG, bad CRC, oversized dimensions, APNG and invalid compressed PNG rejected. Games 0.6 Wasm-mode scene reproduced the valid replay. Actual desktop 1440×900 and phone 393×852 Chromium verified four fixtures, sprite image decode, angle, frame switching, real held diagonal via mouse+keyboard or browser multitouch at selected 20 Hz, neutral release and stable paused tick, replay import and local PNG import. A separate phone test confirmed invalid PNG leaves source unchanged and valid PNG creates a missing manifest and actually renders, even with generic file MIME. At tick 1, display interpolation showed x≈40.15 while the authoritative pose was x=43; reduced-motion x=43 immediately, and pausing snapped to the target. No network or page errors. The 180 KB/16-asset limit and simple SVG scene are intentionally bounded, not a production-scale texture streaming engine. Ten pinned runtime/source hashes unchanged and the offline source ZIP rebuilds byte-for-byte.

High-DPI check: actual Chromium phone viewport 393×852 at devicePixelRatio 3 generated a 1179×2556 PNG screenshot with the keyed sprite and the same discrete game state. This is an emulated phone, not a physical-device FPS claim.

Regression: baseline offline, game host and edge/budget/lab, library ring, 0.1/0.2 compiler, 0.3 packet/SIMD, 0.4 timers/Clockwork/Wasm, 0.5 grid/IDE completion, and 0.6 sprite runtime, desktop/phone input/art and reduced-motion interpolation suites passed.

## Batch 11 — Deterministic sound cues, quiet playback and cue debugger (142/1000)
122. Explicit opt-in Games 0.7 profile, retaining the prior 36 documented words and all earlier guarded compiler paths.
123. Portable procedural sound definition constructor: ordinary cells containing ID, transient kind, duration, frequency and decay.
124. Sound cue constructor with bounded gain, stereo pan and playback rate.
125. Positional cue helper with explicit listener position, linear distance attenuation and a positive audible range.
126. False-to-true sound trigger, so an arrival or state change can emit a single event instead of repeating.
127. Structural-change sound trigger for ordinary Sprout values.
128. Whole-cue gain scaling that preserves pans and playback rates.
129. Game Host 0.5 optional per-game sound bank, with five original built-in effect definitions when the game requests sounds without a bank.
130. Pure game-sounds transition word receives previous state, recorded input and next state; returns actual per-tick cue data rather than performing effects.
131. Bounded bank/cue validation (24 definitions, six seconds total, up to eight valid cues per tick); invalid cues preserve atomic simulation and replay behavior.
132. Actual original procedural short tap, thud, swish, rustle and single ping PCM synthesis with seeded noise, transient envelopes and bounded samples. No music, external sound downloads or hidden audio dependencies.
133. Cache sound buffers by bank/ID after first use; per-tick state carries only cue records, not PCM.
134. Bounded 12-voice playback with explicit dropped-voice count and conservative gain limits so rapid cues do not accumulate an unbounded audio queue.
135. Explicit browser gesture sound enable, quiet 12% default master, 0–35% volume and mute/suspend; no audio context exists before enabling sound.
136. Forward tick playback only; no sound on load, verify, import or scrub (batch plays only final tick). Pause, file change, hide and mute stop voices, and a stale pending tick cannot play after pause.
137. Sound bank inspector with per-sound metadata and explicit preview.
138. Actual per-frame cue inspection plus clickable silent cue history over the last 60 retained ticks.
139. Explicit Hear selected tick auditions recorded cues without changing the simulation or rewinding/advancing the action tape.
140. Replay schema 0.5 validates the sound bank and final cue records along with assets/view/state, and independently verifies the bank and all recorded cue frames.
141. Complete Quiet room live template: soft felt vs tile footsteps, wall bump and one-shot arrival trigger, four fixtures with actual audio host and replay.
142. Direct example links by exact example name, with optional Game pane; no auto execution or audio, no overwriting edits, and deduplication of unchanged copies.

Evidence: all 42 documented word examples agree with the independent reference engine. Verified five original 48 kHz PCM buffers (30,960 samples total, same-seed repeats exactly equal, silent endpoints, raw RMS 0.054–0.145, peak below 0.65). Real Web Audio playback in desktop and emulated phone Chromium at 12% master produced measured nonzero signal (sampled RMS roughly 0.00015–0.00058, peak below 0.002 during the quiet footstep). Actual 12 simultaneous voice limit dropped 12 excess cues, reused one buffer and cleared all voices on mute. Four Quiet room fixtures, transition cues/arrival-once, recorded cue history, silent scrub/verify/import, explicit selected-tick audition, bank preview and replay reconstruction passed on offline 1440×900 and 393×852. Replay tampering of bank/cues/schema rejected; invalid duration/duplicate bank/unknown cue/gain/pan/rate, >8 cues and >6-second bank rejected; a bad second tick rolled the entire batch back to tick zero. Games 0.7 combined prior embedded PNG assets with default sound bank, Wasm-mode simulation and schema 0.5 replay. Direct example link opened exact demo with no auto start or audio, and reload did not duplicate the unchanged file. These are deterministic cue and actual browser playback tests, not a subjective assessment of acoustic realism or music generation. Ten pinned source hashes unchanged; source kit rebuilds byte-for-byte offline.

Regression: baseline offline, all prior host/edge/budget/lab, 0.1–0.5 library/compiler/packet/timer/grid/IDE suites, 0.6 sprite runtime/input/interpolation, and 0.7 cue runtime, voice/deep link, and desktop/phone audio UI suites passed.

## Studio application 0.1 · live self-hosting migration and cross-language measurement

143. Added editable studio.sp as actual Sprout application source, using the pinned Atlas runtime (not a demonstration or host-language translation).
144. Moved the application title, subtitle and sidebar labels into a Sprout chrome contract, mounted by the browser bridge.
145. Moved file row order, displayed name, line count and active-row model into Sprout workspace view logic.
146. Moved filtered outline row selection into the Sprout application.
147. Moved command palette search into the same shared live Sprout row selection.
148. Moved completion and exact definition catalog matching and result cap into Sprout, preserving parser-derived candidates and local-first ordering.
149. Added a dedicated independent application worker, with no host effects and bounded output and request time.
150. Added candidate-worker compilation and contract validation, atomically swapping only when the candidate is valid; rejected edits keep the live version.
151. Added live debounced application editing in the actual existing workspace, with revision checks and stale-response suppression.
152. Persisted the last successfully applied application source separately from the user's draft and project data, with startup validation and factory recovery.
153. Added Reset Studio for return to the shipped Sprout application source, without deleting other workspace files.
154. Added repeatable independent particle integration benchmark implementations for Sprout compiled/Wasm, JavaScript, CPython and system Lua 5.4.
155. Added the independent fixed-order shortest-route workload across the same applicable languages, checking exact full arrays and timed-sample checksums.
156. Added a Speed results pane displaying the actual measured medians, five samples, runtime and machine information, and observed SIMD calls; source kit includes all benchmark programs and results.

Migration honesty: four Sprout application bindings (studio-chrome, studio-match, studio-filter, studio-files) now supply actual chrome, workspace list and tab rows, outline selection, command palette and word completion/definition matching. The remaining editor, runtime orchestration, debugger, game host, DOM/storage/UI plumbing are still JavaScript; this is the first incremental self-hosting release, not a complete migration. Editing the title and sidebar label in studio.sp changes the live rendered IDE; invalid source does not replace the last working application. Tested reloading the accepted version and reset to factory, with desktop and iPhone-sized offline Chromium.

Measured on Linux AMD EPYC 9V74 pinned to one logical CPU, 5 warmed CPU-time samples × 1000 calls, setup/parsing/I/O excluded, matching full arrays and checksums. 512-lane particle integration median milliseconds: JS Node 24 29.00; Lua 5.4 40.03; CPython 3.12 119.24; Sprout compiled 132.44; Sprout Wasm SIMD 297.84. 16×16 shortest route: Sprout compiled 47.24; JS 48.57; CPython 243.79; Lua 5.4 511.82. Sprout includes conversion to portable JS output per call; 5,000 actual native hits per timed Sprout variant and 5,000 actual SIMD calls for the SIMD packet. These results are not blanket language rankings. The packet marshalling/cell conversion is a concrete optimization target. LuaJIT was unavailable and is not represented by the Lua 5.4 row. All individual samples and reproducer scripts in source kit.

Additional live behavior verification: editing the Sprout filter to limit results to one directly changed both the real outline and command palette, and factory reset restored their original behavior. Speed pane showed the measured Lua and actual SIMD rows. First migration is 23 lines / 1,383 bytes of application Sprout source; studio.js still has 354 physical lines / 64,537 bytes (many compressed lines), so no misleading claim of majority self-hosting.

## Studio application 0.2 · actual declarative Sprout views and cheaper numerical packets

157. Added a generic portable Sprout UI tree contract with safe DOM mounting, bounded node/depth/text budgets, vetted tags/classes/attributes and text-only content. A malicious or malformed application tree is refused, not executed as HTML.
158. Moved graph construction and dependency line lookup from JS to an editable Sprout view, with real parsed symbols and navigable source locations.
159. Moved the execution cell inspector into the same live Sprout view system, preserving unforced held-value status.
160. Moved trace composition including action controls and actual event rows to Sprout; the browser adapter still performs source navigation.
161. Moved ordinary result and comparison layout, metric cards, numeric bars, and print-output layout to Sprout.
162. Moved actual executed test-report row composition and PASS/FAIL presentation to Sprout.
163. Moved compiler diagnostics and profile-specific visibility of game kernel, packet, agenda and grid metrics to Sprout.
164. Moved compiler and SIMD profile benchmark display, match/ratio conditions and profile rows to Sprout.
165. Moved cross-language Speed report grouping, ordering, labels and relative bar widths into the live Sprout application.
166. Moved library annotation search, count, cap, result cards and example selection IDs into Sprout.
167. Added append-only application-source migration preserving valid Studio 0.1 customizations, draft and unrelated project data.
168. Added stale view suppression and re-render of the active application panel on successful source hot swap, with recovery instead of rendering malformed nodes.
169. Removed three redundant temporary numeric input arrays in the guarded packet kernel by reading validated plain numbered fields directly.
170. Fused scalar packet lane validation and integration, and construct each returned field wrapper only once instead of array-to-cell remapping.
171. Write validated lanes directly to Wasm shared scratch memory and read results directly into final field arrays, eliminating intermediate typed-memory array copies while preserving exact f64 values and odd-lane handling.
172. Added reproducible paired prior-vs-optimized packet comparison, with prior kernel retained solely in the offline source kit and actual run medians visible in the live Speed view.

Measurement: on the same Linux AMD EPYC 9V74 logical CPU, the 512-lane fixture produced exactly equal full arrays plus checksums and 5,000 actual kernel calls per measured variant. Three alternating pairs, each five warmed 1,000-call CPU-time samples. Scalar compiled median of run medians 110.729 → 90.412 ms (1.22×), actual f64 Wasm SIMD 261.080 → 86.127 ms (3.03×). Three individual before/after run medians scalar [105.898,110.729,419.526] vs [83.573,90.412,131.937], SIMD [261.080,234.732,574.146] vs [86.127,82.376,108.876]. Shared-machine variance is substantial; these are workload-specific, not universal speed claims. Fresh same-workload cross-language sample: particles JS 9.58, Lua 5.4 47.96, Sprout compiled 57.28, Sprout SIMD 60.05, CPython 116.83 ms; 16×16 route JS 23.70, Sprout 56.40, CPython 167.42, Lua 335.48 ms. Conversion included per call. All individual samples, exact reproduction scripts and original prior kernel in ZIP.

Migration extent: application source grew from 23 lines/1,383 bytes to 144 lines/9,849 bytes. Studio still contains substantial browser-side JS (studio.js 386 physical lines/64,626 bytes and generic DOM adapter 29 lines/2,523 bytes), so not yet a fully self-hosted IDE. The existing browser game host, editor input, persistence, worker orchestration and remaining views still need migration. The precise pinned original runtime remains byte-identical.

Verification: actual desktop and 393×852 offline browser panels rendered; changing a Sprout graph heading changed the real panel, the literal string "<img src=x onerror=alert(1)>" stayed text, and a script node was rejected while retaining the working view. Reset restored factory source. Prior customized title, editable draft and unrelated project file survived append-only migration (fresh seeded old workspace). Full Atlas graph rendered 162 actual dependency nodes without Studio error. Library query removed stale clickable results during asynchronous search. Existing baseline, 0.2 profile benchmark, packet UI, packet runtime and boundary, next runtime, timer/Wasm, grid desktop/phone, sprite runtime, audio inheritance and sound desktop/phone suites passed. Actual odd and even packets through 4,096 lanes matched and 4,097 fell back; all ten baseline runtime hashes and byte-for-byte offline source rebuild preserved.

## Studio application 0.3 · structural editing without changing Sprout's left-to-right grammar

173. Added a tolerant explicit-bracket scanner using the actual reader's double-quoted string, escape, interpolation, apostrophe identifier, and whitespace-after-dash comment conventions.
174. Render depth-aware matched delimiters in restrained blue, amber, lilac and graphite, with active paired highlights and enclosing group markers; no fictitious source characters.
175. Report unmatched or mismatched delimiters with exact offset, line, column and expected closing symbol while the source is incomplete.
176. Auto-pair square and round brackets at the cursor or wrap a selected code range; never pair inside literal text/comments.
177. Skip an already present closing delimiter only when it has a matching opener, instead of duplicating it.
178. Delete an empty matched pair as one structural operation on Backspace.
179. Smart newline indentation inside an empty bracket pair and after an opener or input separator, while comments ending in a bracket no longer incorrectly indent.
180. Match the opening line's indent on explicit closing syntax when completing a previously unclosed multiline group.
181. Handle actual mobile beforeinput insert/delete/Enter events as well as physical keyboard actions; do not intercept active IME composition.
182. Navigate to the actual matching edge with a touch control or keyboard shortcut.
183. Expand selection from interior to whole explicit group to enclosing group, also supporting parser-confirmed implicit/indented cells.
184. Inspect genuine reader-derived spans, input declarations, cell type, step count and written chain sequence at the cursor; distinguish held/callable/run and implicit groups.
185. Added explicit Remove redundant rounds action which compares the actual normalized pinned Sprout AST and refuses any grouping change.
186. Added explicit Use indentation action for a final square cell, including callable cells, with the same conservative before/after AST comparison.
187. Added one-step structural undo guarded against overwriting changed text or switching files.
188. Authored the live Structure panel in studio.sp with existing constrained UI tree bridge and vetted structural action IDs.
189. Isolated parse/structural rewrite requests from program execution in a dedicated reader worker; cursor motion uses cached spans and never enqueues simulation ticks.
190. Added the Brackets and indentation workshop with executable examples, dual-engine fixtures and direct entry into the Structure panel.
191. Append-only Studio 0.3 migration preserves prior 0.1/0.2 application customizations and unrelated workspace files.
192. Added a deliberate Insert expected closer action for an incomplete open group plus immediate cached highlight-node lookups and stale-panel reply suppression.

Semantics: actual pinned reader recognizes indentation-created cells; no new grammar, precedence, event loop semantics, or Atlas gameplay changes. Structural rewrites ignore source locations only, retaining the normalized parsed terms, cells, arguments, steps, held/effect flags, changes and actual grouping. Example score : (2 + 3 * 4) → score : 2 + 3 * 4 is accepted; priority : 2 + (3 * 4) refuses removal, preserving 14. A final callable square cell becomes an indented callable without changing the result. The complete workshop returns [20, 14, [3, 5], 12] in both engines before/after verified rewrites.

Performance spot-check (shared Linux AMD EPYC, Node 24, CPU pinned): on actual 42,945-character Atlas source, scanner identified 2,706 explicit delimiters; 20 warmed runs median 5.38 ms scan, 28.91 ms markup generation (excluding DOM), 0.079 ms per cached bracket-context computation over 100 cursor positions. Markup uses ordered event offsets rather than per-character scanning; matching at cursor uses cached DOM nodes rather than re-rendering. Not an on-device frame rate claim. Prior peer-language benchmark and paired packet results remain unchanged.

Verification: desktop and 393×852 offline Chromium actual UI passed the workshop's verified simplification, required-round refusal, indentation conversion, exact compiled/reference result, real bracket pairing/skip/delete/newline input, matching edge highlight and incomplete diagnostics. Phone-sized structural test verified inner/body/parent selection, Go to mate, suggested missing closer with outdent, undo and parser-confirmed implicit cell selection. Pure tests covered comments, escaped braces, apostrophe and --dash identifiers, interpolation, unmatched/mismatched pairs, exact AST checks, and both engines. Seeded previous Studio 0.1 and 0.2 custom title, source draft and unrelated work survived migration and rendered the actual new Structure panel. Source kit rebuild compared byte-for-byte; all ten Atlas baseline source hashes remain identical. Baseline IDE, live Studio, live policy, grid and sound regressions exercised; no claim of physical Safari testing.

## Studio application 0.4 · compact phone editor (owner reported five visible lines)

193. Replaced the wrapped phone toolbar with one compact header containing the active file, Run, Stop only while running, and Tools.
194. Put backend selection, compare, trace/live, import/export and live Studio source into an on-demand overlay sheet, retaining all the actual existing controls and state.
195. Moved file management and Find into the same sheet rather than a duplicate persistent workbar.
196. Removed redundant phone tab and footer rows, preserving Files/Editor/Output navigation, active filename, and a compact real status line.
197. Kept thumb-accessible Structure, Words, Definition and Log actions in a short bottom row, independent of the console.
198. Turned Structure into a temporary bottom drawer that does not resize the code editor or permanently consume its height.
199. Turned completion/definition results into non-displacing bottom drawers; opening a different drawer closes the prior one.
200. Made console/log a temporary overlay with direct close and toggle controls instead of a mandatory fixed-height panel.
201. Size the compact editor shell from the actual visual viewport, including short keyboard-height windows, with a reduced header on very short screens.
202. Use 16px code and editor-related touch input font with compact 19px line spacing to address readability and common Safari focus zoom; gutter and highlight remain aligned.
203. Open the bracket workshop with unobstructed source on phones and short, phone-width example comments, while keeping Structure one tap away and the exact dual-engine result unchanged.
204. Responsive control reparenting preserves desktop workspace, toolbar, tabs, search and console; no duplicate actions/storage, reflow verified both directions across the breakpoint.

Measured comparison in actual touch-enabled Chromium at 393×630, same workshop deep link: previous published build (actual prior HTML) had 73px editor height and 2 full physical-line rows after padding in this reproduction, with Structure open, while the owner's actual iOS screenshot showed five. New compact build has 494px editor height and 25 full rows at font 16px/line-height 19px; 393×852 gives 716px/36 rows; 320×568 gives 432px/22 rows; 393×360 gives 232px/11 rows. All measured body widths exactly match viewport width; opening Tools, Structure or Log does not change the editor's layout height. All existing controls remain reachable; tests ran the actual workshop, opened live Studio editing, reset control and resized desktop ↔ phone. These are browser-emulated touch/short-view measurements, not a physical Safari keyboard claim. Exact Atlas runtime and language semantics unchanged. Future performance direction: packed numeric cells, structural sharing, batched simulation, incremental actual reader, visible-line editor updates.

Regression verified: mobile layout exercised actual 393×630, 393×852, 320×568, 393×360, 3× device scale with touch; measured visible line count, no width overflow, drawer layout height invariant, actual Run result, responsive desktop reflow and tools actions. Desktop full controls and sidebar/tabs/console preserved. Structural editing and all touch actions, live application and policy editing, baseline offline IDE, grid and audio host browser suites passed. All ten pinned runtime hashes and byte-exact offline source rebuild passed. 

## Studio 0.5 · iPhone 16 graphics and runtime budget

205. Added an optional real WebGL2 stage that consumes unchanged Sprout draw records, rather than introducing another game simulation.
206. Consolidated contiguous solid primitives into instanced GPU draw calls using a reusable vertex array and fixed-size typed instance buffer.
207. Added antialiased ellipse/circle shaders, rotated line geometry, colored rectangles and legacy point outlines.
208. Added actual GPU texture drawing for embedded PNG sprites, preserving aspect fit, rotation, alpha and draw order.
209. Rasterize text into reusable glyph textures at a scale appropriate for the high-DPI stage; preserve baseline positioning and render order.
210. Bound texture caches to 64 entries / 16 MiB; prioritize keeping sprite textures, release evicted glyphs and dispose resources when leaving the renderer.
211. Keep the exact SVG renderer available as automatic fallback during texture loading, absent WebGL2 or context loss; allow fresh context recreation without changing game state.
212. Size the square GPU buffer independently from CSS layout at device pixel ratio, capped by device renderbuffer limits and a conservative 2048px side.
213. Add explicit 1× and 2× quality caps for lower pixel throughput and an adaptive option that uses 2× when the simulation clock is active and restores 3× when paused.
214. Update GPU visual interpolation only on animation frames that actually change the pose, and avoid duplicate draws for unchanged tick/viewport; idle stage does not repaint.
215. Add a fit-to-screen Play view with no document scrolling, physical safe-area padding, a centered maximum-fit world, and just thumb-sized direction, clock and exit controls.
216. Enlarge direction touch targets to 44 CSS pixels, keeping existing held-input semantics and keyboard support.
217. Add Device & graphics disclosure with actual renderer stats: resolution, cumulative draw calls, allocated texture bytes, no inferred model or physical battery claims.
218. Probe actual browser viewport, DPR, WebGL2 maximum texture size and validated Wasm SIMD support, not a user-agent guess.
219. Request an optional WebGPU adapter and, when present, run a real 1024-lane integer compute dispatch and verify every returned value. This is a device probe, not a Sprout WebGPU backend. Cloud Chromium reported no adapter, so that optional path remains unverified on real hardware.
220. Add an explicit device-local graphics benchmark for 256 objects at each supported 1×/2×/native raster, synchronized GPU completion, 7 samples and actual center-pixel readback verification. No sync stall in normal play.
221. Skip rebuilding SVG draw attributes and serializing raw state on duplicate same-tick UI updates, retaining nodes and sprite interpolation.
222. Replace per-snapshot whole-history metric scans with cached exact cumulative counters for replay size, kernel hits and SIMD hits.
223. After atomic batch validation, append only new frames/actions at the replay tip instead of copying all prior arrays; retain exact branch truncation, budget enforcement and immutable Sprout states.
224. Provide an explicit GPU-enabled deep link for the real sprite-flight sample; still requires Start and never silently executes source or changes an existing project.

Actual touch-enabled Chromium at iPhone 16 393×852 CSS and DPR3: screenshot 1179×2556, regular game canvas 1104² and full Play view 1131², exactly 3× its 377px square play area. Full pane 393×852 and scrollHeight = clientHeight = 852. Adaptive mode tested below 2.01× active and above 2.9× settled, with exact unchanged game replay. Flight scene took 3 instanced/texture draw calls for all solid geometry, sprite and text; initial 127,528 texture bytes, zero idle frame increments over 350ms, actual screenshot inspected. GPU context was explicitly lost, SVG restored, WebGL2 toggled back on, and state remained identical. The benchmark rendered and verified actual center pixels on 393², 786², 1179² buffers. Those cloud timings are software-WebGL results (not physical iPhone performance and not a speed ranking). Hardware probe returned WebGL2 and Wasm SIMD present, WebGPU adapter unavailable; the optional compute path needs a capable browser. Native 3× mode is opt-in; SVG remains default. All user-facing gameplay and authored Sprout rules unchanged.

Regression: real touch/browser mobile editor (25 lines at 393×630, 36 at full height), desktop layout, sprite interpolation and reduced-motion, GPU texture drawing/canvas dimensions/idle/adaptive/context loss/recovery/bench/readback/replay, game host atomic rollback/budget/branching/100 ticks, colored primitives, replay export/import and tamper checks, exact pinned runtime hashes and portable source-kit build. GPU tests use Chromium's software renderer with the device viewport; no physical iPhone FPS or Metal claim. Future priorities: real-device benchmark readings, true optional portrait aspect world, data-oriented packed immutable numeric cells and GPU/SIMD workload selection, reduced allocation and upload pressure, incremental editor/reader, continued self-hosting.

## Studio 0.6 · packed immutable numeric cells

225. Added a derived-compiler-only private f64 storage representation for ordinary numbered numeric cells; the pinned Atlas and reference implementations stay byte-exact.
226. Convert dense finite 32–4096-lane host arrays to owned numeric storage without allocating one wrapper per lane; mixed, sparse and nonfinite cells retain ordinary fields.
227. Share a packed cell's immutable backing on copy and detach into stable ordinary field wrappers when general field access or a write requires them.
228. Keep numbered-field existence checks on packed cells allocation-free, while preserving one-based bounds and named-key behavior.
229. Convert packed cells directly to portable JavaScript arrays without intermediate field wrappers.
230. Render canonical Sprout numeric-cell text directly from packed lanes, keeping existing precision and equality semantics.
231. Compare two packed numeric cells by their exact language-level structural values without creating per-lane field wrappers.
232. Return scalar integration results as two independently owned packed numeric cells and keep subsequent integration steps on those buffers.
233. Upload already-validated packed packet inputs directly to reusable SIMD memory and copy the outputs into owned immutable buffers; retain checked mixed-field fallback and odd-lane behavior.
234. Read packed tile arrays directly in grid routing/flood kernels, avoiding a redundant field-array conversion.
235. Return generated grids and flood distance cells as packed numeric output, ready for subsequent native kernels or normal Sprout reads.
236. Eliminate per-visited-cell neighbor-array allocations in breadth-first flood while preserving up/left/right/down tie order, edge bounds and route output.
237. Surface actual packed cell/lane, direct-read and field-materialization counters through the live Sprout-authored result panel.
238. Add packed-storage before/after comparisons to the existing live-authored Speed panel, using the archived exact prior derived compiler and fresh peer benchmark results (JavaScript, Python, system Lua).

Measured 512-lane packet integration, 1,000 calls per sample, 5 warmed samples per group, three alternating groups on a single pinned cloud CPU: compiled 75.396→57.654 ms (1.31×), SIMD 80.276→42.446 ms (1.89×), 16×16 route 38.781→26.204 ms (1.48×). Individual group medians are recorded in the Speed pane, with substantial shared-host variability; these are not iPhone timings. A separate same-workload peer run with portable output conversion gave direct JS 12.879 ms, Sprout compiled 24.869 ms, SIMD 23.773 ms, CPython 176.116 ms, Lua 5.4 93.286 ms for particles. Direct JS remains faster for that microbenchmark. Route peer run JS 26.448 ms, Sprout 42.447 ms, Python 271.916 ms, Lua 679.285 ms. No LuaJIT claim. Setup/input conversion is excluded from these timed calls; each call includes converting results to JS arrays. The 257-lane retained-state test runs 32 scalar and 32 SIMD steps without creating any per-lane field wrappers, with all outputs matched exactly, and historical output unchanged by later calls. Two 512-lane numeric output buffers hold 8192 bytes of numeric payload; object/header/GC memory is not measured.

Regression: actual Sprout and independent reference path updates, joins, pairs, indexing, equality, sparse/mixed/nonfinite values; canonical text; immutable copy and named/append isolation; 4095/4096/4097 lane boundaries; guarded packet malformed/trace/custom/fallback checks; reference/compiled/SIMD differential; actual grid route, flood, generation; bracket structural equivalence; desktop/phone/short editor layouts; GPU native/adaptive/context loss/idle/replay; host atomic edge cases; pinned exact hashes and source-kit rebuild. Data structures remain behind the original single-loop immutable language semantics. Next: true portrait world dimensions, incremental reader and editor, reducing unnecessary host serialization, continuing Studio self-hosting.

## Games 0.8 / Game Host 0.6 · native rectangular worlds

239. Add opt-in Games 0.8 preserving the prior 0.7 art, audio, grids, packed cells and SIMD words; Atlas r220 is unchanged.
240. Invoke a pure optional game-world seed word once per session, defaulting to 100 × 100.
241. Validate exact integer world dimensions 16–512 and a bounded 4:1 aspect, rejecting malformed worlds before committing a session.
242. Validate draw positions, line endpoints, ellipse radii and rectangle/sprite extents against the correct horizontal and vertical dimensions.
243. Version replay schema 0.6 for Games 0.8, storing world dimensions with the source/seed, input, state, view, assets and sound.
244. Re-evaluate world dimensions during replay import and independent engine verification; reject tampered world metadata without replacing the active session.
245. Project world coordinates with a two-axis WebGL2 uniform and keep rotation/circles geometrically correct, rather than stretching a square.
246. Choose native rectangular GPU buffers with uniform adaptive density, a 3072px/device side cap and 4,194,304-pixel budget.
247. Apply the actual world SVG viewBox and aspect layout, using the same centered fit in normal and full Play view.
248. Align GPU and SVG stage geometry by removing the inline border that displaced SVG by a pixel at each edge.
249. Add pure g-world-center for any rectangular world.
250. Add pure g-world-clamp for equal-unit movement margins and independent horizontal/vertical bounds.
251. Add a playable 100 × 180 portrait courier example with four ordered beacons, objective completion, camera-independent movement, and a deterministic arrival ping.
252. Embed original antialiased 256 × 256 two-frame courier sprite art, generated reproducibly without an external asset dependency; keep it readable on a native-density phone.
253. Add a play=1 deep-link option that enters the full-scrolling-free Play view only after an explicit Start, without executing a source file on navigation.
254. Expose the new game profile and its annotated helper words in actual parser-backed completion, Library and example workflows.

Verification: 62 inputs collect all four beacons, identical final state and draw records across compiled, reference and Wasm settings; complete replays verify against the independent engine, altered dimensions rejected, invalid range and shape checks, landscape rectangle and default square tested. At 393 × 852 CSS/DPR3, the native render buffer uses 1131 × 2036 pixels (2.30 megapixels) in the 100 × 180 full Play world, no document-pane scrolling; actual screenshot 1179 × 2556 inspected. Current sprite frames are truly 256 × 256. Four draw calls for the first full scene, 561,772 bytes of texture allocation. SVG equal-axis mapping and GPU-to-SVG fallback preserve state; square-native previous GPU, real device quality selection/context loss, audio/replay, mobile editor short viewports and pinned hashes regression passed. Chromium software WebGL2 only, not physical iPhone performance. Packed storage timings from 0.6 remain unchanged. Next: incremental reading/editing, GPU hot-path instrumentation and further Studio self-hosting.

## Standalone Sprout Studio

255. Remove unrelated construction/crew/estimate and specific project terrain examples from the default example catalog.
256. Teach immutable versions and numbered/named cell transformation using a character's hit points and an original small item collection instead.
257. Remove the former project's game source from the in-browser bundle, example list, command palette and public source ZIP; preserve the original source privately.
258. Replace visible project-derived branding with Sprout Core r220 across header, status, library, completion, console and live Studio application source. Keep exact internal profile identifiers and local workspace persistence for compatibility.
259. Remove project-name-based automatic test fixtures so default tests belong to the actual chosen example instead of a filename heuristic for another game.
260. Produce a neutrally named offline Sprout-Studio.html with a reproducible source kit and exact runtime hashes, independent of any external game source.

Verification on 393×852 touch Chromium: no unrelated examples or full-game link, no embedded game source, actual Core r220 parse/run, existing saved user file left byte-identical. Three-engine portrait replay, packed numeric storage semantics, bracket editor equivalence and pinned core hash checks pass. A previous game archive remains local and is not shipped. Existing local workspace data remains untouched; user can close formerly opened examples themselves. No changes to the hosting domain, homepage, or other public routes.

## Viewport-indexed editor

261. Index presentation tokens by line, including multiline strings and exact bracket offsets, once per changed source instead of generating off-screen markup.
262. Render the visible source lines plus eight lines of overscan, not one DOM node for every line in the file.
263. Window the line-number gutter in lockstep with the source; retain exact vertical and horizontal textarea alignment and native selection/editing.
264. Preserve visible bracket match, ancestor/error and trace highlighting across scrolling, including reattaching highlights when their lines enter the window.
265. Respond to editor resizing, including short iPhone webviews and the on-screen keyboard, with a newly sized visible line window without reparsing unchanged source.

Verification: exact markup equality against prior full renderer for multiline strings, invalid brackets, Unicode and real library/Studio source. 10,000-line generated source: five visible windows materialized in median 1.81 ms after a 171.79 ms indexed scan, versus 222.35 ms generating all markup (five measured samples, Node 24, no DOM timing claimed). Actual Chromium browser test opened a 2,200-line file; scrolling to line 1,101 kept only 56 line nodes at 393×852 DPR3, 44 at 393×630 DPR3, 41 at 320×568, 31 at 393×360, 41 on desktop. All had one lexical scan, zero pixel alignment error and no horizontal document overflow. Existing exact-reader bracket rewrites, 62-step three-engine game replay, packed cell tests and standalone saved-workspace regression passed. This is windowed presentation, not yet an incremental authoritative parser; core and game semantics unchanged.

## Cached authoritative editor reading

266. Retain exact filename/source keyed read-only parser results in a bounded six-entry, 450,000-source-character LRU; execution still loads its own AST.
267. Compute the outline and profile once per cached source; lazily build exact structural spans only when the structural editor needs them.
268. Cache syntax diagnostics for unchanged malformed edits; correct edits and renamed files receive independent reader results.
269. Reuse the read-only AST for both sides of a structural rewrite when available, retaining the exact normalized-parse equivalence guard.
270. Cache parsed library completion catalogs independently by supported profile in the worker.
271. Reject late editor analysis responses from a different file, filename or source, including a rename while analysis is pending.
272. Clear console messages without resetting completion or the active game-profile context.

Verification: seven paired Node samples on a generated 2,200-line file, five repeated outline/structure requests per sample: uncached median 245.24 ms, cached 51.67 ms (4.75×; initial read included; no browser or physical iPhone speed claim). Full result equality, changed source/name, malformed input, eviction and exact rewrite passed. Actual offline Chromium at 393×852 DPR3, 393×630 DPR3 and desktop: opening Structure twice generated one authoritative read, one outline, one span extraction; invalid edit recovered, clearing console preserved Games 0.8 completion. Five viewport alignment cases, standalone workspace preservation, 62-input three-engine replay and packed-field differential tests passed. Pinned hashes remain exact. This is exact-source caching, not partial re-parsing of edited text.

## Live Studio application API 0.4 · word assistance

273. Author the actual word-completion and definition result list in live Sprout source, including profile labels, prefix feedback, empty states and distinct actions.
274. Author the selected word's signature, source location, annotation, code excerpt and allowed insertion controls in Sprout.
275. Extend the constrained node renderer with bounded candidate action identifiers, scoped completion classes and plain accessibility labels; no arbitrary HTML, URLs or handlers.
276. Guard asynchronous detail rendering against stale cursor/source/request revisions and bind actions only to the returned list's existing parsed candidates.
277. Append the new application contracts to older saved Studio sources and workspace drafts without replacing existing edits; version the application draft schema.
278. Validate both completion and definition modes plus empty results during isolated candidate application startup, so an invalid live edit cannot replace a working editor.

Verification: actual 393×852 DPR3, 393×630 DPR3 and desktop Chromium offline sessions loaded a customized older Studio source, retained its custom title, migrated its editable draft, opened word assistance, read a real local signature, changed the visible completion heading by editing Sprout itself, inserted a real word, and rejected an unsafe onclick attribute while preserving the active application. Reader cache, standalone workspace and bracket regression pass. Application view source is now 184 lines of live Sprout; browser host 550 JS lines plus 33-line constrained renderer (physical LOC, not a percentage of logic; host also contains the game preview and storage). The pinned runtime and prior measured kernel results are unchanged.

## Mobile coding ergonomics · live Studio API 0.5

279. Add a temporary, touch-sized 12-key Sprout accessory drawer (cell/group brackets, binding/input/item delimiters, hold/invoke, indentation, newline and undo), without taking any permanent code-editor height.
280. Route accessory keys through the same tolerant bracket edit engine as physical typing, including selected-code wrapping, skipping an existing matching closer, proper empty-cell multiline indentation, raw literal/comment input and focus-safe touch dispatch.
281. Make the accessory's actual order, button labels and accessible descriptions live-editable in `studio.sp`, with bounded native action identifiers, preflight validation and an append-only upgrade for existing customized application sources and drafts.
282. Make the active filename a direct workspace switch and return to the editor immediately when opening or creating files, examples, or imported source on phones. Reopening the active file preserves its result and source state.
283. Save each file's selection and horizontal/vertical scroll independently; restore it when returning from another pane, switching files, or reopening the browser, including a guarded post-layout restore for touch-browser selection resets.
284. Give mobile workspace file rows larger 44px hit areas and outline/example rows 36px minimums, while leaving the editor's fixed chrome unchanged.
285. Keep automatic live execution in the current editing pane, rather than jumping away from the keyboard on every successful edit; explicit Run still opens results.
286. Cancel queued live jobs on file changes and explicit execution, and bind delayed jobs to the exact source revision and enabled Live setting so an old timer cannot execute a different file.
287. Retain the editor on explicit mobile run failures from the editor; make the error status actionable, jumping to the actual source line and exposing the complete diagnostic in the console instead of just a truncated label.
288. Use the same assisted-edit undo transaction for completion insertion, and preserve editor selection/focus when touching completion controls.
289. Reveal the editor before outline/definition jumps and search navigation, so target selection and scroll are computed against the visible editor rather than a hidden zero-height pane.

Verification: offline Chromium on actual 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 393×360 DPR3 touch viewports; editor heights 716, 494, 432 and 232 CSS pixels, unchanged while keys are open (drawer overlays temporarily). Paired wrapping and matching-close skip, multiline insertion/indent/undo, literal-safe comment behavior, live run focus, explicit Run/error, file view restoration across switches and reload, and completion undo passed. The new labels were changed via the real editable Sprout source and unsafe native action IDs rejected before activation; old customized Studio titles and drafts preserved. Additional browser test verifies cancellation when switching files or disabling Live. Original five-window source alignment, cached-reader, completion self-hosting, standalone workspace, exact reader rewrite, 62-tick three-engine replay and packed immutable storage regressions pass. Browser viewport tests are software Chromium emulation, not measured physical iPhone performance. No grammar/runtime modifications; the pinned hashes remain exact.

## Visual dual-engine test workbench · Studio API 0.6

290. Replace the mandatory raw JSON test editor with a card list, giving each case its input, expected result, and direct Run, Edit, and Remove actions. Preserve the same portable test manifest.
291. Add a guided case form with actual parsed words (or file result), separate name/input/expected fields, JSON validation before saving, and cancel without changing the manifest.
292. Run one selected case through both independent engines without changing the suite, while retaining Run all and explicit compiled/reference results.
293. Offer explicit “Use result as test…” after a portable, successful execution or matching engine comparison; prefill the exact input, word and observed result for review, never silently approve an expectation.
294. Retain a raw JSON mode for batch editing; show an actionable validation message and prevent execution of malformed manifests while allowing direct repair without losing the draft.
295. Add an accessible seed input in the test pane and invalidate test reports on seed/manifest/source changes. Reject delayed reports belonging to other files, revisions, manifests or seeds.
296. Distinguish an unavailable portable execution value from an actual JSON null before the test comparison, so unavailable results cannot pass a null expectation.
297. Give the phone test workbench full output-pane height with no unrelated invocation controls and touch-sized actions; editable case inputs are 16px on phone.
298. Render the test cards and their action labels from live `studio.sp` using the constrained node contract and bounded per-case action identifiers. Validate populated/empty fixtures and append the API to older customized Studio source and drafts.

Verification: actual offline Chromium at 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 desktop. The supplied arithmetic sample passed both engines; changing expected 13 to 17 produced an actual failure, adding a new 42 result passed, invalid input was rejected, raw JSON could be repaired, and the manifest survived reload. A real invocation sent `[40,2]` to `add`, opened the test form with expected 42, and passed both engines; changing test seed invalidated the report. Source changes, manifest/seed/file revision guards, and nonportable-value distinction are host safeguards, not changes to the pinned core. Bracket exact rewrite, reader cache, three-engine 62-tick portrait and packed immutable storage regressions passed. No physical iPhone claim.

The live case action label was changed by editing Sprout itself; API 0.5 custom title and draft migrated to 0.6 without replacement. Existing four-viewport mobile editor/key regression passed with unchanged editor heights. All nine pinned hashes checked, and the source ZIP rebuilt the offline HTML byte for byte.

## Workspace find and undoable literal replacement · Studio API 0.7

299. Add a direct Find action to the compact phone editor rail and desktop search bar, a Ctrl/Cmd+F shortcut and palette entry. A temporary dialog preserves the editor's full layout height.
300. Search either the active source or all open workspace files, with exact total match counts, filename/line/column context, a bounded first-100 result list, and precise navigation into the original file and selection.
301. Use escaped literal matching with Unicode-aware case folding and UTF-16 source offsets; optional whole-word matching treats letters, marks, numbers, underscores, hyphens and hash as word characters rather than splitting common Sprout names.
302. Provide a current-file-only replacement preview with match count, first matched/replacement text and an explicit Apply action. Replacement text is literal (including dollar signs), empty replacement is supported, and all-files mode deliberately cannot replace.
303. Apply the complete replacement in one assisted edit transaction, using the existing Keys Undo or Ctrl/Cmd+Z to restore source and selection.
304. Keep preview and result actions revision-bound to the actual search and source snapshot; reject stale file rows or changed replacement sources rather than editing a different file or offset.
305. Bound snippet display and replacement output size; replacement processing does not allocate preview rows for every occurrence and refuses output over the existing 300,000-character execution limit.
306. Render actual search result rows from live `studio.sp` in a constrained contract with bounded indices; validate populated and empty fixtures and append the API to older live customized Studio applications and drafts.

Verification: actual offline Chromium 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 desktop. Search and case/whole-word options returned actual counts, cross-file result selected the exact occurrence, all-files replacement stayed disabled, preview did not alter source, Apply replaced literal dollar/ampersand text, and one Undo restored the original file. Editor heights stayed 716/494/432 CSS pixels on the phones throughout. Pure tests cover Unicode offsets (including expanding case folds and supplementary characters), literal punctuation, exact counts beyond the result cap, whole-token boundaries and replacement output limit. An older customized Studio application retained its title and draft and a change to search row labels by editing actual Sprout source was applied live. Bracket equivalence and 62-input three-engine game replay regressions passed. This is literal source search, not a semantic binding-reference or rename engine. No physical iPhone measurement.

## Games 0.9 · deterministic digital action channels

307. Add opt-in Games 0.9 input messages `[dx,dy,a,b]`, with axis values -1/0/1 and independently validated 0/1 buttons. All earlier game profiles retain their exact two-axis ABI.
308. Supply four ordinary Sprout words for readable horizontal/vertical and held A/B input, with actual library annotations and examples.
309. Supply a pure rising-edge helper using the previous/current input cell, giving game authors one-shot interactions alongside held actions without adding mutable global button state or implicit time.
310. Version the host and replay format for the new input contract; store the exact four-component inputs and reconstruct them through the independent engine. Reject malformed actions and profile mismatches without partially committing a batch.
311. Expose A/B on-screen controls and Z/X keyboard controls only for Games 0.9, including paused single-step actions and simultaneous directional/action input while the existing fixed simulation loop runs.
312. Latch an A/B press until the next accepted tick, so a short tap between ticks isn't silently missed; held inputs continue each tick, multiple presses within one tick coalesce, and pause/blur/visibility resets discard pending input.
313. Add Signal Courier, a complete editable Sprout example using held A to spend boost charges and rising-edge B to signal at the beacon in a portrait world. It uses the same host and replay as any authored game.
314. Integrate Games 0.9 into parsed word completion, the actual Sprout library browser, runnable annotation examples, and the existing derived compiled/Wasm engine selection.
315. Preserve previous optimized packet/grid/agenda dispatch within the new opt-in library; verify an actual 0.9 grid route against both the 0.8 optimized path and independent reference engine, including portable input/output conversion.

Verification: Signal Courier 37-tick script, compiled/reference/Wasm, same final state/view, held boost expended exactly 12 charges, rising B produced exactly two signals, bad single and batch input rejected atomically, tampered replay rejected, and seeking/branching left the previously returned state unchanged. Actual 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 Chromium Play views fit without scrolling, with real browser touch tap, simultaneous two-touch directional/action presses, neutral release, desktop keyboard and second-engine replay validation; old 0.8 route retained two-axis controls. Actual library example for g-input-rise ran in the offline IDE and returned true. The old 62-tick portrait three-engine replay also passed.

End-to-end Node host timing for the 37-tick route, five measured batches per engine after an earlier warm run of the actual game, including native-to-Sprout input, Sprout-to-portable output, view conversion/validation and replay storage: compiled median 10.32 ms (samples 10.65, 8.14, 6.61, 11.60, 10.32); reference 15.99 ms (16.03, 29.14, 15.99, 13.56, 14.15); Wasm-selection 6.01 ms (6.20, 6.01, 18.31, 5.69, 5.72). A separate run was materially noisier (17.30/36.28/18.66 ms). This example does not exercise a dedicated SIMD kernel, so the Wasm-selection timing is not evidence of SIMD acceleration or relative device speed. No physical iPhone timing claimed. All nine pinned Core r220 hashes exact.

## Games 1.0 · deterministic world-space pointer

316. Add opt-in Games 1.0 with explicit eight-component input `[dx,dy,a,b,x16,y16,held,pressed]`. Coordinates are bounded integers in sixteenths of world units; held and pressed are checked 0/1 flags. Prior two-axis and four-component contracts remain unchanged.
317. Map scene mouse/touch events through the actual inverse SVG screen transform, independent of device pixel ratio and letterboxing. Initial presses outside the world are rejected, captured dragging clamps to its edges, and the same scene coordinates feed SVG and GPU presentation.
318. Support scene tap/press single-step while paused, captured drag and held input during the existing fixed tick loop, and latch the original press position for short taps so a quick release before a tick still produces exactly one press. Simultaneous scene pointer and directional/A/B input share the same tick message; no second simulation loop.
319. Reset pending pointer state on pause, blur, hide or cancellation; retain one primary scene pointer at a time, with the latest captured drag position and original latched press position independently tracked. Multiple presses between ticks coalesce.
320. Add five real Sprout pointer helpers for x/y in world units, held, pressed and inclusive rectangle hit testing, with runnable library annotations.
321. Version the Game Host 0.8 and replay 0.8 for the pointer input contract. Validate coordinate bounds against the actual declared world, reconstruct exact input arrays through the independent engine and reject invalid batches or inconsistent replay without partial commit.
322. Add Signal Panel, a complete editable Sprout example with three touchable signal pads, ordered progression, miss tracking, and a pointer lens that follows actual held world coordinates.
323. Integrate the 1.0 profile into actual parser analysis, optimized engine selection, library completion/catalog/browser, runnable examples, compiler metrics and offline bundling. The 1.0 ring maps explicitly to game-10 rather than a single-digit version suffix.
324. Preserve prior optimized grid/packet/agenda dispatch within the new opt-in profile and verify actual 1.0 grid kernel hits and exact results against independent reference and 0.9 optimized execution with portable conversion.

Verification: six pointer inputs through compiled/reference/Wasm-selection engines produced identical three-pad completion and one miss, then exact independent replay reconstruction. Invalid length, bounds, noninteger coordinates, flags and malformed batch rejected; tampering, mismatched schema and branch isolation passed. Pure inverse transform probes check offsets, out-of-world rejection, clamping and sub-unit quantization. Actual offline Chromium 393×852 DPR3 (software WebGL2), 393×630 DPR3 (SVG), 320×568 DPR2 (SVG), 1280×800 desktop (software WebGL2): paused press and running tap/drag completed all three pads with no misses, exactly three press flags, final lens at (70,135), neutral release, no full-Play scrolling, and independent verification. Legacy 0.9 ignored scene clicks, preserved four-component direction input, and actual Games 1.0 library example returned true. The earlier 37-tick action and 62-tick portrait host differentials and bracket rewrite checks passed. All nine pinned Core r220 hashes remained exact.

End-to-end Node timing, five measured 60-tick batches per engine after executing the exact sample, including native/Sprout conversion, view generation/validation, and replay storage: compiled median 16.84 ms (95.89, 16.84, 18.97, 12.93, 11.57), reference 41.82 ms (51.58, 41.82, 59.64, 33.02, 32.46), Wasm-selection 14.78 ms (13.64, 18.93, 23.08, 14.78, 9.65). An earlier run was noisier (40.09/56.61/23.89 ms); no dedicated SIMD kernel exercised in this scene, so do not infer SIMD speedup or physical iPhone timing.

## Games 1.1 · reusable PNG atlas patches

325. Add opt-in `patch` draw records referencing a registered PNG asset, integer zero-based source pixel rectangle, destination world rectangle, and clamped opacity. Host validates crop bounds, registered IDs and finite destination geometry; previous profiles retain their existing draw contract.
326. Supply ordinary Sprout `g-patch` and `g-atlas-cell` words for explicit source rectangles and one-based row-major uniform atlas frames, with runnable library notes.
327. Render the exact source crop in the SVG fallback as a nested viewport over the same embedded PNG; retain the asset and image node across frame changes without producing per-tile PNG copies.
328. Extend the WebGL2 instance format with source UV regions and apply half-texel texture clamping inside each patch to prevent sampling neighboring frames at the GPU crop edge.
329. Batch contiguous patches from the same atlas texture into one instanced draw while retaining painter order across solid shapes, text, ordinary sprites and different textures. The existing texture cache reuses the whole atlas, not one upload per patch.
330. Add a deterministic, original 128×128 four-material atlas generator using only the Python standard library and a reproducible 4,714-byte embedded PNG; the same sheet can be imported from the source kit.
331. Add the editable Atlas Tile Workshop: 40 separately drawn map tiles from a single PNG, pointer-driven tile cycling, immutable prior map state and a visible edit count. No host-side game rules.
332. Integrate Games 1.1 into the existing local PNG import and explicit manifest registration workflow, completion, library browser/example execution, compiler metrics, opt-in derived engine selection and offline bundle.
333. Version Game Host 0.9 and replay 0.9 for the new draw command, preserving exact asset manifest, pointer-input and view validation. Reconstruct through the independent engine and reject invalid crops and mismatched/tampered replay instead of accepting a partial scene.

Verification: one registered PNG, 40 patch records, actual identical compiled/reference/Wasm-selection tile and draw results, exact replay reconstruction, mismatch/tamper rejection and invalid asset ID/crop/opacity rejection. Actual offline Chromium at 393×852 DPR3 software WebGL2, 393×630 DPR3 SVG, 320×568 DPR2 SVG, 1280×800 desktop software WebGL2: selected atlas cell changed from blue to copper on actual scene click; sampled rendered pixels changed from RGB 38,84,135 to 162,105,67 on DPR3 GPU and SVG; desktop GPU 40,86,137 to 160,103,65. One tile edit rendered the entire 40-patch scene plus title bar and text in exactly three GPU draw calls. Full Play fit without scroll, reconstructed replay verified. Actual local PNG import produced a source binding, explicitly registered it in the manifest, and rendered the imported atlas; actual 1.1 library example ran. Existing GPU sprite/solid rendering, device probe/benchmark and Games 1.0 pointer browser tests passed, as did legacy 62-tick three-engine portrait host. All nine pinned hashes exact. Atlas regeneration is byte-identical.

End-to-end Node host timing for 20 game ticks with 40 atlas draw records each, input/native-to-Sprout conversion, full game/view evaluation, portable output validation and replay storage included, five warmed measured batches: compiled median 75.50 ms (115.63, 75.50, 75.35, 72.00, 93.33); reference 274.18 ms (411.09, 347.10, 274.18, 237.12, 244.19); Wasm-selection 43.36 ms (48.20, 39.29, 43.70, 43.36, 37.84). This sample does not exercise a dedicated SIMD kernel; timings are host workload, not renderer frame rate, not physical iPhone performance. The measured three draw calls are renderer work; separate from host timing.

Additional actual desktop pixel check: one-pixel atlas crop, opaque solid between two patch runs, and 50% translucent top patch preserved painter order in both renderers (SVG RGBA 208,52,33,255; WebGL2 209,53,34,255). This is sampled parity, not a claim of identical filtering on every pixel edge.

## Games 1.2 · compact maps and pivoted atlas frames

334. Add a compact opt-in `tilemap` draw record containing shared atlas geometry, map dimensions/world placement and a row-major frame cell; frame 0 is transparent and positive frame indices are one-based. A 40-tile map now needs one authoritative draw record rather than 40 independently generated patches.
335. Validate the actual atlas grid and frame indices, integer dimensions, full map bounds, exact cell count and opacity. Enforce 256 draw records and 1024 total expanded shape/tile slots, including transparent slots, to bound presentation and replay resources.
336. Expand compact maps only for presentation with one source-identity-cached expansion shared between SVG and WebGL2; replay and worker messages retain compact records. The expansion preserves row-major order, skips transparent slots and produces the same patch geometry as the existing individual command.
337. Add opt-in `frame` draw records with explicit source-pixel rectangle, anchor point, destination dimensions, normalized horizontal/vertical pivot, angle and opacity; validate source, anchor, pivot and opacity independently.
338. Rotate a cropped frame about its actual world anchor in both SVG and GPU, using the same pivot geometry, with no changes to simulation state. Frames share the atlas texture and can batch with adjacent patches while preserving painter order.
339. Add ordinary Sprout `g-tilemap` and `g-atlas-frame` helpers with runnable examples and compose the atlas-frame selector with the existing deterministic `g-frame-loop` for tick-based sprite animation.
340. Version Game Host 1.0 and replay 1.0; preserve compact exact draw commands, source atlas validation, deterministic input and independent replay reconstruction. Prior opt-in profiles keep prior draw and input contracts.
341. Integrate Games 1.2 in the existing PNG import, library catalog, parsed completion, engine selection, compiler metrics and offline bundle.
342. Add the editable Compact Map & Pivoted Sprite workshop: same original 40-tile atlas, touch-to-repaint tiles, frame cycling and rotation around an explicit visible anchor. One map record plus the animated frame, anchor marker, bar and text.

Verification: exact expanded view equivalence against Games 1.1's 42-record view for initial and edited states on compiled, reference and Wasm-selection engines (3 compact records including title bar/text); same state, frame/angle changes, transparent zero skip, bounds, invalid cells/pivots/crops, 1024-slot aggregate limit, and independent replay/tamper checks. Actual offline Chromium 393×852 DPR3 GPU, 393×630 DPR3 SVG, 320×568 DPR2 SVG and 1280×800 desktop GPU: six touch/click edits, frame 4 selected, 90-degree rotation at anchor (50,80), no Play scrolling and verified replay. Actual 1024-tile draw used four GPU instanced submissions from one compact replay command; isolated rotated frame sampled at (56,80) matched exactly across SVG and GPU (165,108,70,255), outside the rotated extent matched the backdrop (17,34,51,255). No claim of every-pixel parity or physical iPhone performance.

Measured identical-map host workload: alternating old 1.1 individual patches and new 1.2 compact map, five 20-tick batches each, input conversion, same game logic, view generation/portable conversion/validation, full replay storage included (renderer excluded). First run compiled median 59.64→8.30 ms (7.18×), reference 279.95→106.32 ms (2.63×), Wasm-selection 42.07→8.69 ms (4.84×). Exact serialized history 43,367→7,414 characters (82.9% reduction; includes state/view/metadata, not heap measure). Second run during concurrent browser activity was noisier: compiled 90.17→25.94 ms, reference 390.04→90.92 ms, Wasm-selection 69.07→10.50 ms. Both runs retained exact expanded view equivalence. The sample does not exercise dedicated SIMD kernels, so Wasm-selection is not a SIMD acceleration claim.

## Restored language lineage comparison · historical research / Studio API 0.8

343. Recover the exact 27 Dec 2026 six-lineage, 42-dialect comparison from the original saved CSV and research source package. Restore all original measured values, 294 raw samples, measured program text, six family runtime bundles/sizes, and the matching checksum; independently check every CSV cell against the original JSON.
344. Add a dedicated offline Lineages view, reachable through the Speed panel, command palette, Output tab or direct `?pane=lineages`, with the historical date, workload, exact checksum and original methodology/limitations.
345. Sort the actual archived rows by median, P95, program bytes/lines, shared family runtime bytes/lines and gzip bytes. Preserve stable source IDs and label family runtime metrics as shared, not individual compiler sizes.
346. Filter by family, generation, dialect name or recorded parent/ancestor, with accurate result counts and explicit empty state.
347. Show inline selected-dialect details including exact original program source, all seven measured sample values, checksum and generation, and matching original borrow/avoid/fit recommendation keyed by family and dialect, including duplicate dialect names in different families.
348. Include the original eight recommendation priorities and exact original CSV download, with the full original Markdown, raw comparison and structured recommendations in the source kit.
349. Add an actual separate current Core r220 checksum run through compiled and reference engines, opt-in per engine, one warmup/three measured parse-execute-convert trials. Verify the exact checksum every trial; never mix current browser-device timings into the archival ranking.
350. Make the view mobile-friendly using compact filters, scroll-contained rows, inline detail expansion, collapsible methodology/recommendations/measurement and full output-pane height; preserve existing game speed tests.
351. Author the historical result and detail views in live `studio.sp` API 0.8, validating populated/empty fixtures and bounded original-record IDs before activation; append to older customized Studio files/drafts.
352. Restore the exact original six family runtime sources and benchmark inputs/runner in a research-only source-kit subdirectory (not loaded by Studio), with reproducibility checks and no new network dependency. Re-run the original benchmark in a separate local copy: all ten rounds completed and all 42 programs reproduced the exact checksum, without overwriting archival timings.

Verification: the saved 5,122-byte original CSV is byte-identical to the same file inside the original research ZIP (SHA-256 a2bbccf5fe80cefb226617726bcddb13e765fb0968b61ae7d6d0febb559eb85b); saved recommendation Markdown is also byte-identical (4d3995ec142e2796e3982cc1906340196e10af9e0a261cd0b2048c447e1cf569). Exact six runtime source bytes/LOC match the original bundle data. Data test validates 42 rows, 294 samples, medians, P95s, all metrics, source lengths, all 42 recommendations and three generation counts. The original replay of the 42 research programs passed separately. The archived fastest recorded median is Foundry/Relay, 1.1675159999999778 ms, only for this original prototype workload; archived interpreters are NOT official ancestor language implementations.

Actual offline Chromium 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 desktop: all 42 records, median sort, program byte sort, family and generation filters, duplicate Quill-name/ancestor search, no-results state, selected original source and bundle sizes, downloaded CSV exact, Speed navigation without losing filter state, no horizontal pane overflow. Current compiled Core checksum 333383335000 verified on all four; current desktop reference checksum also verified. Final concurrent browser run compiled medians 37.10/36.60/45.90/22.80 ms at those emulated viewport sizes; desktop reference median 1550.90 ms. Earlier isolated browser run compiled medians 16.30/19.30/16.90/13.20 ms. These vary with environment/load and are not historical comparative timings or physical phone benchmarks. Live Sprout lineage label modification and preserved schema 7 customization/draft migration verified. Prior actual four-viewport search regression passed, and all nine pinned r220 hashes remain unchanged.

## Games 1.3 · deterministic tile collision and scrolling camera

353. Add an ordinary Sprout `g-tile-open` helper for one-based walkability grids (1 open, 0 solid), rejecting out-of-world or fractional tile coordinates. Rendering tile IDs remain independent of walkability.
354. Add `g-box-clear` to test a half-open integer rectangle against all intersecting tiles, including interior obstacles in a body larger than one tile. Validate integer dimensions/position and map cell count, and treat outside-world as solid.
355. Add `g-tile-step`, a bounded, deterministic swept movement primitive: reject invalid deltas/starting body, move one integer unit at a time along X then Y, stop on walls while allowing slide along the other axis. No separate physics process, mutable global state or wall clock.
356. Add pure `g-camera-follow` to center an anchor in a fixed viewport and clamp the camera to world bounds. The camera origin is ordinary game state and can be replayed exactly.
357. Add opt-in `tilewindow` draw records and a Sprout helper referencing a larger map (up to 4096 slots) with a smooth world-unit camera origin; validate full frame data, atlas geometry, camera bounds and visible-slot budget. The viewport clips partial edge tiles rather than changing simulation coordinates.
358. Cull directly to the intersecting map rows/columns when expanding presentation records; SVG and GPU share the same cached visible expansion. Earlier fixed-map records retain their exact semantics.
359. Add Game Host 1.1 and replay 1.1, retaining exact pointer inputs, scrolling draw records, declared viewport, immutable game state and registered asset checks. Independent engine replay reconstructs the exact camera and collision outcomes.
360. Add Scroll Courier, an editable Sprout example with a 20×20 tile world, independent collision/visual maps, wall gaps, camera-follow, keyboard/touch direction controls and tap-to-destination conversion through the scrolled camera origin.
361. Integrate Games 1.3 collision and camera helpers into actual parsed completion, source library, runnable examples, compiler metrics, engine selection and offline packaging while preserving the previous profiles and pinned Core.

Verification: exact three-engine route (41 ticks) stopped the full body at wall x104, moved through a valid wall gap, followed touch target in world space, reconstructed state/view/replay across compiled/reference/Wasm-selection. Invalid camera records, bad frame count/out-of-range camera, outside/fractional grid location, interior obstacle, half-open edge, bad starting body, too-large deltas and no-tunneling checks passed. Direct culling equals an independent whole-map-expand-then-filter presentation baseline for 1000 varying camera origins including transparent slots and partial edge tiles. Actual offline 393×852 DPR3 GPU, 393×630 DPR3 SVG, 320×568 DPR2 SVG, 1280×800 desktop GPU all passed: approach wall stops x104, camera follows and samples the expected copper wall after scroll (approximately RGB 98,113,132 → 161,104,66 at the same interior screen coordinate), touch maps through current camera, full Play has no scroll, and independent replay verification passes. Actual library g-tile-step example returns [8,8].

Measured equivalent JS presentation expansion work, seven alternating 1000-view batches: expand all 400 map slots then translate/filter vs directly cull visible rows/columns. Median 27.74 ms → 2.63 ms (10.54×), independently checked exact visible records for every camera origin. Later concurrent run 28.36→3.66 ms (7.75×). This isolates browser-host geometry expansion, not rendering or physical phone FPS. The full 41-tick sample host workload (game/collision/camera state, view conversion and replay storage included) three warmed batches medians compiled117.42 ms/ref213.23/Wasm-selection139.23 ms; later noisy concurrent run 92.71/439.06/100.99 ms. No dedicated SIMD or physical-device acceleration claim.

### Ending workbench · 368 / 1000
362. Opt-in authored test contracts via ordinary Sprout words: declare exact named pointer inputs, expected endings, ending classifier and independent transition checks, without new syntax or a separate game simulator.
363. Deterministic bounded breadth-first graph traversal uses the actual game-tick; complete canonical state keys distinguish location, run flags and ending archive. Tests do not alter the live session.
364. Distinguish shortest witnessed ending, exhausted declared-input graph, and inconclusive search bound; unknown endings and malformed plans fail explicitly rather than producing misleading results.
365. Collect shortest counterexample traces for independent clue, guard, payoff and restart-persistence diagnoses across reachable transitions.
366. Reconstruct a selected witness as ordinary exact-input replay from original seed; validate final state before committing to the session, then use existing independent engine verification/export.
367. Add Test Endings to Game Host with readable state/transition summary, named paths, diagnostics and replay actions; keep unrelated games' controls unchanged and hide testing chrome in Play view.
368. Add original editable Signal Room pointer example with lamp/listen clues, optional decoy, two-clue alignment, immediate walk-away, and restart preserving archive while clearing run flags.

Verification: both compiled and reference used the same authored Sprout transition and reached 52 unique states / 312 transitions, exact identical report, zero diagnostics. Shortest alignment route Lamp → Listen → Align frame (3 taps), immediate Walk away (1 tap). Removing listen from declared inputs made alignment unreachable within that input alphabet; removing the guard caught “Align guard failed: both clues required”; removing the payoff caught “Align payoff missing”; clearing the archive on restart caught “Restart erased ending archive.” A one-state bound reports “not established (search bound),” not unreachable. Exact witness loaded as ordinary replay, independently verified and exported/imported. Actual offline browser QA at 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 passed real touch/mouse routes, restart persistence, both endings, shortest witness button, independent replay and no scroll in Play; no physical phone timing claim. The full-state search assumes a finite declared action alphabet, not all possible pixels or time sequences.

### Games 1.4 · Anchored layered rigs · 376 / 1000
369. Add opt-in ordinary Sprout rig and layer constructors in Games 1.4, using a shared authored pixel canvas and single isotropic world scale; previous specialty files stay unchanged.
370. Reject wrong body size/pivot, duplicated/missing roles, out-of-atlas crops, out-of-bounds local anchors/shared mounts, oversize dimensions and invalid angles/opacity before rendering.
371. Convert each layer's own crop anchor to its registered world mount by the root rotation; compose root and local turns while preserving a common physical pivot. Both renderers reuse the same frame expansion.
372. Preserve authored back-to-front alpha painter order, allowing rear props behind a body and a front hand over a tool without baking every body/equipment combination.
373. Add Game Host/replay 1.2 with compact rig records and exact input/state/asset/view checks; preserve previous replay schemas and independently verify across engines.
374. Add Rig Workbench, an original editable Sprout example with tiny transparent mechanical figure atlas, direct touch grip placement, keyboard adjustment, two interchangeable tools, local rotation and face selection.
375. Add rig inspection in Game Host with live registered crop/anchor/mount/rotation readouts and export of the current draw record as editable Sprout source (original atlas required).
376. Integrate the new profile into actual library/completion, compiler, offline package, example source generation and version selection; no external art or dependencies.

Verification: compiled/reference/Wasm-selection exact five-input state (tool2, mount38,39, turn30°, expression on); independent replay verify/export/import and wrong schema rejection. Numeric root rotation 90° registers the tool and hand at the same transformed mount and composes local angle. Six deliberately invalid rig cases rejected (body mismatch, duplicate/missing body, anchor, mount, atlas bounds, overscale). Actual offline browser 393×852 DPR3 GPU, 393×630 DPR3 SVG, 320×568 DPR2 SVG, 1280×800 DPR1 GPU: real touch/mouse swap, local rotation, expression, grip adjustment; inspector source download, replay verification and no scroll in Play. SVG/GPU samples compared after actual equipment/expression changes: two opaque interior colors exactly identical (RGB 213,150,79 and 75,118,157); three edge/interpolated samples differed by at most 11 per channel on this software browser, not byte-identical pixels. Actual library example g-rig-layer executes under 1.4. Rig artwork is generated from deterministic geometric primitives, not a claim of automatic photo registration, skeletal deformation, or physical iPhone performance. All nine frozen Core hashes preserved.

### Games 1.5 · Actor collision sweep · 384 / 1000
377. Add bounded deterministic `g-actor-pairs` in ordinary Sprout: explicit positive-area integer AABBs, one-based index pairs, lexicographic result order and no mutation.
378. Specialize the exact library body in the compiled engine using stable x-axis sweep-and-prune and y-axis filtering, then restore input-index pair order; leave prior profiles unmodified.
379. Decline the optimization for held/observed, malformed, overridden numeric or otherwise unsafe inputs and evaluate the same independently runnable Sprout body instead.
380. Expose actual per-tick sweep calls, tested candidates versus theoretical all-pairs tests, and reference/fallback status in Game Host inspection; counters stay out of game semantics.
381. Integrate actor batches into opt-in Game Host/replay 1.3, preserving immutable explicit state and existing schema identities.
382. Add original editable Actor Workbench with 48 deterministically moving rectangles, direct pointer positioning, contact color and exact pair data.
383. Integrate 1.5 into actual parsed library/completion, compiler profiles, offline source package and previous host capabilities.
384. Add reproducible comparative tests using independent brute force, exact same Sprout all-pairs body on the same compiled engine (with specialization disabled), reference engine, malformed arguments, and gameplay replay. Quantify candidate reduction independently of evaluator speed.

Measured equivalent sparse actor fixtures with five alternating samples, median milliseconds per batch including Sprout input/output conversion and prepared word call, same compiled evaluator with exact body in user scope vs library-specialized path: 48 actors 44.266 → 0.141 ms, 96 actors 158.515 → 0.223 ms, 128 actors 287.732 → 0.310 ms. Independent reference medians 178.949 / 637.786 / 1098.387 ms. Exact y-candidate checks 51/243/451 versus all-pairs 1128/4560/8128; pair results 4/9/11. A separate run measured 49.727→0.129, 177.688→0.208, 311.183→0.139 ms (timing noise at sub-millisecond scale). More useful end-to-end same 48-actor game, five-tick batch including state conversion, draw validation and history: straightforward compiled 285.694 ms → specialized 51.300 ms, median three alternating warmed runs, exact state/view. This is a measured 5.57× for that precise game workload, not a generic FPS or hardware speed claim. Dense configurations can approach quadratic candidates; no time-of-impact, physics response or SIMD acceleration claim.

Verified compiled/reference/Wasm-selection same 5-tick state and view; compiled and Wasm-selection each made 6 actual collision calls (including initial state), reference none. Debugger observation declined specialization. Twenty-five deterministic exact brute-force fixtures (including edge touch, zero area, negative coordinates, dense overlap and randomized) and five malformed/boundary inputs passed. Actual offline browser 393×852 DPR3 GPU, 393×630 DPR3 SVG, 320×568 DPR2 SVG, 1280×800 GPU: initial 48 actors, 72 candidate checks versus 1128 all-pairs, real pointer hit creates known 1↔2 pair, accessible inspection, independently verified replay, no Play scroll. Parsed library example returns [[1,2]] under Games 1.5. Previous rig, ending and camera regressions pass. All nine pinned Core hashes preserved.

### Syntax Lab · 392 / 1000
385. Add 50 independently selectable syntax research candidates in eight practical areas; 42 executable bounded lowerers and eight semantic counterexamples, kept separate from the unchanged normal reader/compiler.
386. Opt-in exact-one-statement lowering with explicit ambiguity/unsupported diagnostics, skipping comment and quoted-string interiors instead of replacing arbitrary matching text.
387. Record original/proposed/canonical code, same-scanner character/token/bracket counts, actual direct-reader behavior and independently edited fixture results; reveal already-supported syntax and conflicting meanings.
388. Add real rejected counterexamples for operator precedence, blind parenthesis erasure, index conventions, eager lazy arguments/conditional branches, implicit cell calls, mutable aliases/copy semantics, and equality as assignment.
389. Add editable phone-friendly Syntax Lab navigation/filter, read-only rejected comparisons, and clear recommendations preserving left-to-right, immutability/copy behavior, explicit laziness and one-based indexing.
390. Add actual selected-case live test through both evaluators plus full 50-case browser retest, distinguish edited-input engine agreement from equivalence to original fixture.
391. Export canonical Sprout via copy/save/open in the actual IDE; export full machine-readable historical report, with rejected forms not exportable as enabled sugar.
392. Add reproducible offline fixture and browser test suite, exact pinned-source verification, no default language change.

Evidence: 50 candidates tested on exact pinned Sprout reader and both evaluators, 42 successful original/lowered/edited fixture comparisons and 8 rejected by actual differing value/error in both evaluators. All 42 lowerers refused zero matches, duplicate matching lines and matching text inside multiline quoted strings. Direct unlowered examples also executed: three candidates accepted by original reader, two fixture-equivalent (compact colon and unary call parentheses), one semantically conflicting (round tuple returns 4 rather than [2,3,4]). Of 42 implementable narrow forms, 11 shorter by characters, six equal, 25 longer; same approximate lexical scanner is used for both forms, not a claim of hypothetical parser tokenization. All eight rejections retain actual competing source and outcomes; e.g. conventional precedence returns 14 instead of LTR 20, and a copied name change leaves original at 1 while emulated alias-write changes original to 3. Actual browser tested 393×852 DPR3, 393×630 DPR3, 320×568 DPR2, 1280×800: edit lambda and evaluate 15, precise ambiguity diagnostics, run rejected precedence counterexample (14), download exact canonical .sp, open and run normal editor, no horizontal overflow; desktop full retest confirmed 50/50. Existing actor host regression passed. No changes to nine pinned core files or previous profiles, no claim that regex lowerers constitute a general language.

### Compose editor assistance · 400 / 1000
393. Add eight explicit canonical Sprout templates (unary/binary/held callable, each/keep/times/fold/if), optionally reuse selected code as body; no default grammar change.
394. Lower selected short lambda/function-head and collection arrow forms through a bracket-aware top-level scan; preserve nested square/round groups, strings, actual explicit lazy arguments and LTR ordering.
395. Validate the proposed edit in the whole file with the actual pinned parser; decline protected text, malformed output and partial parsed chains rather than guess.
396. Show concrete before/after preview and explicit apply, distinguish a new parsed structure from exact normalized-reader equivalence; offer proof-only redundant rounds/indentation preview and refuse necessary grouping.
397. Add editable template-span navigation with Tab/Shift+Tab or touch Prev/Next/Done, adjusting following spans for length-changing edits and cancelling on edits outside the active span.
398. Add compact phone Compose entry and temporary touch placeholder action rail, desktop shortcut Ctrl/Cmd+Shift+J; keep ordinary editor focus/scroll and no permanent expanded menu.
399. Add Select exact chain to existing Structure using actual reader spans; capture source/file/revision before preview, refuse stale apply and retain one-step structural Undo.
400. Render Compose controls through live-editable Sprout Studio API 0.9, extend only the bounded action vocabulary, and migrate saved schema-8 custom Studio source without replacing it.

Verification: seven short-form fixtures including nested groups, text containing arrows and an unused held input, eight templates, exact-reader proof/refusal, partial chain refusal, protected text and editable placeholder tracking. Both pinned engines executed lowered nested cases; e.g. sum(a,b) : a + (b * 2) → 11, map with nested grouped body → [3,6,9], held unused failure → 7. Actual offline browser at 393×852 DPR3, 393×630 DPR3, 320×568 DPR2 and 1280×800 verified selected nested template preview leaves source unchanged, apply, change the list length and navigate actual spans with touch/keyboard, normal run [14,14,14,14], nested function-head lowering and Ctrl+Z, exact rounds preview/explicit apply and unsafe grouping refusal, real chain selection; no horizontal overflow. Phone placeholder row changes only during assistance. Actual saved schema8 migration preserves custom title, live edits to Sprout Compose heading apply, unknown host action rejected without replacing last working Studio. Previous mobile coding, bracket structure and 50-case syntax lab regressions passed. Exact pinned Core unchanged; no new production syntax or semantic claim for intentional snippet edits.

### Multi-workload Game Speed · 408 / 1000
401. Add three reproducible actual Games 1.5 workloads with exact shared input, independent expected output, full result token checksum and per-call/batch verification: 64 actor contacts, 64 timer agenda, 10×10 shortest route.
402. Benchmark handwritten JS sweep/BFS and all-pairs contact baseline against specialized compiled Sprout, exact ordinary bodies in the same compiler without kernel hits, and the pinned reference evaluator.
403. Add independently implemented Python, Lua 5.4 and GCC native C versions, using identical input/output and explicit missing-toolchain reporting; native token-format output is labelled separately.
404. Record bounded warmed repetitions and all raw wall-clock samples, normalized median per call, separate in-process preparation/first-call and five no-op startup samples per actual runtime launcher. Pin benchmark process/children to one available CPU where permitted.
405. Include exact code excerpts, nonblank LOC/UTF-8 bytes, runtime source sizes, actual executable size, compiler/runtime/environment metadata and full fixture outputs; don't equate snippets with entire distributions.
406. Integrate Game speed into the standalone IDE with three-workload filters, time/code/preparation sorts, inspectable original code/raw samples/input/output, startup/method details and raw JSON export; preserve older Speed and Lineages archives.
407. Add real current-browser rerun of JS and both compiled Sprout forms/reference with independent full checksum, clearly separated from archived same-machine results; no native-language emulation or phone FPS claims.
408. Render benchmark rows via live Sprout Studio API 0.10, schema-9 migration; add exact archive verification and actual offline phone/desktop differential UI tests.

Measured archive (one available CPU pinned; same Linux x86-64 EPYC environment, Node 24.24, Python 3.12.16, Lua 5.4, GCC 14.2 -O2), median ms/call including full checksum, five warmed batches: contacts JS sweep 0.007172 / JS brute 0.010249 / specialized Sprout 0.143592 / ordinary compiled 120.645774 / reference 327.352280 / Python 0.227878 / Lua 0.107327 / native C 0.003470. Agenda JS 0.029111 / specialized 0.102135 / ordinary 13.097078 / reference 316.868757 / Python 0.283959 / Lua 0.187058 / C 0.003644. Route JS 0.015356 / specialized 0.052222 / ordinary 342.696667 / reference 1478.279789 / Python 0.107380 / Lua 0.182848 / C 0.001565. Sprout optimized substantially beats its ordinary evaluator, but handwritten JS and native C were faster for all three fixtures. Native C produces canonical tokens directly; Sprout includes per-call conversion; not a pure algorithm-only comparison or future FPS claim. Single-call reference samples are necessarily noisier. Raw data and exact implementation code retained rather than inventing averaged rankings. Checksums contacts 1695834712 (19 tokens), agenda 2134101418 (488), route 756348491 (20). Native executable 20,888 bytes (dynamic libraries excluded); separate five-run no-op startup medians Node114.761ms/Python16.948ms/Python+Lua102.486ms/native4.364ms. Actual archive verified 22 rows, all code metrics/raw medians/three complete outputs and startup sizes. Browser UI actual 393×852 DPR3 contacts, 393×630 DPR3 agenda, 320×568 DPR2 contacts, 1280×800 route: inspect rows/code/raw samples/exact input/output, download 22-row JSON, actual live worker rerun with all expected checksums and no horizontal overflow. No pinned core changes or removed historical data.

Schema9 custom Studio migration and live-edited Sprout game benchmark row labels verified on actual desktop; existing Compose self-hosting/lineage data retained. The archived timing run pinned one of 9 initially allowed CPUs, so exact values are illustrative of this measured environment and scheduling load, not physical device guarantees.

### Games 1.6 · Faster actor and event batches · 420 / 1000
409. Add opt-in owned contiguous finite-numeric row blocks at the JS/Sprout boundary; fast portable nested output extraction avoids reconstructing row field wrappers when not observed.
410. Preserve ordinary stable Fields materialization, copy-before-write, structural equality and nested path update; reject mixed/ragged/sparse/nonfinite or held/observed inputs to appropriate ordinary paths.
411. Add direct flat numeric contact sweep over validated packed or concrete rows, preserving exact lexicographic pair IDs without per-row intermediate arrays.
412. Add flat numeric immutable agenda processing with preallocated successor/delivery storage, stable due ordering and original mixed/string fallback.
413. Add reusable `g-agenda-step` with coalesced occurrence total computed during the event batch, retaining independent pure Sprout semantics.
414. Add reusable bounded `g-actor-motion` library word with integer per-actor clamp/wrap motion and optional absolute placement; return immutable boxes, no collision response; exact-body guarded specialization.
415. Add reusable `g-actor-rects` contact-colored rectangle projection with stable input order, explicit ordinary draw records, and guarded native batch.
416. Adapt host ingress representation per hook from actual materialization/direct-read feedback, periodically re-probe; never cache a gameplay result or alter the event loop.
417. Reuse a canonical *re-imported* immutable host input state between view and next tick where representation matches; seek/branch rebuild as needed, no raw engine result authority.
418. Skip redundant JSON parse only for a fresh validated owned state (still enforce exact serialized size/depth; -0/prototype normalization uses original path).
419. Integrate 1.6, Host/replay 1.4, Actor Workbench equivalent fast sample, Event Arena, real packed/bridge inspection, profile library and completion without changing previous schemas/core.
420. Preserve exact prior generated compiler graph and add measured same-workload 1.5/1.6/JS comparison with raw paired samples, phase diagnostics, actual validated game tick benchmarks, in-IDE detail and current browser rerun.

Measured final same-machine pinned-CPU run, seven alternating warmed 2,000-call batches including complete per-call conversion and checksum: actor contacts previous exact 1.5 0.099273 → 1.6 0.046523 ms/call (2.13×); handwritten JS 0.013927. Timer agenda 0.107707 → 0.075007 ms/call (1.44×), JS 0.041854. Unchanged route control 0.021648 → 0.024482 ms/call, JS 0.029128; fluctuation, no route optimization claim. All outputs identical; archived actual phase splits show bridge and native call savings, noisy per-call diagnostic clocks explicitly labelled. Most meaningful actual gameplay: same Actor Workbench 48 ticks including full Game Host input/state/draw validation and replay history, exact previous compiler and explicit old Sprout per-actor source vs 1.6 equivalent reusable motion and rectangle projection, 1196.366ms → 47.057ms median (25.42×). Independently handwritten JS game baseline using same portable validation and exact frame outputs: 11.365ms (includes initial view validation; no Sprout bridge). Same Event Arena 48 ticks, new agenda-step instead of separate fold: 73.087→65.568ms (1.11×), JS 4.118ms. This is a specific game-loop/code-path improvement, not unchanged-source universal acceleration, hardware speed extrapolation or physical phone FPS. Raw seven paired batch samples retained, with other scheduling noise visible. A direct-route variation was tested and discarded rather than claim an unsupported win.

Verified owned row blocks and copy-on-write, actual nested Sprout path updates and joins, equality/display/row stability, sparse/ragged/mixed/nonfinite fallback, negative-zero motion fallback, observed debugger decline, random motion/contact fixtures, invalid bounds/pair IDs, mixed and numeric agenda-step, exact OLD/new/reference/Wasm-selection actor & agenda state/draw trace at every tick, replay exact and canonical cached bridge retaining state across local view edits, seek/branch and -0 normalization. Independent JS game history matches exact prior Sprout frames. Actual offline browser at 393×852 DPR3 GPU actor, 393×630 DPR3 SVG event, 320×568 DPR2 SVG actor, 1280×800 GPU event: real pointer inputs, actual packed and state reuse stats, independent replay, no Play scroll, measured archive and live 1.6 current browser rerun, actual g-actor-motion library example. Prior packed/actor/rig/ending/camera/syntax regressions pass. Historical 22-game/42-lineage data untouched, exact previous derived source graph preserved and verified, nine pinned Core hashes unchanged.

### Games 1.7 · same-source runtime/host optimization (421–428)
421. Add bounded on-demand indexed row access: one cached stable Fields row wrapper for one read in an owned numeric matrix rather than materializing the entire matrix.
422. Fall back to ordinary full rows after four distinct reads (dense iteration), and if any cached wrapper diverges through the low-level Fields API; preserve copy-on-write, named updates and ordinary equality/display/joins.
423. Add an opt-in guarded dense concrete-list join path using one allocated field array and existing joined semantics; held or named cells and other join strategies retain ordinary execution.
424. Avoid redundant recursive conversion calls for primitive lanes in ordinary output lists, retaining existing conversion for nested objects and held fields.
425. Validate fresh owned state's dense scalar arrays inline; still check every lane, finite values, type, 32-level depth and negative-zero normalization.
426. Reuse the exact already-measured serialized state length for the immediately committed frame's replay budget; still serialize every other frame field, retain exact serialized character limits, and keep history/replay unchanged.
427. Add Games 1.7 opt-in runtime profile over exact 1.6 library source, same game semantics and replay schema, two directly playable unchanged-source examples, completion and debugger ordinary fallback.
428. Archive the exact previous compiler and Game Host graphs and add same-game comparative timing/counter records and raw download in the live Game speed panel, independent JS baseline, reproducible harness and candid control results.

Final pinned-CPU0 shared-host comparison: 11 alternating warmed samples, four 48-tick runs per batch after six warmups; median per 48-tick run (wall clock, separate process CPU data). Actor Workbench identical source except profile literal, 12.6468 → 11.6786ms (1.08×), independent JS 1.9421ms. Event Arena identical source except profile, 23.9531 → 21.7323ms (1.10×), JS 2.4378ms. The actor workload's first measured four-run batch made 9,408 → 196 numeric row wrappers (97.9% reduction), 196 → 0 full materializations, and 388 → 580 direct matrix reads; event dense iteration automatically converges to previous materialization behavior. Host input, state/draw validation and full replay history retained. A speculative backing-reuse trial was discarded: paired actor timing regressed; unrestricted per-row lazy access also performed poorly on dense iteration, so capped at four. Timing on other CPU/host conditions was noisy and sometimes slower. No claim of closing the entire JS gap or physical iPhone FPS.

### Games 1.8 · guarded numeric closure compiler (429–438)
429. Generate straight-line numeric callback plans from actual Sprout parser nodes, preserving left-to-right chains and explicit nested groups; cache only generated code/eligibility, not values.
430. Support simple immutable scalar bindings and freshly resolve bounded finite scalar captures through concrete Fields/VarScope lexical bindings; never force unknown or held names.
431. Fuse eligible standard-library times callbacks into a bounded numeric loop instead of sending each individual message.
432. Fuse eligible each callbacks over already-known dense finite numeric fields or owned packed buffers.
433. Fuse eligible fold callbacks over numeric fields with exactly the existing left-to-right accumulator order.
434. Check actual core number-kind operator identities without forcing a held custom kind; explicit fallback for shadowed operators, defaults, branches, changed/held/lazy names, effects, nonnumeric data, observed execution, memoized and timed runs. Negative-cache unsupported parsed plans, retain normal callback call-budget position, decline intermediate overflow/division error/negative sqrt to the original diagnostic.
435. Return owned packed numeric results for eligible wide times/each outputs, preserving normal immutable copy, negative zero and ordinary field materialization.
436. Integrate opt-in Games 1.8 profile over unchanged 1.6 library and 1.7 runtime/replay semantics, including actual live Sprout compiler pane metrics and exact emitted JavaScript, library selection and last-frame fusion counters.
437. Provide interactive 512- and 4096-particle examples using ordinary Sprout times/each/fold, finite captured damping and deterministic touch; simulate every position, render 96 sampled representatives within the existing 256-draw-record limit.
438. Preserve exact previous 1.7 compiler and host graph and add five input/output-inclusive numeric benchmarks, four actual validated gameplay workloads, independent handwritten JS loops, same-current-graph fusion-off controls, raw samples/download and reproducible harness in the existing game speed pane.

Final CPU0-pinned same-host results (nine alternating warmed samples, 200 full calls per micro batch): 512-lane times 0.454011 → 0.026317ms (17.25×), each 0.232742 → 0.033862ms (6.87×), fold 0.369645 → 0.028700ms (12.88×), finite scalar capture 0.278964 → 0.049881ms (5.59×), all identical outputs and full checksums. Direct optimized handwritten JS loops remain faster (0.007139, 0.001536, 0.001726, 0.001153ms respectively). Unsupported branch exact previous/current 0.281288 → 0.272819ms; separate same-current-graph control with exact same prepared callback, 13 alternating warmed samples, fusion off/on 0.370272/0.364439ms and zero fused batches, no claimed acceleration. Initial unsupported control run regressed; added negative plan caching and measured again. Unchanged-source actual 48 game ticks (three runs per batch, exact previous/current graph and same-current fusion-off, portable state/draw checks and history included): 512 particles 151.33 → 114.94ms (1.32×, current off155.06ms, JS10.82ms), 4096 particles 512.61 → 200.48ms (2.56×, current off505.44ms, JS60.07ms). All 4096 positions simulated and retained; 96 visible draw representatives. No fusion in previous actor/event games; timing varies and current fusion-off controls can be faster (actor previous/current/current-off 22.67/21.08/12.77ms, event 30.62/33.11/29.50ms); keep 1.7 if code does not benefit. No universal language or physical phone FPS claim. Raw samples preserve variability.

Verified nine distinct eligible callback forms including scalar local and captures updated between calls, ten explicit ordinary fallbacks, 16 varying numeric input differential fixtures, exact overflow/division/root diagnostic including line, effects in order, observed/memo/timed fallback and actual aborted timed run, immutable packed path edits, signed zero. Exact prior/current/reference/Wasm-selected particle game state/draw traces over 24 ticks, exact stored history character prefixes and replay export/import/seek/branch; no fusion in Wasm selection. Both 512 and 4096 examples real touch and replay at 393×852 DPR3 GPU, 393×630 DPR3 SVG, 320×568 DPR2 SVG and 1280×800 GPU, no Play scroll; actual compiled 128-lane loop, output and generated JS in live Studio compiler view, real 1.8 library selection. Prior pinned Core, exact historical benchmark data and profile archives retained.

### Games 1.9 · whole loops, finite SIMD and fused pipelines (439–448)
439. Compile eligible numeric callbacks into whole-loop native JavaScript drivers, removing the per-lane callback invocation while retaining exact instruction order and checked fallback.
440. Add conservative finite range analysis over actual input magnitude, literal/captured constants and each parsed intermediate. Unknown divisors, possible zero/negative root/overflow, or uncertain bounds keep checked code; no arithmetic reassociation or approximation.
441. Retain finite magnitude bounds as metadata on privately owned immutable numeric buffers, compute them during validated large bridge imports where applicable, and carry only conservative proven bounds to new buffers; never cache a game result.
442. Generate actual dependency-free WebAssembly f64x2 modules at runtime for proven-finite independent arithmetic maps, with binary64 operations and exact literal encoding; no vectorized fold or reordered reduction.
443. Reuse one synchronous SIMD scratch memory per derived engine, copy each resulting owned array out, evaluate odd tail by the original scalar plan, and fall back to whole-loop JS when SIMD is unavailable. No scratch storage is exposed to Sprout or prior frames.
444. Gate vector drivers by workload size/complexity: simple small loops retain scalar callbacks; only suitable sufficiently large independent maps use SIMD, checked whole-loop JS otherwise. Retain exact old profile choice rather than forcing the new backend for every game.
445. Detect bounded two-to-four adjacent literal times/each/fold stages in actual compiler chains; require the real resolved standard-library methods, eligible numeric closure plans, concrete captures and finite dense inputs. A held/observed/memoized/timed/custom/unknown case retains the source evaluator.
446. Fuse adjacent pure map and ordered fold stages into one driver, eliminating intervening result buffers without changing lane arithmetic or accumulation order. Any invalid speculative lane discards the pure attempt and reruns original stages for exact first diagnostic and effect order.
447. Integrate opt-in Games 1.9 profile, actual live Sprout compiler/last-frame metrics for SIMD lanes, whole loops, proof counts, fused pipelines and avoided buffers; playable SIMD swarm, chained flow and signal-meter examples with unchanged library, grammar, replay and event-loop semantics.
448. Archive exact previous 1.8 compiler and host graph, five-way same-source micro comparisons (prior, current scalar, inline, automatic, handwritten JS), same-graph disabled actual game controls, cold actual first-call samples, counter evidence and reproducible raw download in Game speed.

Final CPU0-pinned shared-host nine alternating warmed samples, 120 complete input/output/checksum calls per micro sample. Heavy 4096-lane map previous 1.8 0.222456 → automatic 0.098234ms (2.26×; same current scalar 0.303732, inline 0.181047, JS 0.058715); actual 491,520 f64 SIMD lanes per 120-call sample. Ordered 4096 fold 0.102824 → 0.022193ms (4.63×; same current scalar 0.058430, inline 0.038487, JS 0.032966). Three-stage map/map/fold 0.313754 → 0.029331ms (10.70×; same graph scalar 0.328688, inline 0.044835, JS 0.045865) and 240 avoided intermediate buffers per 120 calls. Direct JS can win, and this one measured pipeline/JS ordering is not a universal language claim. Times prior/current 0.164013/0.049838ms, same current scalar 0.047262; no causal claim for the new driver on this run. Simple 512 map uses no vector backend, branch control no fusion; ordinary timing varies. Separate cold first call heavy map previous/scalar/inline/automatic 3.897/4.942/5.326/2.879ms, JS 0.070; single first-call samples include compile/delivery and are not steady-state or isolated SIMD compile measurements.

Actual unchanged-source profile comparison, 48 validated ticks with two runs per batch and independent JS portable validation: 4096-sample signal charge meter 19.555 → 4.694ms (4.17×; same current scalar 18.131, JS 0.545). The signal computes all samples and retains only the aggregate charge: 96 pipelines/192 avoided buffers each two-run measured batch. Retained 4096-position SIMD swarm 156.336→142.026ms, same current scalar138.234, JS39.901; chained retained flow159.079→152.764ms, current scalar168.129, JS42.705. These state/draw-heavy controls have no reliable general acceleration claim, and some earlier trials were slower. Gate small/simple maps to scalar rather than force SIMD. All actual game rules and final state/draw outputs identical. No FPS or hardware extrapolation.

Verified signed zeros, subnormal lanes, odd SIMD tail, randomized arithmetic, captured-value refresh, immutable copies/equality and scratch ownership, finite-range failure/overflow masked by later arithmetic, division by zero and root failure with exact original diagnostics, forced missing SIMD fallback, stage error/effect order, custom kind/held/memo/observer/time fallback. Actual SIMD/flow/signal compiled vs exact 1.8/Wasm-selected 8 ticks and two reference ticks, exact replay history character prefixes, import/export/seek/branch. Four real bundled browser viewport checks: 393×852 DPR3 GPU SIMD (8192 lanes on touch), 393×630 DPR3 SVG signal (one pipeline/two buffers avoided), 320×568 DPR2 SVG flow (two pipelines), 1280×800 GPU signal; touch, reference replay, no Play scroll, benchmark and compiler metrics, actual 1024 SIMD lanes plus odd tail, 1.9 library selector. All nine pinned r220 files and earlier benchmark archives preserved.

### Games 2.0 · reusable fixed-step platform motion and run clocks (449–457)
449. Add a pure foot-centred platform body constructor and a documented seven-field immutable state contract for reusable motion.
450. Add a bounded one-way floor sweep: nearest vertically crossed top surface, independent of surface ordering, half-open horizontal intervals, upward pass-through; reject invalid/reversed surfaces.
451. Add a configurable fixed-step controller for horizontal walk/sprint, horizontal bounds, jump impulse, gravity, terminal speed, grounded state and explicit jump-edge tracking (held button does not auto-jump).
452. Add independently configurable coyote grace and pre-landing jump buffering, with explicit tick counters and expiry, no hidden wall-clock dependencies.
453. Add pure input decoding for the existing held A/B game ABI, preserving pointer and historical replay formats.
454. Add immutable run-clock/checkpoint/split/death records, freeze at finish, and a fresh respawn body that clears jump state while retaining the run ledger; integer rounded milliseconds from a declared tick rate.
455. Add Games 2.0 opt-in profile with the complete unchanged Games 1.9 library prefix, exact same compiled/runtime optimization selection and replay ABI; independently discoverable live library notes/completion/examples.
456. Add an authored original geometric platform checkpoint course in ordinary Sprout, with three ground islands, two higher one-way surfaces, a checkpoint, timed finish, no private game art or source; desktop Space/Shift and mobile Jump/Sprint controls, 30Hz default for the example only.
457. Add executable motion contract fixtures (nearest/sweep/half-open/edge/coyote expiry/queue/fire/freeze), complete 38-tick clean course with exact split ticks 21 and 38, export/import/branch preserving historical clean record and immediate checkpoint death; compiled/reference/Wasm-selected parity, actual browser mobile multi-touch+desktop keyboard and live library example.

The controller deliberately models a point foot; horizontal motion is sampled at the end of each tick while vertical floor crossing is swept. It is not an arbitrary solid-wall/ceiling/diagonal swept AABB or slope engine. The game can define hazards, checkpoint eligibility, camera, art and geometry without changing the library. No new acceleration claims: this pass adds ordinary Sprout game words, not hidden JavaScript rules. The 38-tick known input fixture is a test route, not estimated play duration. All game time is explicit simulation ticks, not wall time. The existing single logical event loop and immutable state remain intact; the optional profile does not modify pinned nine-file Core r220 or prior profile source.

### Games 2.1 · deterministic animation clips and equipment mounts (458–466)
458. Add bounded variable-duration animation clips (1–64 authored frames, positive integer holds), with declared atlas/canvas dimensions, total duration and explicit loop/once mode; preserve the earlier uniform frame helpers.
459. Validate every full-frame body crop, pivot, base layer, unique role and mount within shared pixel geometry, including declared atlas crop limits, ordered slot identity across frames, bounded layer counts and insertion depth.
460. Add exact keyframe selection from integer elapsed ticks, returning one-based frame index, local tick and authored pose; loop wraps and one-shot holds its final image without a wall clock.
461. Add immutable elapsed/playing clock state and deterministic advance, pause, resume and explicit restart; a completed one-shot stops only after its full terminal hold, and play does not silently restart it.
462. Add equipment compatibility checks for slot/role uniqueness, legal source-pixel crop/grip, missing mount and role collision against every pose, plus explicit compatibility across two clip geometry/slot contracts and both gear sets.
463. Compose selected pose to existing rig records: insert each equip layer at its authored painter depth; per-frame pivot and mount translation/rotation keep the front hand and equipped grip registered without arbitrary stretching or hidden animation state.
464. Provide an original geometric Animation Relay playable example: four registered robot pose drawings, two gear variants and rear pack, different-length keyframes, loop/one-shot, pause/resume/restart, two target charges, tap-to-move, Scan/Swap controls and in-scene live frame/tick progress.
465. Integrate opt-in Games 2.1, previous exact 2.0 library prefix and unchanged core/compiler/replay profile, searchable library notes/runnable examples and normal editable Sprout source; per-example Scan/Swap labels and fewer irrelevant directional controls.
466. Add exact independently calculated keyframe and rig geometry fixtures, rejected malformed clips and gear, two-charge full replay with pause/resume/branch on compiled/reference/Wasm-selected engines, and bundled browser touch, GPU/SVG and live library verification.

No hidden JavaScript game logic. The clip constructor checks declared source atlas dimensions and actual Game Host also validates against decoded PNG; all source planes share one pixel scale. Gear may be omitted, but a provided slot must exist in every frame, with a legal role distinct from base layers; use the explicit two-clip gear check before changing clip. A single named slot accepts at most one gear layer. No interpolated skeleton, physical IK, arbitrary multi-atlas gear or runtime pose generation. The original code-authored 240×48 transparent robot atlas is 1,708 bytes; the workbench deliberately uses clean low-resolution stylized sprites, not new high-resolution game art. On this pass game rules and animations are ordinary Sprout; no performance claim beyond correctness. All nine pinned r220 files and previous profile sources/benchmarks remain unchanged.

### Games 2.2 · exact integer swept solid bodies (467–475)
467. Add a separately versioned integer solid-world contract: positive-sized AABBs, top-left coordinates from -1,000,000 to 1,000,000, bounded extent/delta (1–4096 size, ±4096 movement), up to 128 authored solids, reject initial penetration and invalid results rather than secretly ejecting a body.
468. Add exact single-axis face-distance sweeping, independent of movement magnitude, with positive perpendicular overlap and half-open edges; prevents tunneling through integer solid walls, floors and ceilings along each resolved axis, including one-unit thin shapes and high velocities.
469. Define deterministic X-then-Y resolution and nearest-contact tie policy; retain all nearest original one-based solid IDs in source order, distinguish exact endpoint contact from zero-motion axis, normalize stopped negative motion to positive numeric zero.
470. Add per-frame resting face contacts [left,right,ceiling,floor] in one shared-geometry scan, including seam support by multiple adjacent solids, without treating point corners or neighboring gaps as support.
471. Add fresh solid-platform body construction and separately reusable immutable fixed-step solid controller, preserving the older 2.0 point-foot API. Ground truth comes from actual geometry, velocity stops on ceiling/floor, and wall contact blocks only its axis.
472. Add solid-controller jump edge, coyote grace, pre-landing input buffering, gravity and terminal speed with explicit contact state; use the existing controls and run-clock/checkpoint words. The internal controller validates static geometry once, then uses the same pure sweep and resting face scan.
473. Add an original geometric solid-body course with side walls, raised obstacles, overhead solid ceiling, two floor gaps, contact highlighting, persistent checkpoint and timed finish, ordinary editable Sprout rules and familiar mobile Jump/Sprint/keyboard controls.
474. Integrate opt-in Games 2.2, searchable actual library notes and runnable solid-sweep example, identical previous 2.1 library prefix, compiler profile, immutable event loop and prior replay ABI.
475. Add 336 exact independent unit-step oracle worlds (320 seeded and 16 authored boundary/high-speed cases), invalid geometry/controller fixtures, complete clean course and checkpoint-death alternative replay, compiled/reference/Wasm-selected parity and actual bundled mobile/desktop wall-stop and jump plus replay import verification.

The collision contract is explicitly **axis-separable**, X then Y; it is not continuous diagonal time-of-impact or general polygon physics. Static rectangles may overlap one another as a union; a starting body may touch but never penetrate. Ties return all source-order IDs; zero amount reports no motion-contact IDs and resting support is queried separately. No moving platforms, slopes, one-way or drop-through in this API (the previous one-way point-foot helper is preserved). No performance claim; validation and collision words are ordinary Sprout, no JS game rule. Independent unit-step oracle checks full result and resting faces including signed zero normalization, negative coordinates, seam/corner, no tunneling along either swept axis at ±4096, zero/separating motion, exact contact and overlapping solids. Known 37-tick clean fixture split ticks 17 and 37, branch into the gap after checkpoint retains the split and respawns immediately at [60,74,8,10]. Actual bundled phone multi-touch and desktop keyboard stopped at wall x=27 then jumped; exact clean replay imported and 38 frames verified. No unrelated game assets or branding.
