# Critter Meadow: the Claude Workshop

A pane in the Claude desktop app's right-hand column (the session rail, under Environment, Context and the rest) that shows what Claude is doing right now, drawn as a cosy pixel-art workshop. It fills the column's width, with two desks to a floor; expanded to the full view it puts four to a floor.

- **Masthead:** the workshop's name, a LIVE light while anything works, your local time, and four counts:
  rooms (sessions), crew (Claude plus helpers), working, and jobs finished today.
- **One cottage per session.** It has a terracotta tiled roof, and its chimney smokes while the session works. Its
  badge reads WORKING, NEEDS YOU, DONE, IDLE or NAPPING. Inside are cream plaster walls, a bookshelf, Claude's
  spark sign (it glows and turns while work is happening), a wall clock showing your real time, a hanging plant,
  and windows that show day, dusk or a starry night.
- **A desk for each worker.** Claude is the terracotta one with the spark on its head. Each helper (subagent) gets
  a sprout bean, a round-eared bun, a drop or a little robot, in its own colour. The nameplate on the desk says who
  it is and what it is doing. Their screens and poses show the work:

  | Activity | What you see |
  |---|---|
  | Typing | Hands typing, a document growing |
  | Reading | A page scrolling |
  | Running a command | A green terminal and fast typing |
  | Thinking | Pulsing dots and a thought bubble |
  | Searching | A magnifier sweeping the page |
  | Browsing | A web page with a globe |
  | Sending a helper | A paper plane flying off |
  | Needs you | A waving hand and a "?" |
  | Done | A green tick and a sparkle |
  | Napping | Screen off, "zZ" |

  Workers blink, mugs steam, and lamps glow over busy desks.
- **Other sessions** that are busy show as their own cottages below yours.
- **Background tasks:** each helper's row in the session rail also says what it is doing.

The pane is SVG pixel art with SMIL animation, so the page plays it. The hooks only redraw when Claude Code
reports something, at most every 1.5 seconds.

## Install

At the prompt of a terminal Claude Code session:

```
/plugin install critter-meadow --marketplace djdevMoo/critter-meadow
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session, the desktop app's Code
tab included).

From a shell:

```
claude plugin install critter-meadow --marketplace djdevMoo/critter-meadow
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace
with `djdevMoo/critter-meadow`, then Add plugin.

## Turning it on and off

- `/critters` opens or closes the workshop pane. The choice is remembered across sessions.
- It opens as a small widget. If it lands in a corner of the chat, drag it into the right-hand column once and it stays there. In a corner it shows just the masthead; in the column it shows everything.
- Options (the plugin's settings, or `pluginConfigs["critter-meadow"].options` in `~/.claude/settings.json`):
  - `motion`: animate it, or keep it still.
  - `showOtherSessions`: show your other busy sessions.

## Tweaking

- **Colours of the workshop:** `C` in `hooks/studio.ts`.
- **Characters:** `SPRITES` (12×12 letter grids), `ACCENT`, `MAIN_COLOR` and `PALETTE`.
- **What each screen shows:** `screen()`.
- **Poses and bubbles:** `desk()`.
- **Room decor:** `windowPane`, `shelf`, `sign`, `wallClock`, `plant`, `lamp`.
- **Masthead:** `masthead()`.
- **Which tool gets which activity and words:** `describe()` in `hooks/register.tsx`.
- **Timings:** `NAP_AFTER`, `AGENT_LINGER` and `SCENE_GAP` (the least time between redraws) in `hooks/register.tsx`.
