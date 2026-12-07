# Chapter 7: Code editors

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A code editor is where text becomes a program. The oldest ones were line editors, where you addressed a line by number. Screen editors let you move around a page. Modern editors do a good deal more while you type: they colour the words, finish names for you, underline mistakes, jump to a definition, and increasingly show what the code does right beside it.

The design question that matters for TaskIAP is where the intelligence lives. An editor can know about every language itself, or it can ask a separate program, a language server, which does know the language. And the other question: how close can the answer be to the question? A playground or a preview shows the result of the code as you type it, so the loop between a thought and its effect is a keystroke.

## 2. Where it came from

**Emacs and vi.** Emacs began in the mid 1970s as sets of macros for the TECO editor; search results we read give 1976 for the version by David Moon and Guy Steele and Richard Stallman's own account as starting in 1974, so we treat the dates as unsettled. Its design is an editor you extend by writing code in the editor's own language. vi, written by Bill Joy as the visual mode of the line editor ex, dates from 1976 to 1977 (same search). Its design is modal: separate modes for moving and for typing text, which makes every key do something useful without a mouse. The two have shaped how many programmers expect an editor to behave, and the owner's note on terminal programs (notes/ui-goals.html) praises keyboard-first software while saying vim is wonderful once you know it, which is the whole problem.

**The Language Server Protocol (LSP).** On 27JUN2016 Microsoft announced, with Red Hat and Codenvy, a collaboration to standardise a protocol that grew out of VS Code's work; Erich Gamma is quoted saying the VS Code team defined it after integrating servers for C# and TypeScript. A language server runs separately and answers an editor's questions (what are the completions here, where is this defined, what are the errors) over a common message format. The specification is on GitHub; its version 3.17 page lists features such as inlay hints, inline values and notebook document support. The editor needs one client; each language needs one server.

**VS Code** (Microsoft, free to use, built on web technology) is the editor most programmers meet; LSP came from it. **Zed** is a Rust editor started by Nathan Sobo, one of Atom's creators; it was open sourced on 24JAN2024, according to press reports, and it reached version 1.0 in 2026 per one report we did not open. Its licences are split: the editor under GPL, server components under AGPL, and its UI framework GPUI under Apache 2. That matters to us: we have not read or ported any Zed code, and the project's rule is no copyleft (CLAUDE.md).

**Playgrounds and previews.** Apple announced Playgrounds with Xcode 6 at WWDC on 02JUN2014, where the results of the code you type appear in a side panel; SwiftUI previews followed in Xcode 11 in 2019, showing the user interface live beside the code (Apple's WWDC 2019 session 233). Replit offers an editor and runtime in the browser; it was founded in 2016 and joined Y Combinator in 2018, per secondary sources, with earlier open source roots; we say nothing more of its history.

## 3. How it works

Every editor does the same loop, and the interest is in how much of it is local and how fast it is.

```
  keystroke -> update the text -> re-colour that line
                              -> ask the checker (local, or a language server)
                              -> show errors, completions, values
```

A good editor keeps three budgets small. Latency: a key must show within about a tenth of a second or typing feels laggy. Locality: only the lines that changed should be redone. And honesty: a mistake should be marked where it is, with a fix, and not in a log somewhere else.

A common trick for the surface: use the browser's own text area for typing, so the phone's keyboard, selection and undo all work, and draw the colouring in a layer behind it with the same characters, so the two line up. Many small web editors do this. It means everything the colouring layer does must keep every character in place.

## 4. What it got right, and where it falls short

**Right.** Colour and completion remove a lot of small mistakes. LSP removed the many-by-many problem of editor and language. Live results (playgrounds, previews, ghost values at the end of a line) shorten the loop to nothing. Emacs and vi show that an editor can be a lifetime's tool.

**Short.** Colour used for decoration, or too many hues, helps little and fails in greyscale; the owner's note tested that (below). A full language server can be heavy for a small language. Modal and chorded keys are fast once learned and not discoverable. And editors made for large codebases are crowded: panels, sidebars and tabs on a phone leave no room for code.

## 5. What TaskIAP took, changed or left alone

**The editor is a Sprout page (decision 63).** `2/editor/editor.sp` is written in Sprout, runs the same worker as the apps, and is available over any app with Edit (chapter 6, decision 86).

**Syntax highlighting experiments (notes/ui-goals and notes/syntax-highlighting-experiments.html, 06DEC2026).** The owner's ruling that Sprout has no dots (x y z, not x.y.z) makes a path look like any run of words, so the note tried six ways of colouring the same twenty lines on an emulated iPhone: today's colours; one faint underline under each path; a drawn dot between steps; roles by weight and tone only; kinds as a faint tint; and the target of `:` and `:=` in bold. Findings in the note: only the underline and bold target survived with colour removed; the drawn dot put back what the language took out and could not be built over a text area; the roles were too fine to see on a phone; the tint was guessing for dates and money because only the compiler knows. It leaned to the underline plus the bold target, with no hues, and said it was an experiment and not a decision. We read tab.js and found that a line is coloured with a small tokenizer (`colouring`, in `2/host/tab.js`), with a class for a name being bound at the start of a line; we did not find the path underline in it, so the experiment's lean has not yet been built. ROUNDS.md says the compiler would tell the editor which steps are field reads, so the underline is drawn only when it really is one.

**The redesign of 07DEC2026 (docs/rounds/31-editor-redesign.md).** The owner's complaint, in his words, was that it was not an iPhone 3G app. Before: on a phone the first line of code came after a full screen of chrome, each line was a card, values printed twice, no preview beside the code. After: one code surface with a slim gutter (line numbers and a red dot on a mistake), ghost value at the end of each line (the full value in the inspector), a wavy underline at the spot of a mistake with the message and its one-tap fix (such as Use count, from a did you mean), a top bar with the page switcher (Ctrl-P), Run (Ctrl-Enter), History, Save, Blocks and Inspect (Ctrl-I), each button showing its key. At a desk the preview is beside the code with a dragged divider; on a phone, Code, Preview, Blocks and Inspect are tabs at the bottom, and a key row of Sprout's symbols sits on the keyboard. Measured by the round in Chromium with software rendering: the 200-line notebook 103 to 105 ms a key before and 46 to 105 ms after; PATH over the app 203 to 238 ms before (worst 2.3 to 2.5 s) and 184 to 205 ms after (worst 0.25 to 0.31 s). 432 lines added and 274 removed.

**What it kept.** The page is still written in Sprout with the shared view words, still the same editor inside every app's Edit, and still checked by the same worker. Cells are the page's top-level fields, so moving a cell is cutting and pasting lines. Colour is kept for meaning (red for a mistake, blue for an action). Text and blocks remain one program (chapter 6). The 100 ms key budget is still missed on PATH by the check itself, and the round names that as its next work.

**LSP.** We do not use LSP. The worker checks the page and returns values and errors in Sprout's own terms, because the language and editor are one system. Using LSP would let other editors work with Sprout; we did not build a server. We took from LSP the idea that the checker, not the editor, knows the language, which is what the path-underline plan depends on.

**Playgrounds and previews.** Ghost values at line ends and a live preview over the app's real records are in the same family as Xcode's playgrounds and previews. The difference is that the preview's records are the live ones in the one store. We did not read Apple's implementation, and what we say of it comes from Apple's pages as summarised by search.

**Emacs, vi, terminal programs.** Keys on every button (so they teach themselves) and a command line for assistants (decision 54) are the nearest we came; we did not take modal editing.

## 6. Exercises

1. **Explain.** Why must a colouring layer behind a text area keep every character in place, and what did that rule rule out in the dotted-path experiment?
2. **Try.** Open any app on 2/apps/app.html, tap Edit, and make a mistake in a name (for example count to cont). Find the gutter dot, the wavy underline and the fix strip. Press Use count and read what changed.
3. **Argue.** Is a language server worth building for Sprout? Name one benefit for the owner's ten people and one cost.

## 7. Sources

- LSP announcement, 27JUN2016: https://code.visualstudio.com/blogs/2016/06/27/common-language-protocol; specification: https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/ (announcement checked by search 07DEC2026, with the Red Hat press release and the VS Code blog naming Microsoft, Red Hat and Codenvy at DevNation).
- Apple, WWDC 2019 session 233 (SwiftUI previews): https://developer.apple.com/videos/play/wwdc2019/233 (search only).
- Zed: https://zed.dev/blog/zed-is-now-open-source (checked by search 07DEC2026: dated 24JAN2024; editor GPL, server components AGPL, GPUI Apache 2.0; https://zed.dev/software-overview lists GPL v3 for most of the source).
- Emacs and vi dates: https://en.wikipedia.org/wiki/EMACS and https://en.wikipedia.org/wiki/Vi_(text_editor) (secondary; sources conflict).
- Replit: founded 2016 by Amjad Masad, Faris Masad and Haya Odeh, Y Combinator Winter 2018, per https://en.wikipedia.org/wiki/Replit (secondary, checked by search 07DEC2026).
- In the repo: docs/DECISIONS.md decisions 54, 63, 86, 92; docs/rounds/31-editor-redesign.md; notes/syntax-highlighting-experiments.html; notes/ui-goals.html; 2/editor/editor.sp; 2/host/tab.js (`colouring`, `spotOf`); 2/host/tab.css.
