# Cut Quarter — media repo

Daily 30–40 s animated 3D cutaway shorts (Color-Coded Mechanism style) on the design secrets of everyday things.

- `niche.md` — niche, pillars, tone, style, voice, bios
- `topics.json` — topic queue (lowest priority first)
- `config.json` — channel settings
- `voice/<date>-<slug>/lines.json` — narration requests; the `voice` workflow turns them into WAV + alignment with ElevenLabs
- `videos/`, `covers/` — published files (raw links are used for posting)
- `log.csv` — one row per published video
- `reviews/latest.md` — weekly performance review

Setup: add the ElevenLabs key as the repository secret `ELEVENLABS_API_KEY` (Settings → Secrets and variables → Actions). Keep the repo public so the raw video links work for posting.
