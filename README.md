# ✦ Universal Explorer · Khám Phá Vũ Trụ

A personal, bilingual (English / Tiếng Việt) web app that reads the "energy" of each day for you and turns it into grounded guidance for growth.

It combines:

| Lens | What's computed | Source |
|---|---|---|
| Western astrology | Natal Sun/Moon/Rising, today's planets, retrogrades, transits to your chart, moon phase | `astronomy-engine` (real planetary positions) |
| Numerology | Life Path, Expression (from name), Birthday, Personal Year/Month/Day, Universal Day | Pythagorean system |
| Vietnamese / Eastern | Âm lịch, Can Chi (day/month/year), con giáp, bản mệnh (Nạp Âm), Ngũ Hành relation with today, tiết khí | Hồ Ngọc Đức lunar algorithm (UTC+7) |
| Bát Tự (Tứ Trụ) | Four pillars from real solar terms, hidden stems, ten gods, Day Master strength, five-element balance, favorable elements, 10-year luck pillars (start age from solar terms), today's ten god | `src/lib/bazi.ts` |
| Tử Vi Đẩu Số | 12 palaces, Mệnh/Thân, Cục, 14 main stars, key auxiliary stars (Tả Hữu, Xương Khúc, Lộc Tồn, Kình Đà, Khôi Việt, Không Kiếp, Thiên Mã), Tứ Hóa, Mệnh chủ/Thân chủ, đại hạn, lưu niên | `src/lib/tuvi.ts` (Vietnamese school) |
| Buddhist path (Phật pháp) | Words of the Buddha: 39 teachings with verified canonical sources (Dhammapada verses, DN 16, MN 10/19/22/131, SN 36.6/45.2/56.11, AN 1.49–52/3.65, Sn 1.8, Ud 1.10, Diamond and Heart Sūtras), each with a reflection question and practice; you choose one each day (or draw one), write your reflection, keep favorites and history, and it becomes the thread of your Dharma guidance. Also Phật lịch, Sóc/Vọng and thập trai days, upcoming Buddhist holidays (Phật Đản, Vu Lan, vía Quán Thế Âm…), mind states from your check-in (five hindrances + sorrow, with antidotes), meditation timer with bell and practice log, and Claude guidance structured by the Four Noble Truths | `src/lib/dharma.ts` |
| Tarot | Full 78-card Rider–Waite–Smith deck (bilingual names, upright/reversed meanings), 4 spreads (card of the day, past/present/future, situation/challenge/advice, Celtic Cross), cryptographic shuffle, pick your own cards; Claude reads the spread with a choice of cards-only, +profile or full context | `src/lib/tarot.ts` |
| Face & palm (Nhân tướng) | Photos of your face (front and side profile for ears/temples) and palms, plus your voice. In the browser, MediaPipe Face Landmarker (478 points), Hair Segmenter (real hairline) and Hand Landmarker (21 points, 3D) measure the Three courts, face shape by the five elements, eye/brow/nose/mouth proportions, symmetry, hand type, finger ratios (2D:4D). Claude then reads the photos with Eastern physiognomy (Tam đình, Ngũ nhạc, Ngũ quan, 12 palaces) and palmistry (lines, mounts). Own photos only; photos are never stored unless you opt into small thumbnails | `src/lib/physiognomy.ts` |
| Voice | 20–30 s read-aloud sample analyzed in the browser: pitch (YIN), intonation, clarity (HNR, Boersma autocorrelation), brightness (FFT spectral centroid), pace (syllable nuclei after De Jong & Wempe, tuned on Vietnamese), pauses, loudness. Used for the Five Tones (Ngũ âm) in Nhân tướng and for optional daily voice check-ins compared with your own baseline. Audio is never stored or uploaded | `src/lib/voice.ts` |
| Acupressure (Bấm huyệt) | 80 points (WHO standard locations, Hán-Việt/pinyin/English names, how to find and press, cautions, 🤰 pregnancy flags) and 37 symptoms (accent- and typo-tolerant search: "ho khang" finds Ho khan), each with self-care tips and when to see a doctor; emergency phrases (chest pain, stroke signs…) show a 115 alert instead. Points are shown on a 3D mannequin (three.js), placed by the traditional cun proportions (elbow→wrist = 12 cun, knee→ankle = 16…) and snapped onto the skin; preset views for face, nape, palm, back of hand, foot and sole. Claude can also suggest points for a free-text description, choosing only from the catalog | `src/lib/acupoints.ts`, `src/lib/body3d.ts` |
| Ripples (Duyên khởi) | A thought or an act goes in the centre of a map; Claude traces it both ways — outward into what it conditions (body, mind, people close to you, work, the wider circle, the living world; right away, over days, over years) and back into what gave rise to it. Drawn as concentric ripples in SVG: what it leads to above the line, what it came from below, outward is further in time, faint means it is only a guess; feedback loops arc back to the centre. Tap a point to follow its thread, ask "and then what?" to grow it a step further, or mark weeks later whether it actually happened. Framed as conditionality, never prediction: the one place of freedom is intention (tác ý) | `src/lib/ripple.ts` |
| Discover (Khám phá) | One new thing a day, from every field there is: 60 seeds across 20 fields (the very small, matter, cells, your body, the brain, evolution, plants, animals, the ocean, the Earth, climate, the sky, the universe, numbers, machines, history, language, art, trade, the mind). You **guess first** — a slider on a log scale, or one answer out of three — then see how far off you were, the real answer with its source, and one small thing to carry into the day. Each discovery becomes a **star in your sky**, grouped by field into constellations drawn in the order you lit them. Stars **dim unless you come back**: a short review on a 1–3–7–21–60 day ladder relights them. The facts and numbers all come from the catalog, never from the model; Claude is only asked to explain what is already written down | `src/lib/discovery.ts` |
| Keyboard (Đàn organ) | A 61-key keyboard (C2–C7) you play by clicking (lower on the key is louder) or on the computer keyboard (Z–M and Q–U rows, by physical key so Telex doesn't get in the way; ← → shift an octave), with buttons to switch between 11 instruments — piano, electric piano, organ, strings, flute, brass, guitar, đàn tranh, bass, music box, marimba — and a row of drum pads. Everything is synthesized in the browser with Web Audio, no samples: the piano is rendered string by string (stiff-string overtones, each fading at its own rate, a warm long-ringing bass and a bright short treble, hammer thud), guitar and đàn tranh are Karplus–Strong plucked strings. **Compose with AI**: describe the music, pick a length (20 s – 3 min) and optionally the instruments; Claude writes and arranges an original wordless piece for up to six parts as JSON. On playback the keys go down by themselves, each part in its own colour, with slightly human timing; a mixer lets you mute a part or give it another instrument while it plays. Save pieces to your library, download them as JSON, or open a JSON file again | `src/lib/piano.ts`, `src/lib/pianoAudio.ts` |
| Nature | Season, sunrise/sunset, daylight, next full/new moon | `astronomy-engine` |
| Weather & air | Temperature, feels-like/heat stress, humidity, 24h pressure change, UV (and high-UV hours), rain, US AQI and PM2.5, plus body-clock tips from real sunrise/sunset | Open-Meteo (free, no key) |
| Sky events | Planets visible this evening and before dawn from your location, next meteor showers (with Moon brightness), next lunar/solar eclipses and the next one visible where you live | `astronomy-engine` |
| Live space data | Astronomy Picture of the Day, solar flares, CMEs, geomagnetic storms, near-Earth asteroids, Kp index + 3-day forecast, solar wind | NASA Open APIs (APOD, DONKI, NeoWs) + NOAA SWPC |
| **You** | Profile (birth data, life situation, goals, challenges, values), daily check-in (mood, energy, feelings, thoughts) and a free-form **diary** | You |

Claude weaves all of it into a daily reading, can give a deep reading of your Tử Vi + Bát Tự charts, and you can ask follow-up questions.

Tử Vi and Bát Tự need your birth time; gender sets the direction of đại hạn / đại vận. Births from 23:00 count as the next day (giờ Tý).

## Growth overview

**Progress (Tổng hợp)** brings everything in `my_data/` together for 7 days, 30 days, 90 days or 1 year:
- Stat tiles with the change against the previous period: check-in days, streak, average energy and mood, meditation minutes, diary entries and words, readings.
- Energy and mood trends (daily points plus a 7-day average), weekly meditation minutes, a practice calendar, your most-named feelings, readings by type and recurring tarot cards.
- A Claude growth review with concrete next steps, saved to the Library.

## Readings library

Every reading and follow-up chat (daily, Tử Vi & Bát Tự, Buddhist path) is saved automatically. Open **Library (Thư viện)** to read them again. You can filter by category, search (accents optional), copy, download as Markdown, delete, or jump back with **Continue this chat**.

Readings keep streaming when you switch tabs; a pulsing dot marks the tab that's still writing. Progress is saved every couple of seconds, so if the page is reloaded mid-reading, what was written stays saved and is marked as interrupted.

## What actually affects you

Each check-in stores that day's air quality, heat, humidity, pressure change, rain, UV, Kp, Moon brightness and day length (older check-ins are backfilled from Open-Meteo history). After 10+ days, **Journal → What actually affects you** shows how each factor correlates with *your* energy and mood. It uses a diverging bar chart, hover details and a numbers table. The reliability threshold (|r| ≥ 2.5/√n) is deliberately strict because ~9 factors are tested at once. Only reliable findings are passed to Claude, and factors with no clear link are explicitly not claimed.

## Writing your diary

Open **Journal (Nhật ký)** → write in **Write your diary**, pick a past date to backfill if you like, and press **Save** (or ⌘/Ctrl + Enter). Drafts are kept automatically. You can write several entries a day, and edit or delete them later. The Today tab has a shortcut button. Your guide reads today's entries and short excerpts from the last few days when it writes your reading.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

**Claude access:** by default, the server uses your existing **Claude Code login**. It runs the local `claude` CLI in headless mode, with no tools, MCP servers or project settings, so you don't need an API key. If you ever want to use the Anthropic API instead, put `ANTHROPIC_API_KEY=...` in `.env` and it switches automatically. See `.env.example` for all options (model, effort, NASA key).

**NASA:** works out of the box with `DEMO_KEY` (about 30 requests/hour, cached for an hour per day). Get a free key at https://api.nasa.gov and set `NASA_API_KEY` for more.

### Production

```bash
npm run build
npm start        # serves the built app + API on http://localhost:8787
```

## Photos & privacy

Face and palm photos are measured locally in your browser. The MediaPipe models are downloaded once into `.cache/models/` and served by the local server. For the reading itself, the photos are sent to Claude. They are never written to `my_data/`: only the measurements and the reading are saved, plus small thumbnails if you tick that option. Physiognomy and palmistry are cultural traditions, not science, and the guide is instructed never to infer ethnicity, health, lifespan, orientation or attractiveness.

## Your data

Everything you enter (profile, check-ins, diary, readings, meditation log, discoveries, piano pieces, language) is saved as JSON files in **`my_data/`** in this folder, one file per collection. The folder is **gitignored**, so it never gets committed. Set `DATA_DIR` in `.env` to keep it somewhere else, like a synced folder.

The browser also keeps a copy in localStorage. That way the app keeps working if the server is down; the footer then shows "my_data offline" and your changes are written to disk as soon as the server is back. The newer copy of each collection wins. Data from before this feature is moved into `my_data/` automatically the first time you open the app.

The server listens on `127.0.0.1` only, so other devices on your network can't read your diary. Only the day's context is sent to Claude when you ask for a reading. **Profile → Export backup** still gives you a single JSON file (backup files are gitignored too).

## Project layout

```
server/
  index.ts     Express API: /api/data (my_data), /api/cosmos (NASA), /api/guide and /api/compose (streaming Claude)
  data.ts      Atomic JSON storage in my_data/
  claude.ts    Claude backends: Claude Code CLI (default) or Anthropic SDK
  nasa.ts      NASA APOD / DONKI / NeoWs + NOAA Kp, with caching
  prompt.ts    The guide's system prompt
  compose.ts   The composer's prompt and the JSON format it writes
src/
  lib/astro.ts       Planets, aspects, ascendant, moon, sun times, seasons
  lib/lunar.ts       Vietnamese lunar calendar, Can Chi, Nạp Âm, Ngũ Hành, tiết khí
  lib/numerology.ts  Numerology numbers and meanings
  lib/snapshot.ts    Combines everything and renders the context sent to Claude
  lib/i18n.ts        English / Vietnamese strings
  lib/acupoints.ts   Acupoints, symptoms and search
  lib/body3d.ts      Procedural 3D body with landmarks and cun proportions
  lib/acuPlacement.ts Where each acupoint sits on the body
  lib/ripple.ts      Duyên khởi taxonomy, the map's parser, layout and stats
  lib/discovery.ts   The 60 seeds, your sky of stars and the review ladder
  lib/piano.ts       Keys, instruments, the saved song format, reader for Claude's compositions
  lib/pianoAudio.ts  Synthesized instruments and drums, and the song player
  lib/composeStore.ts AI composing that keeps going across tabs, and the unsaved draft
  components/        Dashboard, check-in, NASA card, guidance chat, journal, profile
```

> The symbolic systems here are meant as mirrors for reflection, not predictions.
