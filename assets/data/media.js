/* Hand-maintained media for the dynamic task scenes (Home) and task pages.
   Leave a field empty ("") until real material exists; the site then shows the animated schematic with a
   "recording coming soon" chip. Paths are relative to the site root.

   To add a recording:   put assets/media/<task-id>.mp4 (and an optional poster .jpg) and fill "video"/"poster".
   To add a screenshot:  put assets/media/<task-id>.png and fill "image".
   Use real captures from the task container only (agent trajectory, reference run, or the app itself).

   Keep `home: true` on the tasks that should appear in the Home page scene carousel, in this order. */
window.FW_MEDIA = {
  "ingolstadt-gtfs-peak":                 { home: true, video: "", poster: "", image: "", caption: "SUMO-GUI replay of the all-day bus service" },
  "openingdesign-bonsai-aperture-framing": { home: true, video: "", poster: "", image: "", caption: "Blender/Bonsai desktop session authoring the framing" },
  "slime-cua-rl":                         { home: true, video: "", poster: "", image: "", caption: "Training launch and OSWorld rollouts" },
  "multienv-replay-reliability":          { home: true, video: "", poster: "", image: "", caption: "Fault-injected replay in the terminal" },
  "lighthermes-memory-refactor":          { home: false, video: "", poster: "", image: "", caption: "" },
  "active-inference-lacan-audit":         { home: false, video: "", poster: "", image: "", caption: "" },
  "vibclean-hum":                         { home: false, video: "", poster: "", image: "", caption: "" },
  "runsheet-update":                      { home: false, video: "", poster: "", image: "", caption: "" }
};
