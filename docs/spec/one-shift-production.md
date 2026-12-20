# One Shift. One Plan. — production notes

One fictional Harbour Island shift, presented through interactive, isolated screens rather than a video. The guided player operates the same sandbox controls that the viewer can take over. Room memory is local to this demonstration; no operational records, traffic authorization, evidence approval or cross-device synchronization are implied.

## Production choices

- Use the actual TaskIAP marks, design tokens and display type. Narrow screens use a real phone-sized frame rather than a reduced desktop poster. Field signage must be physically legible; label the east gate **closed** and retain the access hold.
- Ontario construction context: foreperson, traffic control person, delivery staging area; outbox queue is used only for pending data.
- Use the published synthetic Harbour Island geometry, dated laydown reservations and detailed component hierarchy for the cutaways. The site view can be taken over independently and returned to the source app. LOD 0–3 replace parent geometry with selected details. Hidden 3D scenes stop their draw loop. Any geometric clearance is a concept check, not authorization.
- Narration uses a consistent synthetic cast, including a neutral, deliberately steady, lower-register HAL. Ontario wording in both the MP3 and timed transcript matches. All 11 chapters retain the 288.757-second narrative timeline.
- The original, continuous field-documentary score is deterministic synthesized ambience and percussion, with ducking baked at caption cue times. Do not assign HTMLMediaElement.volume repeatedly: iOS may announce those changes. The player only starts, pauses or seeks the score and lets the viewer decide whether to hear it. Optional offline score rebuild: python tools/demo/render-one-shift-score.py with NumPy, SciPy and FFmpeg installed; these are not browser dependencies.

Test the actual player at portrait and landscape phone size, especially sign legibility, chapter selection, model cutaways, Take control, returning to the working app and uninterrupted audio on chapter changes.
