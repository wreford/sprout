# Chapter 1: Chat as an interface to apps

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A chat box is the oldest interface most people still use every day: you type a line, someone or something answers. For about fifteen years programmers have been putting software behind that box. Instead of opening a deployment tool, you type a command in the room where the team is already talking, and a bot runs it, and everyone in the room sees what was asked and what happened. That practice has a name, ChatOps. The same idea sits under Slack slash commands, Microsoft Teams bots, and the assistants that sit in front of tools and answer questions in plain language.

For a construction project the appeal is plain. Field people already report by text message. A superintendent will send a photo and a sentence long before opening a form. If the chat box could raise the request for information (RFI), or ask which ones are late, there would be one habit instead of two.

The cost is also plain, and it is what this chapter is mostly about. A chat box has no menu. You cannot see what it can do, you cannot tell who is acting when a bot does something, and a typo can run a command. Good chat interfaces solve three problems: finding the commands, confirming before anything changes, and showing who acted.

## 2. Where it came from

IRC (Internet Relay Chat) is the ancestor: a text protocol for group chat written by Jarkko Oikarinen at the University of Oulu in summer 1988 (checked by search 07DEC2026 at https://daniel.haxx.se/irchistory.html). Early IRC rooms already had bots, small programs that sat in a channel and answered lines that began with a mark such as an exclamation point or a word. Slash commands in chat clients (typing `/join` to enter a room) come from the same tradition.

GitHub wrote Hubot to automate its own company chat room and published a post introducing it; the post is dated 18MAR2011 in its address (github.blog/2011-03-18-say-hello-to-hubot). Hubot is a framework for writing a bot whose scripts listen for phrases in the room and act: deploy an application, show a graph, restart a service. GitHub, and its engineer Jesse Newland in particular, is credited with coining the word ChatOps for working this way (secondary sources only). Hubot began as GitHub's Campfire bot, with an IRC adapter added later.

Slack added slash commands as a documented feature of its apps. As its documentation describes it (read on 07DEC2026 through search results; Slack's own site was not reachable from our session), a person types a command such as `/remind`, Slack sends the app a request, and the app must acknowledge within three seconds or the person sees an error; for longer work the app answers later through a `response_url` the request carries, up to five times in thirty minutes.

Microsoft Teams has bots as one kind of app. As Microsoft's documentation describes it (read on 07DEC2026), a bot can talk in natural language, and a message extension that supports search commands can also be called by Microsoft 365 Copilot as a skill it runs for the person. Parts of that documentation were marked preview when we read it, so treat the status as changeable.

## 3. How it works

The pattern has three pieces.

1. **A trigger.** A leading mark tells the system that this line is a command and not talk: a slash, an exclamation mark, a bot's name.
2. **A handler.** A program that parses the line, does the work, and answers in the room.
3. **An answer in the room.** The reply is part of the conversation, so the next person sees it.

A small example in the Hubot style:

```
sam:   /deploy staging
bot:   Deploying build 412 to staging, requested by sam...
bot:   Done. Staging is on build 412.
```

The strength is the third piece. The room is also the log: who asked, when, and what came back. The weakness is the first piece. Nothing on screen says that `/deploy` exists, or what else is there.

Assistants as a front end add a fourth piece: the person writes a sentence, a language model turns it into a command or a query, and the tool runs it. This is where the question of who is acting gets sharp, because a person asked, a model chose the command, and a tool carried it out. Chapter 12 returns to that.

### Three design lessons

**Discoverability.** People forget commands. Good systems offer completion as you type, show a list when you type the mark, and print help that includes a working example. Slack and Teams both show a menu of the app's commands after the slash.

**Confirmation.** A command that changes something should show its effect first, or be easy to undo. A read (`/status`) needs no confirmation; a write (`/close rfi-004`) deserves one.

**Who is acting.** The room should show the person, not only the bot. A bot that acts under its own identity hides who asked. A bot that acts under the asker's identity keeps the trail honest.

## 4. What it got right, and where it falls short

**Right.** The conversation is the record. A team can read what happened in order. Slash commands are fast for people who know them, and they are scriptable: Hubot and Slack apps are programs, so anything a program can do can be put behind a line. ChatOps also moves knowledge: a newcomer watching the room sees how the deploy is done.

**Short.** There is no menu, so a command that is not remembered is a command that is not used. Parsing free text is brittle: a mistyped word may run the wrong thing, or nothing, with an unhelpful error. Rooms scroll, so an old answer is hard to find and a long list of results is awkward to read. Bots often act under one shared account, so the log says the bot did it. And chat tools reward constant checking, with unread counts and presence dots; we chose not to take those (see the ui-goals note, 06DEC2026, which lists unread counts that turn into pressure and a presence dot among the things left behind).

## 5. What TaskIAP took, changed or left alone

PULSE is the chat in TaskIAP. The owner asked, on 06DEC2026, that PULSE be a first-class interface to all the apps, in the words of docs/rounds/17-pulse-revision-1.md. We took the pattern and changed several things.

**One box, three marks (decision 67, 04DEC2026).** Plain text is talk to people, and `@name` mentions someone. A line starting with `/` is a command. A line starting with `?` asks the assistant. A leading mark keeps a message from running by accident. This is the same trigger idea as Slack and Hubot, with the question mark added for the assistant.

**Commands are found from the apps, not listed (decision 85, 06DEC2026).** This is the part we think is ours in combination, and it answers the discoverability lesson. An app is a page (`2/apps/rfi.sp`) that draws buttons and text boxes. PULSE runs the app's page, draws it, and reads what a person could press or type with the view word `controls`; a button that is not a choice is an action, and the boxes drawn before it are what it needs. So `/rfi rfi-004 answer "Use a platform lift"` sends the RFI app's own update the very event its own Answer button sends. The round's reflection says it directly: an app's page is already a full description of what it can do, so one model with many interfaces costs a walk over the view, not a protocol. A new app's actions appear in the chat with no work. The same finder was moved to the shared view words (`commands`, `act` in `2/host/view.sp`) when TODAY, the feed of chapter 4, needed it the second time (decision 89). We want to be careful about novelty: deriving a command line from a user interface is not a new idea in general, and we did not survey who else does it. What we can say is what the repo does.

**Completion and help.** Typing `/` offers the apps, then each app's commands with what they need. The hints for `/`, `?` and `@` sit in a menu above the box (round 24). The ui-goals note (06DEC2026) admits a gap: typing `/rfi` showed a full-width button for each person or role an RFI could go to, which would not end on a real job; the goal is one command with a choice that narrows as you type.

**Confirmation.** In PULSE the assistant does not write records. A `?` answer that proposes a change shows the command and two buttons, Apply and Dismiss, and the proposal is settled by a later message (decision 85, point 2). Apply runs the command as the person. In 1.0, the command line of decision 54 works the same way: a write does not write, it becomes a proposal with its before and after.

**Who is acting.** Messages are records of kind `messages`, only ever added, with who and when (decision 85). A command run from PULSE goes through the app's update and the loop, so the change log names the person. Decision 59 adds that if a person delegates to an assistant, the change is marked with the grant. The trail is the thread.

**Answers that say what they are.** With no model connected, `?` answers by plain rules, and says so. After the 07DEC2026 smells audit the wording changed from describing the mechanism to saying what it means for the person: the assistant cannot answer that yet (docs/rounds, 2/log.html, 07DEC2026). Chapter 10 covers that.

**Conversational reports (decision 85, point 5).** A report is one small value, `[kind, where, columns, sort, group, detail]`. Follow-ups such as `? less detail`, `? add DOB` or `? show Stephens too` each make a changed copy and keep it in a new message whose `base` is the last, so Back works and every step stays in the thread. A personal column such as date of birth shows only to a role that may see it, and the card says why otherwise.

**Left alone.** Photo and place attach to a message, and 1.0's PULSE has more field capture (ten report types, markup on photos, an outbox with messages waiting when offline). 2.0's PULSE does not yet have those; round 17 lists them under what 1.0 still does better. We also have not joined a language model to PULSE in 2.0; 1.0's path (`workspace/ai.js`) runs in CORE's tab. We did not build Slack or Teams integrations; the design does not depend on them.

**Left behind on purpose.** Unread pressure, presence and the endless channel (notes/ui-goals.html). A New line marks the first unseen message and a pill jumps to it, but nobody's activity is on display.

## 6. Exercises

1. **Explain.** In your own words, why does a command typed in a chat room that runs the app's own event keep the app's rules? What would be lost if a command wrote records directly (see decision 85, Alternatives)?
2. **Try.** Open 2/apps/app.html?name=pulse on a served copy of the repo. Type `/` and note which apps and commands are offered. Then open the RFI app and compare its buttons with the commands. Find one button that is missing from the chat and say why.
3. **Argue.** A shared bot account makes the log say the bot did it. A bot that acts as the asker makes a stolen session more dangerous. Which would you choose for a construction project, and what record would you want kept either way?

## 7. Sources

Primary or near-primary first. Items marked (search only) were identified through a search result and the page itself was not opened.

- GitHub, Say Hello to Hubot (2011): https://github.blog/2011-03-18-say-hello-to-hubot/ (checked by search 07DEC2026; dated 18MAR2011).
- Slack, Handling user interaction (slash commands, three seconds, response_url): https://docs.slack.dev/interactivity/handling-user-interaction (checked by search 07DEC2026: three seconds to acknowledge, five responses in thirty minutes).
- Microsoft, Teams message extensions and Copilot extensibility: https://learn.microsoft.com/microsoft-365-copilot/extensibility/overview-message-extension-bot (search only).
- Hubot project: https://github.com/hubotio/hubot (search only).
- IRC history: https://daniel.haxx.se/irchistory.html (checked by search 07DEC2026).
- In the repo: docs/DECISIONS.md numbers 54, 59, 67, 69, 85, 89; docs/rounds/17-pulse-revision-1.md; docs/rounds/24-pulse-revision-2-chat.md; 2/apps/pulse.sp; 2/host/view.sp (`controls`, `commands`, `act`); notes/ui-goals.html.
