# Changelog

## 1.2.5 (December 2026)
- Clip generation stops at once when Google's daily limit (40 requests on Tier 1, resets midnight Pacific) is used up. Plan one
  16-clip reel a day, two at most.
- Scheduling: upload with a Blotato upload link, schedule dated reels first, then use the next free slot, then read the schedule back.
- Post in Keisha's Blotato slots (Eastern): Sun 6:22 PM, Mon 5:52 PM, Tue 6:12 PM, Wed 10:00 AM, Thu 5:12 PM, Fri 6:22 PM, Sat 12:12 PM.
  Do not pick other times.
- Post every reel to Instagram, Facebook and TikTok. Keyword auto-replies run on Instagram and Facebook (one automation each). TikTok has
  none, so its caption sends people to comment the keyword on Instagram. TikTok covers are a frame of the video, not the cover image.
- Every Instagram post gets the AI label (`isAiGenerated: true`), because the B-roll is AI made. Keisha approved this for all reels so far.

## 1.2.4 (December 2026)
- `scripts/tilt.py` adds a free camera tilt inside a clip, so a face and a low prop (price tag, notebook) are both seen.
- `graphicDelaySec` also holds a message bubble until the line is spoken. The call-to-action card takes a `size` for longer phrases.
- Transcribe first and trust the words, not the file name: two of Keisha's file names were swapped.
- A clip still "in progress" after about 3 minutes has stalled: drop the job and send a simpler prompt.

## 1.2.3 (December 2026)
- Voice speed is 1.05x at most. If a reel runs over 45 seconds, a line is cut instead of speeding Keisha up.
- Hook text can show in full from the first frame (`hook: true`), key phrase in teal.
- Text panels are lighter, so the clip behind stays visible. `low: true` and `size` put big text under the faces.
- `graphicDelaySec` holds a text panel until the word is spoken, so text never gives a line away early.
- A clip that stalls twice at Google usually has too many people in it: simplify the scene.

## 1.2.1 (December 2026)
- Clip generation waits and retries by itself when Google answers "high demand", and no longer mistakes a failed job for a finished one.
- Invoice card and message bubble are smaller and sit at the top, so they never cover faces or the action. Scenes can set `objectPosition`
  to frame a clip. Google allows a new paid account 40 video requests a day.
- Covers: with a tall hat or cap, the gold tag goes under the hook (`tagTop` about 1612) so it does not cover the hat.

## 1.2.0 (December 2026)
- Covers: the `chest` style is preferred; 3 to 5 options are offered in that style, with different hooks and expressions. Added a gold
  underline option.

## 1.1.0 (December 2026)
- New `thumbnail-reel` skill, stacked at the front of the pipeline: a branded cover for every reel, with Keisha as the subject from a
  real frame, teal hook and contrasting supporting words. Three layouts to start; the look changes with each hook and subject.
- Cover backgrounds are the real room, slightly out of focus and see-through, not a flat brand color.

## 1.0.0 (December 2026), from editing the "Chair" reel
- Base: BLWK AI Reels Pipeline document.
- Uses Keisha's own footage and voice instead of a HeyGen avatar.
- B-roll shows Black men and women only, attractive adult models, UGC style, matched to the script.
- Gemini Omni replaces Google Veo, which Google retired. Added a billing check and resumable jobs.
- Better Life With Keisha brand colors and fonts replace the purple style.
- Slightly transparent top panels with a clip moving behind them.
- Invoice hand-off and cafe teaching scenes, based on Keisha's reference photos.
- One visual per scene, no repeats; reference photos only where they relate. Checked at assembly.
- Storyboard, cost and final video each need Keisha's approval. Nothing goes to Blotato before that.
- Added pause trimming, two-model transcription and balanced captions.
