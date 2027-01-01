// TouchScroll Discovery Probe — JinSB 2.3.0
// Diagnostic only. This does NOT remap Camera Control or inject scroll gestures.
// It gathers the SpringBoard class/method information needed to identify the
// correct iOS-private event path before implementing the real tweak.

function safeLog(label, value) {
  try { log("[TouchScroll] " + label + ": " + String(value)); }
  catch (e) { log("[TouchScroll] " + label + ": <unprintable>"); }
}

function inspectClass(name) {
  try {
    const c = cls(name);
    if (!c) {
      log("[TouchScroll] class missing: " + name);
      return;
    }
    safeLog(name + " methods", c._shortMethodDescription());
    safeLog(name + " ivars", c._ivarDescription());
  } catch (e) {
    log("[TouchScroll] inspect failed for " + name + ": " + e);
  }
}

function inspect() {
  if (!pref("inspectClasses")) return;
  // Known capture-button-related class names seen in SpringBoard symbol data.
  [
    "SpringBoard",
    "SBCaptureHardwareButtonAppActivator",
    "SBCaptureButtonRestrictionServer",
    "SBCaptureButtonRestrictionCoordinator",
    "SBCaptureButtonCoachingHUDViewController",
    "SBHardwareButtonEvent",
    "SBPressGestureRecognizer"
  ].forEach(inspectClass);
}

inspect();
onPrefs(inspect);

// Older/general SpringBoard physical-button route. If this selector exists,
// log the event and pass it through unchanged. Camera Control may use a
// different path, so absence of events does not prove the hardware is unseen.
if (pref("watchPhysicalEvents")) {
  try {
    hook("SpringBoard", "_handlePhysicalButtonEvent:", (self, orig, event) => {
      try {
        safeLog("physical event class", event ? event.class() : "nil");
        safeLog("physical event", event);
        if (event && event.allPresses) {
          safeLog("allPresses", event.allPresses());
        }
      } catch (e) {
        log("[TouchScroll] event decode error: " + e);
      }
      return orig(event);
    });
    log("[TouchScroll] installed pass-through physical-event observer");
  } catch (e) {
    log("[TouchScroll] physical-event hook unavailable: " + e);
  }
}

log("[TouchScroll] probe loaded; no button behavior has been changed.");
