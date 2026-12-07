# Chapter 6: HyperCard, Smalltalk and end-user programming

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Most people who write programs do not call themselves programmers. An estimator writes formulas in a spreadsheet. A scheduler builds a macro. A superintendent sets up a shortcut on a phone. This is end-user programming: people who know their own work building the tools for it, with the tools of their own trade and no separate career in software.

The idea behind a family of systems is that this should be easy to start and possible to continue. The system you use is the system you can change. There is no divide between the program and the thing it shows; you open the same screen and press a different button, and you are editing. Several lineages carry the idea: HyperCard, Smalltalk and Squeak, Dynamicland, Scratch, and, in everyday life, the spreadsheet.

## 2. Where it came from

**HyperCard** was designed by Bill Atkinson and released by Apple on 11AUG1987 (the date in the search result we read; secondary source), on the first day of the Macworld Expo in Boston, bundled free with Macs. A HyperCard document was a stack of cards. Cards held fields and buttons, and a built-in scripting language, HyperTalk, with English-like scripts, controlled them. Its two ways of being, browsing and authoring, were set by user levels (a stack could be locked to browsing, with higher levels that allowed editing and scripting).

**Smalltalk** is the language and environment designed at Xerox PARC in the 1970s, associated with Alan Kay, Dan Ingalls and Adele Goldberg. Everything in it is an object that is sent messages, and the whole environment is live: you can inspect any object and change code while the system runs. **Squeak** is a modern, open implementation of it; Dan Ingalls's account says it was designed and released in 1996, and its sources now carry MIT and Apache licences (as stated in the search result on Squeak; we did not open the licence file). Two Smalltalk habits matter here: senders and implementors (who calls this word, and where is it defined), and fix and continue (when something fails, correct the code and carry on from where it stopped).

**Bonnie Nardi** studied people who program without being programmers, in spreadsheets and in CAD systems. *A Small Matter of Programming: Perspectives on End User Computing* (MIT Press, 1993) argues from that research that end users can command programming power when the tools are task-specific and when there is a community around them. Library records agree on publisher and year; we did not open the book.

**Scratch**, from Mitchel Resnick's Lifelong Kindergarten group at the MIT Media Lab, launched publicly in 2007 (the month, May, is from the group's CACM paper as first read; the checking search confirmed 2007 only). Its programs are made by snapping together graphical blocks, aimed at young people.

**Dynamicland**, in Old Oakland, California, a non-profit research group founded by Bret Victor, works with programs made of paper and projected light in a shared room; its own site says Victor led the team that founded it and invented Realtalk, its system. We did not use it in TaskIAP's design, and mention it only because it extends the same line: the room is the computer, and anyone can change what it does.

**Apple Automator and Shortcuts.** Apple bought the iOS app Workflow in March 2017, and it became Shortcuts with iOS 12 in September 2018; Shortcuts reached the Mac later, and can import Automator workflows (from a search summary of Apple's support pages). Both let a person chain app actions without writing code. We did not check Automator's release date.

## 3. How it works

The common shape is two modes over the same thing.

```
   Browse                             Edit
   use the stack                      change the stack
   press buttons, fill fields         open a button, change its script
   +------------------+              +------------------+
   | Close  Answer    |   [Edit]     | on mouseUp       |
   +------------------+   <------>   |   ...            |
                                     +------------------+
```

Three design points recur.

1. **The tool is the target.** HyperCard and Smalltalk are made of the same stuff they let you build. There is no export step.
2. **Small first steps.** A button with a one-line script is a program. Scratch snaps blocks so there is no syntax to mistype. A spreadsheet formula is one line.
3. **A trail, or none.** HyperCard stacks changed with no record of who changed what. A Smalltalk image can be saved but mixes everyone's changes. Few of these systems keep a history by default.

## 4. What it got right, and where it falls short

**Right.** They turned a very large number of people into authors. The spreadsheet is the proof: Nardi's research began there, and the owner calls Excel probably the most used programming language in construction (notes/ui-goals.html). The tools are forgiving and visual. Smalltalk's liveness shortens the loop between a thought and a result. Scratch shows that blocks remove a class of mistake.

**Short.** Stacks, macros and shortcuts proliferate, and each belongs to someone. They break when their author leaves. They are rarely tested. And when a tool built by an end user is the project's tool, nobody can say which version ran when a number was produced. HyperCard's lack of a trail is the standard example. The same is true of a spreadsheet saved over its older self.

## 5. What TaskIAP took, changed or left alone

**Browse and edit (decision 86, 06DEC2026).** The owner's ui-goals note takes HyperCard's two modes and leaves its missing trail. Every 2.0 app has an Edit button in the shell (`2/apps/app.html`). When it is tapped, the worker fetches the Sprout editor, parks the app (its code, state and views) and runs the editor as the app, on the app's own page, with the parked state as its preview (a host word, `"rfi" live`). Done keeps unsaved edits as a draft (decision 82) and runs the app again as saved. The editor is not loaded until Edit is tapped, so an app's start-up never pays for it, and the editor itself is a Sprout page (decision 63). The reason in decision 86: the editor already is an app, so editing in place is parking one app and running another, with no new protocol.

**The trail.** An edit is a draft until Save, and Save makes a new version of the page (decision 82: drafts are rows only ever added). The editor's History lists versions in sentences, and a page that came with the site says it is shared whenever it is open. Nothing reaches anyone else except through Save. This is what we put in place of HyperCard's missing trail. The shipped apps are shared code, so a saved edit by one person changes the code for those who use it; the editor says so in one quiet line (round 31).

**HyperCard's user levels.** Not taken, per round 15: one author level until approval exists.

**Smalltalk's inspection and fix and continue.** Round 15 took inspect through the console (a value as a cell's output, fields as a tree, records as a grid) and fix and continue: a preview event that fails is kept, the mistake says its line, and running it again sends the event to the fixed page. Round 25 added tapping any chip of a path to see what each step gives now, which it calls Smalltalk's Inspect. The owner (06DEC2026) agreed to Smalltalk's senders and implementors: right click or long press on a word opens a menu of where it is defined, everything that uses it, and what it was worked out from; ROUNDS.md records this as the assistant's reading and agreed. We searched `2/host/` for a context-menu handler and found none, so we treat it as agreed and not built.

**Scratch's blocks (decision 92, rounds 18 and 25).** The owner asked for experimental visual programming like Scratch inside the editor. Any cell switches to blocks and back; the text stays the one truth, and a test cuts every cell of every page in `2/apps/` and `2/editor/` and checks that going to blocks and back gives the same text, character for character (round 18). Scratch's mouth is the shape of a held slot. We did not copy Scratch's code or visual language; we used the shape of its bracket for Sprout's square brackets. Blocks are a view of a text language, not a different program.

**The spreadsheet.** See chapter 3. The grid and a formula that is a Sprout cell are the end-user tool most people on a project will actually touch. The apps are Sprout pages; the Edit button is for the person who wants to go one step further.

**Where the line is.** The end-user can now change an app's page. But a procedure, a page of code, or an AI's change still applies only by the rules of decision 59, and every record change goes through the loop and names the person (chapter 12). The editor's Save changes a page. It does not change a project's records.

**Left alone.** Automator and Shortcuts: we did not look at how they chain actions, and TaskIAP has no equivalent of a person assembling a chain from other apps' buttons, though PULSE's slash commands (chapter 1) drive the same buttons. Dynamicland: not drawn on. Squeak: we read no code. Nothing here is ported.

## 6. Exercises

1. **Explain.** What does decision 86 mean by the editor already is an app, and why does that make editing in place cheap?
2. **Try.** Open 2/apps/app.html?name=punch, tap Edit, change a label in the page's text, press Save, then Done. Open the History and find your version. Then explain what stayed the same for another person using the app.
3. **Argue.** HyperCard let anyone change a stack and kept no history; TaskIAP lets anyone with the Edit button change a shared page and keeps a version. Which risks remain? Should there be an approval before a changed page runs for others, as there is for a procedure (decision 59)?

## 7. Sources

- HyperCard: https://en.wikipedia.org/wiki/HyperCard and the search summary of its 1987 release (secondary; the 11AUG1987 date and Boston launch checked by search 07DEC2026).
- Dan Ingalls et al., on Squeak (1996): https://ftp.gwdg.de/pub/languages/smalltalk/st.cs.uiuc.edu/Smalltalk/Squeak/docs/OOPSLA.Squeak.html and the Computer History Museum's Smalltalk papers (search only).
- Bonnie A. Nardi, *A Small Matter of Programming* (MIT Press, 1993): catalogue record https://ebooks.mpdl.mpg.de/ebooks/Record/EB002071017 (the book itself not opened).
- Mitchel Resnick et al., Scratch: Programming for All, CACM: https://web.media.mit.edu/~mres/papers/Scratch-CACM-final.pdf (search only).
- Dynamicland: https://dynamicland.org/ (search only).
- Apple, Shortcuts and Automator support guides: https://support.apple.com/guide/shortcuts-mac/apd02bffbaac/mac (search only).
- In the repo: notes/ui-goals.html; docs/DECISIONS.md decisions 63, 82, 86, 92; docs/rounds/15-ide-built-into-sprout.md; docs/rounds/18-blocks-experiment.md; docs/rounds/25-blocks-revision-2.md; docs/ROUNDS.md (the context menu).
