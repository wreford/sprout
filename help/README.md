# The user manual

`/help/` is TaskIAP's user manual. Each section has its own help file; the manual (`index.html`) collects them in order.

## Adding or changing a section's help

1. Write `help/<id>.html`: a fragment that starts with `<h2>`, in plain words, with `<h3>` for parts and `<figure><img src="img/<name>.jpg" alt="…"><figcaption>…</figcaption></figure>` for pictures (put the picture in `help/img/`; for a phone screen, `<figure class="phone">`).
2. Add the id to `written` in `sections.json`.

The ids: `getting-started`, `pulse`, `core`, `xtrud`, `planning`, `bootcamp`, and `core-<app id>` for each of CORE's apps (as in `workspace/apps.js`: `core-rfi`, `core-schedule`, …). A CORE app without a help file yet still has a section in the manual, made from its own description, saying more is coming. Each app's Help link in CORE goes to `/help/#core-<app id>`.

A new part of the site goes in `sections.json`'s `parts`, with its sections.
