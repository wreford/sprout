# Digital mockup concept

The fictional Harbour Island demo's `activity-hi-tunnel-cross-passages` and `rfi-hi-01` supply project context, not a resolved design. The deliberately illustrative adjacent service corridor (4 m wide, 3.3 m high) shows a swept removal envelope crossing a cable tray; the proposed alternative translates it 610 mm toward the wall and raises it 160 mm. No acceptance, clearance or workface release is represented. Existing passage recovery disposition remains open.

Original Blender geometry/cameras `digital-mockup-scene.py`; original captions, grade and continuous noise-based ambient `digital-mockup-edit.py`. No stock footage/music. This is an edited sequence of rendered 3D stills, with restrained camera crop moves, not operational software. Run using Blender Cycles, FFmpeg and Python (Pillow, NumPy, SciPy; Inter and DM Mono fonts):

```sh
export MOCKUP_OUT=/tmp/taskiap-digital-mockup
blender -b --python tools/demo/digital-mockup-scene.py
MOCKUP_VIDEO="$PWD/2/lab/digital-mockup/digital-mockup.mp4" python tools/demo/digital-mockup-edit.py
```
