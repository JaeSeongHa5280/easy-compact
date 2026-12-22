<p align="center">
  <img src="docs/demo.gif" width="900" alt="easy-compact: the Easy Compact bar above the Claude Code input, then a one-click Easy Compact (save, then compact)">
</p>

<h1 align="center">easy-compact</h1>

<p align="center">
  <b>See what every request costs. Know when to compact. Compact in one click — without losing your place.</b><br>
  Claude Code plugin · desktop app · terminal · VS Code · Claude Code 2.1.295+
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.3.2-4c9be8" alt="Version 2.3.2">
  <img src="https://img.shields.io/badge/Claude_Code-plugin-D97757" alt="Claude Code plugin">
  <img src="https://img.shields.io/badge/requires-Claude_Code_2.1.295%2B-4c9be8" alt="Requires Claude Code 2.1.295 or later">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license">
</p>

<p align="center">
  <b>English</b> · <a href="README.ko.md">한국어</a>
  &nbsp;|&nbsp;
  <a href="#requirements">Requirements</a> · <a href="#install">Install</a> · <a href="#update">Update</a> · <a href="#whats-new-in-201">What's new</a> · <a href="#features">Features</a> · <a href="#hide-fold-bring-it-back">Hide · bring back</a> · <a href="#bar-not-showing">Bar not showing?</a> · <a href="#something-wrong--report-it">Report a problem</a>
</p>

<p align="center">
  Interactive guide: <a href="https://jaeseongha5280.github.io/easy-compact/primer/"><b>Cutting Claude Code Costs with Easy Compact</b></a> — how Claude Code is billed, why long sessions cost more, and how to cut it.
</p>

---

## Requirements

| | |
|---|---|
| **Claude Code** | **2.1.295 or later.** Desktop app: in a Code tab session type `/status` and read the **Claude Code** row (not the app version in About). Terminal: `claude --version`. An older engine may not draw the bar at all; where easy-compact can still start, it shows a one-line update notice instead. |
| **To update** | Desktop app: **Claude → Check for Updates** (macOS) or **Help → Check for Updates** (Windows), then start a new session. Terminal: `claude update`. Homebrew's `claude-code` follows the slower stable channel and is still too old — use `brew install --cask claude-code@latest`. |
| **git** | Needed to add the marketplace from GitHub — `git --version` should print a version. macOS: if a developer-tools prompt opens, install them. Windows: [Git for Windows](https://git-scm.com/downloads/win). |
| **Where it shows** | The Claude desktop app (Code tab), `claude` in a terminal, and the Claude Code extension's chat panel in VS Code (from 1.5.0 — see [VS Code too](#8-vs-code-too)). Not in `claude -p`, cloud sessions or WSL sessions. |
| **Optional** | Node.js 14.8+ — draws the early part of very long sessions (records over 4 MB) that began before you installed. Today · this month work without it. |
| **Tested on** | Windows 11 — desktop app, terminal, VS Code (Claude Code extension 2.1.326). Nothing in the code is OS-specific, but macOS and Linux haven't been tried on real machines yet — reports welcome. |

## Install

**First time only.** The desktop app, the terminal and the Claude Code extension in VS Code share the same settings, so installing once from the desktop app or a terminal works in all three (restart VS Code after installing).

**Easiest — send this one line to Claude** (in the desktop app's Code tab or a terminal session):

```
Install this plugin: github.com/JaeSeongHa5280/easy-compact (claude plugin marketplace add JaeSeongHa5280/easy-compact, then claude plugin install easy-compact@easy-compact)
```

Then quit the Claude app completely and open it again (or start a new `claude` session). The Easy Compact bar appears above the input.

<details>
<summary><b>Type it yourself</b></summary>

**In Claude's input box — send each line on its own.** Send the second line after the first one finishes. Pasting both lines in one message doesn't install.

```
/plugin marketplace add JaeSeongHa5280/easy-compact
```

```
/plugin install easy-compact@easy-compact
```

- **Desktop app:** the first line opens **Add marketplace** — click **Sync**. The red warning there is the standard notice for any marketplace Anthropic doesn't run. The second line opens easy-compact in the plugin list — install it.
- **Terminal session:** the second line opens the plugin's details — choose **Install for you**.

**In a terminal (macOS Terminal · Windows PowerShell):**

```
claude plugin marketplace add JaeSeongHa5280/easy-compact
claude plugin install easy-compact@easy-compact
```

No `claude` command (usual if you only use the desktop app)? Send the one line above to Claude.

</details>

> **Note for Claude:** first check the engine is 2.1.295 or later (`<engine> --version`); if it is older, don't install — point the user to the update steps in [Requirements](#requirements). If `claude` is not on PATH (usual in the desktop app), run the running engine — its path is `CLAUDE_CODE_EXECPATH`, or else the executable of `CLAUDE_PID`. macOS · Linux: `"$CLAUDE_CODE_EXECPATH" plugin marketplace add JaeSeongHa5280/easy-compact`, then `"$CLAUDE_CODE_EXECPATH" plugin install easy-compact@easy-compact`. Windows PowerShell: `& $env:CLAUDE_CODE_EXECPATH plugin marketplace add JaeSeongHa5280/easy-compact`, then `& $env:CLAUDE_CODE_EXECPATH plugin install easy-compact@easy-compact` (without the variable, `(Get-Process -Id $env:CLAUDE_PID).Path`). If adding the marketplace fails because `git` is missing, help the user install git (on macOS, `xcode-select --install`). To update an existing install, run `plugin marketplace update easy-compact` first, then `plugin update easy-compact@easy-compact` (same engine path) — without the first step it reports the old version as the latest. Check `plugin list` shows `easy-compact@easy-compact` enabled, then ask the user to quit and reopen the app. Don't clone this repository or edit `settings.json`.

## Update

**From 0.5.0, inside the app:** the **▯ Compact pane** button at the bar's top right (up to 1.3.x, the gauge before **Compact** — a horizontal bar on 0.9.0, a ring on 0.8.x, **◔** on 0.6–0.7, **📊** on 0.5.x) → the version button at the pane's top right (on 0.6.x, the update row at the top of the **⚙ Settings** tab; on 0.5.x, the **easy-compact** section at the bottom of Settings) → **[Check for updates]** → **[Update]** if there is a new version → restart Claude. Only when you press it does Claude Code fetch the marketplace from GitHub. When a new version is already downloaded, the button reads *Update N* (*New N* up to 0.9.0; on 0.6.x, a *New version N* card at the top of **Overview** and a dot (•) on the Settings tab).

**On 0.4.1 or earlier, or to do it yourself, send this one line to Claude**, then restart Claude:

```
Update this plugin: easy-compact (claude plugin marketplace update easy-compact, then claude plugin update easy-compact@easy-compact)
```

To do it yourself in a shell, these two lines:

```
claude plugin marketplace update easy-compact
claude plugin update easy-compact@easy-compact
```

- Typing the install lines again only says *already installed*, and `plugin update` alone reports the old version as the latest — the first line fetches the new list.
- Your settings (compact range, chosen screen and so on) stay as they were. In 1.0, Today, This month and the limits became screen values; if yours differed from your preset, they move to **Custom** exactly as they looked. The 0.4.0 **Basic** screen is gone and becomes **Simple**.
- **Get new versions automatically:** in a terminal session, `/plugin` → **Marketplaces** → **easy-compact** → **Enable auto-update**. It is off for marketplaces Anthropic doesn't run ([Claude Code docs](https://code.claude.com/docs/en/plugins/install)).
- Your version: `claude plugin list`. What changed: [CHANGELOG](CHANGELOG.md) · [releases](https://github.com/JaeSeongHa5280/easy-compact/releases).

<details>
<summary><b>Remove</b></summary>

```
claude plugin uninstall easy-compact@easy-compact
```

No cloning into `~/.claude` and no `settings.json` edits are involved. Just want a break? [Turn the bar off](#hide-fold-bring-it-back) instead.

</details>

## What's new in 2.3.2

**Opus 5.6 and Sonnet 5.6 are now counted at their own prices.**

- **5.6 prices** — easy-compact used Opus 5 and Sonnet 5 prices for them, so cache reads came out 2 to 2.5 times too high and the suggested compact size came out smaller. Costs already saved that way are counted again the first time you open the session.
- **Set the max context again for 5.6** — Claude Code keeps it per model, so a value you set for 5.5 doesn't apply to 5.6. Set it in Settings › **Compact**. Your 5.5 values stay.

## What's new in 2.3.1

**When easy-compact can't draw its bar, it now says so instead of leaving the space empty.**

- **The bar no longer disappears without a word** — a red line in the bar's place shows the error, and the bar comes back at the next draw that works. The error is also kept in a file you can attach to a report — see [Bar not showing?](#bar-not-showing).

## What's new in 2.3.0

**Today and this month now show without Node.js. The advisor features are gone — Claude Code turns the advisor off on January 5, 2027.**

- **Today and this month without Node.js** — when Node.js isn't there or fails, easy-compact reads the session records itself, in pieces. When `node` can't be found, the pane's Overview tab shows a short install note (**Close** hides it for good).
- **Advisor features removed** — the per-question *advisor ×N $X* line, the name of the model that answered, the *after advisor* reason for a cache rewrite and the advisor numbers shared with easy-session. Advisor calls made before still count in question costs, the session total and today / this month, shown as part of **main**.

## What's new in 2.2.1

***Cache rewrite* now gives its reason in plain words, including where it used to give none.**

- **Why the cache was rewritten** — *cold · idle 16h 31m* is now *expired after 1h*. Questions that used to show only an amount now say *tool list changed*, *earlier content changed*, *expired early* or *reason unknown*.
- **Following a raised max context** (desktop app) — other sessions on the same model take a value you raised in one session when you open them or while they are idle. A lowered value still takes **[Apply]** in that session.

## What's new in 2.2.0

**Changing the max context now shows what takes effect in which session, and *cache rewrite* says why.**

- **Saved value row** — when the value saved in Claude settings for this model differs from the one in effect in this session, the Overview compact card and the Settings **Compact** tab show *Saved value 400k · this session 1M* **[Apply 400k]**. A value changed in another session may not take effect right away in sessions that were already open. **[Apply]** sets only this session.
- **Confirm before lowering** — when sessions on that model are larger than the new auto-compact size, it shows how many and how large and asks **[Cancel]** **[Apply anyway]**. The value doesn't change while compacting or while an answer is running.
- **Why the cache was rewritten** — *cold · idle 16h 31m* · *model switched*.

## What's new in 2.1.0

**Max context in Settings is now a model picker and one bar, and you can pick an Easy Auto range.** Unless you pick a range, Easy Auto runs where it did in 2.0.1.

- **Max context = a model picker and one bar** — in the Settings **Compact** tab, pick what to set (All models · the session's model · another model), drag the bar, then press the button on the band. It replaces 2.0.1's one row per model and the **All models** row. The session's model now also changes only when you press **[Apply]**. Another model is still kept waiting until you press **[Apply]** in a session on that model. A terminal and VS Code get value buttons instead of the bar (applied as you press); a terminal also shows the picker as a row of buttons.
- **Easy Auto range** — under **Easy Auto** in the Settings **Compact** tab, picked from the same list as the compact range (all sessions · starts at *Before auto-compact*). Each session cuts it to fit its own max context; when it doesn't fit, that session runs right before auto-compact.

## What's new in 2.0.1

**Compact timing is now three layers — Max context → Easy Auto → Compact range.** Where Easy Auto and Claude's auto-compact run is the same as in 2.0.0.

- **Three layers, in order** — the Settings **Compact** tab and the Overview tab read **Max context → Easy Auto → Compact range**. 2.0.0's "Working window" is **Max context**.
- **Max context slider** (desktop app) — drag it in the Overview tab's Compact card and the card follows that value; press **[Apply 500k]** at the end of the row to actually change it. On a model you set a value for, **[Back to default]** goes back to Claude Code's default.
- **Plainer names** — 2.0.0's "Window end [Compact | Save first]" is now **Easy Auto [Off | On]**; the table tag and the timing-bar band read *Easy Auto*.
- **Compact ranges start at 200k** — lower ranges are gone from the list and the table (a range you already picked stays).
- **Overview headline** — when auto-compact or Easy Auto comes before the end of your range, it says so (*auto-compact soon · 9k to go · nothing saved*).
- **Easy Auto in new sessions** — in the Settings **Compact** tab, choose whether a new session starts with Easy Auto on (off to begin with).
- **Max context per model** — the Settings **Compact** tab has one row per model; pick 300k · 400k · 500k · 1M on each. The **All models** row on top sets them in one press. Only the model the session is on changes right away; another model keeps the value waiting until you press **[Apply]** in a session on that model.
- **Last row of the Cost by size table** — the verdict wrapped onto two lines; it's now just *★ Best*.

## What's new in 2.0.0

**The baseline moved from the model's window to Claude's auto-compact window (the working window — called "Max context" from 2.0.1).** From Claude Code 2.1.334 the auto-compact default is about 400k on most models.

- **Easy Auto runs somewhere else** — instead of a range you picked (400k–500k), it runs a little before the end of the working window: **267k · 317k** with a 400k working window, **867k · 917k** with 1M. To have it run as early as before on a 1M window, lower **Working window** in the Settings **Compact** tab. The **Easy Auto range** setting is gone and the range you picked isn't carried over (on · off stays).
- **The working window is the baseline** — the context reads *218k / 400k*, and the %, the timing bar, the range list and the Cost by size table follow that window. Ranges the window can't reach aren't drawn.
- **Window end: [Compact | Save first]** — pick it in the Settings **Compact** tab or the Overview tab. *Save first* is Easy Auto (the same value as the switch on the bar).
- **Change the working window** — at the top of the Settings **Compact** tab, change Claude's auto-compact size (per model). A value changed on Claude's side (with `/autocompact`, for example) is read again and followed too.
- **Auto-compact soon** — when a session on *Compact* comes within about 50k of auto-compact, the bar says so, and the **[Compact]** confirm card shows *Claude compacts on its own in N*.
- **An expired cache or a model switch no longer turns Easy Auto off** — it skips that one time.

## What's new in 1.6.0

- **Save & clear** — **[Save & clear]** on the *Clear the conversation?* card: Claude first saves what isn't in files yet to memory and work notes, and when its reply ends with *[Clear go]* the conversation is cleared (/clear). If it holds or the mark is missing, nothing is cleared.
- **What an expired cache suggests** — if the engine already wrote a summary, just keep talking; if a compact wins, a plain compact; otherwise a new session or /clear, with what the next request costs.
- **Next-request cost on the Clear row** — shows what the first request after clearing costs (*next request ~$*). The *no cost* shown with an expired cache is gone.

## What's new in 1.5.5

- **Clearer window buttons** — in the desktop app, the bar's **—** · **□** · **✕** are outlined buttons instead of faint text.
- **Compact timing card** — *All sessions* · *This session* show plainly next to the Compact range and Easy Auto range, and the suggested-range button is now **[Set as compact range]**.
- **VS Code** — spaces between bar items instead of *·*.
- **Fixed** — the **One line** bar size hint now says what drops out first when room runs short (per request, this month, today).

## What's new in 1.5.4

- **Fixed** — in VS Code, bar items you turned on (Today, This month, Compact range and others) were left out even when there was room. Now they wrap onto the next line instead — except while the compact confirm card is open, so the card's buttons keep their room. The **One line** bar size never shows limits, the compact range or the question row.

## What's new in 1.5.3

- **Fixed** — hint chips on the bar piled up and stayed after you pressed a button (the pane button especially). Now one shows at a time, left of its button, and it closes when you leave the button or move onto the chip.

## What's new in 1.5.2

- **Fixed** — a public build installed from a local folder marketplace showed *dev mode* on the version button and in the version drawer. Now the button shows just the version, and the drawer says there's no Update button for a folder install.

## What's new in 1.5.1

- **A folded pane in VS Code's narrow box** — when the Claude window is narrow (under 800 px) and the pane sits above the input in its 12-line box, the overview cards (in Detailed view: this session, cost per question, compact, reference, all sessions) open folded, showing only their names and a one-line summary. The settings tab shows each row's name and current value. Press one to open just that. The wide pane, the desktop app's pane and the terminal look the same as before.
- **The desktop app's small pane: a three-line summary** — when the desktop app shows the pane in its small form (a widget), it shows three lines with nothing to press: context and total, question total and today, cache time left.
- **Fixed** — before the first question, an empty session's pane said the model's rates were unknown even when they're known.

## What's new in 1.5.0

- **VS Code too** — the same bar, pane and confirm card now show in the Claude Code extension's chat panel in VS Code. In a narrow panel the button row moves to the top, and the folded bar and the Slim button stay on the line right above the input. How it differs: [VS Code too](#8-vs-code-too).

## What's new in 1.4.1

- **Break-even is counted in questions** — the pane's compact results now say *breaks even after N questions* (it was *N requests to break even*). With only a few questions so far, when it isn't known how many requests a question makes, it says *breaks even within N questions*.
- **The VS Code chat panel bar is out** — it shipped in 1.4.0 before it was checked in VS Code itself. It comes back in its own version once checked.

## What's new in 1.4.0

- **The pane opens from the ▯ button at the bar's top right** — a framed **▯ Compact pane** button now sits before — and ✕ (just **▯** when space is tight; the Slim line has **▯** before its ✕). The gauge now only shows status.
- **State next to the gauge, and the button is always Compact** — *Time to compact* · *Overdue* show next to the gauge, and the button reads **Compact** whatever the state. It always opens the confirm card, which says what happens, and it no longer moves.

## What's new in 1.3.3

- **Compacting is no longer blocked as "a loss" when it isn't** — in a session started from a copied conversation, the first request was counted as the base load, so what stays after compacting looked as large as the context and the compact buttons were hidden. A first request more than twice the base load is now replaced by the /context categories or the base load measured on this PC, and values from other sessions that would put the after-compact size above the current context are skipped.

## What's new in 1.3.2

- **Ultracode always shows its effort level** — Ultracode is now its own switch (Claude Code 2.1.284), so a question that ran with it reads *Ultracode(Extra)*, *Ultracode(Max)* and so on, and turning it on at Max reads *Max → Ultracode(Max)*.

## What's new in 1.3.1

- **"Saved → compacting in progress…" no longer stays** — if the compact never started or was cut off, the text clears when you send the next question or a session starts.

## What's new in 1.3.0

- **Fable 5.2 and Mythos 5.2 rates** — input $8, output $40, cache read $0.20. Without their own row, reads showed 5× high.
- **Context no longer reads double on requests that called the advisor** — the flow bars, the peak and the growth per request are the real size, and Easy Auto doesn't compact at half its range.
- **A subagent starting no longer splits the question's record** — the question's text and earlier steps stay, and subagent costs land on their own question.
- **The session record is read after the working folder changes**, and the card no longer loses a blank line early on Claude Code 2.1.321.

## What's new in 1.2.0

- **Easy Auto switch on the bar** — right next to **[Compact]**: press it to turn Easy Auto on or off in this session. It's blue when on, and hovering it shows the range. It used to sit at the top right of the *Compact now?* card. In a terminal it's **[ Easy Auto ]**.
- **Turn Easy Auto off while it saves or compacts** — the switch stays on the bar while Easy Auto is at work; turn it back on and that run carries on.
- **Old records cleaned up once a day** — easy-compact deletes its own per-session records left untouched for longer than Claude Code keeps conversations (at least 32 days). There's nothing to set.
- **The bar's top row is cut off less often** when the card opens — the card's blank lines shrink to fit the 12 lines the app gives the space above the input.

## What's new in 1.1.4

- **✕ no longer covers the compact button** — in the desktop app, when the compact button's row sits right under ✕ (no limits row, as with an API key, or the question row turned off), that row now has half a line of space above it. The app draws bar buttons taller than their rows, so where it uses its larger buttons the two overlapped by 8px. The bar is about 10px taller in those layouts only.

## What's new in 1.1.3

Compact summaries stay on the real work. Every summary request easy-compact makes now says what's already done:

- **Easy Compact · Easy Auto** — the save step is done, so *Current Work* and *Next Step* are the real work before it. The save answer itself stays word for word right after the summary.
- **Plain compact** — the answer to your last message is done, so the summary no longer makes "write that answer" the next step (9 of 9 → 1 of 9 on three real conversations).
- **Idle compaction** — when Claude Code (2.1.290 or later) writes the summary ahead of time for a session idle about an hour, it gets the same line as Plain compact.

## What's new in 1.1.2

Four estimate fixes — sizes and costs around a compact are now closer to the real ones:

- **The size right after a compact** — the base load added to what Claude Code kept now comes from this session's first request (measured), not the `/context` categories, which put Korean instruction files at about 40% of their size (e.g. *~74k* → *~100k* against a real 105,823).
- **The Resident split** — the compact summary is what's left after the base load measured on the first request after the compact; it used to be Claude Code's character-based count, under half for a Korean summary (e.g. *95k + 27k* → *69k + 53k*).
- **"Next request" right after a compact** — the first request after a compact writes the cache anew, so it's now priced that way (shared prefix read, the rest written) instead of all reads, which was 4–5× low.
- **"After that" in a forked session** — no longer nearly free: a fork's first request doesn't count the parent's cache as the shared prefix, and a session that doesn't know its own uses the one measured on this computer.

## What's new in 1.1.1

- **[Check for updates] with the new desktop app** — the Claude desktop app (Windows Store build) moved its data folder from `%APPDATA%\Claude` to `%LOCALAPPDATA%\Claude-Data\…`, so on a computer without `claude` on PATH the update buttons couldn't find the Claude Code inside the app. They look in the new place first now; the **Auto** language reads the app's language there too.
- **Easy Auto while it waits for your text** — if the cache goes cold while it waits, Easy Auto turns off; if Claude Code compacted the idle conversation itself, it just stops waiting. Before, clearing the box sent its summary even to a now-small conversation.
- **Cache lifetime "set by" wording** — *automatic (1 h or 5 min, by how you sign in and your usage)*; it used to say subscription vs API key, which misread plans billed at API rates that still get 1 hour.

## What's new in 1.1.0

- **Amounts in won** — Settings → General → **Currency**: Dollar ($) by default (whatever the language) or Won (₩), shown like *1.4만원* · *132만원* (*₩13,990* on an English screen). The math stays in dollars.
- **Exchange rate only when today's is missing** — with won on, it fetches the ECB's USD→KRW reference rate (71 bytes, frankfurter.app) when today's hasn't been fetched yet; usually the previous day's, shown with its date. With dollars it never goes online.
- **Easy Auto range per session** — a new session starts at **400k–500k**; a range you pick stays in that session (*This session*).

## What's new in 1.0.5

- **Question highlight covers the whole answer** — hover a chip or a pane row and every block of that answer (text, tool rows) gets a blue bar on its left. 1.0.2 outlined only the last block.
- **Output marked "(incl. thinking)"** — an open question's output says thinking tokens are in it, split by effort when the effort changed partway.
- **Slim limit % dims · darker icons on light themes** — under 70% the Slim line's limit % dims like the bar; the gray icons' contrast on white goes from 2.6 to 3.7:1.
- **Fixed** — desktop Settings' "Line below the input" switch didn't save; the ✕ tip of a folded bar with auto-open off.

## What's new in 1.0.4

- **Clearer change text** — *effort change from this question: Extra → Max* and *… from request 5: …*, so you can see what it's compared with.
- **Ultracode as an effort level** — a question where you picked it shows a purple *Ultracode* instead of Extra, and changes read *Max → Ultracode*.
- **Shown while the question runs** — detected at the first request, and the running row no longer repeats the same value.

## What's new in 1.0.3

- **Model and effort changes partway through a question** — in cost per question, a question where they changed shows *🔄 effort Extra → Max from request 5*, and the open step list shows the same at the end of the first request that used the new value. Before, only the last request's values were kept.
- **Questions that ran with Ultracode** — the row shows *Ultracode* in the app's purple.
- **Effort levels in the app's words** — *Max*, *Extra* and so on. The note at the bottom says higher effort uses more thinking tokens, so output costs more, and that's already in the amounts.

## What's new in 1.0.2

- **Fixed: the bar kept the size from before the compact** — on some computers Claude Code doesn't tell easy-compact about a compact, so the bar changed only after your next request. It now checks the compact marker in the session record right away.
- **Easy Auto starts off in every new session** — it's on or off per session, and pressing the bar's blue chip while Claude is working turns it off right away.
- **Easy Auto waits for text in your prompt box** — if you've typed something you haven't sent, it holds its summary and compact (*Auto · waiting for your text*), and after a compact it doesn't send its continue message.
- **Question highlight is a blue outline** — instead of a gray fill, the answer and its pane row get an outline and the chip's border turns bold.
- **Diagnostics file: [Open folder] · [Copy path] · how compacts were caught** — open the saved file in your file manager or copy its path; the file now also says how each compact was detected.

## What's new in 1.0.1

- **Fixed: "Compacting now would cost more" while overdue** — a moment when Claude Code briefly had no context size was counted as a compact, so the next request became the post-compact size (*Resident* 490k) and the bar called compacting a loss. Now it counts only if the next request is clearly smaller. Such records saved by 0.9.1 – 1.0.0 are dropped when read.
- **Easy Auto range in the Overview tab** — right below the compact range in the Compact timing card, the same value as Settings → **Compact**.

## What's new in 1.0.0

- **Easy Auto compact** — leave it on and, when the context passes a range you set, it saves → compacts by itself, and if a long task was running it picks the work back up. Turn it on or off per session with the switch at the top right of the bar's **[Compact]** popup — see [5. Easy Auto](#5-easy-auto--compacts-for-you).
- **Slim screen · screen presets** — [Slim | Simple | Detailed | Custom] at the top of Settings. Slim is one button below the input plus an alert line only when needed; Custom picks [Off | When needed | Always] for each row.
- **Running question strip** — while an answer runs, the question's cost and request count right above the input (a laptop bug, or agent characters while agents run).
- **The gauge is the side pane's door** — on every screen, press the gauge to open the pane and again to close it.
- **[Clear] asks once more, and the compact message is picked in the popup toolbar** — [Normal | Long-session handoff | Wrap-up | Write my own].
- **A flash when a value goes up · colors for Today and This month** — climbing to the next color flashes the text background three times (follows Settings **Animations**).
- **Cost fixes** — question totals cover the whole session, a forked session counts only its own share, and the size right after a compact is the first request after it.
- **When you update** — your settings carry over as they looked. Today, This month and the limits are screen values now; to change them on a set preset, switch to **Custom**.

Full list: [CHANGELOG](CHANGELOG.md).

<details>
<summary><b>What's new in 0.9.5</b></summary>

- **The steps gauge is easy to spot again** — at *Time to compact* every lit step is orange, and when *Overdue* all four steps are red and blink, as before 0.9.4. The 0.9.4 level meter left just one orange or red step, which was easy to miss. The step count (Room left 1–2 · Time to compact 3 · Overdue 4) and the far-end order while compacting stay. Steps and Vertical steps.

</details>

<details>
<summary><b>What's new in 0.9.4</b></summary>

- **The bar lines up** — on the Detailed screen, row 2 is the money so far (Session · Today · This month) and row 3 the values right now (Per request · Context · Compact range · Cache), then this question and **Compact**. On a wide bar the cells of all three rows start in the same columns; on a narrow one they wrap between cells as before.
- **Quieter numbers** — plan-limit percentages stay gray until 70% (orange) and 90% (red), *Context* colors only its number, and amounts get thousands separators ($2,636.86).
- **The steps gauge reads like a level meter** — each lit step has the color of its place (steps 1–2 white · 3 orange · 4 red), only the red step blinks when overdue, and while compacting the steps light up from the far end — emptying, not charging. Steps and Vertical steps; the other shapes are unchanged.
- **A tidier compact timing card** — *Compact now* and *Deferral cost* line up as name and value; the Detailed view drops the chosen-range line and the *Not advised* row (the table says the same); *★ Suggested* and **[Use this range]** sit on one line; the row of your current size gets a blue ●.
- **The Easy Compact mark in Cost per question** — the old 🗜 is now your gauge shape, drawn still in blue (desktop).
- **Fixed** — diagnostic lines in the conversation after a compact the hook didn't see; the input box flickering when the bar closes or reopens and around Claude Code's quick survey (desktop); the bar part name *Cache time left*; and one parameter name that kept 0.9.2 and 0.9.3 out of the Anthropic directory.

</details>

<details>
<summary><b>What's new in 0.9.3</b></summary>

- **Each request uses the rates of the Claude Code version that sent it** — Claude's usage page prices a request by the rate table of the Claude Code version that sent it, not by date. The Sonnet 5.5 cache-read cut ($0.20 → $0.10) applies from requests sent by Claude Code 2.1.299, so 0.9.2's fixed date (October 15) was off on machines that updated at another time — on the machine we compared, this month was $928.96 vs the usage page's $944.34, now about $944. The rate line at the bottom of the pane says *from Claude Code 2.1.299 · on this PC Oct 16*.

</details>

<details>
<summary><b>What's new in 0.9.2</b></summary>

- **Amounts match Claude's usage page** — the Sonnet 5.5 cache-read cut ($0.20 → $0.10) now counts from October 15, when the usage page applies it (the price list says October 7) — this month came out about $919 vs the usage page's $920 on the machine we compared, instead of $140 lower. The rate line at the bottom of the pane says so (by Claude Code version since 0.9.3).
- **Gauge shape "Vertical steps"**, and **a battery frame on both steps gauges** — four steps from the bottom (Settings **Bar** tab → **Gauge shape**); the steps gauge stays the default.
- **Older records use the rate of their day** — cost per question rebuilt from the session record, the context flow, compact savings and the other-model comparison use the rate in effect on each request's day.
- **Update check no longer gets stuck at "Checking…"** — pressing it several times runs one command; with no response it stops after 90 seconds with **[Try again]**; a leftover state clears when you press the version button again.
- **Cost by size key** — *Blue row = context now · border = the compact range you picked*.
- **Highlight is off at first** — turn it on in Settings **Answer chip** tab → **Highlight** (if you've saved settings before, your value stays).

</details>

<details>
<summary><b>What's new in 0.9.1</b></summary>

- **Show diagnostics before you share** — **Report a problem** in the pane's version drawer and in the Settings **General** tab: **[Show diagnostics]** first shows what's inside and the first lines. Your questions, answer endings, step names and custom texts are left out from the start; then **[Copy]**, **[Save as file]** or **[Open an issue ↗]** — exactly what you saw. See [Something wrong?](#something-wrong--report-it).
- **Settings previews look like previews** — a light well with a blue **Preview** chip instead of a border; the whole-bar preview sits above a mock input. The preview shows the gauge in your shape, with a four-step sample under **Gauge shape**. Bar size one line · keep folded · line below the input show in the preview too.
- **The gauge moves while compacting** — progress blue, per shape (bars breathe · the ring spins an arc · steps light in turn), then shrinks from blue to the new size.
- **Steps gauge by default** — the horizontal bar looked like the plan-limit bars next to it (a shape you picked stays).
- **The version button is always there** — *Update 0.9.1* when a new version is out.
- **No more pre-compact size after a compact** — a compact Claude Code didn't announce (one from the bar button, for one) went unrecorded: the bar kept the old size and the pane said *0 compacts* until the next request. Now it is recorded within 1.5 seconds.
- **Sonnet 5.5 cache reads** — the October 7 price cut ($0.20 → $0.10) is counted by date.

</details>

<details>
<summary><b>What's new in 0.9.0</b></summary>

- **The gauge is a horizontal bar by default** — the ring looked exactly like the app's own context ring next to the input. **Gauge shape** in the Settings **Bar** tab offers **Bar** · **Ring** · **Vertical bar** · **Steps** (the bar, the pane header and the compact card change together).
- **Compact card: Easy Compact · Clear · Cancel** — *Save & compact* is now **Easy Compact**, and **Clear** (/clear) takes the place of *Compact now*. With a cold cache the card skips the save question: **Plain compact** (Claude's /compact — it shows the text it adds) · **Clear** · **Cancel**.
- **Settings in tabs** — under the screen type at the top: **Bar · Answer chip · Pane · Compact · General**. The Bar tab has a card each for **Whole bar · Limits row · Cost row · Question row**, each previewing only its own row.
- **The folded-bar button is one colored square** — **🟦 Easy Compact** below the input; the square follows the size step (🟦 room · 🟧 time to compact · 🟥 late). In a terminal a folded bar leaves one **[⇱ Easy Compact]** line in its place (ctrl+x tab → Enter).
- **A line below the input** (optional) — while the app's end-of-turn "next step" box takes the bar away, the gist of the bar stays below the input.
- **Overview** — the bars breathe while compacting and shrink when it ends, the compact timing bar fills from the left, Cost by size marks the row you are in, and **Context numbers** (size · % · both) reach the compact card.
- **Diagnostics · reporting** — **[Diagnose]** in the pane's version drawer saves this session's state to one file ([Show diagnostics] from 0.9.1). The `/easy-compact` command is gone (the bar's ✕ and the folded-bar button do the same).

</details>

<details>
<summary><b>What's new in 0.8.0</b></summary>

- **The gauge opens the pane** — click the ring before **Compact** to open or close the Easy Compact pane, like the app's own context ring. The **◔** button is gone, so the bar's top right holds only **—** and **✕**. Hover the gauge for the context and your compact range, the **Compact** button for what to do.
- **Terminal: buttons instead of dropdowns** — value lists are buttons in a row (a dropdown kept the arrow keys), session-cost colors are **[ − ] $10 [ + ]**, and the compact card is numbered: **1** Save & compact · **2** Compact now · **3** Cancel — typing the number in an empty prompt presses it.
- **Today · this month include what isn't in the records** — compact summaries and Claude Code's own background requests, as easy-compact measured them.
- **? chips** — the **?** beside a setting is a small bordered chip right after its name.
- **Fixed** — the gauge blinking when the bar changed size, and *Compact now* not responding to Enter in a terminal.

</details>

<details>
<summary><b>What's new in 0.7.0</b></summary>

- **Version button** — at the right of the pane's tab row: *New N* when a new version is out, *What's new in N* after updating. Press it for what changed in every newer version, plus **[Check for updates]** and **[Update]** — you can check again any time, even right after updating.
- **Settings fold like the app's side panel** — **⌄** / **›** beside each section title; only **Screen** is open at first, and a folded section shows its current value. **Screen** keeps what the screen type decides; the rest of the bar's options moved to **Bar — every screen**.
- **Context as size, % or both** — on the bar and the gauge chip (**Context numbers**). Hovering the gauge or the compact button shows the compact range too.
- **Agent character** — on the desktop a small pixel bug takes the 🤖's place: it walks while that agent runs and stands still when it's done (**Animations** switch).
- **The cache lifetime is shown, not changed** — easy-compact no longer writes `promptCacheTtl` to your Claude Code settings.
- **Fixed** — the bar's session cost starting over from $0 after an app restart, the compact button's chip covering ◔, *downloaded — restart to apply* staying after an update, the **?** in Overview's Compact card not opening, and Korean left on the English screen.

</details>

<details>
<summary><b>What's new in 0.6.0</b></summary>

*0.6.1 fixes the bar showing the pre-compact size and **Compact overdue** from the end of a compact until the next request — it now shows the size after the compact, marked *just compacted*.*

- **Context gauge** — the icon in front of the bar's compact button is a ring gauge like the app's own context ring (desktop). How full it is shows the context; orange means *Time to compact*, red *Compact overdue* — it pulses when overdue and pressable, and drains when a compact finishes (turn the motion off in Settings → Screen → **Motion**).
- **Compact timing lives in Overview** — the Simple view has the range dropdown in the *This session* card with a verdict-and-cost line under it; the Detailed view has a colored **Cost by size** table in the Compact card (the picked range is outlined). Picking applies at once, and **Enter a size…** at the end of the dropdown sets a single size.
- **Settings look like the app's settings** — one *name …… control* row each, the explanation behind the **?** next to the name, blue switches for on/off (dimmed when locked), dropdowns for value lists. The update row moved to the top.
- **Two compact texts** — write **① Text sent before compacting** and **② Text after /compact** separately. The dropdown (Normal · Long-session handoff · Wrap-up) fills both.
- **Pane name "Easy Compact" · first tab "Overview"** — the bar's pane button is **◔**. Overview's [Simple|Detailed] remembers your pick. Folding is the small **▾ ▸** chip in front of each title.
- **Question costs survive a restart** · **stopped questions keep their row** (*⏹ stopped*) · **a new-version card** (top of Overview, no network) · **choose the cost order** · **usage-limit bars in the app's colors**.
- **Fixed** — this month's amount came out low (subagent output was undercounted), the bar said *overdue* while the confirm card said *loss*, and wrapped lines started with "·".

</details>

<details>
<summary><b>What's new in 0.5.1</b></summary>

- **"All sessions" at the top of the usage pane** — `All sessions  Today ~$65 · This month ~$788` (every session on this PC, API list prices), right above **This session · Total $**. The Detailed view always shows it, whatever the option says; the Simple view shows only what you turned on.
- **Settings row "All sessions"** — All screens → *All usage* is now **All sessions**. When on, today · this month also show on the bar and in the Simple pane.
- **Korean UI** — the bar's first label is now **세션** (Session), like the English one; the pane's first card keeps **이 세션** (This session).

A 17-second tour is on the [v0.5.1 release page](https://github.com/JaeSeongHa5280/easy-compact/releases/tag/v0.5.1).

</details>

<details>
<summary><b>What's new in 0.5.0</b></summary>

- **Fits the pane and the window** — cards fill the pane and bars and graphs grow to the card width. When space runs out nothing breaks mid-word; the least important cells go first (the bar and the settings cost table).
- **One set of icons, one meaning per color** — line icons replace the glyphs on card titles, the bar and the confirm cards (desktop). Progress is blue, caution a single yellow, loss · overdue · cache expired red, ★ optimum green.
- **Today · this month** (option, off by default) — Settings → Screen → Details → All screens → **All usage** (**All sessions** from 0.5.1). When on, the bar shows `Today ~$65 · This month ~$788` (every session on this PC, API list prices).
- **Update from inside the app** — **[Check for updates]** → **[Update]** at the bottom of the Settings tab. A downloaded new version puts a dot on the Settings tab, and the first start after updating opens the pane with *Updated to 0.5.0 · What changed ▸*.
- **"Now" in the simple view is one decision line** — state + one number + what to do. Names are tidied too: bar size **Full · One line**, first card **This session**.
- **Fixed** — a finished question's cost changed when you sent the next one (the app's own requests after an answer now count for 30 seconds only).

A 33-second tour is on the [v0.5.0 release page](https://github.com/JaeSeongHa5280/easy-compact/releases/tag/v0.5.0).

</details>

<details>
<summary><b>What's new in 0.4.1</b></summary>

- **Three screens — Simple · Detailed · Custom.** **Simple** is for newcomers and anyone for whom tokens and caching are unfamiliar: a one-line bar (session cost · context · cache · Easy Compact) and only the essentials in the pane and Settings. **Detailed** is for people who know how AI costs work: plan limits, per request, compact range, the question row, graphs and the full cost table. **Custom** lets you pick the bar's parts and the **Detail level** (Minimal · Everything). New installs and updates start on Simple.
- **A preview in Settings → Screen** — see how the bar and the question-cost chip after each answer will look as you choose.
- **The question cost after each answer is a blue chip** — `🧾 This question $0.61 · 6 requests · 🤖 1 agent $0.24 included`. On the Detailed screen, **▸ Details** opens it in place: main · 🤖 agents · 🗜 compact · ⚙ app's own requests, and the priciest main steps.
- **Question highlight** — hover the question-cost chip or its row in the Usage pane and the answer it priced turns gray with them (desktop, off at first — turn it on in Settings).
- **For all screens: the limits row and session-cost colors** — under Screen → Details, changeable on any screen. If a session has finished a request and still has no plan limits, the limits row option is left out.
- **Cache shows as `cache expires in 42m`** — easier to read than `42/60m`.
- **No compacting at a loss** — when the cache is cold and continuing is cheaper, or there is little to save, the Easy Compact card shows *Keep working* and no compact buttons. easy-compact makes the money call with numbers; the session asked to save only checks whether it would lose information (it used to go ahead with a losing compact because "everything is saved to memory").
- **Clearer cost per question** — the simple view shows `N requests · 🤖 N agents` per question; the detailed view says `1 agent $3.56 included` and opens into main and agent parts.
- **`Question (10 req assumed)` in the cost table** — one question is fixed at 10 requests so the figure doesn't swing, with this session's average request count and its range in color below.
- **Simple · Detailed** at the top of the pane is a quick look — closing the pane or visiting Settings returns to your detail level. Opened Settings sections also reset when the pane closes (Screen and its Details open).
- **Ready for macOS** — "Windows" is gone from the descriptions and [Requirements](#requirements) lists what you need. On an engine older than 2.1.295 (Homebrew's stable channel, for one) it shows a one-line update notice where it can start, and when `node` is missing for a long record it says so.
- Removed: the question-average part, the separate "🤖 under answers" option (it follows the screen) and the 0.4.0 **Basic** screen (now Simple).

A 35-second tour of these is on the [v0.4.1 release page](https://github.com/JaeSeongHa5280/easy-compact/releases/tag/v0.4.1).

</details>

## Why

Claude Code re-reads the whole context on every request — a session at 300k pays for 300k on every step, and nothing on screen tells you.

| Without | With easy-compact |
|---|---|
| Typing `/context` again and again | Context and cost **always on screen** |
| *"What did that cost?"* | Cost per **request, question and step** |
| *"Compact now or later?"* | A gauge — 🟠 **Time to compact** · 🔴 **Overdue** · dim = not yet |
| *"Where were we?"* after a compact | **Next steps kept** in the summary |
| A long task left running stalls at a compact | **Easy Auto** saves → compacts → carries on by itself |

## Demo · 60 s

https://github.com/user-attachments/assets/ead34923-1586-470d-8f45-6b8e0d6d90df

## Features

### 1. Live cost, right above the input

<img src="docs/img/band.png" width="900" alt="The Easy Compact bar in three rows: plan usage with the ▯ Compact pane button at the top right; session, today and this month; per-request cost, context, cache and the last question, with the gauge, Time to compact and the Compact button">

**Context, next-request cost and the last question's cost — updated after every request.**
Also on the bar: this session's cost so far (yellow · orange · red at $10 · $50 · $100 — change them in Settings), your 5-hour and 7-day plan usage, minutes left on the prompt cache (`cache expires in 42m`, or `Cache 42m left` when the cells line up), the context gauge (click it for the Easy Compact pane) and the **Compact** button, and the window buttons (top right). What shows is set by the **Screen preset** at the top of Settings — **Slim** (once you know your way around · alerts only when needed), **Simple** (for starting out · essentials only — the default, one line), **Detailed** (everything — three rows) and **Custom** (pick each part). The **Detailed** bar has three rows — plan usage, the money so far (Session · Today · This month), and the values right now (Per request · Context · Compact range · Cache) with the last question; on a wide bar the cells line up in columns. The question that's running shows separately in the **Running question strip** right above the input ([2](#2-cost-per-question-step-by-step)). When a value climbs to the next color, its text background flashes three times. On **Custom**, the Settings **Bar** tab picks the bar layout (Button below · One row · Three rows) and [Off | When needed | Always] for each row of **Shown at the input** — *When needed* appears only when it needs attention, and on a set preset the same rows show dimmed. Color thresholds for Session · Today · This month, **Cost order** and **Context numbers** (size, % or both) are in the **Numbers · colors** card; the gauge's look is **Gauge shape** in the **Bar** card (Steps (default) · Bar · Ring · Vertical bar · Vertical steps). Still too much? Shrink the bar to one line or fold it — see [Hide, fold, bring it back](#hide-fold-bring-it-back). Subagent spending shows up as `1 agent $X included`.

<img src="docs/img/slim.png" width="900" alt="The Slim screen: one button below the input (🟧 218k) and, only when it's time to compact, one alert line above it with the gauge, Easy Compact and ✕">

**The Slim screen — normally just one button below the input (🟦 120k), and one alert line above the input only at Time to compact, when Overdue, or when a cold cache makes a plain compact cheaper.** Press the button for a one-line summary; the **▯** before that line's ✕ opens the pane. The ✕ on the alert line closes it until things get more urgent.

<img src="docs/img/screen.png" width="520" alt="Settings: the screen preset (Slim · Simple · Detailed · Custom) above the detailed settings tabs Bar · Answer chip · Pane · Compact · General; the Bar card with its preview, Bar shape, Bar size, Gauge shape and the fold switches">

**Settings: the screen preset at the top (Slim · Simple · Detailed · Custom), then below a divider the detailed settings for the chosen screen — tabs Bar · Answer chip · Pane · Compact · General.** The Bar tab has the **Bar** card (a preview drawn with this session's values · bar layout · bar size · gauge shape · keep folded · line below the input), **Shown at the input** (Off · When needed · Always for each part) and **Numbers · colors**. The preset sets the bar's parts, Overview's first view and whether the chip under each answer shows details (**Answer chip details**), and the values it decides show dimmed. **Custom** lets you pick each one, and **Start from** begins it from a preset's values.

### 2. Cost per question, step by step

<img src="docs/img/live.png" width="760" alt="A running question with one line and one price per step, tool names in color, and [Full text] for cut-off steps">

**While Claude works, every step gets its own line and price.** Tool names are colored by kind, and app tools get plain names (update_plan → *Task list* and so on). The **Running question strip** right above the input shows the question's cost and request count on one line too — a laptop bug works away, and while agents run a lead bug waves and small bugs follow (up to three, then *+N*) until it reads *N agents done*. When the answer ends the strip goes and the answer chip takes over (Off · Always in the Settings **Answer chip** tab).

<img src="docs/img/history.png" width="760" alt="A finished question opened: read, write and output (incl. thinking) split, then each step">

**Open any finished question** (detailed view): main (read / write / output — output includes thinking tokens, marked *(incl. thinking)*, and is split by effort like *(incl. thinking — Extra $0.03 · Max $0.30)* when the effort changed partway) · 🤖 agents · 🗜 compact · ⚙ app's own requests, then each step (newest on top; the rest fold into *N earlier steps* at the bottom). If a step's text is cut off, **[Full text ▾]** opens all of that question's step text. `(+42k)` is how much context that question added. Questions where the model or effort changed get a 🔄 — *🔄 effort change from this question: High → Max* when it differs from the previous question, *🔄 effort change from request 5: Extra → Max* when it changed partway, with the same text at the end of that request's step line. A question that ran with Ultracode shows its effort level in brackets (a purple *Ultracode(Max)*; turning it on reads *Max → Ultracode(Max)*). The simple view doesn't open questions — each shows its total and `N requests · 🤖 N agents`. Question costs survive restarting the app and reopening older sessions, and a question you stop mid-answer stays as *⏹ stopped*. The question log keeps 60, but totals cover the whole session (questions pushed out are counted separately — requests in the total that no question caught show as *Outside questions $X*). A forked session counts only its own share after the fork.

<img src="docs/img/question-cost.png" width="900" alt="The blue question-cost chip under an answer, opened into main requests, agents and steps; hovering it marks each block of the answer with a bar on its left and outlines its row in the Easy Compact pane">

**Every answer ends with a blue chip: what that question cost.** On the Detailed screen, **▸ Details** opens it in place — main · 🤖 agents · 🗜 compact · ⚙ app's own requests, with the priciest main steps. **Hover** the chip or the question's row in the pane and each block of the answer (text, tool rows) gets a blue bar on its left, the row gets a blue outline and the chip's border turns bold (desktop, with Settings **Answer chip** tab → **Highlight** on — off at first).

### 3. Know when to compact

<img src="docs/img/settings.png" width="640" alt="Overview → Compact timing: a timing bar whose right end is the auto-compact size, the Max context line with its slider, Easy Auto (Off | On) with where it runs, the compact range dropdown, and the Cost by size table from 200k, cut at 300k ~ 367k and colored by verdict, with a Chosen tag at the row end and a line saying the size now (190k) is below the first range">

**Pick a compact range in the Overview tab.** The Simple view has the range dropdown in the *This session* card, with one line under it: the verdict (★ Best · good · fair · not advised) and the cost of one read, one question and a cold cache. The Detailed view adds the suggested range (★, with **[Set as compact range]**) and the **Cost by size** table in the Compact card — one read and one question per size (10 requests assumed × the current model's rates); a wider pane adds the cold-cache cost and how far each size is from the cheapest (★) — a narrow one drops the least important columns first. Cell colors are the verdicts (the table's **?** says which ranges are not advised), and the last column tags rows with *Now 73%* (the row your size is in, on blue) · *Chosen* · *Easy Auto* (where Easy Auto runs) — all of them when they land on one row. Picking applies to all sessions at once, and **Enter a size…** at the end of the dropdown sets a single size by number. The range list and the table start at 200k (from 2.0.1) and show only ranges the max context (Claude's auto-compact window) can reach, and the row the auto-compact size falls in is cut there — *300k ~ 367k*. A range you picked that is past auto-compact stays, with a warning on that row. The two rows right above the range are **Max context** (the auto-compact size and how far it is — a [slider](#5-easy-auto--compacts-for-you) in the desktop app's Detailed view) and **[Easy Auto](#5-easy-auto--compacts-for-you) [Off | On]** (this session only, with where it runs). The card's headline says what comes first — the end of your range, auto-compact or Easy Auto.

| Gauge and button | Means |
|---|---|
| Dim gauge · plain **Compact** | Not now — before your range, right after a compact, or compacting would cost more. Hover for the reason |
| 🟠 Orange gauge *Time to compact* · white **Compact** | Inside your range |
| 🔴 Red gauge (pulsing) *Overdue* · white **Compact** | Past your range — the deeper, the faster it pulses |
| 🔴 *Cache expired* · **Plain compact advised** | The cache went cold, and compacting now is cheaper than re-sending everything |
| Dim **Compact** · hint *…the engine already wrote a summary…* | The cache went cold, but Claude Code wrote a summary while the session sat idle — just keep talking and it attaches that summary and continues smaller (a plain compact would throw it away) |

Hover the gauge for the context and your compact range (as size, % or both — **Context numbers**). The gauge only shows status; the pane opens from **▯ Compact pane** at the bar's top right (just **▯** when space is tight). **Compact** keeps the same name: it opens the confirm card, which shows what happens (Easy Compact · plain compact · keep working). Hover the button for the state and what to do. The gauge starts as steps — **Gauge shape** in the Settings **Bar** tab switches it to a horizontal bar, a ring (like the app's context ring), a vertical bar or vertical steps. Steps and Vertical steps sit in a battery frame: the stage sets how many steps are lit (Room left 1–2 · Time to compact 3 · Overdue 4) and they all take its color — orange at Time to compact, red and pulsing when Overdue. Colors, pulsing and the post-compact shrink mean the same in every shape; while compacting or saving it moves in progress blue (bars breathe · the ring spins an arc · steps light up from the far end).

### 4. Easy Compact — one click

<img src="docs/img/confirm.png" width="860" alt="Compact now? card: context 312k to 82k, savings per question, the message toolbar, Easy Compact · Clear · Cancel; the bar above it shows Compact overdue and the Easy Auto switch">

<img src="docs/img/keep-working.png" width="860" alt="The cache has expired and compacting now would cost more: the card says Keep working, with only an OK button">

**"Compact now?" shows what you save per question and what the compact costs.** Its toolbar [Normal | Long-session handoff | Wrap-up | Write my own] picks what to keep, and what the chosen text does is shown in two lines (*Save* · *Reply*) — with **Write my own**, type into the two boxes right there (**①** text sent before compacting · **②** text after /compact) and it saves with that. The buttons are **▶ Easy Compact** · **Clear** · **✕ Cancel**. **Clear** (/clear — start over with an empty conversation, no summary) doesn't clear right away: the same spot asks *Clear the conversation?* with how many questions and how much context Claude forgets, and **[← Back]** · **[Clear]**. While the cache is warm and compacting wouldn't be a loss, there's also **[Save & clear]** — Claude first saves what isn't in files yet to memory and work notes, and the conversation is cleared when its reply ends with *[Clear go]* (not if it holds or the mark is missing). Easy Auto has its own switch on the bar, right next to **[Compact]** — see [5. Easy Auto](#5-easy-auto--compacts-for-you). With a cold cache it's the *Cache expired* card — continuing vs a plain compact, with no save question: **▶ Plain compact** (Claude's /compact, showing the text it adds) · **Clear** · **✕ Cancel** (a save question would first re-send everything). **When compacting now would cost more** (a cold cache where a plain compact doesn't win, or little to save), the card has no compact buttons, just a way to keep going — with a cold cache it suggests just talking when the engine already wrote a summary, or a new session or /clear (with what the next request costs) when a fresh conversation costs least — easy-compact decides the money side with numbers and doesn't leave it to the session. In a terminal the card's buttons are numbered — **1** Easy (Plain) compact · **2** Clear · **3** Cancel — and typing the number in an empty prompt presses it (while it asks about Clear: **1** Clear · **2** Back · **3** Save & clear). Pressing **Easy Compact**:

```mermaid
flowchart LR
  A["▶ Easy Compact<br/>(offered only when it pays)"] --> B{"Session: would compacting<br/>lose anything it needs?"}
  B -- yes --> H["Hold — nothing changes"]
  B -- no --> C["Save decisions,<br/>progress, to-dos"]
  C --> D["Write next steps<br/>in 3–5 lines"]
  D --> E["/compact keeps<br/>that answer"]
  E --> F["Pick up from<br/>the summary"]
```

<img src="docs/img/summary.png" width="860" alt="After the compact: next steps in the summary card, context back to about 82k">

**After the compact, the next steps are in the summary — and every request costs less.** **Plain compact** skips the save step, and **Clear** empties the conversation without a summary. While compacting, the Overview's context and compact timing bars breathe slowly (*Compacting…*), then shrink from the old size to the new one.

### 5. Easy Auto — compacts for you

<img src="docs/img/auto.png" width="900" alt="Easy Auto on: the Easy Auto switch next to the bar's Compact button is blue, with the Compact now? card open above the input">

**Leave it on and a long task won't stall at a compact.** Claude Code compacts on its own when the context reaches the end of the max context (auto-compact) — right away, without saving your progress separately. In a session with Easy Auto on, your progress is saved and the conversation compacted before that, and the work picks back up. Turn it on with the **Easy Auto** switch right next to the bar's **[Compact]** (in a terminal it's **[ Easy Auto ]**). **Easy Auto [Off | On]** (this session only) in the Settings **Compact** tab and the Overview tab is the same value. The switch turns blue and a short note shows where it runs (*from 267k when an answer ends, from 317k mid-work*); hover it for which way this session is set and what it does. With the bar folded or on Slim, the line below the input shows *🔄 Auto 267k* — press it to turn Easy Auto off. The switch stays on the bar while Easy Auto saves or compacts: turn it off then and it stops after the save without compacting, or skips the pick-up message after the compact; turn it back on and that run carries on.

<img src="docs/img/auto-range.png" width="440" alt="The compact timing card in the Settings Compact tab: Max context — a model picker and one bar with every model's value on the last line, Easy Auto (This session only — Off | On) with its explanation, Easy Auto range (All sessions — 300k ~ 400k, its end cut to fit auto-compact at 367k in this session), Easy Auto in new sessions (All sessions — Off | On), and Compact range (All sessions)"> <img src="docs/img/auto-now.png" width="440" alt="Overview compact timing in a session with Easy Auto on: a timing bar whose right end is the auto-compact size, with the Easy Auto band, the Max context line with its slider (auto-compact at 367k · 149k to go), Easy Auto 267k · 317k (On), and the Cost by size table cut at 300k ~ 367k with Easy Auto tags">

**A new session starts with Easy Auto off.** To have new sessions start with it on, set **Easy Auto in new sessions** to *On* in the Settings **Compact** tab (from 2.0.1 — one value for all sessions). A session where you already turned it on or off keeps that choice; one where you never touched the switch follows this setting when you reopen it too.

**Easy Auto follows the max context (from 2.0.0).** Unless you pick a range, it runs about 100k before the size where Claude auto-compacts when an answer ends, and about 50k before it mid-work. With a 400k max context (auto-compact at 367k) that's 267k · 317k; with 1M (auto-compact at 967k) it's 867k · 917k. With a small max context the margin shrinks too (210k · 255k when auto-compact is at 300k). The max context is changed in two places. **The Compact card in the Overview tab** (desktop app, Detailed view) has a slider (from 2.0.1): drag the handle and the card follows that value (100k to the model's limit, in steps of 50k); only when you press **[Apply 500k]** on the *Not applied* band under the slider does easy-compact run `/autocompact` once, which saves it to Claude's settings for the model the session is on (it applies to this session right away and the command line shows in your conversation; sessions that were already open may not pick it up right away, so from 2.2.0 they show a *Saved value* row with **[Apply]** in their Overview; from 2.2.1, in the desktop app, they follow a raised value on their own when you open them or while they are idle). Lowering the value goes through a *Confirm* band when other sessions on that model are larger than the new auto-compact size, and **[Apply]** goes away while compacting or while an answer is running. Until then the bar and the alerts keep the current value. **[Cancel]** puts the handle back; **[Back to default]**, shown on a model you set a value for, goes back to Claude Code's default. **The Settings Compact tab** has a model picker and one bar on the **Max context** row (from 2.1.0 — it replaces 2.0.1's one row per model and the **All models** row). Pick what to set at the head of the row: **All models**, the session's model (*this session*), or another model. Drag the bar under it (from 100k in steps of 50k — up to this session's limit for the session's model, up to 1M otherwise) and a *Not applied* band appears; dragging alone changes nothing. The button on the band depends on what you picked. For the session's model it is **[Apply 500k]**, which runs `/autocompact` once; **[Undo]** shows right after. For another model it is **[Keep 500k waiting]**: easy-compact only remembers the value (*Waiting*) — a session on that model shows *Waiting value 500k [Apply] [Clear]* in the Overview tab, and it changes only when you press **[Apply]** there (Claude's command only changes the model the session is on). For **All models** it is **[500k for all models]** — the session's model right away, the others waiting. The line above the bar previews where auto-compact and Easy Auto would run at that value, and the last line lists every model's value (*Opus 5.5 400k · Fable 5.2 1M · Sonnet 5.5 300k · Haiku 5.5 1M → 500k waiting*). A terminal and VS Code have no bar: they show value buttons (300k · 400k · 500k · 1M), and a value button applies as you press it. A terminal also shows the picker as a row of buttons. For a model you set no value for, the number is what easy-compact saw in a session on that model; if it never saw one, it is the default in Claude Code's docs (1M before 2.1.334, 400k from then), which may differ from the real one. To drop a value you set, press **[Back to default]** at the end of the row (it applies as you press, with no band). Change it yourself with `/autocompact` and easy-compact follows that value (a value changed in Claude's settings or on the app's notice is followed from the moment Claude applies it to this session). The Overview tab shows the current model's value — switch models and it follows. When Easy Auto misses (one request grows a lot), Claude's auto-compact catches it at that size. With Claude's auto-compact off, Easy Auto still runs — from the size it read while auto-compact was on, or, if the session opened with it off, from a size estimated from the model's window (967k on a 1M model).

**You can pick the Easy Auto range (from 2.1.0).** It is the **Easy Auto range** picker (all sessions) under **Easy Auto** in the Settings **Compact** tab. The first choice, *Before auto-compact*, is the behaviour described above, so updating changes nothing. Pick from the same list as the compact range (200k ~ 250k · 250k ~ 300k · 300k ~ 400k · 400k ~ 500k · 500k ~ 700k · 700k ~ 1M) and the start of the range is where Easy Auto begins when an answer ends, the end where it begins mid-work. It is one value for every session, and each session cuts it to fit its own max context: the mid-work point never goes past about 50k before auto-compact (*The end of the range is cut to fit auto-compact (367k).*), and when the whole range doesn't fit, that session runs right before auto-compact and the row says so in orange. The line under the picker shows where it runs in this session.

| When | What it does |
|---|---|
| An answer ends past the answer-end point (about 100k before auto-compact) | Waits a moment; if you haven't typed, saves → compacts |
| A long task runs past the mid-work point (about 50k before auto-compact) | Stops that turn, saves → compacts → picks the work back up |
| Compacting doesn't bring it below the answer-end point, or it passes again within 3 requests | *Auto stopped* with a one-line note (**[Turn on again]**) |
| The cache expires or the model changes | Skips that one time (stays on — from 2.0.0) |
| The max context is so small that saving would start below 1.3× the size after a compact | Doesn't run — Easy Auto can't be turned on, and the row says why |
| The Easy Auto range you picked doesn't fit this session's max context (from 2.1.0) | That session runs right before auto-compact — the range row says so in orange |

**A session with Easy Auto off is told when auto-compact is near.** Within about 50k of it, *Auto-compact soon* shows next to the bar's gauge (in a terminal, see how far it is on the **Max context** line in the Overview tab), and pressing **[Compact]** opens a confirm card that reads *Claude compacts on its own in 22k. Compact now and your progress is saved first.* The Overview tab's *Compact now* row says the same.

While it runs, the bar and the strip show the current step (*Easy Auto · saving → then compact* · *Easy Auto compact in progress…*). Typing doesn't turn it off — if the save answer doesn't end with *[Compact go]* (you typed in between, or there was something to lose), it doesn't compact that time, and if you typed after the compact it doesn't send the pick-up message. If your prompt box holds text you haven't sent, it doesn't send its summary or compact and waits (*Auto · waiting for your text* on the switch's tip) — send it and it runs after that answer, clear it and it goes on (unless the cache went cold while it waited — then it skips that time — or Claude Code compacted the idle conversation itself and the context is now below the answer-end point; from 1.1.1); after a compact with text in the box it doesn't send the pick-up message (from 1.0.2 — it only checks whether the box has text, and neither keeps nor sends it). While it's on, a folded bar doesn't open by itself when it's time to compact (Easy Auto handles the alert). What Easy Auto sends starts with *[Easy Auto · summary]* · *[Easy Auto · continue]*, stays in the conversation, and those requests cost tokens.

### 6. The Easy Compact pane

<img src="docs/img/simple.png" width="900" alt="The Simple screen: a one-line bar and the Simple Easy Compact pane with This session and cost per question">

Open it with **▯ Compact pane** at the bar's top right (in a terminal, **[Pane ▸]**). The first tab is **Overview** — **Simple** (the Simple screen's first view): **This session** — running total, questions, main / 🤖 / ⚙, one *now* line (state · one number · what to do) and the compact range dropdown — plus cost per question. **Detailed** (the Detailed screen's first view): also what another model would have cost, the context bar, compact timing (suggested range · cost by size), context flow and what each compact saved. The Detailed pane starts with an **All sessions** line (today · this month for every session on this PC) whatever the option says; the Simple pane shows only what you turned on. **View [Simple][Detailed]** at the right of the tab row switches the view and remembers it (changing the screen preset in Settings resets it to that screen's view). Cost per question starts folded. By default it opens and closes together across your open desktop sessions, and doesn't open by itself in new sessions — both are in the Settings **Pane** tab. In the Detailed view, **Cost by size** tags rows in its last column with *Now 73%* · *Chosen* · *Auto*.

### 7. Terminal too

<img src="docs/img/terminal.png" width="900" alt="The same bar and Easy Compact pane in the Claude Code terminal">

**The same bar and pane in the CLI.** To press the bar's buttons, press ctrl+x tab to move into the bar (or click, in fullscreen mode). A folded bar leaves one **[⇱ Easy Compact]** line in its place — reach it the same way and press Enter to open the bar again. Slim is one line in the bar's place (**[120k]** — press it for the pane, plus the compact button and **[ Easy Auto ]** when it's time).

### 8. VS Code too

<img src="docs/img/vscode.png" width="424" alt="The Claude Code chat panel in VS Code, about 300 px wide: the Easy Compact bar above the input — the button row on top, session, context and cache below"> <img src="docs/img/vscode-fold.png" width="424" alt="The same panel after ✕: the bar folded into two chips above the input — 🔄 Auto 400k (Easy Auto is on) and 🟦 50k(5%), which opens the bar again">

**The same bar and pane in the Claude Code extension's chat panel.** If you installed from the desktop app or a terminal, just restart VS Code. How it differs from the desktop app:

- **Narrow panel: buttons on top** — in a narrow panel (about 300 px, docked in a side bar) the **[Compact]** · **[Easy Auto]** · **◔** · **□** · **✕** row sits on top, with session, context and cache on the line below. Bar items that don't fit on one line wrap onto the next instead of being left out (not while the confirm card is open). On the confirm card the buttons come right under the title.
- **The pane opens with ◔** — a **◔** text button opens the Easy Compact pane instead of the gauge picture. A pane placed above the input keeps only its header while the confirm card is open.
- **Narrow box: a folded pane** — a pane placed in the 12-line box above the input opens with its cards and setting rows folded. Cards show their name and a one-line summary (total, today's cost and so on); setting rows show their name and current value. Press one to open just that; what you open is remembered for that session only. The version button is in the settings tab, and the bar preview starts folded too — the real bar right below shows the change.
- **✕ leaves a chip in the bar's place** — there's no toolbar below the input, so a folded bar stays as a **🟦 140k** chip (with Easy Auto) in the bar's place. Press it to open the bar again. No toast for folding or for turning Easy Auto on and off — the chip and the switch change right away.
- **The Slim button sits above the input too** — on the Slim screen, **🟦 120k** and Easy Auto are on the line right above the input. Press it for the one-line summary; its **◔** opens the pane.
- **The pane opens and closes on its own** — a VS Code session doesn't open or close the pane together with desktop app sessions. ✕ fold, bar mode and settings use the same settings file, so they apply to every session.

**For a wide pane,** open Claude in the editor area instead of a side bar (Command Palette **Claude Code: Open in Primary Editor**). When the Claude tab is 800 px or wider, the extension opens the pane wide beside the chat; narrower, it puts it above the input in a 12-line box that scrolls, and easy-compact opens its cards and setting rows folded there. The extension decides where and how tall — easy-compact can't change that.

## Hide, fold, bring it back

The window buttons sit at the top right of the bar. Every choice applies to all sessions and stays after a restart.

| Button | What it does | How it comes back |
|---|---|---|
| **—** / **□** | One line / full | Press it again |
| **✕** fold | Folds the bar below the input in every session | By itself when it's time to compact (orange · cache expired) — or press **🟦 140k** below the input (the square shows the current size step: 🟦 room · 🟧 time to compact · 🟥 late; the number is the context now). In a terminal, the **[⇱ Easy Compact]** line in the bar's place (ctrl+x tab → Enter); in VS Code, the **🟦 140k** chip in the bar's place |
| **▯ Compact pane** (the bar's top right) | Opens or closes the Easy Compact pane (in a terminal, **[Pane ▸]**; in VS Code, **◔**) | Press it again |

Whether a folded bar opens by itself is **Open the bar when compacting** in the Settings **Bar** tab (on by default). Turn it off and the bar stays folded — the folded-bar button turns grey (*closed*) — until you press it: a pause before you decide to uninstall. Folding an opened-by-itself bar again keeps it folded until things get more urgent (red · cache expired). The **Slim** screen is always folded — press the button below the input for a one-line summary (▴); the ✕ on the alert line above closes it until things get more urgent.

<img src="docs/img/fold.png" width="900" alt="After folding the bar: a note that it opens by itself when it is time to compact, and the 🟦 82k button below the input">

**There are no slash commands** (from 0.9.0) — everything is on the bar's buttons and the **⚙ Settings** tab of the pane. Settings has the **Screen preset** (Slim · Simple · Detailed · Custom) at the top, then the detailed settings tabs: **Bar** (Bar — preview · bar layout · bar size · gauge shape · keep the bar folded · open the bar when compacting · line below the input / Shown at the input — Off · When needed · Always for each part · All sessions / Numbers · colors — session, today and this-month colors · cost order · context numbers as size, % or both), **Answer chip** (answer chip · running question strip · answer chip details · highlight), **Pane** (open the pane in new sessions · open and close together), **Compact** (when to compact — max context · Easy Auto · Easy Auto range · Easy Auto in new sessions · compact range / cache), **General** (animations · report a problem · language · currency — dollars or won, with the exchange rate). The parts the preset decides are changed on Custom and dimmed on the presets. Each row's explanation shows when you hover the **?** next to its name — press it to keep it open (in the terminal, press [ ? ]). In a terminal, value lists are buttons in a row instead of dropdowns. Compact timing is picked in the Overview tab. The button at the pane's top right shows the version (*dev* for a folder-loaded copy): press it for what changed in each version, **Check for updates**, **Update** and **Report a problem**. The cache lifetime is only shown — Claude Code sets it (`promptCacheTtl` in your settings, or an environment variable), and easy-compact doesn't change it. The only Claude settings easy-compact changes are the auto-compact size when you change the **Max context** (through `/autocompact` — with the slider, when you press **[Apply]**) and turning auto-compact on when it's off and you press **[Turn on]**. To show the values saved for other models it reads that one value from Claude's settings file (it never writes it). A value you set aside for another model is kept in easy-compact's own settings.

**Buttons cost nothing** — they leave nothing in the conversation (only changing the **Max context** leaves a `/autocompact` command line — it sends no request). Only Easy Compact's save question · /compact and what [Easy Auto](#5-easy-auto--compacts-for-you) sends in a session where it's on cost tokens.

**While the end-of-turn "next step" box is up, the bar steps aside.** When Claude ends a turn asking what to do next with buttons, the app takes plugin bars away until the box goes (that is the app; a plugin can't stop it — close the box and the bar comes back). Turn on **Line below the input** in the Settings **Bar** tab to keep the gist of the bar below the input meanwhile, e.g. *🟦 Easy Compact · Context 140k · compact range 200k~250k · Session $8.40*.

## Bar not showing?

1. **Version** — easy-compact needs 2.1.295 or later. An older engine shows a one-line update notice where it can, or nothing at all — check and update the version as in [Requirements](#requirements).
2. **Installed?** — in a terminal, `claude plugin list` should show `easy-compact@easy-compact` enabled. If adding the marketplace failed, `git` is usually missing.
3. **Restart** — quit the desktop app completely (not just the window), open it and start a new session. In a terminal, start a new `claude` session. In VS Code, restart VS Code — it was tested with Claude Code extension 2.1.326; an older extension may not show the bar, so update the extension.
4. **Managed work machines** — if an administrator has blocked plugins or mods, it won't show.
5. **The end-of-turn "next step" box** — the app takes the bar away while it is up (close it and the bar comes back). [Line below the input](#hide-fold-bring-it-back) keeps the gist meanwhile.
6. **A red line instead of the bar** (from 2.3.1) — *Easy Compact failed to draw its bar — …* means easy-compact hit an error. Report that line, or attach `~/.claude/plugins/data/easy-compact-easy-compact/bar-errors.json` (the last 20 errors with the time, session id and version; it stays on your computer). If there is no red line and restarting the app brings the bar back, tell us that too.

Still stuck? See [Something wrong?](#something-wrong--report-it) below.

## Something wrong? — report it

1. **Show diagnostics** — the Easy Compact pane (**▯** at the bar's top right; in a terminal, **[Pane ▸]**) → the version button at the right of the tab row (`v1.0.0 ▸`) → **[Show diagnostics]** under **Report a problem** in the drawer (also in the Settings **General** tab). You see what's inside and the first lines — your questions, answer endings, step names and custom texts are left out from the start (turn the switch off to include them; your own text going out then shows in yellow). Then **[Copy]** (clipboard) or **[Save as file]** (the path shows in the card and a notice — nothing goes into the conversation), exactly what you saw. After saving, **[Open folder]** (your file manager with the file selected; Finder on macOS) and **[Copy path]** appear under the path (from 1.0.2). **[Open an issue ↗]** opens a new issue.
2. **What's in it** — every setting, the pane's state (open tab, open cards), usage numbers · the running question · compact phase, the question history (question text · cost per question · the end of each answer), the cost cross-check (the engine's total · what easy-compact measured), counts of unpaired surrogates and control characters (candidates for a pane that doesn't draw at all), and how compacts were caught (for each compact in this session, which way it was detected · this run's decision lines — from 1.0.2).
3. **Where** — `~/.claude/plugins/data/easy-compact-easy-compact/debug-<session id>.json` (`plugins/data/easy-compact-synced/` if you installed from Anthropic's directory). The same session overwrites it.
4. **It stays on your computer** — easy-compact never sends it. Attach it yourself; it contains your questions and costs, so look it over and remove anything private before you post it.
5. **Open an [issue](https://github.com/JaeSeongHa5280/easy-compact/issues) with** — what happened, how to reproduce it, which screen (desktop app / terminal / VS Code), the version (the version button · Claude Code's from `/status`), your OS, and the diagnostics file.

## Good to know

- **Amounts are API list-price estimates.** On a subscription they show how heavy a session is, not what you are billed.
- **Everything stays on your machine.** easy-compact reads your local session records and never goes online by itself. Only when you press **[Check for updates]** · **[Update]** under the pane's version button does Claude Code (the `claude plugin` commands) fetch the marketplace from GitHub. The one exception: if you show amounts in won (Settings › General › Currency), it fetches the ECB USD→KRW reference rate (71 bytes) from frankfurter.app whenever today's rate hasn't been fetched yet (so about once a day).
- **Platforms:** built and tested on Windows 11. Nothing in the code is OS-specific, but macOS and Linux haven't been tried on real machines yet — reports welcome.
- **Desktop app:** right after the pane opens, the first click inside it only moves focus — click once more.
- Records over 4 MB are read with Node.js (14.8+). Without `node`, a very long session is drawn from when you installed, and the pane says so. Today · this month are counted with Node.js when it's there; without it, easy-compact reads the records itself, in pieces. On an older Claude Code that can't read a large file in pieces, and with no Node.js, those bar cells don't appear and the pane's **All sessions** line says *Not measured*. When Node.js can't be found, the pane's Overview tab asks you to install it; press **Close** and it won't come back. Other sessions' transcripts (token counts only) are read only while that option is on or the pane's Overview tab is open in the Detailed view. Today · this month are cut at UTC midnight. They include what easy-compact measured for requests that aren't in the session records — compact summaries and Claude Code's own background requests (earlier days come from the cost-per-question history). Use on other computers and on the web isn't counted.

## License

[MIT](LICENSE)
