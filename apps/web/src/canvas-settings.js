// The canvas's device settings that a host shows in its own settings
// instead of the canvas menu (the Obsidian plugin's settings tab, the
// toolbar-and-settings spec): the pen's feel, handwriting recognition and
// what the canvas shows. They stay where the canvas has always kept them,
// in `bedrock.settings.v1` on the device, with the same names and values,
// so settings saved before they moved keep working, and the web app (which
// has no host) keeps them in its menu.
//
// Free of the DOM and of the engine, so the plugin can import it.

export const SETTINGS_KEY = 'bedrock.settings.v1';
export const MAX_CURVE_POINTS = 6;
export const RECOGNIZE_MODES = ['both', 'live', 'careful'];
export const SMOOTHERS = ['modeler', 'classic'];

/** What turning "Mirror my notes" on agrees to (consent version 4). */
export const MIRROR_CONSENT_TEXT = 'Mirror your notes to improve Bedrock\'s handwriting recognition?\n\n'
  + 'Bedrock will keep a copy of the handwriting in all your notes, including the notes you have now, in its private training backend, and keep it up to date as you write. '
  + 'Your strokes are sent where they are on the page, with their timing, so recognition can learn from notes exactly as they were written.\n\n'
  + 'Only handwriting is sent: no typed text, pictures, highlighter, titles, file names or folders. '
  + 'When you erase something, it is deleted from the copy too. Deleting a note deletes its copy. '
  + '"Delete my contributions" on the Train page deletes everything.\n\n'
  + 'You can turn this off at any time in the settings.';

/** What turning automatic performance reports on agrees to. */
export const AUTO_PERF_CONSENT = 'Send performance reports automatically?\n\n'
  + 'When Bedrock is slow (the pen lags, it stutters, a tap or a save takes long), it sends a short report to the Bedrock team by itself: '
  + 'what was slow and for how long, and what Bedrock was doing then (job names such as "save", the tool, a rough stroke count and zoom, how handwriting is read, the app version and the kind of device).\n\n'
  + 'No notes, no words, no file names, nothing about you. At most 3 reports a day. You can switch this off in the menu at any time.';

/** A hand-made pressure curve: its inner points [[x, y], ...] sorted, in
 *  range and at most MAX_CURVE_POINTS; anything else is null. */
export function validCurve(c) {
  if (!Array.isArray(c)) return null;
  return c.filter((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
    .map(([x, y]) => [Math.min(0.98, Math.max(0.02, x)), Math.min(1, Math.max(0, y))])
    .sort((a, b) => a[0] - b[0])
    .slice(0, MAX_CURVE_POINTS);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Each setting a host shows, by its name in `bedrock.settings.v1`: what
 *  a stored value means (anything missing or broken gets the default). */
export const HOST_SETTINGS = {
  // Pressure feel, -100 (firm) .. 100 (soft); 0 is linear.
  pressure: (v) => (Number.isFinite(v) ? clamp(v, -100, 100) : 0),
  // Inner points of a hand-made curve, or null to follow the slider.
  pressureCurve: (v) => validCurve(v),
  // Steady-hand smoothing for every pen, 0..100.
  smoothing: (v) => (Number.isFinite(v) ? clamp(v, 0, 100) : 0),
  // 'modeler' (Ink Stroke Modeler) or 'classic' (Bedrock's own filters).
  smoother: (v) => (v === 'classic' ? 'classic' : 'modeler'),
  fingerDraw: (v) => !!v,
  recognize: (v) => v !== false,
  recognizeMode: (v) => (RECOGNIZE_MODES.includes(v) ? v : 'both'),
  scribbleErase: (v) => v !== false,
  spelling: (v) => v !== false,
  hoverPreview: (v) => v !== false,
  showMinimap: (v) => v !== false,
  showLatency: (v) => !!v,
};

function stored(storage) {
  try {
    const s = JSON.parse(storage?.getItem(SETTINGS_KEY) || '{}');
    return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  } catch (_) { return {}; }
}

/** The host settings as the canvas reads them from `storage`. */
export function readHostSettings(storage = globalThis.localStorage) {
  const s = stored(storage);
  return Object.fromEntries(Object.entries(HOST_SETTINGS).map(([k, f]) => [k, f(s[k])]));
}

/** Only the host settings in `patch`, each made valid. */
export function hostPatch(patch) {
  return Object.fromEntries(Object.entries(patch || {})
    .filter(([k]) => Object.hasOwn(HOST_SETTINGS, k))
    .map(([k, v]) => [k, HOST_SETTINGS[k](v)]));
}

/** Writes the host settings in `patch` into the canvas's stored settings,
 *  leaving every other setting there as it was. Returns what was written. */
export function writeHostSettings(patch, storage = globalThis.localStorage) {
  const p = hostPatch(patch);
  const next = { ...stored(storage), ...p };
  try { storage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch (_) { /* private mode */ }
  return p;
}

/** The pressure curve's inner points for the firm/soft slider (-100..100),
 *  as the engine makes them (bedrock-core pen.rs `from_softness`). */
export function softnessPoints(pressure) {
  const s = clamp(Number.isFinite(pressure) ? pressure : 0, -100, 100) / 100;
  return s === 0 ? [] : [[0.5, 0.5 + 0.3 * s]];
}

/** The curve through these inner points sampled at `n` pressures, for
 *  drawing it where the engine is not loaded (the plugin's settings): the
 *  same monotone Hermite curve as bedrock-core pen.rs `PressureCurve`
 *  (Fritsch-Carlson slopes). A browser test checks it against the engine. */
export function curveSamples(points, n = 48) {
  const inner = (points || [])
    .filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map(([x, y]) => [clamp(x, 0.01, 0.99), clamp(y, 0, 1)])
    .sort((a, b) => a[0] - b[0])
    // Like Rust's dedup_by: a point too close to the last one kept goes.
    .reduce((kept, p) => (kept.length && Math.abs(p[0] - kept.at(-1)[0]) < 0.01 ? kept : [...kept, p]), [])
    .slice(0, MAX_CURVE_POINTS);
  const k = [[0, 0], ...inner, [1, 1]];
  for (let i = 1; i < k.length; i++) k[i][1] = Math.max(k[i][1], k[i - 1][1]);
  const m = k.length;
  const d = [];
  for (let i = 0; i < m - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  const sl = new Array(m).fill(0);
  sl[0] = d[0];
  sl[m - 1] = d[m - 2];
  for (let i = 1; i < m - 1; i++) sl[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < m - 1; i++) {
    if (d[i] === 0) { sl[i] = 0; sl[i + 1] = 0; continue; }
    const a = sl[i] / d[i];
    const b = sl[i + 1] / d[i];
    const h = Math.hypot(a, b);
    if (h > 3) { sl[i] = 3 * a / h * d[i]; sl[i + 1] = 3 * b / h * d[i]; }
  }
  const apply = (x) => {
    if (m === 2) return x;
    let i = k.findIndex((p, j) => j > 0 && x <= p[0]) - 1;
    if (i < 0) i = m - 2;
    const [x0, y0] = k[i];
    const [x1, y1] = k[i + 1];
    const h = x1 - x0;
    const t = (x - x0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const v = (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * sl[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * sl[i + 1];
    return clamp(v, 0, 1);
  };
  const count = clamp(Math.round(n), 2, 512);
  return Array.from({ length: count }, (_, i) => apply(i / (count - 1)));
}
