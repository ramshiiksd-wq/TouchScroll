// TouchScroll Discovery Probe v0.2 — JinSB
// Diagnostic only. Does NOT scroll or remap anything.
// v0.1 confirmed Camera Control arrives via _handlePhysicalButtonEvent: as
// UIPressesEvent (press types 102/104, force 0/1). That path has press on/off
// but NO slide direction. v0.2 hunts for a slide/translation value on the
// capture gesture recognizers so the real tweak can map slide -> scroll.

function L(s){ try { log("[TouchScroll] " + s); } catch (e) {} }

function prop(obj, sel){
  try { if (obj && typeof obj[sel] === "function") return obj[sel](); } catch (e) {}
  return undefined;
}

function inspectClass(name){
  try {
    const c = cls(name);
    if (!c) { L("class missing: " + name); return; }
    L(name + " methods: " + c._shortMethodDescription());
    L(name + " ivars: " + c._ivarDescription());
  } catch (e) { L("inspect failed " + name + ": " + e); }
}

function inspect(){
  if (!pref("inspectClasses")) return;
  ["SBCaptureHardwareButtonAppActivator",
   "SBCaptureButtonRestrictionCoordinator",
   "SBPressGestureRecognizer",
   "SBHardwareButtonEvent"].forEach(inspectClass);
}
inspect();
onPrefs(inspect);

// Compact per-press line (readable slide curve) + slide-value hunt.
const SLIDE_SELS = ["value","translation","progress","fractionComplete","offset",
                    "zOffset","location","velocity","slideOffset","delta",
                    "cameraControlOffset","scrubValue","_currentValue"];
const RECOGNIZERS = ["SBPressGestureRecognizer","SBCaptureHardwareButtonAppActivator",
                     "SBCaptureButtonRestrictionCoordinator"];

function huntSlide(){
  RECOGNIZERS.forEach(function(cn){
    try {
      const arr = views(cn);
      for (let i = 0; i < arr.length; i++){
        const o = arr[i], found = [];
        SLIDE_SELS.forEach(function(s){
          const v = prop(o, s);
          if (v !== undefined && v !== null) found.push(s + "=" + v);
        });
        if (found.length) L(cn + "#" + i + " " + found.join(" "));
      }
    } catch (e) {}
  });
}

if (pref("watchPhysicalEvents")) {
  try {
    hook("SpringBoard", "_handlePhysicalButtonEvent:", (self, orig, event) => {
      try {
        const presses = event && event.allPresses ? event.allPresses() : null;
        if (presses) for (let i = 0; i < presses.length; i++){
          const p = presses[i];
          L("press type=" + prop(p,"type") + " phase=" + prop(p,"phase") +
            " force=" + prop(p,"force"));
        }
        huntSlide();
      } catch (e) { L("decode error: " + e); }
      return orig(event);
    });
    L("v0.2 observer installed — watching presses + hunting slide value");
  } catch (e) { L("physical-event hook unavailable: " + e); }
}

L("probe v0.2 loaded; no button behavior changed.");
