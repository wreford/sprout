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
- The static site stays where it is (Porkbun now). The sync server is a separate address.

## Order

1. The merge rules and a reference server, tested locally: two simulated browsers, edits made offline, merged, the
   conflicts checked.
2. Persistent storage and versioned record shapes in the store (so a browser's copy can be upgraded in place).
3. A host, when the owner picks one.
