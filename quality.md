# Quality gate and measurement — Cut Quarter

Run this for every video **before scheduling or publishing it**. If any item fails, fix it and run again. If it cannot be fixed, publish nothing and tell the owner what failed.

## 1. Technical check

```
python3 tools/quality_check.py videos/NNN-slug.mp4
```

It must exit 0: 1080x1920, 30 s or more and under 40 s, has audio, loudness −14 ±1 LUFS, true peak at most −1 dBTP.

## 2. Manual check

Before rendering, write three different opening lines and pick one. Then record the answers in `films/NNN-slug/quality.md` (copy the list, answer yes/no):

- [ ] Three opening lines written; the chosen one is marked
- [ ] First second: the viewer understands what they are looking at
- [ ] First second: it raises a question the viewer wants answered
- [ ] First second: the strongest image comes first
- [ ] No intro, logo or greeting before the hook
- [ ] The video delivers what the opening promises
- [ ] Every fact has two independent sources or one official source
- [ ] No clipped or unreadable on-screen text (checked on stills)
- [ ] Topic and angle are new compared with `log.csv`

## 3. Measurement (after publishing is finished)

Never let this step block or delay publishing. `metrics.csv` in the repo is the record: one row per video and platform.

1. Add four rows (youtube, instagram, tiktok, facebook) for the new video.
2. Read sent posts from Buffer with metrics (`list_posts`, `includeMetrics: true`).
3. For every row whose `day7_final` is `no`: update `snapshot_date`, `age_days` and the numbers. If `age_days` is 7 or more and numbers were read, set `day7_final` to `yes` and leave the row alone afterwards. Facebook rows have no numbers: set them to `yes` at day 7 anyway.
4. Leave a cell empty when the number is not available. Never estimate. Buffer gives no watch time for YouTube and nothing for Facebook.
5. Commit and push `metrics.csv` together with `log.csv`.
6. Only if a Google Sheets tool is available in the session: copy the same rows to the sheet "Cut Quarter - video metrics", tab `metrics`, spreadsheet id `13ZgyzJFniRICDOhRyWg08--RK_rmvIcwqvlDLlHalds`. If not available, skip this item.
