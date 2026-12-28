# Larger worlds, v0.69

Run `node --expose-gc benchmark-v69-worlds.mjs <size> <seed> <focus> [turns] [rivals]`. Real Watch campaigns at Marathon pace in the open-ended victory setting, every civilization playing its whole turn. Cloud container with 4 cores, Node 22, three runs at a time. Each row was played twice on fresh engines, with emitted code on and off, and both ended in exactly the same state. Full rows are in `benchmark-v69-worlds.json`.

| World | Rivals | Seed, focus | Reached | Turns a second | Median turn | Slowest turn | Turns 41 to 60, average |
|---|---|---|---|---|---|---|---|
| Large | 6 | 824201, balanced | turn 60 | 11.75 | 78 ms | 199 ms | 119 ms |
| Large | 6 | 23151, commerce | turn 60 | 7.88 | 117 ms | 279 ms | 194 ms |
| Compact | 3 | 824201, balanced | turn 47 (Iceni took the capital) | 31.1 | 27 ms | 104 ms | n/a |
| Grand | 12 | 824201, balanced | turn 60 | 4.49 | 199 ms | 669 ms | 386 ms |
| Grand | 12 | 19681, growth | turn 60 | 3.54 | 236 ms | 910 ms | 518 ms |

- Later turns cost more: on the first Grand seed the average turn went from 94 ms (turns 2 to 20) to 386 ms (turns 41 to 60), by when the world held 71 cities and 152 units.
- Compact is faster than v0.68 over the same three 40-turn games: 48 to 64 turns a second against 35 to 39, two passes each.
- Saves after 60 Grand turns: 4,503,412 characters as plain JSON, 1,063,877 packed. Heap after the run: 112 MB.
- World making: about 14 ms for Grand and 5 ms for Large (median of 200 and 300 worlds).
- 500 seeded worlds over all twelve regions: closest pair of capitals 9 hexes on Large and 12 on Grand, and no capital cut off from the others by land.

In headless Chromium at phone size (390 × 844, software drawing, no GPU), with a real Grand save at turn 60: dragging the map had a median frame of 17 ms, close up and zoomed out, with slowest frames of 58 and 83 ms. One full turn held the page for about half a second. No physical phone or GPU was tested.
