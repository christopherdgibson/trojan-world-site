/**
 * landing.ts: floating, draggable interest words, a garden of photo flowers that grow from the
 * edges of the stage, hover quotes, and a newsletter signup.
 *
 * Usage (an ES module; call it once, after the DOM is ready):
 *   import { initGrowingIcons } from './landing.js';
 *   initGrowingIcons('#sky', '.');
 *
 * Compile:  tsc landing.ts --target es2021 --module es2020 --lib es2021,dom,dom.iterable --strict
 * Browsers block module scripts opened straight from file://, so use a dev server (Eleventy's is fine).
 *
 * Markup it expects (selectors can be changed through the optional `hooks` argument):
 *   .backdrop (with three child blobs), the sky element you pass in (floating words), #garden (flowers),
 *   #replay (button), #interestCount, #interestList, #signupStatus, and form#signup containing
 *   #email, input[name="hp_field"] and a <button>.
 */

// Typed access to the custom event fired whenever the selection changes:
// document.addEventListener('interests:change', e => e.detail)  // string[]
declare global {
  interface DocumentEventMap {
    'interests:change': CustomEvent<string[]>;
  }
}

/** CSS selectors for the other elements the script drives. Override any of them with the third argument. */
export interface Hooks {
  backdrop: string; garden: string; replay: string;
  interestCount: string; interestList: string;
  signup: string; email: string; honeypot: string; submit: string; status: string;
}

const DEFAULT_HOOKS: Hooks = {
  backdrop: '.backdrop', garden: '#garden', replay: '#replay',
  interestCount: '#interestCount', interestList: '#interestList',
  signup: '#signup', email: '#email', honeypot: 'input[name="hp_field"]', submit: '#signup button', status: '#signupStatus',
};

/**
 * Starts the floating words, the growing garden, the hover quotes and the signup form.
 *
 * @param skySelector  CSS selector of the element the words float in, e.g. '#sky'.
 * @param base         Prefix for photo paths: photos load from `${base}/images/<name>.png`.
 *                     '' gives /images/..., '.' gives ./images/..., '/my-repo' suits a GitHub Pages project site.
 * @param hooks        Optional selectors for the other elements (see Hooks); the defaults match the demo markup.
 */
export function initGrowingIcons(skySelector: string, base: string, hooks: Partial<Hooks> = {}): void {
  const skyTemp = document.querySelector<HTMLDivElement>(skySelector);
  if (!skyTemp) return; // Gentle return if not applicable

  const sky = skyTemp;
  const hk: Hooks = { ...DEFAULT_HOOKS, ...hooks };

  // ======================================================================
  // TYPES
  // ======================================================================
  type LayerName = 'front' | 'mid' | 'back';

  interface Layer { scale: number; blur: number; opacity: number; speed: number; z: number }

  /** What the hover bubble can show: a quote with its author, or plain text. */
  /** Which way a tail turns as it travels out from the bubble: clockwise or anticlockwise. */
  type Curl = 'cw' | 'ccw';

  /**
   * Where the hover bubble's tail points on a picture, and how it curls.
   * x, y: 0..1 of the picture as drawn ((0,0) top-left, (1,1) bottom-right); default the middle.
   * curl: 'cw' or 'ccw'.  amount: 0 (straight) to 1 (strongly hooked).
   */
  interface TailAt { x?: number; y?: number; curl?: Curl; amount?: number }

  interface Bubble { text?: string; quote?: string; author?: string; tailAt?: TailAt }

  interface InterestInput extends Bubble { label: string; layer?: LayerName }
  type Side = 'bottom' | 'top' | 'left' | 'right';
  type Origin = 'ground' | 'ceiling' | 'left' | 'right';

  /**
   * Where a picture's stem base is. `side` is the picture edge the stem leaves from (the flower grows
   * away from that edge); `at` is 0..1 along that edge (left to right for bottom/top, top to bottom
   * for left/right). Default: the middle of the bottom edge, an upright flower.
   */
  interface Anchor { side?: Side; at?: number }

  /** How a garden flower is placed. All optional. */
  interface Placement {
    anchor?: Anchor;
    origin?: Origin;     // which edge of the stage it grows from; default follows the anchor, else ORIGIN_PLAN
    rootAt?: number;     // 0..1 along that edge (x on ground/ceiling, y on a wall); default spreads them out
  }

  interface ImageInput extends Bubble, Placement { src: string; layer?: LayerName }

  interface Interest extends InterestInput { kind: 'interest'; hue: number }
  interface ImageSource extends ImageInput { kind: 'image' }
  type Source = Interest | ImageSource;
  type Placed = Source & { layer: LayerName };   // layer resolved: pinned, or randomly mid/back

  interface Point { x: number; y: number }

  interface Floater {
    el: HTMLDivElement;
    label: string | null;          // set for interest words only
    hue?: number | string;         // a number, or a CSS value such as 'var(--hue-3)'
    quote?: string;
    author?: string;
    text?: string;
    speed: number;                 // drift speed, px/s
    x: number; y: number;          // current position within the sky
    w: number; h: number;          // measured size, used for bounds
    anim: Animation | null;        // current drift animation
    hover: boolean;
    dragging: boolean;
    point?: () => Point | null;    // tail target (floating pictures with tailAt)
    curl?: Curl; curlAmount?: number;
  }

  interface SignupPayload { email: string; interests: string[] }

  /** Anything the hover bubble can point at: a floating word or a bloom. */
  interface TipTarget {
    el: Element; quote?: string; author?: string; text?: string; hue?: number | string;
    point?: () => Point | null;     // where the tail should point, in viewport px; default is the near edge of el
    curl?: Curl; curlAmount?: number;
  }

  // ======================================================================
  // 1. CONFIG
  // ======================================================================
  // Where the signup form POSTs JSON { email, interests }.
  // Leave empty for demo mode: nothing is sent, the payload is logged to the console.
  const SIGNUP_ENDPOINT: string = '';

  // Depth layers. scale = size multiplier, blur = px, speed = drift px/s, z = stacking.
  const LAYERS: Record<LayerName, Layer> = {
    front: { scale: 1.4, blur: 0, opacity: 1,    speed: 40, z: 30 },
    mid:   { scale: 1,   blur: 0, opacity: 0.95, speed: 26, z: 20 },
    back:  { scale: 0.6, blur: 0.6, opacity: 0.75, speed: 14, z: 10 },
  };
  const MID_SHARE = 0.4;   // of items with no pinned layer, this fraction goes to "mid", the rest to "back"
  const COVERAGE = 0.3;    // fraction of the sky the floaters may cover
  const MIN_SIZE = 40;
  const MAX_SIZE = 260;

  // ======================================================================
  // 2. CONTENT
  //    INTEREST_DATA is the single source of truth for the floating words,
  //    the checkbox list and the hover bubbles. The quotes are well-known
  //    attributions: verify them, or swap in your own.
  // ======================================================================
  const INTEREST_DATA: InterestInput[] = [
    { label: 'Workshops',      layer: 'front' },
    { label: 'Lunchtime',       layer: 'front' },
    { label: 'Co-working',      layer: 'mid' },
    { label: 'Gallery',      layer: 'mid' },
  ];
  const INTERESTS: Interest[] = INTEREST_DATA.map((o, i): Interest => ({
    ...o, kind: 'interest', hue: (i * 37 + 215) % 360,
  }));

  // ---- Your photos -----------------------------------------------------
  const quotes = {
    muse: {quote: "The Muse invoked, sit down to write; blot out, correct, insert, refine, enlarge, diminish, interline.", author: "Jonathan Swift"},
    promise: {quote: "The most glorious moments in your life are not the so-called days of success, but rather those days when out of dejection and despair you feel rise in you a challenge to life, and the promise of future accomplishments.", author: "Gustave Flaubert"},
    perfection: {quote: "Perfection is attained by slow degrees; it requires the hand of time.", author: "Voltaire"},
    austen: {quote: "Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch.", author: "Jane Austen"},
    deadlines: {quote: "I love deadlines. I like the whooshing sound they make as they fly by.", author: "Douglas Adams"},
    wilde: {quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde"},
    book: {quote: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka'}
  };

  // Add `anchor` / `origin` / `rootAt` to any entry (see Anchor and Placement above), e.g.
  //   { src: 'tulip', ...quotes.wilde, anchor: { side: 'bottom', at: 0.2 } }   stem at the lower left, grows from the ground
  //   { src: 'iris',  ...quotes.muse,  anchor: { side: 'left', at: 0.4 }, rootAt: 0.5 }   drawn sideways; left wall, halfway down
  //   tailAt: { x: 0.5, y: 0.4, curl: 'ccw', amount: 0.7 }   where the bubble's tail points and how it curls (defaults: 0.5 0.5, 'cw', 0.55)
  const photos: ImageInput[] = [
    {src: 'blue-flower-pruned', ...quotes['promise'], anchor: { side: 'bottom', at: 0.5 }, origin: 'ground', layer: 'front'},
    {src: 'kidney-flower-1-pruned', ...quotes['deadlines'], anchor: { side: 'bottom', at: 0.5 }, origin: 'ceiling'},
    {src: 'red-flower-1-pruned', ...quotes['wilde'], anchor: { side: 'bottom', at: 0.05 }, origin: 'right'},
    {src: 'butcher-flower-2-pruned', ...quotes['austen'], anchor: { side: 'left', at: 0.5 }, origin: 'left'}
  ];

  const randomLayer = (first: LayerName, second: LayerName, firstShare = MID_SHARE) => Math.random() < firstShare ? first : second;

  const flowerPhotos: ImageSource[] = photos.map((p): ImageSource => {
    const layer = p.quote ? randomLayer('front', 'mid') : 'back';
    return {
      ...p,                                        // carries quote, author, anchor, origin and rootAt through
      kind: 'image',
      src: `${base}/images/${p.src}.png`,
      layer: layer
    };
  });

  // The same list can float in the sky too: set this to flowerPhotos.
  const FLOATING_PHOTOS: ImageSource[] = [];

  const sources: Placed[] = [...INTERESTS, ...FLOATING_PHOTOS].map((s): Placed => ({
    ...s,
    layer: s.layer ?? randomLayer('mid', 'back'),
  }));

  // ======================================================================
  // 3. SETUP
  // ======================================================================
  const rand = (a: number, b: number): number => a + Math.random() * (b - a);
  const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function must<T extends Element>(selector: string): T {
    const el = document.querySelector<T>(selector);
    if (!el) throw new Error('landing.ts: missing element ' + selector);
    return el;
  }

  // const sky = must<HTMLDivElement>(skySelector);
  const countEl = must<HTMLElement>(hk.interestCount);
  const listEl = must<HTMLElement>(hk.interestList);
  const backdrop = must<HTMLElement>(hk.backdrop);

  const items: Floater[] = [];
  const count = sources.length;
  const areaSum = sources.reduce((a, s) => a + LAYERS[s.layer].scale ** 2, 0) || 1;
  const baseSize = Math.min(Math.sqrt((sky.clientWidth * sky.clientHeight * COVERAGE) / areaSum), sky.clientHeight * 0.4);

  // ---- Interest selection: one Set, three views kept in sync -------------
  const selected = new Set<string>();
  const floaters = new Map<string, Floater>();
  const checkboxes = new Map<string, HTMLInputElement>();
  const hueOf = new Map<string, number>();
  const indexOf = new Map<string, number>();     // interest label -> its data-index

  function pulse(el: HTMLElement): void {
    el.classList.remove('pulse');
    void el.offsetWidth;               // force reflow so the animation restarts
    el.classList.add('pulse');
  }

  /** Background blobs take the colors of the last three selections. */
  function updateGlow(): void {
    const rootStyle = getComputedStyle(document.documentElement);     // hues can be changed live (colour panel)
    const h = [...selected].map((l) => {
      const v = parseFloat(rootStyle.getPropertyValue('--hue-' + indexOf.get(l)));
      return Number.isFinite(v) ? v : hueOf.get(l) ?? 0;
    }).slice(-3);
    ['--g1', '--g2', '--g3'].forEach((prop, i) => {
      if (h.length === 0) { backdrop.style.removeProperty(prop); return; }
      const hue = [h[0], h[1] ?? h[0] + 40, h[2] ?? h[0] - 40][i];
      backdrop.style.setProperty(prop, 'hsl(' + (((hue % 360) + 360) % 360) + ' 80% 62%)');
    });
  }

  document.addEventListener('colors:change', updateGlow);              // fired by colorPanel.ts

  function setInterest(label: string, on: boolean): void {
    if (on === selected.has(label)) return;          // already in that state; also stops sync loops
    if (on) selected.add(label); else selected.delete(label);

    const box = checkboxes.get(label);
    if (box) box.checked = on;

    const f = floaters.get(label);
    if (f) {
      f.el.classList.toggle('selected', on);
      f.el.setAttribute('aria-pressed', String(on));
      pulse(f.el);
    }

    countEl.textContent = selected.size ? selected.size + ' selected' : 'None selected yet';
    updateGlow();
    document.dispatchEvent(new CustomEvent<string[]>('interests:change', { detail: [...selected] }));
  }

  // Default hues sit in a stylesheet rule as --hue-0, --hue-1, ... so a value set on <html> (by the colour
  // panel) wins, and removing it restores the default. The word and the chip with the same data-index share one.
  const hueStyle = document.createElement('style');
  hueStyle.textContent = ':root { ' + INTERESTS.map((o, i) => `--hue-${i}: ${o.hue};`).join(' ') + ' }';
  document.head.appendChild(hueStyle);

  INTERESTS.forEach((o, i) => {
    hueOf.set(o.label, o.hue);
    indexOf.set(o.label, i);
    const chip = document.createElement('label');
    chip.className = 'interest-chip';
    chip.dataset.index = String(i);
    chip.style.setProperty('--hue', `var(--hue-${i})`);
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = o.label;
    input.addEventListener('change', () => setInterest(o.label, input.checked));
    const text = document.createElement('span');
    text.textContent = o.label;
    chip.append(input, text);
    listEl.appendChild(chip);
    checkboxes.set(o.label, input);
  });

  // ---- Newsletter signup -------------------------------------------------
  const form = must<HTMLFormElement>(hk.signup);
  const emailInput = must<HTMLInputElement>(hk.email);
  const honeypot = must<HTMLInputElement>(hk.honeypot);
  const submitBtn = must<HTMLButtonElement>(hk.submit);
  const statusEl = must<HTMLElement>(hk.status);

  function setStatus(msg: string, isError = false): void {
    statusEl.textContent = msg;
    statusEl.classList.toggle('error', isError);
  }

  function succeed(interests: string[]): void {
    const names = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(interests);
    setStatus(interests.length
      ? 'You’re on the list! We’ll send updates on ' + names + '.'
      : 'You’re on the list! We’ll send you a bit of everything.');
    emailInput.disabled = true;
    submitBtn.textContent = 'Subscribed \u2713';
    submitBtn.disabled = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (honeypot.value) { succeed([]); return; }      // bots fill hidden fields; pretend it worked
    if (!emailInput.checkValidity()) {
      setStatus('Please enter a valid email address.', true);
      emailInput.focus();
      return;
    }
    const payload: SignupPayload = { email: emailInput.value.trim(), interests: [...selected] };
    submitBtn.disabled = true;
    setStatus('Subscribing…');
    try {
      if (SIGNUP_ENDPOINT) {
        const res = await fetch(SIGNUP_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } else {
        console.log('Signup (demo mode, nothing sent):', payload);
      }
      succeed(payload.interests);
    } catch {
      submitBtn.disabled = false;
      setStatus('Something went wrong. Please try again.', true);
    }
  });

  // ---- Hover bubble: a quote with its author (or plain text), with a curled tail that can reach into the picture
  const TAIL_CURL: Curl = 'cw';     // default direction: 'cw' or 'ccw', as the tail travels out from the bubble
  const TAIL_AMOUNT = 0.55;         // default curl: 0 straight .. 1 strongly hooked
  const tip = document.createElement('div');
  tip.className = 'float-caption';
  tip.setAttribute('role', 'tooltip');
  const tipBody = document.createElement('div');
  const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
  const tail = document.createElementNS(SVG_NAMESPACE, 'svg');
  tail.setAttribute('class', 'float-caption-tail');
  const tailPath = document.createElementNS(SVG_NAMESPACE, 'path');
  tail.appendChild(tailPath);
  tip.append(tipBody, tail);

  /**
   * Draws the tail: a tapered horn from (x0, y0) on the bubble's edge to the target (x1, y1), bending
   * clockwise or anticlockwise. Coordinates are relative to the bubble's top-left corner.
   */
  function drawTail(x0: number, y0: number, x1: number, y1: number, curl: Curl, amount: number): void {
    const len = Math.max(10, Math.hypot(x1 - x0, y1 - y0));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;          // along the tail
    const sign = curl === 'cw' ? 1 : -1;
    const nx = sign * uy, ny = -sign * ux;                     // the side it bulges to (clockwise: right of travel as seen on screen)
    const k = clamp(amount, 0, 1) * len * 0.45;
    const sx = x0 - ux * 1.5, sy = y0 - uy * 1.5;              // start a hair inside the bubble so there is no seam
    const w = 7;                                               // half the width of the tail's base
    const f = (n: number): string => n.toFixed(1);
    const ctrl = (bx: number, by: number): [string, string] => [
      `${f(bx + (x1 - bx) * 0.35 + nx * k * 0.9)} ${f(by + (y1 - by) * 0.35 + ny * k * 0.9)}`,
      `${f(bx + (x1 - bx) * 0.75 + nx * k * 1.4)} ${f(by + (y1 - by) * 0.75 + ny * k * 1.4)}`,
    ];
    const b1x = sx - uy * w, b1y = sy + ux * w, b2x = sx + uy * w, b2y = sy - ux * w;
    const [a1, a2] = ctrl(b1x, b1y), [c1, c2] = ctrl(b2x, b2y);
    tailPath.setAttribute('d',
      `M${f(b1x)} ${f(b1y)} C${a1},${a2},${f(x1)} ${f(y1)} C${c2},${c1},${f(b2x)} ${f(b2y)} Z`);
  }
  document.body.appendChild(tip);

  function showTip(it: TipTarget): void {
    if (!it.quote && !it.text) return;
    tipBody.textContent = '';
    if (it.quote) {
      const q = document.createElement('span');
      q.className = 'float-caption-quote';
      q.textContent = '\u201C' + it.quote + '\u201D';
      tipBody.appendChild(q);
      if (it.author) {
        const a = document.createElement('span');
        a.className = 'float-caption-author';
        a.textContent = '\u2014 ' + it.author;
        tipBody.appendChild(a);
      }
    } else {
      tipBody.textContent = it.text ?? '';
    }
    tip.classList.toggle('quote', !!it.quote);
    tip.style.setProperty('--hue', String(it.hue ?? 250));
    tip.classList.add('show');

    // The bubble sits above (or below) the target's box...
    const r = it.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 12, margin = 8;
    const above = r.top - t.height - gap > margin;   // flip below if there is no room above
    const left = clamp(r.left + r.width / 2 - t.width / 2, margin, window.innerWidth - t.width - margin);
    const top = above ? r.top - t.height - gap : r.bottom + gap;
    tip.style.transform = 'translate(' + left + 'px,' + top + 'px)';

    // ...and the tail runs from the bubble's near edge to the target point.
    const target = it.point?.() ?? { x: r.left + r.width / 2, y: above ? r.top : r.bottom };
    const ax = clamp(target.x, left + 18, left + t.width - 18);
    const ay = above ? top + t.height : top;
    drawTail(ax - left, ay - top, target.x - left, target.y - top, it.curl ?? TAIL_CURL, it.curlAmount ?? TAIL_AMOUNT);
  }
  const hideTip = (): void => tip.classList.remove('show');

  // ---- Hover-to-pause, dragging, click-to-select -------------------------
  function attach(it: Floater): void {
    const el = it.el;
    let offX = 0, offY = 0, startX = 0, startY = 0, moved = false;
    let vx = 0, vy = 0;
    let last = { x: 0, y: 0, t: 0 };

    const local = (e: PointerEvent): Point => {
      const s = sky.getBoundingClientRect();
      return { x: e.clientX - s.left, y: e.clientY - s.top };
    };
    const place = (): void => { el.style.transform = 'translate(' + it.x + 'px,' + it.y + 'px)'; };

    el.addEventListener('pointerenter', () => {
      it.hover = true;
      if (it.dragging) return;
      it.anim?.pause();
      showTip(it);
    });
    el.addEventListener('pointerleave', () => {
      it.hover = false;
      hideTip();
      if (!it.dragging) it.anim?.play();
    });

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      it.dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add('dragging');
      el.setPointerCapture(e.pointerId);
      hideTip();
      // Freeze at the current visual position, then discard the old path.
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      it.x = m.m41;
      it.y = m.m42;
      if (it.anim) { it.anim.cancel(); it.anim = null; }
      place();
      const p = local(e);
      offX = p.x - it.x;
      offY = p.y - it.y;
      last = { x: p.x, y: p.y, t: performance.now() };
      vx = vy = 0;
    });

    el.addEventListener('pointermove', (e) => {
      if (!it.dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;   // past 6px it's a drag, not a click
      const p = local(e);
      const now = performance.now();
      it.x = clamp(p.x - offX, 0, sky.clientWidth - it.w);
      it.y = clamp(p.y - offY, 0, sky.clientHeight - it.h);
      place();
      const dt = Math.max(1, now - last.t);
      vx = vx * 0.7 + ((p.x - last.x) / dt) * 0.3;    // smoothed velocity, px/ms
      vy = vy * 0.7 + ((p.y - last.y) / dt) * 0.3;
      last = { x: p.x, y: p.y, t: now };
    });

    function release(e: PointerEvent): void {
      if (!it.dragging) return;
      it.dragging = false;
      el.classList.remove('dragging');

      const click = !moved && e.type === 'pointerup';
      if (click && it.label) setInterest(it.label, !selected.has(it.label));

      if (click || performance.now() - last.t > 100) vx = vy = 0;   // a click, or held still before letting go
      const fast = Math.hypot(vx, vy) > 0.05;

      // Mouse still resting on the word and no throw: stay paused with the bubble showing.
      it.hover = e.pointerType === 'mouse' && !fast && el.matches(':hover');
      if (it.hover) showTip(it);
      if (reduced) return;

      drift(it, fast
        ? { x: clamp(it.x + vx * 700, 0, sky.clientWidth - it.w),
            y: clamp(it.y + vy * 700, 0, sky.clientHeight - it.h) }
        : undefined);
    }
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    const label = it.label;
    if (label !== null) {                              // keyboard: Enter or Space toggles
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setInterest(label, !selected.has(label));
        }
      });
    }
  }

  // ======================================================================
  // 4. BUILD ITEMS
  // ======================================================================
  sources.forEach((s) => {
    const L = LAYERS[s.layer];
    const size = clamp(baseSize * L.scale * rand(0.9, 1.1), MIN_SIZE, MAX_SIZE);

    const el = document.createElement('div');
    el.className = 'float';
    el.dataset.layer = s.layer;
    el.style.zIndex = String(L.z);
    el.style.setProperty('--o', String(L.opacity));
    el.style.setProperty('--b', L.blur + 'px');
    el.style.setProperty('--bob', rand(2.5, 6).toFixed(2) + 's');
    el.style.setProperty('--delay', '-' + rand(0, 6).toFixed(2) + 's');
    el.style.setProperty('--bobname', Math.random() < 0.5 ? 'bobA' : 'bobB');

    if (s.kind === 'interest') {                       // selectable word
      const face = document.createElement('span');
      face.className = 'float-face';
      face.textContent = s.label;
      el.style.setProperty('--fs', Math.min(44, Math.max(18, size * 0.22)) + 'px');
      const idx = indexOf.get(s.label) ?? 0;
      el.dataset.index = String(idx);
      el.style.setProperty('--hue', `var(--hue-${idx})`);
      el.setAttribute('role', 'button');
      el.setAttribute('aria-pressed', 'false');
      el.tabIndex = 0;
      el.appendChild(face);
    } else {                                           // decorative image
      const img = new Image();
      img.src = s.src;
      img.alt = s.text || s.author || '';
      img.draggable = false;                           // dragging is handled with pointer events
      el.style.setProperty('--s', size + 'px');
      el.appendChild(img);
    }
    sky.appendChild(el);

    const isInterest = s.kind === 'interest';
    const it: Floater = {
      el,
      label: s.kind === 'interest' ? s.label : null,
      hue: s.kind === 'interest' ? `var(--hue-${indexOf.get(s.label) ?? 0})` : undefined,
      quote: s.quote,
      author: s.author,
      text: s.text,
      speed: L.speed,
      x: 0,
      y: 0,
      w: isInterest ? el.offsetWidth : size,           // words are measured, images are square
      h: isInterest ? el.offsetHeight : size,
      anim: null,
      hover: false,
      dragging: false,
    };
    if (s.kind === 'image' && s.tailAt) {
      const fx = s.tailAt.x ?? 0.5, fy = s.tailAt.y ?? 0.5;
      it.curl = s.tailAt.curl;
      it.curlAmount = s.tailAt.amount;
      it.point = () => {
        const r = el.getBoundingClientRect();
        return { x: r.left + fx * r.width, y: r.top + fy * r.height };
      };
    }
    if (it.label) floaters.set(it.label, it);
    items.push(it);
    attach(it);
  });

  // Words are measured before the web font arrives, so measure again once it has.
  void document.fonts.ready.then(() => {
    items.forEach((it) => { if (it.label) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; } });
  });

  // ---- Starting positions: jittered grid so nothing clumps ----------------
  function scatter(): void {
    const W = sky.clientWidth, H = sky.clientHeight;
    const cols = Math.ceil(Math.sqrt((count * W) / H));
    const rows = Math.ceil(count / cols);
    items.slice().sort(() => Math.random() - 0.5).forEach((it, n) => {
      const c = n % cols, r = Math.floor(n / cols);
      it.x = clamp(((c + Math.random()) * W) / cols - it.w / 2, 0, Math.max(0, W - it.w));
      it.y = clamp(((r + Math.random()) * H) / rows - it.h / 2, 0, Math.max(0, H - it.h));
      it.el.style.transform = 'translate(' + it.x + 'px,' + it.y + 'px)';
    });
  }
  // ======================================================================
  // 5. GARDEN: stems draw themselves out of the ground, ceiling or walls.
  //    The bloom rides the tip, unfurling as it grows, and shows a quote on hover.
  // ======================================================================
  interface FlowerPhoto extends Placement { src: string; quote?: string; author?: string; hue?: number; tailAt?: TailAt }
  interface FlowerSpec {
    src: string; quote?: string; author?: string; hue: number;
    w: number; h: number;                              // natural picture size (for the aspect ratio)
    side: Side; at: number;                            // anchor: where the stem base is on the picture
    tailX: number; tailY: number;                      // where the bubble's tail points (0..1 of the picture)
    curl?: Curl; curlAmount?: number;                  // and how it curls
    anchored: boolean; origin?: Origin; rootAt?: number;
  }

  // One flower per entry. Use transparent PNG/WebP pictures; `anchor` says where the stem base is,
  // so pictures never need stretching or re-orienting (see Anchor and Placement above).
  const FLOWER_PHOTOS: FlowerPhoto[] = flowerPhotos;

  // Where flowers without their own origin root, cycling through this list in order.
  // A photo with an `anchor` roots at the matching edge instead (bottom -> ground, left -> left wall, ...).
  const ORIGIN_PLAN: Origin[] = ['ground', 'ceiling', 'ground', 'left', 'ground', 'right', 'ground', 'ceiling'];
  const SIDE_ORIGIN: Record<Side, Origin> = { bottom: 'ground', top: 'ceiling', left: 'left', right: 'right' };
  // The direction (degrees) a picture points once its stem leaves the anchored edge; used to turn it with the stem.
  const FACING: Record<Side, number> = { bottom: -90, top: 90, left: 0, right: 180 };
  const BLOOM_MIN = 64, BLOOM_MAX = 150;               // bloom size in px (the picture's longest side)
  // true draws each picture's real box (dashed), its stem anchor (red) and its tail target (blue)
  const DEBUG_ANCHORS = false;

  // Stand-ins, with quotes, shown only when FLOWER_PHOTOS is empty.
  const PLACEHOLDERS = [
    { hue: 340, quote: 'The earth laughs in flowers.', author: 'Ralph Waldo Emerson' },
    { hue: 285, quote: 'Nothing is so beautiful as Spring.', author: 'Gerard Manley Hopkins' },
    { hue: 20,  quote: 'I wandered lonely as a cloud.', author: 'William Wordsworth' },
    { hue: 320, quote: 'Hope is the thing with feathers.', author: 'Emily Dickinson' },
    { hue: 255, quote: 'To see a World in a Grain of Sand, and a Heaven in a Wild Flower.', author: 'William Blake' },
    { hue: 8,   quote: 'What is a weed? A plant whose virtues have not yet been discovered.', author: 'Ralph Waldo Emerson' },
  ];

  interface Stem { el: SVGPathElement; len: number }
  interface Leaf { el: SVGPathElement; at: number; x: number; y: number; angle: number }
  interface Flower {
    g: SVGGElement; stems: Stem[]; leaves: Leaf[]; bloom: SVGGElement;
    size: number; ax: number; ay: number; facing: number;   // ax, ay: the stem base inside the picture, in px
    tilt: number; delay: number; duration: number; done: boolean;
  }

  const garden = must<HTMLElement>(hk.garden);
  const replayBtn = must<HTMLButtonElement>(hk.replay);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  let specs: FlowerSpec[] = [];
  let flowers: Flower[] = [];
  let raf = 0;
  let gardenWidth = 0;

  const easeOut = (u: number): number => 1 - Math.pow(1 - u, 2.2);
  const easeOutBack = (u: number): number => 1 + 2.1 * Math.pow(u - 1, 3) + 1.1 * Math.pow(u - 1, 2);
  const smooth = (a: number, b: number, v: number): number => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function svgEl<K extends keyof SVGElementTagNameMap>(
    tag: K, attrs: Record<string, string | number> = {},
  ): SVGElementTagNameMap[K] {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  /** Stand-in bloom (inline SVG, 100x100). Its stem base is the bottom centre, the default anchor. */
  function placeholderBloom(hue: number): string {
    let petals = '';
    for (let k = 0; k < 9; k++) petals += `<ellipse cx="50" cy="26" rx="10" ry="23" transform="rotate(${k * 40} 50 50)"/>`;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<path d="M50 58 C48 74 52 88 50 100" fill="none" stroke="hsl(130 25% 38%)" stroke-width="2.4" stroke-linecap="round"/>' +
      `<g transform="translate(0 -14) translate(50 50) scale(.72) translate(-50 -50)" fill="hsl(${hue} 70% 72%)" fill-opacity=".85" stroke="hsl(${hue} 60% 55%)" stroke-width=".9">${petals}</g>` +
      `<circle cx="50" cy="36" r="7" fill="hsl(${(hue + 40) % 360} 85% 62%)"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function loadImage(src: string): Promise<{ w: number; h: number } | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /** Reads each picture's natural size (so nothing is stretched). A picture that fails to load becomes a placeholder. */
  async function loadSpecs(): Promise<FlowerSpec[]> {
    if (!FLOWER_PHOTOS.length) {
      return PLACEHOLDERS.map((p, i): FlowerSpec => ({
        src: placeholderBloom(p.hue), quote: p.quote, author: p.author, hue: p.hue,
        w: 100, h: 100, side: 'bottom', at: 0.5, tailX: 0.5, tailY: 0.5, curl: i % 2 ? 'ccw' : 'cw', anchored: false,
      }));
    }
    return Promise.all(FLOWER_PHOTOS.map(async (p, i): Promise<FlowerSpec> => {
      const hue = p.hue ?? (i * 53 + 330) % 360;
      const dims = await loadImage(p.src);
      if (!dims) console.warn('landing.ts: could not load ' + p.src + ', showing a placeholder bloom instead');
      return {
        src: dims ? p.src : placeholderBloom(hue), quote: p.quote, author: p.author, hue,
        w: dims ? dims.w : 100, h: dims ? dims.h : 100,
        side: p.anchor?.side ?? 'bottom', at: clamp(p.anchor?.at ?? 0.5, 0, 1),
        tailX: clamp(p.tailAt?.x ?? 0.5, 0, 1), tailY: clamp(p.tailAt?.y ?? 0.5, 0, 1),
        curl: p.tailAt?.curl, curlAmount: p.tailAt?.amount,
        anchored: p.anchor !== undefined, origin: p.origin, rootAt: p.rootAt,
      };
    }));
  }

  /** Where a stem leaves its edge, and the direction (radians) it first heads. at overrides the automatic spacing. */
  function rootFor(o: Origin, k: number, count: number, W: number, H: number, at?: number): Point & { theta: number } {
    const f = at ?? clamp((k + 0.5 + rand(-0.25, 0.25)) / count, 0.06, 0.94);   // along the ground or ceiling
    const g = at ?? 0.15 + 0.6 * f;                                              // along a wall, clear of the corners
    switch (o) {
      case 'ground':  return { x: W * f, y: H + 4, theta: -Math.PI / 2 };
      case 'ceiling': return { x: W * f, y: -4, theta: Math.PI / 2 };
      case 'left':    return { x: -4, y: H * g, theta: 0 };
      default:        return { x: W + 4, y: H * g, theta: Math.PI };
    }
  }

  /** Points along a stem. curl 0..1: 0 is a gentle lean, 1 is a tendril with waves and a hooked tip. */
  function stemPoints(x0: number, y0: number, theta: number, length: number, curl: number): Point[] {
    const N = 26, step = length / N;
    const amp = 0.2 + curl * 0.8;                                      // wave amplitude, radians
    const freq = rand(1.0, 1.7), phase = rand(0, TAU);
    const coil = (curl * 2 + 0.3) * (Math.random() < 0.5 ? -1 : 1) * rand(0.7, 1);   // total hook at the tip
    const pts: Point[] = [{ x: x0, y: y0 }];
    let x = x0, y = y0;
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const th = theta + amp * smooth(0, 0.3, t) * Math.sin(TAU * freq * t + phase) + coil * t * t;
      x += Math.cos(th) * step;
      y += Math.sin(th) * step;
      pts.push({ x, y });
    }
    return pts;
  }

  /** Smooth path through the points (Catmull-Rom converted to cubic Béziers). */
  function toPath(pts: Point[]): string {
    const f = (n: number): string => n.toFixed(1);
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)},` +
           `${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)},${f(p2.x)} ${f(p2.y)}`;
    }
    return d;
  }

  /** Does the stem stay on screen, with room for the bloom beyond its tip? */
  function fits(pts: Point[], size: number, W: number, H: number): boolean {
    const end = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ux = end.x - prev.x, uy = end.y - prev.y, m = Math.hypot(ux, uy) || 1;
    const cx = end.x + (ux / m) * size * 0.5, cy = end.y + (uy / m) * size * 0.5;   // centre of the bloom
    const r = size * 0.6;
    return cx > r && cx < W - r && cy > r && cy < H - r &&
      pts.every((p) => p.x > -30 && p.x < W + 30 && p.y > -30 && p.y < H + 30);
  }

  /** Draw flower f at growth progress u (0 = seed, 1 = fully grown). */
  function grow(f: Flower, u: number): void {
    const t = easeOut(u);
    for (const s of f.stems) {
      s.el.style.strokeDashoffset = String(s.len * (1 - t));
      s.el.style.opacity = t > 0 ? '1' : '0';
    }
    const main = f.stems[0];
    const at = main.len * t;
    const p = main.el.getPointAtLength(at);
    const q = main.el.getPointAtLength(Math.max(0, at - 2));
    const ang = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI;   // direction of travel; -90 is straight up

    for (const l of f.leaves) {
      const s = clamp((t - l.at) / 0.12, 0, 1);
      l.el.setAttribute('transform', `translate(${l.x} ${l.y}) rotate(${l.angle}) scale(${s})`);
    }
    const b = clamp((t - 0.5) / 0.5, 0, 1);                           // the bloom starts once the stem is half grown
    const sc = Math.max(0.001, b > 0 ? easeOutBack(b) : 0);
    // The picture's anchor point sits on the stem tip, and the picture turns so it points along the stem.
    f.bloom.setAttribute('transform',
      `translate(${p.x} ${p.y}) rotate(${ang - f.facing + f.tilt}) scale(${sc}) translate(${-f.ax} ${-f.ay})`);
  }

  function plant(animate: boolean): void {
    if (!specs.length) return;                                        // pictures are still loading
    cancelAnimationFrame(raf);
    hideTip();
    garden.textContent = '';
    const W = garden.clientWidth, H = garden.clientHeight;
    gardenWidth = W;

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    garden.appendChild(svg);

    const n = specs.length;
    const plan: Origin[] = specs.map((s, i) =>
      s.origin ?? (s.anchored ? SIDE_ORIGIN[s.side] : ORIGIN_PLAN[i % ORIGIN_PLAN.length]));
    const total: Record<Origin, number> = { ground: 0, ceiling: 0, left: 0, right: 0 };
    const seen: Record<Origin, number> = { ground: 0, ceiling: 0, left: 0, right: 0 };
    specs.forEach((s, i) => { if (s.rootAt === undefined) total[plan[i]]++; });   // flowers with a fixed spot don't take a slot

    flowers = [];
    specs.forEach((spec, i) => {
      const origin = plan[i];
      const size = clamp((W / n) * 0.6, BLOOM_MIN, BLOOM_MAX) * rand(0.85, 1.1);
      const root = rootFor(origin, spec.rootAt === undefined ? seen[origin]++ : 0, Math.max(1, total[origin]), W, H, spec.rootAt);
      const reach = origin === 'ground' ? H * rand(0.5, 0.8)
        : origin === 'ceiling' ? H * rand(0.35, 0.55)
        : clamp(W * rand(0.15, 0.3), 120, H * 0.5);
      const curl = origin === 'ground' ? rand(0.1, 0.4) : rand(0.8, 1);   // walls and ceiling get the curly stems

      let pts: Point[] = [];
      for (let attempt = 0; attempt < 14; attempt++) {                // retry, a little shorter each time, until it fits
        pts = stemPoints(root.x, root.y, root.theta, reach * Math.pow(0.94, attempt), curl);
        if (fits(pts, size, W, H)) break;
      }
      // A second, slightly shaky stroke gives a sketched, hand-drawn line.
      const shaky = pts.map((p, k) => (k === 0 ? p : { x: p.x + rand(-2, 2), y: p.y + rand(-2, 2) }));

      const g = svgEl('g');
      g.style.transformOrigin = `${root.x}px ${root.y}px`;            // sway pivots at the root
      g.style.setProperty('--sway-dur', rand(6, 10).toFixed(1) + 's');
      g.style.setProperty('--sway-delay', '-' + rand(0, 8).toFixed(1) + 's');

      const strokes: Array<[string, number]> = [[toPath(pts), 2.6], [toPath(shaky), 1.1]];
      const stems: Stem[] = strokes.map(([d, w]) => {
        const el = svgEl('path', { d, class: 'stem', 'stroke-width': w });
        g.appendChild(el);
        return { el, len: 0 };
      });
      svg.appendChild(g);                                             // must be in the DOM to measure lengths
      for (const s of stems) { s.len = s.el.getTotalLength(); s.el.style.strokeDasharray = String(s.len); }

      const main = stems[0];
      const leaves: Leaf[] = [0.28, 0.46, 0.64].map((at, k) => {
        const l = rand(26, 40) * (size / 110), side = k % 2 ? 1 : -1;
        const el = svgEl('path', {
          class: 'leaf',
          d: `M0 0 C${l * 0.3} ${-l * 0.34},${l * 0.7} ${-l * 0.34},${l} 0 C${l * 0.7} ${l * 0.22},${l * 0.3} ${l * 0.22},0 0Z`,
        });
        const p = main.el.getPointAtLength(main.len * at);
        const q = main.el.getPointAtLength(main.len * at + 2);
        g.appendChild(el);
        return { el, at, x: p.x, y: p.y, angle: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + side * 55 };
      });

      // Size the picture from its own aspect ratio, then find the anchor point inside it.
      const scale = size / Math.max(spec.w, spec.h);
      const dw = spec.w * scale, dh = spec.h * scale;
      const [ax, ay] = spec.side === 'bottom' ? [spec.at * dw, dh]
        : spec.side === 'top' ? [spec.at * dw, 0]
        : spec.side === 'left' ? [0, spec.at * dh]
        : [dw, spec.at * dh];

      const bloom = svgEl('g');                                       // carries the grow transform
      const img = svgEl('image', { width: dw, height: dh, preserveAspectRatio: 'none', href: spec.src, class: 'bloom' });
      bloom.appendChild(img);
      const target: TipTarget = {
        el: img, quote: spec.quote, author: spec.author, hue: spec.hue, curl: spec.curl, curlAmount: spec.curlAmount,
        point: () => {                                                // tail target, found through the live transforms
          const m = img.getScreenCTM();                               // so rotation, sway and scale are all accounted for
          if (!m) return null;
          const pt = new DOMPoint(spec.tailX * dw, spec.tailY * dh).matrixTransform(m);
          return { x: pt.x, y: pt.y };
        },
      };
      img.addEventListener('pointerenter', () => showTip(target));
      img.addEventListener('pointerleave', hideTip);
      if (DEBUG_ANCHORS) {
        bloom.appendChild(svgEl('rect', { width: dw, height: dh, fill: 'none', stroke: '#e11d48', 'stroke-dasharray': '4 3' }));
        bloom.appendChild(svgEl('circle', { cx: ax, cy: ay, r: 3.5, fill: '#e11d48' }));
        bloom.appendChild(svgEl('circle', { cx: spec.tailX * dw, cy: spec.tailY * dh, r: 3.5, fill: '#2563eb' }));
      }
      g.appendChild(bloom);

      flowers.push({
        g, stems, leaves, bloom, size, ax, ay, facing: FACING[spec.side],
        tilt: rand(-6, 6), delay: rand(0, 2400), duration: rand(3200, 5200), done: false,
      });
    });

    const t0 = performance.now();
    const tick = (now: number): void => {
      let running = false;
      for (const f of flowers) {
        const u = animate ? clamp((now - t0 - f.delay) / f.duration, 0, 1) : 1;
        grow(f, u);
        if (u < 1) running = true;
        else if (!f.done) { f.done = true; if (!reduced) f.g.classList.add('sway'); }
      }
      if (running) raf = requestAnimationFrame(tick);
    };
    tick(t0);
  }

  void loadSpecs().then((loaded) => { specs = loaded; plant(!reduced); });
  replayBtn.hidden = reduced;                                         // nothing to replay when motion is reduced
  replayBtn.addEventListener('click', () => plant(true));             // fresh arrangement, growing again
  let resizeTimer = 0;
  window.addEventListener('resize', () => {                           // re-plant (already grown) only when the width changes
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { if (garden.clientWidth !== gardenWidth) plant(false); }, 250);
  });

  scatter();
  if (reduced) return;                                 // static layout (dragging and clicking still work)

  // ======================================================================
  // 6. ENDLESS RANDOM DRIFT
  //    Each item keeps picking a new random target and duration, so the motion
  //    never settles into a loop. Back layers move slower. `throwTo` continues
  //    a toss after a drag is released.
  // ======================================================================
  function drift(it: Floater, throwTo?: Point): void {
    if (it.dragging) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const nx = throwTo ? throwTo.x : rand(0, Math.max(0, W - it.w));
    const ny = throwTo ? throwTo.y : rand(0, Math.max(0, H - it.h));
    const dist = Math.hypot(nx - it.x, ny - it.y);
    const duration = throwTo ? 1200 : Math.max(4000, (dist / it.speed) * 1000) * rand(0.8, 1.4);

    const anim = it.el.animate(
      [{ transform: 'translate(' + it.x + 'px,' + it.y + 'px)' },
       { transform: 'translate(' + nx + 'px,' + ny + 'px)' }],
      { duration, easing: throwTo ? 'cubic-bezier(.15,.7,.3,1)' : 'cubic-bezier(.45,.05,.55,.95)' },
    );
    it.anim = anim;
    if (it.hover) anim.pause();
    anim.onfinish = () => {
      it.x = nx;
      it.y = ny;
      it.el.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      it.anim = null;
      drift(it);
    };
  }
  items.forEach((it) => setTimeout(() => drift(it), rand(0, 1500)));
}
