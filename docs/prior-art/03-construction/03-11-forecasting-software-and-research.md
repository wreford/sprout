# Chapter 11: Forecasting software and research that uses data

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

There are two ways to ask a computer to help with a schedule beyond arithmetic. One is to learn from many past projects: if you have thousands of schedules and know how each one ended, you can estimate how a new activity of that type is likely to run, and put those estimates in place of a planner's guess. The other is to search: given a set of constraints, try many orders and crew choices and look for sequences that finish sooner or cost less than the one a planner would draw. The first is a forecasting idea and the second an optimization idea. Both are active, both have commercial products, and both are described mostly in the companies' own words.

This chapter describes what has been published and what the companies say. It does not endorse, grade or compare. Where the only source is a company's page, we say so, and a reader should treat any figure on such a page as a claim by its maker.

## 2. Where it came from

**Learning from past schedules.** Reference class forecasting, the idea of predicting a project's outcome from the outcomes of similar past projects and not from its own plan, is associated in project management with the work of Bent Flyvbjerg and with Daniel Kahneman and Amos Tversky's account of the planning fallacy (both from memory; we did not read the papers for this chapter). It is the older, simpler version of the same idea: take the distribution of how similar projects ended. Newer products apply machine learning at the level of activities in a schedule.

**nPlan.** A company based in London that describes its product as artificial intelligence for capital project delivery. Its own site and a technical document on its performance model, listed by search on 07DEC2026 as `nPlan Performance Model 1.3` (February 2023), say that it learns from a large data set of past schedules (the document gives 539,569 project schedules; its current home page says more than 780,000 past projects, and a blog post says more than 750,000 schedules; these are the company's own claims, and we could not tell whether the figures count the same things) and produces probabilistic forecasts by running Monte Carlo simulations on activity-level forecasts to estimate a distribution of completion dates. Trade press has described its use on a large UK rail project. Its research arm publishes on its site. We found no peer-reviewed paper from the company that sets out its method and its validation in a search on 07DEC2026; third-party summaries mention deep learning and graph neural networks, which we could not confirm from a primary source. We did not read the technical document itself, only its title and summary as returned by search.

**ALICE Technologies.** A company that describes its product as an AI-powered construction simulation and optimization platform that generates many schedule options from a project's constraints (crews, equipment, methods, sequences, calendar), and lets a user compare them. It states average results on its own materials (duration reduced by 17 percent, labour cost reduced by 14 percent, equipment cost reduced by 12 percent; Bisnow reports them as what the company says, and we found no independent audit of them or of the sample behind them). A trade news item of 02DEC2026 announced availability of a product called ALICE Agent, and McKinsey has described a collaboration with the company on generative scheduling for a port expansion project (both from search results, not read in full). The academic roots of the approach are in construction simulation and in scheduling by search (genetic algorithms, constraint programming, and others) at universities, where the technique of searching the space of schedules is some decades old.

**Hexagon and similar.** The brief for this chapter asked about Hexagon and similar. We searched for Hexagon products in project controls and schedule risk on 07DEC2026 and found no source tying it to a particular schedule forecasting or risk product, so we make no claim about it. We list it as not verified. The reader may ask the vendor.

**Oracle.** Oracle publishes material on using machine learning to predict construction schedule delays in its construction intelligence offerings (listed by search; not read). Primavera products are covered in chapters 1 and 2.

**Academic work.** Published studies use machine learning to predict delays or durations from project data (for example a 2020 paper on field submittals and delay by Awada, Srour and Srour in an American Society of Civil Engineers journal, and several theses; all listed by a search, none read). We cannot summarize their findings and do not.

## 3. How it works

### Learning from past schedules, in outline

1. Collect a large set of past schedules with their planned and actual dates.
2. For each activity, record its type, size, planned duration, position in the network, season and other features, and how long it actually took relative to plan.
3. Train a model that predicts the distribution of actual-over-planned for a new activity, from its features.
4. For a new schedule, replace (or adjust) each activity's range with the model's, and run a Monte Carlo (chapter 2).

The key idea is that the ranges in step 4 come from data, not from an estimator's judgment. The key risks are: whether the past schedules resemble the new one; whether planned and actual dates in the data were recorded honestly (a baseline rewritten to match the actual, for instance, would teach the model nothing); and whether the model is checked against projects it did not train on.

### Search for schedules, in outline

1. Describe the project as activities, quantities, productivities, resources, crew options, calendars and constraints.
2. Define an objective: shortest duration, lowest cost, or a trade-off.
3. Generate many candidate plans by varying sequence and resource choices, simulate each, and keep the better ones.
4. Present the user with a handful of options and the reasons they differ.

The result depends on the model of the project that is searched. A search is as good as the productivities and the logic put in; it finds the best plan under the assumptions, which can be a plan that fails when the assumptions are false.

### How either is checked

A forecast is checked by calibration: of the activities forecast to take longer than planned by a month, what share did? And by comparison of the predicted P80 with the actual finish across many projects. Any claimed accuracy figure should say on what projects, with what training data, against what baseline.

## 4. What it got right and where it falls short

**What it got right.**

- Data beats memory. A planner's sense that mechanical rough-in always runs long is a bias that can be measured and corrected, and a large data set can see patterns no individual does.
- Both approaches refuse to treat the first plan as the answer. One brings in the history of other projects; the other brings in alternatives.
- They treat the schedule as a computable object, which makes what-if questions cheap.
- Reference class thinking, in its plain form, has a good record as a corrective for optimism.

**Where it falls short, for both.**

- The model sees only what is in the schedule: the activities, links, dates and durations. It does not see the open RFI, the permit, or the person on holiday, unless these are in the network.
- A data-trained forecast is only as good as the data and its labels. Many baselines are rewritten, and many actual dates are entered late or by estimate.
- The output is a forecast and not an explanation. A user is told that an activity is likely to run late, and asked to act, but may not be told why in terms of this project.
- Published validation is thin. We found company statements and trade press, and few primary sources with methods and results; we say so as a finding, not as a criticism.
- Search finds the best plan within a model of the world that may be wrong, and the planner still owns the plan.
- Both rely on the schedule being logic-complete (chapter 1).
- Proprietary data sets cannot be examined by outsiders.

## 5. What TaskIAP took, changed or left alone

**Status first.** TaskIAP does not learn from a large corpus of past projects, and does not search for schedules. It has no model trained on data. It does plan to calibrate its own ranges from its own projects, and it has no data yet other than demonstration data.

**What is in the whitepaper and the decisions.**

- The whitepaper (chapter 2, The Forecast Eats Its Own Scorecard) says every estimate is checked against what happened, with a named owner on the calibration. Bias belongs to the type of work and not to the person (nobody gets a personal accuracy score), and a second unit inherits the first unit's corrected distributions. The earlier passage on the Liberty ships' learning curve makes the same point, that the process is graded by repetition.
- Decision 21 (01DEC2026) keeps a daily history in the forecast record; its Why says that the whitepaper's calibration is a later step (grading itself is not yet built).
- Decision 18: every cause of a move is kept, attribution later. Decision 33: every change shows what it did to the forecast.
- Decision 27: costs attach to items, never people. So any calibration will be by class of work, as the whitepaper says.
- The default range in the code (`engine/fmc.js`; the `network` note in `2/sprout/batteries.sp`): when nobody has given a fastest and slowest, the engine uses 0.9 and 1.4 times the planned length and records which activities it assumed this for (the `assumed` list in `compile`). That is a stand-in for data; it is not learned.
- The weather history in `engine/fmc.js` is stated to be illustrative, not measured.

**Changed.** The difference of emphasis from the products above: they start from outside data and build a forecast; we start from the project's own records (constraints, open items and a one-store history of every version) and run the forecast on every change. The records we hold are not a large corpus. When there are many projects, the same append-only history could supply the class-of-work corrections the whitepaper describes. That is a design intention, not a built feature, and it needs data we do not have. The comparison is about where the information comes from. It is not a claim that our forecast is better than any of these products; nobody has tested that, and we have not tried them.

**Search for plans.** There is none. Closest are WHAT-IF (decision 88, a what-if is a fork in the page's state; Apply is one turn with a decision) and the cost of not acting (decisions 24 to 26), which compare a schedule with and without a change on the same dice. That is a person trying an alternative, not a machine generating many. The specialty ring lists resource levelling and linear programming (`docs/SPROUT-LIBRARY.md`, empty today), which are the ordinary tools of search over schedules, and that is as far as it goes.

**Left alone.** We do not train, or promise to train, a model on other people's schedules, and we do not claim to match anything an outside vendor reports. If TaskIAP ever uses a language model to propose changes, the standing rule applies: AI proposes, people apply (decision 2, decision 59).

**What is ours.** Nothing here. Calibration of forecasts, reference classes and schedule search all predate us. What is ours is the choice of data (constraints and open items, not only activities) and the cadence (every change), documented in chapters 2 and 4.

## 6. Exercises

1. **Explain.** Why would a model trained on schedules whose baselines were rewritten mid-project learn the wrong thing? What would you check in a data set before trusting it?
2. **Try.** Take any schedule you have or can invent with ten activities. Replace each activity's range by a reference-class rule (for example, actual over planned for similar jobs averaged 1.2, with a spread of 0.2) and run a simple Monte Carlo. How different is the P80 from the one using a plain 0.9 to 1.4 range?
3. **Argue.** A vendor says its forecast is more accurate than a planner's. What evidence would you require before changing a project's contingency on the strength of it, and who should hold that evidence?

## 7. Sources

- nPlan: https://www.nplan.io/ ; technical document `nPlan Performance Model 1.3` (early 2023): https://discover.nplan.io/hubfs/nPlan_Performance_Model_1.3.pdf (checked by search 07DEC2026; the 539,569 schedules figure is from a search summary of it, which also reports the company's own claim of identifying 47.9 percent of projects delayed by more than 30 percent from the baseline; not read in full). Trade report: https://enr.com/articles/55472-nplan-promises-better-risk-management-through-ai-for-11b-uk-rail-project (listed; not read).
- ALICE Technologies: https://www.alicetechnologies.com/ (the 17, 14 and 12 percent averages are the company's claims, as reported by Bisnow https://www.bisnow.com/national/news/construction-development/alice-tecnhologies-ai-schedule-insights-agent-131151 , checked by search 07DEC2026) ; trade press on ALICE Agent (02DEC2026): https://www.constructiondive.com/press-release/20261202-alice-technologies-launches-alice-agent-to-build-refine-and-configure-con-1/ (listed by search; not read in full); McKinsey collaboration page: https://www.mckinsey.com/capabilities/operations/technology-in-operations/alice-technologies (the page exists, checked by search 07DEC2026; not read; the port-expansion detail in the text is from an earlier search summary and unchecked).
- Oracle, *Using AI and machine learning to predict construction schedule delays*: https://oracle.com/construction-engineering/construction-intelligence-cloud/using-ai-and-machine-learning-to-predict-construction-schedule-delays (listed; not read).
- Flyvbjerg, B., reference class forecasting; Kahneman, D. and Tversky, A., the planning fallacy: from memory; not opened.
- Awada, Srour and Srour (2020), ASCE: listed by search, title not verified.
- Hexagon: no source found; not described.
- In this repository: `whitepaper/index.html` (chapter 2, calibration and Liberty ships), `docs/DECISIONS.md` (2, 18, 21, 24 to 27, 33, 59, 88), `engine/fmc.js`, `2/sprout/batteries.sp`, `docs/SPROUT-LIBRARY.md`.
