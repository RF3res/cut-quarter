"""Write voice/_voices.json: the voices in the owner's ElevenLabs account (name, id, category) — no secrets."""
import json, os, urllib.request
KEY = os.environ.get('ELEVEN_KEY', '').strip()
out = {}
try:
    r = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/voices', headers={'xi-api-key': KEY}), timeout=60).read())
    out['voices'] = [{'name': v['name'], 'id': v['voice_id'], 'category': v.get('category')} for v in r.get('voices', [])]
except Exception as e:
    out['error'] = str(e)[:300]
try:
    s = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': KEY}), timeout=60).read())
    out['plan'] = {k: s.get(k) for k in ('tier', 'character_count', 'character_limit', 'status')}
except Exception as e:
    out['plan_error'] = str(e)[:300]
os.makedirs('voice', exist_ok=True)
json.dump(out, open('voice/_voices.json', 'w'), indent=1)
print(json.dumps(out)[:2000])
