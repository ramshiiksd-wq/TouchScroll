# TouchScroll JinSB Discovery Probe

This is a **diagnostic probe**, not the finished TouchScroll tweak.

## Install
1. Extract this ZIP.
2. In JinSB, add the extracted source folder as a source using a hosted `source.json`, or publish this folder using JinSB's source workflow.
3. Select **TouchScroll Discovery Probe** and inject it into SpringBoard.
4. Open JinSB's Log tab and copy the `[TouchScroll]` lines.
5. Test the Camera Control surface with:
   - a light touch and slide without clicking;
   - a press and slide;
   - a normal click/release.
6. Send the complete log back.

## What it checks
- Dumps method/ivar descriptions for SpringBoard and known capture-button-related classes.
- Observes the general SpringBoard `_handlePhysicalButtonEvent:` route if available.
- Passes observed events through unchanged.

## Important
- It does not scroll, suppress camera launch, or change Camera Control behavior.
- JinSB hooks run on SpringBoard's main thread; keep this diagnostic temporary.
- If no event is logged for Camera Control, the event likely travels through a different private path. The next step is to inspect the additional class/selector information and device logs, not to guess a selector.
