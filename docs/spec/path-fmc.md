# PATH and Full Monte Carlo are one tool
PATH owns deterministic schedule calculations, finish/cost distributions and what-if comparison. The FMC risk view uses the very same project state, working calendar, network, finish samples and cost samples as the schedule view. Choosing a target date counts the existing finish samples (including the last working day before a weekend date), not another simulation or an edit to the project.

The schedule and risk views expose the deterministic finish, P10/P50/P80/P90 dates, probability of meeting a target, actual sample counts and precision-band information. Cost ranges and sensitivity analysis derive from the real stored project inputs. Undated mapped holds are visible but cannot time-gate the network. Weather is not included in the real PATH forecast; resource levelling and correlated risk are not implied.

What-if alternatives are compared on the **same** real plan cost basis and draws. If a fork pushes its stored planned finish later, it must not also move the delay-cost reference and make late work falsely appear cheaper. Applying a fork deliberately changes the stored plan, after which the actual project forecast uses its current reference. This distinction is exposed in the what-if view.

The former `2/lab/fmc.html` route opens PATH's native risk view. The older fixed-data visualization is retained only as an explicitly illustrative archive at `2/lab/fmc-example.html`. It does not represent current stored records. Foreign projects on the old route are sent to an explanatory gateway rather than silently opening Harbour Island.

The risk view is reachable from the actual PATH app, including from the schedule view; the generated and generic app entries load the same risk styles. Zero histogram bins are empty, not decorative bars. The archive catalogue uses a real screenshot captured after its 3,000 runs finished.
