# Fifty rounds: TaskIAP 2.0, one app at a time

The owner, 05DEC2026: make good choices and continue: an editor improvement, a Sprout 2.0 improvement, a library
improvement, an architecture improvement, testing, a CORE improvement, and an app; repeat 49 more times (50 apps).
Every choice below is the assistant's unless marked; each round is published only after the full suite passes. The
owner can stop or redirect at any round.

## How a round works
1. One agent does the round in the main checkout, small pieces, KISS, stopping at any choice that isn't clearly best
   (it records the question here under the round and picks the simplest safe option, marked as the assistant's).
2. Each of the seven parts is small: one improvement each, not a rewrite. The app is the main work.
3. The assistant checks it, runs `node 2/sprout/tests.js` and the site suite, commits, publishes, then starts the next.
4. Each round adds its entry below: what changed in each part, numbers, open questions.

## Where 2.0 apps live
`2/apps/<name>.sp`: a Sprout page (title, kind, requires, start, update, draw), run by the 2.0 host, its records in
SQLite through the loop, with the demonstration disclaimer and the copyright line. Synthetic data only.

## The fifty apps (the assistant's order: the daily paperwork first, then the money, then the rest)
1. RFI
2. Meeting minutes
3. Punch list
4. Submittals
5. Daily site report
6. Change orders
7. SCOPE
8. QUOTE
9. PATH (the schedule)
10. Risk register
11. Issues log
12. Action items
13. Drawing register
14. Transmittals
15. Inspection and test plans
16. Non-conformance reports
17. Safety observations
18. Incident reports
19. Toolbox talks
20. Permits to work
21. Deliveries and laydown
22. Crane and equipment bookings
23. Timesheets
24. Quantities installed
25. Commitments and cost
26. Progress billing
27. Holdback (Ontario's Construction Act)
28. Contacts and companies
29. Tender packages
30. Bid comparison
31. Contracts register
32. Insurance and bonds
33. Weather log
34. Concrete pours
35. Material testing
36. Warranties
37. Operations and maintenance handover
38. Commissioning
39. Deficiencies at substantial completion
40. Lessons learned
41. Decisions register
42. Stakeholder register
43. Funding releases
44. Earned value
45. Cash flow forecast
46. Crews and resources
47. Site photos
48. Document control
49. Environmental monitoring
50. Project dashboard

## Rounds
