# Chapter 9: Notifications, calendars and the day

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A project is a long list of dates, and a person lives it one day at a time. Three interfaces bridge the two. A calendar shows the dates laid out so that you can see what is on a day, a week or a month. A notification tells you something has happened without your asking. And a daily meeting, which on a building site is called a huddle, brings the people who do the work together for a few minutes at the start of the shift.

They fail in the same way. A calendar that shows everything shows nothing. A notification that fires for everything teaches people to ignore it. A meeting that grows to an hour stops happening. The craft is deciding what earns a place on the day.

A fourth idea sits under all three on a construction project: a working calendar. A day for a crew is not any day. Weekends, statutory holidays and weather days are not worked, so a count of days needs a rule for which days count.

## 2. Where it came from

Google Calendar went live in April 2006 (TechCrunch's report is dated 12APR2006; Wikipedia gives 13APR2006 for the beta); it was a web calendar you could share, and it reached general availability in July 2009 on the web and as mobile apps. We found nothing in this session on the dates of Apple's calendar application and say nothing about them. Both are the familiar day, week, month and list views with events that carry a time, a place and an invitation.

A calendar heat map shades each day by a count: more work, more activity, a darker square. GitHub's contribution graph is the best-known example; we did not research its history. Its use is to show rhythm across a year at a glance. Its risk, in any workplace, is that a graph of activity per person turns into a ranking of people.

The daily huddle comes from lean construction. The repo's procedure for it (workspace/sop-docs.js, procedure-06, which is made-up demonstration content) describes planning with the Last Planner method: a phase pull plan, a six-week look-ahead, a constraint log, a weekly work plan with each foreman's commitments, a daily huddle, and a measure called percent plan complete (PPC). Its huddle step reads, in our paraphrase: fifteen minutes at the start of each shift, at the plan, covering today's work, who is where, conflicts, and anything that will stop a commitment, with problems taken to the superintendent at once, not saved for Friday. We did not verify the Last Planner literature in this session; a reader should consult its originators (the Lean Construction Institute) for the method itself.

Ontario's public holidays are set by the Employment Standards Act. The repo's calendar code lists nine of them (New Year's Day, Family Day, Good Friday, Victoria Day, Canada Day, Labour Day, Thanksgiving, Christmas Day and Boxing Day), computes Easter by arithmetic, and notes that collective agreements add their own days such as the Civic Holiday (2/sprout/batteries.sp). We did not read the Act for this chapter; 2/experiments/03-working-calendar.sp says in a note that its handling of a holiday on a weekend is a simplification to check against the Act.

## 3. How it works

**A calendar** is a function from a date to a list of things. A month view is a table of dates. A phone usually shows it as a list of days, because seven narrow columns do not fit.

**A working calendar** adds a second function, from a date to whether it is worked. Counting working days between two dates, adding n working days to a date, and the Nth working day are all built on it.

```
  Fri 03APR2026  Good Friday (holiday, not worked)
  Sat, Sun       (not worked)
  Mon 06APR2026  worked
  "add 1 working day to Thu 02APR2026"  ->  Mon 06APR2026
```

(An example worked from the calendar's rule; it is our illustration and was not run as a test.)

**A notification** has three decisions: what earns one, how loud, and when it is cleared. Good practice is that a notification is for something you can and must act on, that it can be batched, and that it goes away when the matter is dealt with.

## 4. What it got right, and where it falls short

**Right.** A calendar's strength is that dates from every source land in one place, so a conflict is visible. Shared calendars made scheduling a meeting a matter of reading, not asking. A working calendar is why a schedule can say that a 5-day task starting Thursday ends the following Wednesday and be right. The daily huddle keeps problems from waiting for a weekly meeting.

**Short.** Calendars invite everything. Notifications are the loudest form of an interface that decides for you what matters. Heat maps compare days or people on a measure that may not mean what it seems. And a calendar built on a plain weekday rule is wrong in a province with statutory holidays, in a trade with a different workweek, or on a site with a weather rule.

## 5. What TaskIAP took, changed or left alone

**1.0's calendar (`workspace/calendar.js`).** Every dated thing in view on one month from every app: actions due, answers needed, meetings, milestones, activities starting and finishing, permits expiring, materials needed. A chip opens its record, and dragging one to another day moves its date, with the record's history saying so. On a phone the month becomes a list of days, and the same calendar sits behind each list's Calendar view. In 2.0 there is no calendar app yet: the home page's progress list shows Metrics and Calendar as not started (2/log.html, 06DEC2026).

**The working calendar in ring 3 (decision 81, round 10).** Written in Sprout in `2/sprout/batteries.sp`, with 1.0's engine's definitions (`engine/time.js`) and a parity test (`2/schedule-parity.js`) that runs both. A calendar is a cell: `calendar holidays` with `index`, `date-at`, `add`, `working-days` and `is-working`; `weekdays` is 1.0's; `ontario [from, to]` adds the nine statutory holidays of those years, a holiday on a weekend moved to the day after, as 1.0's lab works them out. A day number counts from 01JAN1970. This is the one calendar: PATH, the forecast and the late rules all use it (CLAUDE.md: one of everything). It is Sprout's own code and we did not port a library.

Where it shows: TODAY's Later puts a record away until the next working day (decision 89), and the open question there is whether that is right for a site that works Saturdays. Statutory holidays in a project's own calendar, and a site's own rules for weather days, remain settings to be made.

**Notifications.** We have none in 2.0, in the sense of a push message. The substitutes are pulled by the person: the project home's changes since you last looked, with Seen to clear it (round 22); TODAY's feed, which ends; and PULSE's New line and a pill that jumps to it. The ui-goals note names what we left: unread counts that turn into pressure, the presence dot, the channel that scrolls forever. A thread's count of new messages is shown beside each thread in PULSE's side list (round 24); we should be honest that it is an unread count, though a quiet one, and not a red badge.

**Heat maps.** Not built. The smells audit (chapter 10) pushes the other way: a badge for a normal state is itself a smell, and ranking people is against a standing rule in CLAUDE.md. A heat map of days (not people), such as late records by date, would fit, and we have not made one.

**The huddle.** We have no huddle app. The made-up SOP in 1.0 (procedure-06) describes it as a meeting and a record (PPC and reasons by week), and 2.0's daily site report (`2/apps/daily.sp`, round 7) and toolbox talks (`2/apps/toolbox-talks.sp`) record what happens on a day. A huddle's agenda could be built from TODAY's cards for the crew; that is a thought, not a plan.

**The time machine as a calendar.** The as-of slider (decision 94, chapter 8) is a date picker over the whole project. Looking back to a date shows the app as it was, with its today set to that day. This is a different use of dates from a calendar of future events, and it is the one most unlike what Google Calendar or Apple's calendar offers.

**Dates.** All dates are DDMMMYYYY on screen and times DDMMMYYYY HH:MM in 24-hour (CLAUDE.md); the stored form is 2026-12-05 text, which sorts. The ui-goals note names one slip: the blocks editor shows 2027-04-19, because to Sprout it is text.

## 6. Exercises

1. **Explain.** Why does a working calendar need the holidays of each year computed, and why does Easter come into an Ontario calendar?
2. **Try.** In `2/experiments/03-working-calendar.sp` or `2/sprout/batteries.sp` read `ontario-holidays`. Work out by hand the nine dates for 2027, then run `node 2/experiments/run.js` (or the Sprout tests) to compare, and say where your date for a weekend holiday differs.
3. **Argue.** A site works Saturdays in summer. Where should that rule live: in the calendar, in each activity, or in the project? Say what each choice means for a report that counts days late.

## 7. Sources

- Google Calendar launch, April 2006: https://techcrunch.com/2006/04/12/google-calendar-is-live ; https://www.technologyreview.com/2006/04/14/229328/googles-time-keeper/ (checked by search 07DEC2026; beta 13APR2006 in Wikipedia and eWeek, general release July 2009).
- Ontario Employment Standards Act, public holidays: not opened; the nine named holidays are as the repo's code lists them.
- Last Planner and the Lean Construction Institute: not researched this session.
- In the repo: docs/DECISIONS.md decisions 81, 89, 94; docs/rounds/10-schedule-core-in-sprout.md; 2/sprout/batteries.sp (`ontario-holidays`, `calendar`, `ontario`); 2/experiments/03-working-calendar.sp; workspace/calendar.js; workspace/sop-docs.js; notes/ui-goals.html.
