"""Publish one vertical video as a Reel on the Cut Quarter Facebook Page.

Uses the official Graph API Reels publishing flow (start -> upload -> finish).
Secrets come from the environment only and are never printed:
  FB_PAGE_ID     the Page id
  FB_PAGE_TOKEN  a long-lived Page access token (pages_manage_posts, pages_read_engagement, pages_show_list)

Usage:
  python tools/post_facebook.py --video videos/001.mp4 --caption "..."
  python tools/post_facebook.py --video-url https://.../001.mp4 --caption "..."
"""
import argparse, os, sys, time, json, urllib.request, urllib.parse

GRAPH = os.environ.get("FB_GRAPH_VERSION", "v21.0")


def call(method, url, data=None, headers=None, body=None):
    if data is not None:
        body = urllib.parse.urlencode(data).encode()
    req = urllib.request.Request(url, data=body, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")
        token = os.environ.get("FB_PAGE_TOKEN", "")
        if token:
            msg = msg.replace(token, "***")
        sys.exit(f"Facebook API error {e.code}: {msg[:600]}")


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--video")
    g.add_argument("--video-url")
    ap.add_argument("--caption", required=True)
    ap.add_argument("--draft", action="store_true", help="upload but do not publish (for testing)")
    a = ap.parse_args()

    page, token = os.environ.get("FB_PAGE_ID"), os.environ.get("FB_PAGE_TOKEN")
    if not page or not token:
        sys.exit("FB_PAGE_ID and FB_PAGE_TOKEN must be set (GitHub secrets).")
    base = f"https://graph.facebook.com/{GRAPH}/{page}/video_reels"

    start = call("POST", base, {"upload_phase": "start", "access_token": token})
    vid = start.get("video_id")
    if not vid:
        sys.exit(f"start failed: {start}")
    up = f"https://rupload.facebook.com/video-upload/{GRAPH}/{vid}"

    if a.video:
        blob = open(a.video, "rb").read()
        res = call("POST", up, body=blob, headers={"Authorization": f"OAuth {token}", "offset": "0", "file_size": str(len(blob))})
    else:
        res = call("POST", up, body=b"", headers={"Authorization": f"OAuth {token}", "file_url": a.video_url})
    if not res.get("success"):
        sys.exit(f"upload failed: {res}")

    fin = call("POST", base, {
        "upload_phase": "finish", "video_id": vid, "access_token": token,
        "video_state": "DRAFT" if a.draft else "PUBLISHED", "description": a.caption,
    })
    if not fin.get("success"):
        sys.exit(f"finish failed: {fin}")

    # wait for processing so the log reflects the real outcome
    for _ in range(40):
        st = call("GET", f"https://graph.facebook.com/{GRAPH}/{vid}?fields=status&access_token={urllib.parse.quote(token)}")
        s = st.get("status", {})
        phase = s.get("video_status")
        if phase in ("ready", "published") or s.get("publishing_phase", {}).get("status") == "complete":
            break
        if phase == "error":
            sys.exit(f"processing error: {s}")
        time.sleep(15)
    print(json.dumps({"facebook_video_id": vid, "state": "draft" if a.draft else "published"}))


if __name__ == "__main__":
    main()
