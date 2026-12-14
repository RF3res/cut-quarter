#!/usr/bin/env python3
"""Technical quality gate for a finished short. Exit code 0 = pass, 1 = fail.

Usage: python3 tools/quality_check.py videos/NNN-slug.mp4
"""
import json
import re
import subprocess
import sys

WIDTH, HEIGHT = 1080, 1920
MIN_S, MAX_S = 30.0, 45.0
TARGET_LUFS, TOL_LUFS = -14.0, 1.0
MAX_PEAK_DB = -1.0


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


def main(path):
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                            "-of", "json", path]).stdout)
    video = [s for s in probe["streams"] if s["codec_type"] == "video"]
    audio = [s for s in probe["streams"] if s["codec_type"] == "audio"]
    duration = float(probe["format"]["duration"])
    results = [
        ("size", bool(video) and (video[0]["width"], video[0]["height"]) == (WIDTH, HEIGHT),
         f'{video[0]["width"]}x{video[0]["height"]}' if video else "no video"),
        ("duration", MIN_S <= duration <= MAX_S, f"{duration:.1f}s"),
        ("audio", bool(audio), f"{len(audio)} stream(s)"),
    ]
    if audio:
        log = run(["ffmpeg", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true",
                   "-f", "null", "-"]).stderr
        summary = log[log.rindex("Summary:"):]
        lufs = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
        peak = float(re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
        results.append(("loudness", abs(lufs - TARGET_LUFS) <= TOL_LUFS, f"{lufs} LUFS"))
        results.append(("true peak", peak <= MAX_PEAK_DB, f"{peak} dBTP"))
    for name, ok, detail in results:
        print(f'{"PASS" if ok else "FAIL"}  {name}: {detail}')
    return 0 if all(ok for _, ok, _ in results) else 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
