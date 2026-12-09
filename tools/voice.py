"""Generate narration with ElevenLabs for every voice/<slug>/lines.json that has no dur.json yet.
lines.json: {"voice_id": "...", "lines": [{"id": "v1", "text": "..."}, ...]}  (or a plain list of lines + VOICE_ID env)
Writes voice/<slug>/<id>.wav (44.1 kHz mono), <id>.json (character alignment) and dur.json."""
import base64, glob, json, os, subprocess, sys, time, urllib.request
KEY = os.environ.get('ELEVEN_KEY', '').strip()
if not KEY: sys.exit('no ElevenLabs key in the repository secrets')
DEF_VOICE = os.environ.get('VOICE_ID', '').strip()
done_any = False
for lf in sorted(glob.glob('voice/*/lines.json')):
    d = os.path.dirname(lf)
    if os.path.exists(os.path.join(d, 'dur.json')): continue
    spec = json.load(open(lf))
    lines = spec['lines'] if isinstance(spec, dict) else spec
    voice = (spec.get('voice_id') if isinstance(spec, dict) else None) or DEF_VOICE
    model = (spec.get('model') if isinstance(spec, dict) else None) or 'eleven_multilingual_v2'
    settings = (spec.get('voice_settings') if isinstance(spec, dict) else None) or {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.15, 'use_speaker_boost': True}
    durs = {}
    for l in lines:
        body = json.dumps({'text': l.get('say', l['text']), 'model_id': model, 'voice_settings': settings}).encode()
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128',
                                     data=body, headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
        for attempt in range(3):
            try:
                r = json.loads(urllib.request.urlopen(req, timeout=120).read()); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode()[:400]
                if attempt == 2 or e.code in (401, 402, 403): sys.exit(f'ElevenLabs refused line {l["id"]}: HTTP {e.code} {msg}')
                time.sleep(5)
        mp3 = os.path.join(d, l['id'] + '.mp3')
        open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
        wav = os.path.join(d, l['id'] + '.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '44100',
                        '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', wav], check=True)
        os.remove(mp3)
        json.dump(r.get('alignment'), open(os.path.join(d, l['id'] + '.json'), 'w'))
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout
        durs[l['id']] = round(float(out), 3)
        print(d, l['id'], durs[l['id']])
    json.dump(durs, open(os.path.join(d, 'dur.json'), 'w'), indent=1)
    done_any = True
print('voice done' if done_any else 'nothing to do')
