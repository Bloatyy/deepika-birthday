/* ════════════════════════════════════════════════════════════════════════════
   ✦  EVERYTHING YOU NEED TO PERSONALISE LIVES IN THIS ONE FILE  ✦

   • Change text → edit the quoted strings below.
   • Add media  → drop the file into /public (see the folder map), then add/edit its entry.
   • Write {herName}, {nickname} or {yourName} anywhere and it is replaced by the names in `site`.

   FOLDER MAP (paths below are relative to /public – no leading slash):

     public/
       images/   memory1.jpg  memory2.jpg …   ← your photos (jpg / png / webp)
       videos/   memory1.mp4  memory2.mp4 …   ← your videos (H.264 .mp4 plays everywhere)
       music/    background.mp3               ← optional soundtrack

   Photos keep their real aspect ratio automatically. A photo or video that is listed here
   but missing from /public is quietly skipped, so you can build it up bit by bit.
   Preview before midnight: open the site with  ?peek=<previewKey>  (see `countdown`).
   ════════════════════════════════════════════════════════════════════════════ */

/* ──────────────────────────────────────────────────────────────── 1. NAMES */
export const site = {
  pageTitle: 'A little surprise ✦', // browser-tab title during the countdown
  birthdayPageTitle: 'Happy Birthday, {herName} ✦', // browser-tab title after midnight
  herName: 'Deepika', // ← her name
  nickname: 'Panda', // ← her nickname (used for the cute little touches)
  yourName: '[Your Name]', // ← your name (letter sign-off + the ending screen)
}

/* ─────────────────────────────────────────────────────────── 2. COUNTDOWN */
export const countdown = {
  /**
   * Set to `true` to bypass the countdown timer and open straight into the birthday experience.
   * Switch back to `false` when you're ready to enforce the midnight timer.
   */
  bypass: true,

  /**
   * The moment the surprise opens. ALWAYS include the UTC offset so it can never be misread:
   *   India (Asia/Kolkata) = +05:30   →   17 December 2026, 12:00 AM sharp
   * After this moment passes, the site goes straight to the birthday experience.
   */
  target: '2026-12-17T00:00:00+05:30',
  displayTimeZone: 'Asia/Kolkata', // only used to print the date under the countdown
  heading: 'Something special is waiting for you...',
  subline: 'A little surprise, just for you.',
  finalHeading: 'Almost there...', // shown during the last 10 seconds
  showDate: true, // small "Opens at midnight · 17 December" line under the numbers

  /**
   * Secret key for previewing the finished experience before midnight (only YOU know it):
   *   https://your-site/?peek=sneakpeek            → jumps straight to the birthday experience
   *   https://your-site/?peek=sneakpeek&in=15      → rehearses the countdown: it ends in 15 seconds
   * Change the key to anything you like.
   */
  previewKey: 'sneakpeek',
}

/* ───────────────────────────────────────────────────────────────── 3. MUSIC */
export const music = {
  src: 'music/background.mp3', // ← put your soundtrack at public/music/background.mp3
  volume: 0.55, // 0 – 1
  // No mp3 there yet? The site plays a cheerful built-in party loop instead (upbeat, friends-and-fun vibe), so the
  // sound toggle always works. Set to false to hide the toggle until you add a file.
  useBuiltInMelodyIfMissing: true,
}

/* ──────────────────────────────────────────────────────── 4. BIRTHDAY REVEAL */
export const birthday = {
  headline: 'Happy Birthday!',
  nickname: 'a.k.a. {nickname} 🐼', // small line under her name on the hero screen
  message: 'I made you something, {nickname}. Take your time with it.',
  button: "Let's take a little trip down memory lane",
}

/* ───────────────────────────────────────────────────────── 5. INTRODUCTION */
export const intro = {
  lines: [
    { text: 'Some people make ordinary days feel extraordinary.', style: 'soft' },
    { text: "And then there's you, {nickname}.", style: 'big' },
  ],
}

/* ────────────────────────────────────────────────────── 6. PHOTO GALLERY
   frame options: 'polaroid' | 'film' | 'vintage' | 'gold' | 'tape' | 'arch'
   (leave `frame` out and one is chosen for you.)
   `caption` sits under the photo · `note` is the longer message shown in the fullscreen view.
   Add / remove / reorder chapters and photos freely – chapters are numbered automatically. */
export const gallery = {
  eyebrow: 'Our memories',
  title: 'A few frames I never want to lose',
  chapters: [
    {
      title: 'The little moments',
      subtitle: 'The ones nobody plans — and I remember best.',
      photos: [
        { src: 'images/memory1.jpg', frame: 'polaroid', caption: 'Panda ears, zero regrets', note: 'Some people try things on. You commit to the bit.' },
        { src: 'images/memory3.jpg', frame: 'vintage', caption: 'Hiding behind the straw', note: 'A camera appears and the drink becomes a shield. It never works, and it is perfect.' },
        { src: 'images/memory5.jpg', frame: 'film', caption: 'That look', note: 'The one that says “okay, take the picture — but quickly.”' },
        { src: 'images/memory6.jpg', frame: 'gold', caption: 'Somewhere in your thoughts', note: 'Wherever your mind goes, I hope it is somewhere lovely.' },
      ],
    },
    {
      title: 'The unforgettable days',
      subtitle: 'Dressed up, lights low, a night worth replaying.',
      photos: [
        { src: 'images/memory2.jpg', frame: 'gold', caption: 'All dressed up', note: 'Black, sparkle, a room full of people — and I only noticed one.' },
        { src: 'images/memory7.jpg', frame: 'polaroid', caption: 'Flash on, filter off', note: 'Midnight, a car park, terrible lighting. Somehow still my favourite.' },
      ],
    },
    {
      title: 'The random memories',
      subtitle: 'Nothing special happened. Everything was special.',
      photos: [
        { src: 'images/memory8.jpg', frame: 'tape', caption: 'Caught in the glass', note: 'Smudged door, bright afternoon, a reflection I would not trade.' },
        { src: 'images/memory4.jpg', frame: 'arch', caption: 'Very serious business', note: 'The glasses-and-angry-emoji era. Please never delete this one.' },
      ],
    },
    // {
    //   title: 'Moments worth keeping forever',
    //   subtitle: '…',
    //   photos: [ { src: 'images/memory9.jpg', caption: '…', note: '…' } ],
    // },
  ],
}

/* ───────────────────────────────────────────────────────── 7. VIDEO SCENES
   Put your videos in public/videos/ and list them here, in the order they should play.
   orientation: 'portrait' | 'landscape' – only a hint until the video loads (the real shape
   is detected automatically, so nothing is ever stretched). `message` is optional.
   TIP: convert phone videos to H.264 so they play everywhere — see README.md.            */
export const videos = {
  eyebrow: 'Scenes from us',
  title: 'A short film, starring you',
  items: [
    {
      src: 'videos/memory1.mp4',
      orientation: 'portrait',
      title: 'Placeholder · the first scene',
      caption: 'A few seconds I keep replaying.',
      message: 'Write a little note about this moment here — it shows up under the video.',
    },
    {
      src: 'videos/memory2.mp4',
      orientation: 'landscape',
      title: 'Placeholder · the second scene',
      caption: 'Add a short caption for this one.',
      message: '',
    },
  ],
}

/* ─────────────────────────────────────────────── 8. LITTLE THINGS THAT MATTER
   Each item becomes a little envelope. `label` is written on the front,
   `message` is what you read when you open it. Add or remove groups and items freely. */
export const littleThings = {
  eyebrow: 'The small stuff',
  title: 'Little things that matter',
  subtitle: 'Three little letters. Tap an envelope.',
  groups: [
    {
      title: 'Things I love about you',
      items: [
        { label: 'your smile', message: 'It starts small and then takes over your whole face. It is very difficult to stay in a bad mood around it.' },
        { label: 'your laugh', message: 'The kind that makes other people laugh just because you are. Never change it.' },
        { label: 'the panda in you', message: 'Panda ears in a shop? Obviously. Zero hesitation, total commitment. The nickname was never a coincidence, {nickname}.' },
      ],
    },
  ],
}

/* ──────────────────────────────────────────────────── 9. THE INTERACTIVE GIFT */
export const surprise = {
  eyebrow: 'One more thing',
  title: 'This one’s for you, {nickname}',
  hint: 'Tap the box',
  // First reveal – a photo and a message (leave `photo` empty for a message-only card)
  reveal: {
    photo: 'images/memory7.jpg',
    eyebrow: 'Happy Birthday, {herName}',
    title: 'Another year of you being you',
    message: 'May this one be gentle, bright, and entirely yours.',
  },
  lastButton: 'One last surprise?',
  // Hidden memory shown after "One last surprise?"
  extra: {
    photo: 'images/memory5.jpg',
    eyebrow: 'The one I almost didn’t show you',
    title: 'My favourite kind of day',
    message: 'The ordinary kind, with you somewhere in it.',
  },
}

/* ──────────────────────────────────────────────────────── 10. THE FINAL LETTER
   The whole letter is plain text – replace any of it with your own words.
   Each entry in `paragraphs` is one paragraph. */
export const letter = {
  hint: 'Tap to open',
  envelopeLabel: 'For {herName} · {nickname}',
  greeting: 'Dear {herName},',
  paragraphs: [
    'Happy Birthday, {nickname}!',
    'I don’t think words will ever be enough to explain how special you are to me. But I hope this little collection of memories reminds you of how much happiness you bring into my life.',
    'Thank you for being you. I hope this year brings you everything you’ve been wishing for and so much more.',
    'You deserve all the happiness in the world.',
  ],
  signOff: 'With love,',
  signature: '{yourName}',
}

/* ───────────────────────────────────────────────────────────── 11. THE ENDING */
export const ending = {
  line: 'And this is just another beginning...',
  sub: 'Happy Birthday, {herName} — my favourite {nickname}.',
  replay: 'Replay our memories',
  credit: 'made by hand, for you — {yourName}',
}

/* ────────────────────────────────────────── 12. HIDDEN STARS (tiny easter eggs)
   Small twinkling stars hide in a few spots. Each shows one message when tapped. */
export const secrets = {
  foundAll: 'You found every one. Consider this the real birthday wish. ✦',
  items: [
    { id: 'intro', message: 'You found a tiny star, {nickname}. Make a wish — I already made mine for you.' },
    { id: 'gallery', message: 'Psst… every photo here is a favourite. I couldn’t pick, so I didn’t.' },
    { id: 'things', message: 'There are a hundred more little things, {nickname}. I just ran out of envelopes.' },
    { id: 'ending', message: 'Secret ending: I would do this all over again. Every year.' },
  ],
}
