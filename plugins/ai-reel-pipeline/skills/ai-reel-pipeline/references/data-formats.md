# Data formats

**edl.json** `{"speed":1.1,"max_pause":0.12,"keep":[{"start":4.10,"end":6.42}]}` (seconds in the original video)

**fixes.json** `{"84":"ChatGPT,","141":"PLAN"}` (word index from words.json)

**shots.json** `{"style_prefix":"...","shots":[{"name":"s01-hook","duration":"3s","prompt":"...","ref":"raw-footage/refs/photo.jpg"}]}`
`ref` is optional. Style prefix used so far:
> Vertical UGC-style smartphone footage, handheld with slight natural sway, realistic natural light, authentic lived-in
> setting, true-to-life skin texture. One continuous single-camera shot, no cuts. Medium shot: every face, and the hands,
> stay within the vertical middle of the frame with plenty of empty space above and below. Nobody talks to the camera.
> No on-screen text, no captions, no logos.

**storyboard.json**
`{"avatarSrc":"avatars/ID.mp4","avatarMarginTop":-280,"segments":[...]}`. Segments run end to end from 0 to the last frame.
Each has `startSec`, `endSec`, `video` (file in public/broll/clips) or `image` (path in public/broll), and optionally:
- `bubble`: text-message bubble over the clip
- `graphic` + `params`, drawn on the see-through panel over the clip:
  - `bigText`: `{"lines":["You were","teaching."],"accent":1}`
  - `chat`: `{"text":"...","typeSec":3.6}`
  - `countWords`: `{"words":[{"text":"What","at":0.04}],"accent":[3,4]}` (`at` = seconds into the scene)
  - `cta`: `{"keyword":"PLAN","revealSec":1.8,"offer":"FREE 90-Day Roadmap"}`
  - `invoice`: no params; a "$0.00 / never sent" bill along the bottom, no panel
Adjust `avatarMarginTop` per video so the full face shows below the caption pill.
