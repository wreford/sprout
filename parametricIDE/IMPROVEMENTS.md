# Improvements, numbered

The owner asked (30 November) for five hundred improvements, in rounds: the nuclear model, CAD, Sprout, the Sprout
library, documentation, the interface, and round again. Each line is one improvement, done and tested.

## Round 1
1. Nuclear: the reactor vessel risk has an owner, cause, effect and a mitigation (expediting, a second forge shop).
2. Nuclear: the primary weld risk has an owner, cause, effect and a mitigation (mock-up qualification, phased array).
3. Nuclear: the regulator hold risk has an owner, a cause and an effect, and is on watch.
4. CAD: Edit Feature reopens Shell, Draft, Thread and Rib in the PropertyManager.
5. Sprout: the calendar takes a working week of 5, 6 or 7 days (Saturdays, or round the clock).
6. Library: a copied rate is superseded only when its numbers change, not when the library's revision does.
7. Library: rev 2027.2 adds eight heavy industrial and nuclear rates (heavy rebar, mass concrete, liner plate,
   stainless and large-bore pipe, cable pulls, embeds, pipe supports).
8. Docs: the help lists activity, the four links, calendar, crew-rate, the risk register, approve-clash, viewpoint,
   anchor and the Inspector.
9. Docs: NOTES.md has the twenty unified features and where each lives.
10. UI: New in Xtrůd shows One engine and Inspect anything.
11. UI: the code menu has Inspect… (Ctrl+I).
12. UI: Clash Detective says "No clashes between N components" when clean, as before (the arm and gearbox checks read it).

## Round 2
13. Nuclear: Northshore 1 has a site calendar: Ontario's statutory holidays on weekdays, 2027 to 2030 (40 days).
14. Nuclear: three saved viewpoints with notes (the reactor building, the pipe rack, the whole site), in views.sp.
15. CAD: the Shell command opens any face: top, bottom, front, back, left, right, or none.
16. CAD: the Chamfer command picks edges along X and along Z as well.
17. Sprout: an activity of a fractional number of days says it is counted as whole days (a hint on its line).
18. Library: std-valves rev D adds a DN100 Class 600 ball valve; std-steel rev C adds a W310×60 beam.
19. Library: a copied part is superseded only when the part changed, not when its library took a new revision.
20. Docs: the help lists Ctrl+Shift+P (Print it).
21. UI: Escape closes the Inspector, Site, History or Library panel.

## Found by the clash test, while optimizing it
22. Nuclear: the rack's pipe runs lay across the rack (turned 90°) and ran through each other; they run along it now.
23. Nuclear: the cable trays likewise run along the rack.
24. Nuclear: valves on neighbouring lines (900 across, lines 618 apart at scale 4) are staggered by half a step.
25. Nuclear: the hall cladding hangs on the outside face of the columns instead of through them.
26. Nuclear: the eight intended clashes (basemat and condenser below grade, the steam generators and pressurizer through
    the operating floors) are approved in the model, each with why. Northshore 1: no clashes between 296 components.
