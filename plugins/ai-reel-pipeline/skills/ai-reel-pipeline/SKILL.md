---
name: ai-reel-pipeline
description: Edit Keisha's own talking-head footage into a finished split-screen @betterlifewithkeisha Instagram Reel (max 45 seconds) with trimmed speech, word-synced captions, Better Life With Keisha branding and matching AI B-roll. Use for "/ai-reel-pipeline", "AI Reels Pipeline", "edit this video", "make a reel from this", or when Keisha uploads talking-head video for Instagram. Also use when Keisha asks to change how reels are edited, so the change is saved here.
---

# AI Reel Pipeline (Better Life With Keisha)

Turns a raw talking-head video into a finished 1080x1920 reel. Built on Keisha's "BLWK AI Reels Pipeline"
document, kept in full in `references/base-outline.md`. **Where this file and the base outline differ, this file
wins:** it holds the changes Keisha has made since.

## Rules Keisha has set (always apply)

**Footage**
- Edit the video Keisha provides. Their own footage and voice are the base. Do not replace them with a HeyGen avatar
  or create a new video from scratch.
- Keep Keisha's message. Cut restarts, stumbles and long pauses first; cut whole lines only to meet the time limit,
  and say which lines were cut.

**B-roll**
- Every person shown is a Black man or woman: attractive adult models, UGC style (handheld phone look, natural
  light, real homes and workplaces). Casual, stylish business attire where the scene calls for it.
- AI-generated clips that match what is being said at that exact moment.
- One visual per scene. Never repeat a clip or picture within a reel, including behind text panels.
- A reference photo Keisha supplies is used only in the scene it relates to. Example: two women at a cafe table only
  where the script is about teaching.
- Money or billing lines can show a Black woman handing another Black woman an invoice, both in stylish attire.

**Brand** (Better Life With Keisha Founder & Brand Intelligence Blueprint)
- Teal `#07BDD6` captions, gold `#E8BF44` highlights and CTA, brown `#4D2707`, deep red `#8B1509`, near-black `#050000`.
  Do not use the Glenn Hines wine/cream palette here.
- Headlines Cormorant Garamond, text Muli (published today as Mulish).
- Text scenes in the top half sit on a slightly transparent panel with that scene's own clip moving behind it.
- When Keisha gives on-screen hook text, use it word for word as `bigText` with `"hook": true` on scene 1: the whole line shows from the
  first frame, key phrase in teal. The reel must open on the first word of the hook. In storyboards sent to Keisha, write lines in full.
- On-screen copy: no em dashes, no hustle language, no income promises, no invented results or testimonials.

**Cover**
- Every reel has a cover graphic that matches it: Keisha as the subject from a real frame, teal hook, contrasting colors for the other
  words. Each cover's look follows its own hook and subject, so no two match exactly. Full rules in the `thumbnail-reel` skill.

**Approvals**
- Ask questions one at a time.
- Show the storyboard and the cost, and get a yes, before generating any paid clip. Stay under the approved amount.
- Send Keisha the finished video in chat. Nothing goes to Blotato, or any other scheduler, until Keisha approves it.

## Layout

Top 960px: B-roll or branded text scene. Bottom 960px: Keisha's footage, cropped. Gold line between them, teal caption
pill on the seam. 25 fps. Everything is driven by JSON; no new React code per reel.

## Workflow

Work in a project folder: copy `engine/` to `ai-reels-pipeline/` (if the repo already has that folder, use it),
rename `gitignore.txt` to `.gitignore`, run `npm install`, and
`pip install sherpa-onnx soundfile numpy "google-genai>=2.21.0"`.
Each reel lives in `reels/<reel-id>/`. Run commands from the project root.

1. **Cover first [GATE]**: run the `thumbnail-reel` skill (`../thumbnail-reel/SKILL.md`). Every reel gets a matching cover before the edit
   starts. Its first step needs the transcript from step 2, so run that command first and reuse it.
2. **Transcribe the original**: `python3 scripts/transcribe.py VIDEO reels/ID/raw-words.json`. It gives word timings and a
   Whisper cross-check. Watch the frames too.
3. **Cut**: write `reels/ID/edl.json` (`speed`, `max_pause`, `keep: [{start,end}]`), picking the best take of each line,
   then `python3 scripts/cut.py VIDEO reels/ID/edl.json public/avatars/ID.mp4`. Keep Keisha's natural pace: 1.05x speed at most (1.12x was too
   fast for Keisha). Must be 45 seconds or less: to save time cut a line, never speed up the voice, and say which line.
4. **Transcribe the cut** to `reels/ID/words.json`. Timings are now final; never rescale them. Confirm no words were clipped.
5. **Check the promises.** If Keisha says "seven words" or "three steps", count them. Confirm any comment keyword that two
   transcripts hear differently. Raise a mismatch as a question; do not change it silently.
6. **Fix captions**: `reels/ID/fixes.json` maps word index to corrected text (names, ChatGPT, quotes, the CTA keyword in capitals).
7. **Storyboard [GATE]**: 10-15 scenes, a new visual each, in `reels/ID/storyboard.json`, with prompts in `shots.json`.
   Formats are in `references/data-formats.md`. Show Keisha a simple table (line said, visual) and the cost.
8. **Generate B-roll [GATE: cost approved]**: `GOOGLE_API_KEY=... python3 scripts/generate_broll.py reels/ID/shots.json public/broll/clips`.
   View frames from every clip and check them against the rules above. Redo only the ones that fail.
9. **Assemble**: `python3 scripts/assemble.py reels/ID`. It blocks on reels over 45s, gaps, missing or short clips, repeated
   visuals and em dashes.
10. **Render**: `bash scripts/render.sh reels/ID`. Output is `out/ID.mp4` plus a review sheet.
11. **Review [GATE]**: check the sheet, duration, audio, caption spelling and brand rules. Fix and re-render, 3 rounds at most.
    Then send Keisha the video with its cover.

## B-roll generation notes

- The base outline names Google Veo. Google has shut Veo down on the Gemini API; its replacement is
  `gemini-omni-1.2-flash` (3-15s clips, 9:16). Listed at $0.07 per second at 720p in December 2026: check the current price.
- The key is a Gemini API key from aistudio.google.com/apikey **with billing on**. Free Tier allows no video; the script checks
  this first and stops with a clear message.
- Never ask for the key in chat. In a cloud session use the secure credential form (host
  `generativelanguage.googleapis.com`, header `x-goog-api-key`). Never write it to the repo.
- When Google is busy the script retries by itself. If a clip still says NOT MADE or "still running", run the same command again
  later: finished clips are skipped and running ones are collected, not paid for twice.
- A new paid Google account (Tier 1) is limited to 40 video requests a day, and failed tries seem to count. The limit resets at midnight Pacific.
  Plan about one reel a day until the tier goes up.
- Text and cards must not cover a face or the action of the scene. Set `objectPosition` (for example `center 20%`) on a storyboard scene to
  frame it. If a clip comes back with a border, crop to the picture instead of paying for a new one.
- Clip length must cover the scene plus 0.2s. Keep faces in the vertical middle: the top half crops a 9:16 clip.
- No Google billing? Offer Higgsfield if it is connected (check the credit cost first), or photos with gentle motion plus
  branded text scenes. Let Keisha choose.

## Privacy

Keisha's GitHub repo is public. Do not commit footage, renders, transcripts, storyboards, reference photos or keys. The
supplied ignore file covers these. Send Keisha a backup zip when pausing a project.

## Keep this skill current

This is a living skill. When Keisha asks for a change that should apply to future reels:
1. Add it to the rules above (edit the existing rule if it replaces one) and update `engine/` if code changed.
2. Add a line to `references/changelog.md` and raise the version in `.claude-plugin/plugin.json`.
3. Save it: commit it, and offer to update the copy in Keisha's Claude account.
A change meant for one reel only stays in that reel's files. If it is unclear which it is, ask.
