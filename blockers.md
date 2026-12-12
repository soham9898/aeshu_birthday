# 🚧 Blockers — finish these before the site goes live

_Audit: 8 Oct 2026. Updated: 10 Oct 2026._ The build passes
(`npm run build` ✅). The site is **not deployed yet**: there's no `gh-pages`
branch, and `https://soham9898.github.io/aeshu_birthday/` returns 404.

**Already done ✅:** 24 gallery photos + the finale photo, the love letter,
the 7 pheras / saat vachan, the letter animation, the quiz screen, the gate,
the candles, the fireworks, and the end credits.

Work top to bottom. 🔴 means the site is wrong or broken without it.

---

## 🔴 1. Must fix (the site is wrong without these)

- [x] **Set the real birthday date.** `BIRTHDAY_DATE` is now
      `2027-01-18T00:00:00` (`src/components/CountdownScreen.jsx:7`).
- [x] **The gate gives away its own answer.** The new question is _"when did
      we first talk? 📅💛"_ and the answer is **1 May 2026**. It accepts every
      common format: `1 may`, `1st May 2026`, `may 1st`, `01/05/2026`, `1-5-26`,
      `5/1/2026`, `2026-05-01`… (`src/gate.js`).
- [ ] ⏳ **PENDING: add her song.** Copy the mp3 to `public/audio/song.mp3`
      (exactly that name). Until then the site plays no music.
- [x] **Gift clue confirmed:** `'check under ur pillow 🛏️'` (`src/gift.js`).
- [x] **Quiz answers confirmed.** Q1, the first date, is now _taksh galaxy
      mall 🛍️_. Q2, who said "i luv u" first, is Soham.

- [ ] ⏳ **Set the birthday date back.** `BIRTHDAY_DATE` is `2026-01-18` right
      now, which skips the countdown. Change it to `2027-01-18T00:00:00`
      (`src/components/CountdownScreen.jsx:7`) before deploying.
- [ ] ⏳ **Is the gift in ur bag or under her pillow?** `src/gift.js` now says
      _"check inside my bag 👜"_, but the notes here (and section 7) still say
      pillow. Make sure the card matches the real place.

## 🟡 2. Content only you can finalize

- [ ] ⏳ **PENDING: voice note.** Record ~30 s, save it as
      `public/audio/voice-note.mp3`, then set `src/finale.js:28` to
      `'/aeshu_birthday/audio/voice-note.mp3'`.
- [x] **Reasons I love you.** Kept the 5 as they are.
- [x] **Letter proofread.** Fixed `khuch che → khush chu`,
      `sav this → sav thi`, `Hame → Have`, `ana krta → ena krta`,
      `kris → karis`, and removed the repeated _"maari saathe rehjo"_.
- [x] The two lines under the cake and the heartbeat line are kept.
- [x] Gift hint photo skipped (`GIFT_PHOTO = ''`).
- [x] **4 new chapters** (12 Dec 2026): the 7 golden letters (**FOREVER**),
      "us, wrapped", the mehndi game and aeki beki. Their words are in
      `src/letters.js`, `src/wrapped.js`, `src/mehndi.js` and `src/aekibeki.js`.
- [ ] _(Optional)_ **Snapchat streak.** Put the number in `SNAP_STREAK` and the
      date you checked it in `SNAP_STREAK_CHECKED_ON` (`src/wrapped.js`). At `0`
      that line stays hidden.

## 🔒 3. Privacy

- [x] **Decided: (a) accept it.** The repo stays public and uses free GitHub
      Pages. The photos, the letter, the gate answer and the gift clue are all
      visible to anyone who browses the repo.

## 🚀 4. Deploy

- [x] Committed the deletion of `suggestions.md` and pushed.
- [x] Deleted `public/audio/README.txt` and `public/photos/README.txt`.
- [ ] Add the song (and the voice note), then run `npm run deploy`. It builds
      the site and creates the `gh-pages` branch.
- [ ] On GitHub, go to **Settings → Pages → Deploy from branch → `gh-pages` /
      root** and save.
- [ ] Open `https://soham9898.github.io/aeshu_birthday/` and check that the
      photos, the finale photo, the song and the voice note load on the
      **live** URL, not just `npm run dev`.

## 💌 5. Auto email + SMS

- [x] **Dropped.** Removed the workflow and its README section.
      **You'll send her the link yourself at midnight** (see 7).

## 📱 6. Final dry run (on an Android phone like hers)

- [ ] Temporarily set `BIRTHDAY_DATE` to 2–3 minutes from now and watch the
      countdown, the last 10 seconds and the switch to the celebration. Then
      **set it back to `2027-01-18T00:00:00`** and redeploy.
- [ ] Do the whole flow once on the **live URL** on a phone (~390 px wide):
      gate (type `1 may`) → countdown → blow the candles (allow the mic) →
      song starts → gallery → quiz → us, wrapped → letter → reasons →
      mehndi (find ur name) → 7 pheras + heartbeat hold (it should vibrate) →
      aeki beki → scratch card → FOREVER → finale + voice note (the song
      should go quiet under it) → "Replay our day".
- [ ] Reload the page halfway once. It should say "welcome backkk" and keep
      the golden letters.
- [ ] Open the link in a fresh incognito tab and check that the gate appears.
      An unlock is remembered for that tab only.
- [ ] Send the **live** link to yourself on WhatsApp / Snapchat and check the
      preview: a golden heart lock n _"for ur eyes only… 🤫"_. (The address
      itself still has the word "birthday" in it.)

## 🎁 7. The night itself (17 → 18 Jan)

- [ ] Gift physically hidden **under her pillow** before midnight.
- [ ] Phone charged, and the link ready to send her by hand. With no
      auto email/SMS, this is how she gets it.
- [ ] _(Optional)_ A QR code of the live URL inside her birthday card.
