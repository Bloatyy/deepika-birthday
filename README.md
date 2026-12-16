# A Birthday Surprise ✦

A midnight countdown that turns into a cinematic, personal birthday experience:
photo chapters in real frames, video "scenes", little envelopes, a gift box, a final letter.

Built with **React + Vite + Tailwind CSS + Framer Motion + Lucide**.

```bash
npm install
npm run dev        # edit & preview at http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

---

## ⚠️ Before you share the link

In [`src/data/content.js`](src/data/content.js) the countdown has a switch:

```js
bypass: true,   // ← skips the countdown and opens the birthday experience immediately
```

It's handy while you build. **Set it to `false` before you deploy**, otherwise she can open the
surprise before midnight. (You can still preview the finished thing any time with the secret
preview link below, even when `bypass` is `false`.)

---

## Personalise it — one file

Everything lives in **[`src/data/content.js`](src/data/content.js)**, with comments on every block:

| What | Where in `content.js` |
| --- | --- |
| Her name / your name | `site` → `herName`, `yourName` (use `{herName}` / `{yourName}` anywhere) |
| Countdown date & texts | `countdown` |
| Birthday headline & button | `birthday` |
| Opening lines | `intro` |
| Photo chapters, captions, notes, frames | `gallery` |
| Video scenes (title, caption, message) | `videos` |
| Gift box + "one last surprise" | `surprise` |
| **The final letter (all of it)** | `letter` |
| Ending screen & replay button | `ending` |
| Hidden-star messages | `secrets` |
| Music | `music` |

### Where files go

```
public/
  images/   memory1.jpg  memory2.jpg  …     your photos
  videos/   memory1.mp4  memory2.mp4  …     your videos
  music/    background.wav                  soundtrack (a cheerful loop is included – replace it with your own song)
```

Paths in `content.js` are relative to `public/` — e.g. `src: 'images/memory3.jpg'`.
Add the file, add/edit its entry, save. The dev server reloads by itself.

**Photos** keep their real aspect ratio automatically (the build reads each file's true pixel size),
so portrait, landscape and square photos all sit correctly in every frame.
Frames: `polaroid`, `film`, `vintage`, `gold`, `tape`, `arch` — leave `frame` out and one is chosen.
Chapters are numbered automatically; use as many or as few as you like.
Phone photos are often huge — run `npm run optimize` to shrink anything over 1800 px
(aspect ratio untouched, originals backed up to `.originals/`).

**Videos** — use H.264 `.mp4` so they play on every browser (iPhone `.mov` files are often HEVC and won't
play in Chrome/Windows). With [ffmpeg](https://ffmpeg.org):

```bash
ffmpeg -i input.mov -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 128k -movflags +faststart \
  -vf "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'" public/videos/memory1.mp4
```

Portrait stays portrait, landscape stays landscape — shapes are read from the video itself.
Videos autoplay muted when they're mostly on screen, one at a time, and carry on to the next scene
when one ends. A listed video that isn't in `public/videos/` shows a "your video goes here" placeholder
**while you're editing** and is quietly left out of the live build. No videos at all → the whole
scenes section is skipped.

**Music** — `public/music/background.wav` is a cheerful party loop that plays when she taps the sound button. Want your own song? Drop an mp3/m4a/wav into `public/music/` and change `music.src` in `content.js`. It's played as normal audio, so it works on iPhones (even with the silent switch on) and Android. Music pauses automatically while a video with sound is playing, and when the tab is hidden.

---

## Preview before midnight

Use the secret key from `countdown.previewKey` (default `sneakpeek` — change it!):

- `https://your-site/?peek=sneakpeek` — jumps straight to the birthday experience
- `https://your-site/?peek=sneakpeek&in=15` — rehearses the countdown: it ends in 15 seconds,
  so you can watch the final-ten animation and the midnight transition

A wrong or missing key does nothing, so she can't stumble into it.

## How the countdown works

- The target is an absolute moment: `2026-12-17T00:00:00+05:30` (17 Dec, 12:00 AM, Asia/Kolkata).
  Always keep the `+05:30` offset in it.
- It's computed from the real clock on every tick — never a manually running timer.
- The device clock is checked against the web server's clock, so a phone with the wrong time
  can't open the surprise early or late.
- Open before midnight: countdown, then an automatic golden transition at 12:00:00 AM, no refresh.
  Open after midnight: straight to the birthday experience.

## Deploy

It's a static site. `npm run build`, then upload the `dist/` folder to Netlify, Vercel, Cloudflare Pages,
GitHub Pages, or any static host. Paths are relative, so sub-folders work too.
(Opening `index.html` directly from disk won't work — browsers block module scripts on `file://`.)

Remember: `bypass: false`, your names, your letter. ✦

## Good to know

- Works in current Chrome, Edge, Firefox and Safari (desktop, iOS, Android).
- The custom cursor only appears for real mice; touch screens behave completely normally.
- Respects "reduce motion" system settings.
- Sound can only start after a tap (browser rule), so the music button invites the first tap.
- `src/components/sections/` has one file per section if you ever want to restyle something;
  `src/components/sections/Frames.jsx` holds the photo frames.
