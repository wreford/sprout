# Chapter 8: Time and dates

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A schedule is made of dates, and dates are harder than they look. A day is not always 24 hours. A year is not always 365 days. The same instant has different clock times in different places. The same clock time can occur twice (when clocks go back) or not at all (when they go forward). A written date such as 03/04/2027 means 3 April in some countries and 4 March in others. A project's working calendar skips weekends and holidays, and the holidays depend on the province.

The way to be trusted with time is to be exact about three things: what is stored (a day, or an instant), what rules turn it into a calendar (the calendar and the zone), and how it is shown (the format). This chapter walks through each, then says what TaskIAP stores, computes and shows.

## 2. Where it came from

- **The Gregorian calendar.** Pope Gregory XIII issued the bull Inter gravissimas in 1582 to correct the drift of the Julian calendar, which had a leap year every four years without exception. The Gregorian rule: a year divisible by 4 is a leap year, except years divisible by 100, unless also divisible by 400. So 1900 was not a leap year, and 2000 and 2028 are, and 2100 is not. The change was made in Catholic countries in October 1582 by skipping ten days; Britain and its colonies, including those that became Canada's east, switched in September 1752 by skipping eleven. (From memory; dates should be checked against a calendar reference before they are quoted.) Dates before the switch need a statement of which calendar is meant; software usually uses the Gregorian rules backward in time (a proleptic calendar) for simplicity.
- **ISO 8601.** The International Organization for Standardization's standard for writing dates and times, first issued in 1988 and revised several times (first issued June 1988, revised in 2000 and 2004; the 2019 edition is in two parts, ISO 8601-1 and -2, with amendments in 2022 and 2025; checked by search 07DEC2026). Its main point for us is year-month-day, largest unit first: 2027-04-19. This form sorts correctly as plain text. It also defines durations, intervals and times with a zone offset. (From memory.)
- **Time zones and the IANA database.** The tz database was started by Arthur David Olson in the 1980s and is now maintained under the Internet Assigned Numbers Authority, with a mailing list of volunteers. It names zones by region (America/Toronto, not EST) and records every rule change in the past, so the offset in Toronto in 1974 can be worked out. It is released several times a year, because governments change their daylight rules at short notice. Search results agree that Olson began it in the 1980s (a C library and zic compiler in 1986), that Paul Eggert has coordinated it for years and that IANA hosts it; the release frequency is from memory.
- **Libraries.** Java's `Date` and `Calendar` were famously error-prone. Stephen Colebourne's Joda-Time (2002) gave Java a clean, immutable model, with separate types for an instant, a date without a time, a time without a date, and a date and time in a zone. It was the basis for JSR-310, `java.time`, which entered Java with Java 8 in March 2014 (from memory). The central lesson of both: use different types for different things (a day, a moment, a zone, a duration), so that mixing them is a mistake the compiler can find.
- **Temporal in JavaScript.** JavaScript's `Date` (modelled on an early Java class, in 1995) mixes an instant with the viewer's zone, has months numbered from 0, and mutates in place. The Temporal proposal brings the Joda and `java.time` ideas to the language. When we looked on 07DEC2026, a search found that it reached Stage 4 (the last stage before it is part of the standard) at the TC39 plenary of March 2026, that it is expected in ECMAScript 2026, and that it shipped in Firefox 139 (27MAY2025) and Chrome 144 (13JAN2026), per the proposal's own README. We read search results, not the specification. Safari support was reported as still in progress. It was a proposal at the time many of our files were written, and the project's code does not use it.
- **Working calendars.** Project tools treat a calendar as a set of working days (usually Monday to Friday) less holidays, with possible exceptions per resource. Counting working days between two dates, or adding n working days to a date, is the core operation of the critical path method.

## 3. How it works

**A day as a number.** Choose a day as zero (01JAN1970 is the common choice) and count. Subtracting two day numbers gives the days between. The weekday is the number mod 7 with an offset. Converting between a day number and year, month, day uses a short formula that treats March as the first month of the year, so that the leap day falls at the end (the technique our `day-number` uses, and a standard one).

**Working days.** If the week is Monday to Friday, the working-day index of a day can be worked out by arithmetic (whole weeks times five, plus the days into the week). Holidays are then removed: a holiday on a weekday takes one working day out.

**Computing Easter.** Easter Sunday is the first Sunday after the first full moon on or after 21 March, in the Gregorian calendar; the Gregorian computus is a short integer formula in the year (the anonymous algorithm printed by Meeus and others). Good Friday is two days before. In Ontario, Good Friday is a statutory holiday, so any Ontario working calendar has to compute Easter.

**Zone conversion.** An instant is stored as a count of seconds from a fixed moment in UTC. To show it, apply the zone's rule for that instant. To store a clock time without an instant is to leave out information; it is only safe when everyone who reads it means the same place.

## 4. What it got right, and where it falls short

**ISO 8601 and day numbers** are exact, sortable and boring, which is what you want. The standard is large, and many of its forms are never used.

**The IANA database** is the one source that handles the history of zones. Its weakness is that the world changes it; software must update.

**Joda and `java.time` types** make whole classes of date bugs impossible. They need the programmer to choose the right type, and they are more words to learn than a single date type.

**A day number with no zone** is perfect for construction scheduling, where the date of a pour is a date, not an instant. It cannot represent the moment a daily report was signed without a zone or an offset.

**Holiday lists** are law, not arithmetic; they change by statute, and each employer or collective agreement may add its own.

## 5. What TaskIAP and Sprout took, changed or left alone

**One module for time (decision 43, 01DEC2026).** `engine/time.js` is the only copy in CORE (1.0): day numbers (days since 01JAN1970, UTC), ISO dates in and out, weekday, working days (Monday to Friday, `wdOf`, `dayOfWd`, `nextWork`, `addWork`, `workdays` with holidays), and the writing-out words `fdate` (19APR2027), `ftime` (a moment, 19APR2027 14:05, 24-hour), `fmonth`, `pdate` (reading a typed date back to ISO). The two date modules and about 25 one-line copies were removed. Sprout 2.0 keeps dates as texts and has its own words (below), held to 1.0's by tests.

**The DDMMMYYYY convention.** The owner's rule in CLAUDE.md: dates DDMMMYYYY (05DEC2026), times DDMMMYYYY HH:MM in 24 hours. We looked for a written rationale in the repository and found the rule stated in many places (CLAUDE.md, docs/ROUNDS.md, `notes/ui-goals.html`: dates as DDMMMYYYY) but no sentence by the owner on why. We therefore give the reasons that follow from the form, as ours and not the owner's. Month in letters means that 03APR2027 cannot be read as 4 March. The three-letter month needs no translation key to be read by English and French readers alike on an Ontario site. The day first matches how people write dates in Canada more often than not. And the form is fixed width, so a column of dates lines up. What it gives up: it does not sort as text (so it is only for showing; stored dates are ISO, see below), and the capitals are a house style.

**Stored as ISO, shown as DDMMMYYYY (docs/ROUNDS.md, Sprout 2.0).** In Sprout 2.0 a date is a text like `2026-12-05`, so dates sort and compare with `<` and `>`, and the word `ddmmmyyyy` shows it as `05DEC2026` (`ext.sp`). `day-number` counts from 01JAN1970 as 1.0's `dayOf` does, so two dates can be taken one from the other, and `weekday`, `days-to` and `date` (day number back to text) follow. The note says the words read the text and do not check it is a real day. That is the weakness round 28 measured (finding 19): the year 1 is shown as `1-01-01`; month 13 as `01?2027`; 29FEB2027 is taken as 01MAR2027 without a word; `"" day-number` gives a confusing error. They are the repro cases K16 and K17 in `2/lab/stress/known-failures.js`, and the stress test's dates that were right were the leap years 2000, 2028 and 2100 and the weekdays across year ends. We do not claim to have fixed the edges, and we have not checked whether they have been closed since 07DEC2026.

**Time zones.** TaskIAP stores a moment as local clock text (`fstamp` reads `2026-11-30 20:11` as written) and does not store a zone. For a single-site Ontario project that is a deliberate simplification, and it is a limit: a moment recorded on one phone in another time zone would be read as local. We have not found a project rule that handles it. We did not adopt the IANA database in the engine (the browser's `Intl` has it); we did not adopt Temporal.

**Working calendars and the Ontario holidays (ring 3, decisions 75 and 81).** `calendar holidays` in `2/sprout/batteries.sp` is Monday to Friday less the holidays given, with `index`, `date-at`, `add` (a negative n counts back), `working-days` (both ends counted) and `is-working`. A day off counts as the working day after it, as 1.0's engine counts them. `ontario-holidays year` gives the nine statutory holidays of Ontario's Employment Standards Act in the year as day numbers: New Year's Day, Family Day (third Monday of February), Good Friday (Easter less two days, Easter computed by the Gregorian formula in the file), Victoria Day (the Monday on or before 24 May), Canada Day, Labour Day (first Monday of September), Thanksgiving (second Monday of October), Christmas Day and Boxing Day. A holiday that falls on a weekend is moved to the Monday or Tuesday after. The note says so and says it is as 1.0's lab works them out; we have not checked it against the statute's own substitution rules, which differ in detail, so a project that needs a legal ruling should not rely on it. Collective agreements add days such as the Civic Holiday; `ontario [from, to]` makes a calendar of those years' holidays. Round 10's parity test (`2/schedule-parity.js`) compared 2.0 with 1.0's lab code for 2020 to 2045 and found them the same. Round 28 listed one trap: `ontario [2028, 2027]` (the years the wrong way round) is a calendar with no holidays, without a word. The server's planned feed of Ontario and federal holidays (docs/SYNC.md) is not built.

**Left alone.** We did not write a proleptic Julian calendar, a fiscal calendar, or per-resource calendars in 2.0. Dates before 1582 are not meaningful in this tool. We did not move to Temporal or Joda-style types in Sprout; the kinds idea of library rule 9 (Chapter 7) would give them, when built.

**What is ours.** The pairing of an ISO date in storage with a fixed-width letter month on display, one module to hold the rule, and the working-day counts defined to agree with 1.0 to the day, held by tests. All of the parts are standard.

## 6. Exercises

1. **Explain.** Why does the Gregorian rule make 1900 and 2100 non-leap years but 2000 a leap year? Count the leap years between 2024 and 2100 inclusive.
2. **Try.** In the editor, find the weekday of `"2026-12-05"`, the days from it to `"2027-01-08"`, and the output of `ontario-holidays 2026`. Then try `"2027-02-29" day-number` and compare with a real calendar.
3. **Argue.** A schedule stores dates without a time zone, and a daily report stores a moment without a zone. Should the project adopt a zone-aware type for the moment and keep the day type for the schedule? What would break?

## 7. Sources

Opened: engine/time.js, 2/sprout/ext.sp, 2/sprout/batteries.sp, docs/rounds/28-stress-test.md (finding 19), docs/rounds/10-schedule-core-in-sprout.md, docs/DECISIONS.md (43), CLAUDE.md.

Checked by search result only: the Temporal proposal's Stage 4 status in March 2026 (Igalia, Temporal reaches Stage 4, 13MAR2026: https://www.igalia.com/2026/03/13/Temporal-Reaches-Stage-4.html; the TC39 proposal repository README at https://github.com/tc39/proposal-temporal). Not opened.

Cited from memory, not re-checked: the bull Inter gravissimas (1582); ISO 8601-1:2019 and 8601-2:2019; the IANA Time Zone Database (https://www.iana.org/time-zones); Stephen Colebourne's Joda-Time (https://www.joda.org/joda-time/) and JSR-310 (java.time); Ontario's Employment Standards Act, 2000, public holidays provisions (check ontario.ca for the current text); Jean Meeus, Astronomical Algorithms, for the Gregorian Easter computation.
