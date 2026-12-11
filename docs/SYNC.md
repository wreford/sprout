# Sync: one shared copy, many browsers, offline allowed (design, 01DEC2026)

Not built yet. The owner's first case: a persistent server that the owner and a few others use together; working
offline and merging later is wanted. Hosting is chosen later; nothing here may depend on one host.

## Shape

- Every browser keeps its own SQLite copy (engine/store.js), as now: fast, and working with no signal.
- One server keeps the shared copy and puts changes in order.
- Changes travel, not databases: the store's change log (`changes`) is what goes up and comes down. Live when online,
  queued when not.

## The unit of sharing

- **Portfolio**: what a person belongs to. It holds the records every project in it shares (procedures, the
  component library, standards, organizations, contacts, people) and the list of its projects.
- **Project**: what a browser syncs. One ordered log a project; permissions are by project. A browser subscribes to
  the projects it opens and keeps them for offline use.
- **Assembly, area, WBS element**: not a sync unit (too fine: one change touches several). It's how a browser loads a
  big project's records from its own copy, a part at a time, instead of everything at once.

## Merging

- Field by field, because records are JSON: two people changing different fields of one record both stand.
- The same field changed by two people: the one the server received first stands; the other is kept as a proposal in
  Changes waiting, for a person to apply or drop. Nothing is lost quietly.
- A deletion beats an edit; the edit is kept as a proposal too.
- TRACE entries travel with their changes, so who did what is the same everywhere.
- Procedures run only in the browser where a change was made; changes that arrive are applied and shown, not acted on
  again. The forecast is worked out the same from the same records everywhere, so it isn't synced.

## Not locked in

- The protocol is plain: HTTPS for "here are my changes since n" and "give me changes since n", with an optional
  WebSocket to hear about new ones at once (polling works without it). JSON entries: project, sequence, record kind
  and id, the fields before and after, who, when, the TRACE signature.
- The server is one small program over SQLite with standard SQL. It can run as a Cloudflare Durable Object (one per
  project, SQLite inside, WebSockets, nothing to look after), on any small Node host with SQLite, or anywhere else
  that runs a process and keeps a file. The client knows only a URL.
- Sign-in sits in front of the server, not inside the client: Cloudflare Access (email codes), a reverse proxy, or
  anything that passes a verified email on.
- The static site stays where it is (Porkbun's hosting, linked to the repo's main branch on GitHub). The sync server is a separate address.

## The server's own work

The server is one more participant in the log: it writes records the way a browser does, under its own name in TRACE
(for example: server, weather feed), and nothing reaches the records another way.

- **Facts, not judgements.** What it fetches from outside goes in as an observation, with its source and when it was
  fetched. Anything that follows from it (a lift slips a day) is a proposal, for a person.
- **Time-triggered procedures run here** (each morning: what became late, what comes due), whether or not anyone has
  CORE open. Procedures set off by an edit still run only in the browser where the edit was made, so nothing runs twice.
- **Feeds, first to last:** weather from Environment and Climate Change Canada (observations for the site log, the
  7-day forecast for next week's outdoor work, climate history to replace FMC's illustrative weather years with each
  site's real ones); Ontario and federal statutory holidays; daylight hours; Statistics Canada's building construction
  price indexes; exchange rates. Later: permit status where a city publishes it; a morning email digest.
- **Rules for every feed:** a record says its source and when it was fetched; a feed that stops shows as stale (weather
  as of three days ago), never quietly old; running a feed twice changes nothing; someone else's data carries their
  attribution.
- **Before there's a server**, the browser can fetch weather itself when CORE opens, if the source allows browsers to
  call it directly (to check); the server takes the feed over when it exists.
- Host-neutral: all it needs is a scheduled job (a Cloudflare cron trigger, or cron on any small host).

## Order

1. The merge rules and a reference server, tested locally: two simulated browsers, edits made offline, merged, the
   conflicts checked.
2. Persistent storage and versioned record shapes in the store (so a browser's copy can be upgraded in place).
3. A host, when the owner picks one.
4. The server's own work: weather first.
