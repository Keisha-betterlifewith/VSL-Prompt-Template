---
name: thumbnail-reel
description: Make the cover graphic (thumbnail) for a @betterlifewithkeisha Instagram Reel from a real frame of the video, with Keisha as the subject, a teal hook and Better Life With Keisha fonts and colors. Runs first in the AI Reel Pipeline, and on its own. Use for "/thumbnail-reel", "reel cover", "cover graphic", "make a thumbnail for this reel", or changes to how covers look.
---

# Thumbnail Reel (Better Life With Keisha)

Every reel gets a matching cover, made first, before the edit. It sets the hook the reel has to deliver on.

## Rules Keisha has set
- **Every cover looks different.** The hook and the subject decide the layout, frame, expression and type style. Never stamp the same
  template on every reel. The colors and fonts are what make them a family.
- **Subject:** Keisha, in a real frame pulled from the reel, unless Keisha names someone or something else. Never generate, swap or
  retouch the face or body. If another person is requested, the pipeline's B-roll rule applies: Black men or women.
- **Hook words:** signature teal `#07BDD6`, the biggest thing on the cover.
- **Other words:** contrasting colors. Cream `#FFF9EE` lead-in line, near-black on a gold `#E8BF44` tag.
- **Background:** the real room from the video, slightly out of focus and see-through, with only a light shade behind the text so it
  reads. No flat brown or solid color backgrounds.
- **Fonts:** Cormorant Garamond for the hook and lead-in, Muli (Mulish) for the tag and handle.
- **Match the reel:** use the words Keisha says in the hook. No promise the reel does not keep, no em dashes, no income claims.
- Keisha's reference images are examples to model after, not to copy: a small lead-in line above a big serif hook, the subject
  overlapping the type for depth, one short tag, plenty of clean space.

- **Preferred style: `chest`.** Untouched frame, gold lead-in, teal hook across the chest, optional gold tag on top. Keep covers fresh
  inside this style by changing the hook, expression, italic or capitals, tag or gold underline, and size. Use the other layouts only
  if Keisha asks or the subject is not Keisha.
- If a tall hat reaches the tag, put the tag under the hook instead (`tagTop` about 1612) and keep it clear of letter tails.
- **Offer options.** Show 3 to 5 covers in the preferred style, each with a different hook from Keisha's own words and a different
  expression, and let Keisha pick.

## Choosing a look

| Layout | Looks like | Good for |
|---|---|---|
| `behind` | Big capitals, the head overlapping the bottom edge | Bold claims, wake-up calls, short hooks |
| `chest` | Untouched frame, italic hook across the chest | Personal stories, quotes, series, expressive faces |
| `editorial` | Left-aligned mixed type with a small label | Mindset lessons, mistakes, lists, "the truth about" topics |

Also vary `hookStyle` (`caps`, `italic`), `underline` (gold stroke), sizes, and the frame's expression. If the hook calls for
something these layouts cannot do (an object as the hero, a second person, a new composition), add a new layout to
`src/Cover.tsx` rather than forcing the hook into an old one. Check the last few covers first so the new one stands apart.

## Steps
Uses the `engine/` project from the `ai-reel-pipeline` skill (next to this folder: `../ai-reel-pipeline/engine`). Set it up as that
skill describes, plus `pip install "rembg[cpu]" opencv-python-headless`. Run from the project root.

1. **Hook:** transcribe the video if that is not done yet, and take the opening hook. Break it into a lead-in (2-4 words), a hook of
   2-4 strong words on 1-3 lines, and a tag (up to 5 words, the payoff).
2. **Frame:** `python3 scripts/cover.py frames VIDEO reels/ID`, then look at `cover-frames.jpg`. Choose eyes open and clear, no
   glare on glasses, face not blocked by the microphone, an expression that fits the hook. Show Keisha the pick if it is a close call.
3. **Look and text:** pick the layout from the table, then write `reels/ID/cover.json`:
   `{"layout":"behind","lead":"you’ve been","hook":["WORKING","FOR FREE"],"tag":"Try these 7 words","handle":"@betterlifewithkeisha"}`
   Optional: `shade` (0-1, how much the room darkens behind text, 0.42), `hookStyle`, `tail` (label under an editorial hook), and pixel tweaks `hookSize`, `hookTop`, `subjectX`, `subjectY`,
   `subjectScale`, `tagTop`.
4. **Render each option:** (one at a time, the cut-out needs a lot of memory; `chest` covers do not need it) `python3 scripts/cover.py make VIDEO reels/ID SECOND [OPTION]`; option `B2` reads
   `cover-B2.json`. Output: `out/ID-cover.png` (1080x1920) and
   `out/ID-cover-check.jpg` (phone size, plus the 3:4 profile-grid crop).
   If the cut-out drops part of the clothing (it often misses a sleeve), add points on that cloth in the 1080x1920 frame, for example
   `"clothes":[[60,1500],[1030,1500]]`, and render again. It is restored from the original frame. If the subject is shifted sideways or
   scaled down, check that no hard photo edge shows.
5. **Check both:** every hook word readable at phone size, nothing important outside y 240-1680, no word lost behind the head, nothing
   covering the eyes or mouth, labels clear of the letters, clean edges around the hair.
6. **Send Keisha the cover to approve.** It is uploaded as the reel's cover image when the reel is scheduled, never before approval.

To change how covers look for every reel, follow "Keep this skill current" in `ai-reel-pipeline`.
