# Quality check, DWG 008 (road salt in the cold)

Opening lines considered:
1. "Salt melts ice. Until it gets really cold." (chosen; hook on screen: WHY DOES SALT STOP WORKING?)
2. "Ever wondered why salt stops working on ice?"
3. "Road salt has a temperature limit."

- [x] Three opening lines written; the chosen one is marked
- [x] First second: the viewer understands what they are looking at (a road section with ice)
- [x] First second: it raises a question the viewer wants answered (why salt stops working)
- [x] First second: the strongest image comes first (the whole road with its ice)
- [x] No intro, logo or greeting before the hook
- [x] The video delivers what the opening promises
- [x] Every fact has two independent sources or one official source (FHWA Manual of Practice for an Effective Anti-Icing Program: rock salt not recommended below about -10 C / 15 F, calcium chloride needed for colder; Minnesota Stormwater Manual: avoid dry rock salt below 15 F because it is too slow; Maine DOT salt chemistry guide: freezing-point depression)
- [x] No clipped or unreadable on-screen text (checked on stills at 1080x1920)
- [x] Topic and angle are new compared with log.csv

Technical: tools/quality_check.py passes (1080x1920, 36.8 s, -14.5 LUFS, -1.5 dBTP). The mux step of core/render/mux.sh could not run here (needs ffmpeg 7; the box has 6.1), so audio was encoded with the owner's loudnorm chain directly and the video copied without re-encoding.
