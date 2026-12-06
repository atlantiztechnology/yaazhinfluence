---
name: flow-agent-orchestrator
description: Coordinates several agents and browser tabs so they generate Google Flow images and videos in parallel without duplicating work, colliding on tabs, or touching the wrong browser. Use whenever more than one agent, subagent or browser tab is involved in asset generation, or when the user says parallel, multiple agents, subagents, tabs, faster, or browser automation. Complements google-flow-asset-generator (which owns the single-agent Flow steps and credit rules); do not restate those here.
---

# Flow Agent Orchestrator

Scope: who does what, in which browser, without overlap. For the Flow generation steps, credit rules and restrictions, follow `google-flow-asset-generator`. For quality judgement, follow `scroll-ready-asset-direction`. For saving files, follow `flow-asset-ingest`.

## 1. Pick the right browser (the most common failure)

| Task | Browser | Tool |
|---|---|---|
| Anything on flow.google.com / labs.google | The dedicated, already signed-in Chrome | chrome-devtools-mcp (port 9222) |
| localhost site QA, screenshots, axe, Playwright | Antigravity native browser subagent | webview_browser / Playwright |

The native subagent has no Google login. Never send it Flow work. If any tab lands on accounts.google.com, stop, do not navigate there, write the blocker to `creative-assets/.status/_blockers.json`, and ask the user to sign in.

## 2. Tab ownership

- Each generation agent opens its own tab with `new_page` once and records the returned `pageId` in `creative-assets/.status/_agents.json`.
- Every later call passes that explicit `pageId`.
- Never choose a tab by URL substring or by array position. Other agents and the user have tabs open.
- Close only tabs you opened.

## 3. Lanes (default split, adjust to the manifest)

Read `references/lanes.md` for the exact prompts to give each subagent.

- **Lane A, images**: 0-credit image prompts, in manifest order.
- **Lane B, hero video**: Priority 1 homepage clips.
- **Lane C, loop and secondary video**: closing loop clips and remaining video prompts.
- **Lane D, integrator**: no browser. Runs `merge`, wires assets into the site, runs tsc, eslint, Playwright. Only this lane writes `manifest.json`.

Maximum two generation tabs in the project at once. Three tabs produced "Failed to save some work" and failed generations in the past. If that banner appears, reload the project tab once, then continue.

## 4. Per-asset loop (every generation agent)

```
node tools/assets.mjs status                      # see what is pending
node tools/assets.mjs claim --id=<id> --agent=<lane>   # exit 2 = someone else has it; exit 3 = already done
... generate in Flow using the manifest prompt ...
... inspect against the rubric in scroll-ready-asset-direction ...
... download into creative-assets/incoming ...
node tools/assets.mjs ingest --id=<id> --file=<path> --agent=<lane> [--scrub]
```

Never generate an asset you have not claimed. Never skip ingest. An asset is "generated" only when ingest succeeds.

## 5. Browser efficiency

- `take_snapshot` for navigation and state. Screenshot only when judging image or video quality.
- Wait for a specific element (finished tile, Download button), not a fixed sleep.
- Queue several prompts in one tab, then poll, instead of waiting on each one.
- Read the credit balance before and after each batch. Stop at the cap given by the user.
- "Failed to generate, not charged": retry at most twice, then mark the asset failed in your report and move on.
- Report back with: ids ingested, ids failed, credits used. Nothing else.
