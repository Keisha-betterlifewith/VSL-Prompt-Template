---
name: thumbnail-reel
description: Make the cover graphic (thumbnail) for a @betterlifewithkeisha Instagram Reel from a real frame of the video, with Keisha as the subject, a teal hook and Better Life With Keisha fonts and colors. Runs first in the AI Reel Pipeline, and on its own. Use for "/thumbnail-reel", "reel cover", "cover graphic", "make a thumbnail for this reel", or changes to how covers look.
---

# Thumbnail Reel (Better Life With Keisha)

Every reel gets a matching cover, made first, before the edit. It sets the hook the reel has to deliver on.

## Rules Keisha has set
- **Every cover looks different.** The hook and the subject decide the layout, frame, background and type style. Never stamp the same
  template on every reel, and do not use the same layout twice in a row. The colors and fonts are what make them a family.
- **Subject:** Keisha, in a real frame pulled from the reel, unless Keisha names someone or something else. Never generate, swap or
  retouch the face or body. If another person is requested, the pipeline's B-roll rule applies: Black men or women.
- **Hook words:** signature teal `#07BDD6`, the biggest thing on the cover.
- **Other words:** contrasting colors. Cream `#FFF9EE` lead-in line, near-black on a gold `#E8BF44` tag.
- **Background:** a brand color that suits the mood (brown `#4D2707`, deep red `#8B1509`, near-black `#050000`) over a soft blur of the
  same frame, or the real room.
- **Fonts:** Cormorant Garamond for the hook and lead-in, Muli (Mulish) for the tag and handle.
- **Match the reel:** use the words Keisha says in the hook. No promise the reel does not keep, no em dashes, no income claims.
- Keisha's reference images are examples to model after, not to copy: a small lead-in line above a big serif hook, the subject
  overlapping the type for depth, one short tag, plenty of clean space.

## Choosing a look

| Layout | Looks like | Good for |
|---|---|---|
| `behind` | Big capitals, the head overlapping the bottom edge | Bold claims, wake-up calls, short hooks |
| `chest` | Untouched frame, italic hook across the chest | Personal stories, quotes, series, expressive faces |
| `editorial` | Left-aligned mixed type, subject off to one side, label | Mindset lessons, mistakes, lists, "the truth about" topics |

Also vary `bg` (`brown`, `red`, `black`, `room`), `hookStyle` (`caps`, `italic`), sizes, and the frame's expression. If the hook calls for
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
   Optional: `bg`, `hookStyle`, `tail` (label under an editorial hook), and pixel tweaks `hookSize`, `hookTop`, `subjectX`, `subjectY`,
   `subjectScale`, `tagTop`. For a close call, render two or three looks and let Keisha choose.
4. **Render:** `python3 scripts/cover.py make VIDEO reels/ID SECOND`. Output: `out/ID-cover.png` (1080x1920) and
   `out/ID-cover-check.jpg` (phone size, plus the 3:4 profile-grid crop).
5. **Check both:** every hook word readable at phone size, nothing important outside y 240-1680, no word lost behind the head, nothing
   covering the eyes or mouth, labels clear of the letters, clean edges around the hair.
6. **Send Keisha the cover to approve.** It is uploaded as the reel's cover image when the reel is scheduled, never before approval.

To change how covers look for every reel, follow "Keep this skill current" in `ai-reel-pipeline`.
