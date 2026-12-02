// The canvas's settings in the plugin's settings tab (toolbar-and-settings
// and obsidian-plugin specs): the pen's feel, handwriting recognition, what
// the canvas shows, and a Debug section. They are kept where the canvas
// keeps them, its stored settings on this device (`bedrock.settings.v1`,
// apps/web/src/canvas-settings.js; the srcdoc canvas shares Obsidian's
// origin, so its localStorage too), so settings saved before they moved
// out of the canvas menu keep working. Each change is written there and
// sent to every open canvas (`settings`), which applies it as its own menu
// control would.
//
// "Mirror my notes" and automatic performance reports keep their own
// stored state and consent, as in the canvas. Free of Obsidian imports, so
// it can be tested on its own and in the browser harness.

import { AUTO_PERF_CONSENT, MIRROR_CONSENT_TEXT, curveSamples, readHostSettings, softnessPoints, writeHostSettings, MAX_CURVE_POINTS } from '../../web/src/canvas-settings.js';
import { gateRequired, isMirroring, isReady, loadState, setMirroring } from '../../web/src/collect.js';
import { AutoSender } from '../../web/src/perf.js';

export { RECOGNIZE_MODES } from '../../web/src/canvas-settings.js';

/** The choices of "Reading" and "Line smoothing", as the canvas menu names them. */
export const READING = { both: 'Live, then careful', live: 'Live only (fast model)', careful: 'Careful only (larger model, after a pause)' };
export const SMOOTHING = { modeler: 'Natural (Ink Stroke Modeler)', classic: 'Classic' };

/** What the pressure slider says: Normal, Firm, Soft, or Custom for a drawn curve. */
export function pressureLabel(s) {
  if (s.pressureCurve) return 'Custom';
  if (Math.abs(s.pressure) < 5) return 'Normal';
  return s.pressure < 0 ? 'Firm' : 'Soft';
}

export class CanvasSettings {
  /** `storage` is Obsidian's window's localStorage; `send(patch)` tells
   *  every open canvas; `confirm(text)` resolves true when the person
   *  agrees; `notice(text)` tells them something. */
  constructor({ storage = () => globalThis.localStorage, send = () => {}, confirm = async () => false, notice = () => {} } = {}) {
    Object.assign(this, { storage, send, confirm, notice });
    /** "Show and correct what the recogniser reads": shown in every note
     *  opened while it is on, until Obsidian closes (it was never saved). */
    this.showRecognizer = false;
  }

  get() { return readHostSettings(this.storage()); }

  /** Writes `patch` and sends it to the open canvases. */
  set(patch) {
    const written = writeHostSettings(patch, this.storage());
    if (Object.keys(written).length) this.send(written);
    return written;
  }

  /** The pressure slider: a one-point curve, as the canvas's slider. */
  setPressure(v) { return this.set({ pressure: Math.round(Number(v) || 0), pressureCurve: null }); }

  /** The curve's inner points, a drawn curve or the slider's. */
  curvePoints(s = this.get()) { return s.pressureCurve || softnessPoints(s.pressure); }

  setCurve(points) { return this.set({ pressureCurve: points }); }

  resetCurve() { return this.set({ pressure: 0, pressureCurve: null }); }

  setShowRecognizer(on) {
    this.showRecognizer = !!on;
    this.send({ showRecognizer: this.showRecognizer });
  }

  /** What a canvas is told when it opens, beyond its stored settings. */
  onOpen() { return this.showRecognizer ? { showRecognizer: true } : null; }

  // ----- "Mirror my notes" (note-mirrors spec) ------------------------------

  mirroring() { return isMirroring(loadState(this.storage())); }

  /** While the launch gate is on, mirroring is part of using Bedrock:
   *  "Stop saving" on the Train page stops it, not this setting. */
  mirrorLocked() { return gateRequired(loadState(this.storage())); }

  /** Resolves to whether mirroring is on after. */
  async setMirroring(on) {
    const storage = this.storage();
    if (this.mirrorLocked()) return this.mirroring();
    if (!on) {
      setMirroring(false, storage);
      this.send({ mirror: false });
      this.notice('Your notes are no longer mirrored. What was sent stays until you delete your contributions on the Train page.');
      return false;
    }
    if (!isReady(loadState(storage))) {
      this.notice('Set up saving on the Train page first (bedrock/train): it explains what is sent and needs your invite code.');
      return false;
    }
    if (!(await this.confirm(MIRROR_CONSENT_TEXT))) return false;
    setMirroring(true, storage);
    this.send({ mirror: true });
    return true;
  }

  // ----- automatic performance reports (performance spec) -------------------

  perfSender() { return new AutoSender({ storage: this.storage() }); }

  autoPerf() { return this.perfSender().on; }

  /** Resolves to whether reports are sent automatically after. */
  async setAutoPerf(on) {
    if (on && !(await this.confirm(AUTO_PERF_CONSENT.replace('in the menu', 'in these settings')))) return false;
    this.perfSender().on = !!on;
    this.notice(on ? 'Performance reports are sent automatically, at most 3 a day.' : 'Performance reports are no longer sent automatically.');
    return !!on;
  }
}

const SVG = 'http://www.w3.org/2000/svg';

/** The pressure curve editor, as in the canvas menu: how hard the pen is
 *  pressed (across) against how the line responds (up). Drag a point, tap
 *  to add one (at most six), double-tap one to remove it. `points()` gives
 *  the inner points now, `change(points, done)` is told each change
 *  (`done` when a drag ends). Returns { draw, el }. */
export function mountCurveEditor(parent, { points, change }) {
  const doc = parent.ownerDocument;
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'bedrock-curve');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Pressure curve: how hard you press (across) against how the line responds (up). Drag the points, tap to add one, double-tap one to remove it.');
  const path = (cls, d) => {
    const p = doc.createElementNS(SVG, 'path');
    p.setAttribute('class', cls);
    if (d) p.setAttribute('d', d);
    svg.append(p);
    return p;
  };
  path('grid', 'M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100');
  path('diag', 'M0 100L100 0');
  const line = path('line');
  const dots = doc.createElementNS(SVG, 'g');
  svg.append(dots);
  parent.append(svg);

  let pts = points();
  const draw = (next = points()) => {
    pts = next.map((p) => [...p]);
    const ys = curveSamples(pts, 48);
    line.setAttribute('d', ys.map((y, i) => `${i ? 'L' : 'M'}${(100 * i / (ys.length - 1)).toFixed(2)} ${(100 - 100 * y).toFixed(2)}`).join(''));
    dots.replaceChildren(...pts.map(([x, y], i) => {
      const c = doc.createElementNS(SVG, 'circle');
      c.setAttribute('cx', 100 * x);
      c.setAttribute('cy', 100 - 100 * y);
      c.setAttribute('r', 4);
      c.dataset.index = i;
      return c;
    }));
  };
  const at = (e) => {
    const r = svg.getBoundingClientRect();
    return [Math.min(0.98, Math.max(0.02, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height))];
  };
  let dragging = null;
  let lastTap = { i: -1, t: 0 };
  svg.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    let i = e.target?.dataset?.index != null ? parseInt(e.target.dataset.index, 10) : -1;
    const now = e.timeStamp || Date.now();
    if (i >= 0 && lastTap.i === i && now - lastTap.t < 350) {
      const next = pts.filter((_, k) => k !== i);
      lastTap = { i: -1, t: 0 };
      draw(next);
      change(next, true);
      return;
    }
    if (i < 0) {
      if (pts.length >= MAX_CURVE_POINTS) return;
      const p = at(e);
      const next = [...pts, p].sort((a, b) => a[0] - b[0]);
      i = next.indexOf(p);
      draw(next);
      change(next, false);
    }
    lastTap = { i, t: now };
    dragging = i;
    svg.setPointerCapture?.(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (dragging == null || !pts[dragging]) return;
    const [x, y] = at(e);
    const lo = dragging > 0 ? pts[dragging - 1][0] + 0.02 : 0.02;
    const hi = dragging < pts.length - 1 ? pts[dragging + 1][0] - 0.02 : 0.98;
    const next = pts.map((p) => [...p]);
    next[dragging] = [Math.min(hi, Math.max(lo, x)), y];
    draw(next);
    change(next, false);
  });
  const end = () => {
    if (dragging == null) return;
    dragging = null;
    change(pts, true);
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  draw();
  return { el: svg, draw };
}
