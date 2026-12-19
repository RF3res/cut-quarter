# 009 jet engine spiral: quality

- Size 1080x1920, 24 fps, duration 34.4 s (under 40 s).
- quality_check.py: PASS (size, duration, audio, -14.2 LUFS, -1.5 dBTP).
- Loop: mean abs diff first vs last frame 0.12.
- Mux: ffmpeg 6.1 (mux.sh needs 7), so audio encoded directly with loudnorm chain and stream-copied into the video.
