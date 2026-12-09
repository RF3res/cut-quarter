"""Post every due, unposted item in facebook_queue.json to the Facebook Page, then mark it posted."""
import json, os, subprocess, sys, datetime
Q = "facebook_queue.json"
items = json.load(open(Q))
now = datetime.datetime.now(datetime.timezone.utc)
changed = False
for it in items:
    if it.get("posted"):
        continue
    due = datetime.datetime.fromisoformat(it["due_utc"].replace("Z", "+00:00"))
    if due > now:
        continue
    r = subprocess.run([sys.executable, "tools/post_facebook.py", "--video", it["video"], "--caption", it["caption"]], capture_output=True, text=True)
    print(r.stdout.strip()); print(r.stderr.strip()[-600:], file=sys.stderr)
    if r.returncode == 0:
        it["posted"] = now.isoformat(timespec="seconds")
        try:
            it["facebook_video_id"] = json.loads(r.stdout.strip().splitlines()[-1])["facebook_video_id"]
        except Exception:
            pass
        changed = True
    else:
        it["last_error"] = now.isoformat(timespec="seconds")
        changed = True
if changed:
    json.dump(items, open(Q, "w"), indent=2)
