import type { PartId, Stage } from "./parts";

// The illustrated 3D models (12/13/2026), made with Higgsfield image-to-3D
// from Dr. Gombera's approved drawings (docs/art/2026-12-13-illustration-*).

export const MODEL_URL: Record<Stage, string> = {
  before: "/models/illustrated-torn.glb",
  after: "/models/illustrated-repaired.glb",
};

/** Where each numbered marker sits, as a point on the drawing: u across, v down (0 to 1). */
export type Hotspot = { part: PartId; label: string; u: number; v: number };

export const HOTSPOTS: Record<Stage, Hotspot[]> = {
  // Points measured on the drawn area of each drawing (its transparent margins left out).
  // The anchors marker sits just below and right of the repair so it never covers it (12/13/2026).
  before: [
    { part: "gluteus-medius", label: "Gluteus medius", u: 0.4, v: 0.22 },
    { part: "gluteus-minimus", label: "Gluteus minimus", u: 0.76, v: 0.36 },
    { part: "footprint", label: "Footprint", u: 0.47, v: 0.65 },
    { part: "bursa", label: "Trochanteric bursa", u: 0.07, v: 0.64 },
    { part: "greater-trochanter", label: "Greater trochanter", u: 0.27, v: 0.88 },
  ],
  after: [
    { part: "gluteus-medius", label: "Gluteus medius", u: 0.36, v: 0.26 },
    { part: "gluteus-minimus", label: "Gluteus minimus", u: 0.66, v: 0.4 },
    { part: "anchors", label: "Anchors and sutures", u: 0.42, v: 0.75 },
    { part: "greater-trochanter", label: "Greater trochanter", u: 0.28, v: 0.86 },
  ],
};

/** What each part looks like in the illustrated models (not clinical text). */
export const ILLUSTRATED_NOTE: Record<Stage, Record<PartId, string>> = {
  before: {
    "greater-trochanter": "The bone the tendons attach to.",
    "gluteus-medius": "Shown torn away from the bone. The torn end is frayed and red.",
    "gluteus-minimus": "Shown torn with the gluteus medius, just behind it.",
    footprint: "Shown bare (orange) where the tendons tore away.",
    bursa: "Shown irritated (pink) over the bone.",
    "it-band": "Not shown, so the tendons can be seen. It covers the outside of the hip.",
    anchors: "Not placed yet. Switch to After repair to see them.",
  },
  after: {
    "greater-trochanter": "The bone the tendons attach to.",
    "gluteus-medius": "Shown sewn back down onto the footprint.",
    "gluteus-minimus": "Shown repaired next to the gluteus medius.",
    footprint: "Covered again by the repaired tendon.",
    bursa: "Removed, so it no longer shows.",
    "it-band": "Not shown, so the tendons can be seen. It covers the outside of the hip.",
    anchors: "Anchors in the bone hold crossing sutures (blue) that press the tendon flat onto the bone.",
  },
};
