# Subagent prompts

Replace `<CAP>` with the credit cap the user approved. Each prompt assumes the orchestrator skill is loaded.

## Lane A, images
You are lane A. Use chrome-devtools-mcp on the signed-in Chrome only. Open one new tab, record its pageId, open the project "Yaazh Influence — Education Marketing" (do not create a second project; if it exists, reuse it). Work through pending image ids in manifest order using the claim, generate, inspect, download, ingest loop. 0-credit image models only. Report ids ingested, ids failed, credits used.

## Lane B, hero video
You are lane B. Same browser rules. Claim and generate Priority 1 homepage video clips, one at a time, x1 output. Download as MP4, ingest with `--scrub` for any asset the manifest marks `scrub: true`. Stop when credits used reach <CAP>.

## Lane C, loop and secondary video
You are lane C. Same rules. Start with the closing loop clips: the last frame must match the first frame of the opening clip, so view the opening clip poster in public/images before prompting. Then remaining videos. Shared cap with lane B: read `creative-assets/.status/_credits.json`, append your usage, stop at <CAP> combined.

## Lane D, integrator
No Flow access. Poll `node tools/assets.mjs status` every few minutes. When new assets are generated, run `node tools/assets.mjs merge`, wire them into the site, then run tsc, eslint, unit tests, build, Playwright. Never hand-edit manifest.json. Never mark an asset generated yourself.
