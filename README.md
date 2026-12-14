# Cut Quarter — media repo

Daily 30–40 s animated 3D cutaway shorts (Color-Coded Mechanism style) on the design secrets of everyday things.

- `niche.md` — niche, pillars, tone, style, voice, bios
- `topics.json` — topic queue (lowest priority first)
- `config.json` — channel settings
- `films/NNN-slug/` — film project; `lines.json` holds the narration (Kokoro voice `am_michael`)
- `quality.md`, `tools/quality_check.py` — checks every video must pass before publishing, and the measurement step
- `videos/`, `covers/` — published files (raw links are used for posting)
- `log.csv` — one row per published video
- `metrics.csv` — per-video, per-platform numbers (see `quality.md`)
- `reviews/latest.md` — weekly performance review

The `voice` workflow and `tools/voice.py` (ElevenLabs) are not used by the current pipeline.

Keep the repo public so the raw video links work for posting.
