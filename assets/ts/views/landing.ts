import type { ViewCallback } from '../types.js';

export default [
  () => floatingIcons(),
//   ({containerSelector}: CallbackProps) => createProjectsTable({selector: '.hero-home-portfolio-projects .tech-list', containerSelector}),
] satisfies ViewCallback[];

/**
 * landing.ts: floating, draggable interest words + newsletter signup.
 *
 * Compile:  tsc landing.ts --target es2021 --lib es2021,dom,dom.iterable --strict
 * Load:     <script src="landing.js" defer></script>
 *           (a plain script rather than a module, so it also works from file:// without a server)
 *
 * Bundler with isolatedModules? Add `export {}` and move DocumentEventMap into `declare global { ... }`.
 *
 * Expected markup:
 *   .backdrop (with three child blobs), #sky, #interestCount, #interestList,
 *   #signupStatus, and form#signup containing #email, input[name="hp_field"] and a <button>.
 */

// Lets document.addEventListener('interests:change', e => e.detail) be typed as string[].
interface DocumentEventMap {
  'interests:change': CustomEvent<string[]>;
}

function floatingIcons() {
  // ======================================================================
  // TYPES
  // ======================================================================
  type LayerName = 'front' | 'mid' | 'back';

  interface Layer { scale: number; blur: number; opacity: number; speed: number; z: number }

  /** What the hover bubble can show: a quote with its author, or plain text. */
  interface Bubble { text?: string; quote?: string; author?: string }

  interface InterestInput extends Bubble { label: string; layer?: LayerName }
  interface ImageInput extends Bubble { src: string; layer?: LayerName }

  interface Interest extends InterestInput { kind: 'interest'; hue: number }
  interface ImageSource extends ImageInput { kind: 'image' }
  type Source = Interest | ImageSource;
  type Placed = Source & { layer: LayerName };   // layer resolved: pinned, or randomly mid/back

  interface Point { x: number; y: number }

  interface Floater {
    el: HTMLDivElement;
    label: string | null;          // set for interest words only
    hue?: number;
    quote?: string;
    author?: string;
    text?: string;
    speed: number;                 // drift speed, px/s
    x: number; y: number;          // current position within the sky
    w: number; h: number;          // measured size, used for bounds
    anim: Animation | null;        // current drift animation
    hover: boolean;
    dragging: boolean;
  }

  interface SignupPayload { email: string; interests: string[] }

  // ======================================================================
  // 1. CONFIG
  // ======================================================================
  // Where the signup form POSTs JSON { email, interests }.
  // Empty for demo mode: nothing is sent, the payload is logged to the console.
  const SIGNUP_ENDPOINT: string = '';

  // Depth layers. scale = size multiplier, blur = px, speed = drift px/s, z = stacking.
  const LAYERS: Record<LayerName, Layer> = {
    front: { scale: 1.4, blur: 0, opacity: 1,    speed: 40, z: 30 },
    mid:   { scale: 1,   blur: 0, opacity: 0.95, speed: 26, z: 20 },
    back:  { scale: 0.6, blur: 1, opacity: 0.7,  speed: 14, z: 10 },
  };
  const MID_SHARE = 0.4;   // of items with no pinned layer, this fraction goes to "mid", the rest to "back"
  const COVERAGE = 0.3;    // fraction of the sky the floaters may cover
  const MIN_SIZE = 40;
  const MAX_SIZE = 260;

  const THEME_KEYS = ['system', 'light', 'dark'] as const; // Appearance themes for demo
  type ThemePref = typeof THEME_KEYS[number];
  

  // ======================================================================
  // 2. CONTENT
  //    INTEREST_DATA is the single source of truth for the floating words,
  //    the checkbox list and the hover bubbles.
  // ======================================================================
  const INTEREST_DATA: InterestInput[] = [
    { label: 'Workshops',      layer: 'front' },
    { label: 'Lunchtime',       layer: 'front' },
    { label: 'Co-working',      layer: 'mid' },
    { label: 'Gallery',      layer: 'mid' },
    // { label: 'Design',      layer: 'front', quote: 'Design is not just what it looks like and feels like. Design is how it works.', author: 'Steve Jobs' },
    // { label: 'Music',       layer: 'front', quote: 'Without music, life would be a mistake.', author: 'Friedrich Nietzsche' },
    // { label: 'Travel',      layer: 'mid',   quote: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
    // { label: 'Coding',      layer: 'mid',   quote: 'Programs must be written for people to read, and only incidentally for machines to execute.', author: 'Harold Abelson' },
    // { label: 'Photography', quote: 'You don’t take a photograph, you make it.', author: 'Ansel Adams' },
    // { label: 'Cooking',     quote: 'The only real stumbling block is fear of failure.', author: 'Julia Child' },
    // { label: 'Reading',     quote: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka' },
    // { label: 'Fitness',     quote: 'It is exercise alone that supports the spirits, and keeps the mind in vigor.', author: 'Cicero' },
  ];
  const INTERESTS: Interest[] = INTEREST_DATA.map((o, i): Interest => ({
    ...o, kind: 'interest', hue: (i * 37 + 215) % 360,
  }));

  const quotes = {
    muse: {quote: "The Muse invoked, sit down to write; blot out, correct, insert, refine, enlarge, diminish, interline.", author: "Jonathan Swift"},
    promise: {quote: "The most glorious moments in your life are not the so-called days of success, but rather those days when out of dejection and despair you feel rise in you a challenge to life, and the promise of future accomplishments.", author: "Gustave Flaubert"},
    perfection: {quote: "Perfection is attained by slow degrees; it requires the hand of time.", author: "Voltaire"},
    austen: {quote: "Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch.", author: "Jane Austen"},
    deadlines: {quote: "I love deadlines. I like the whooshing sound they make as they fly by.", author: "Douglas Adams"},
    wilde: {quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde"},
    book: {quote: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka'}
  }

  // Decorative floaters (not selectable): placeholder icon tiles, inline SVG so they work offline.
  const icons: Record<string, string> = {
    // coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
    // camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    // leaf:   '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    // music:  '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    // globe:  '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    // sun:    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    // star:   '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    // heart:  '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    // zap:    '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    // cloud:  '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  };
  const iconLayers: Partial<Record<string, LayerName>> = { star: 'front', heart: 'mid' };

  function tile(paths: string, hue: number): string {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
      '<rect width="96" height="96" rx="24" fill="hsl(' + hue + ' 75% 60%)"/>' +
      '<g transform="translate(24 24) scale(2)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      paths + '</g></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const iconTiles: ImageSource[] = Object.entries(icons).map(([name, paths], i): ImageSource => ({
    kind: 'image', src: tile(paths, (i * 37 + 100) % 360), /*text: name,*/ layer: 'back' /* iconLayers[name as PartialKeys] */
  }));

  // PHOTOS, e.g. { src: './images/blue_flower.jpeg', quote: '...', author: '...', layer: 'front' }
  const photos: ImageInput[] = [
    {src: 'aqua-flower', ...quotes['muse'], layer: 'front'},
    {src: 'blue_flower', ...quotes['promise'], layer: 'front'},
    {src: 'butcher-flower_1', ...quotes['perfection'], layer: 'front'},
    {src: 'butcher-flower_2'},
    {src: 'kidney-flower_1', ...quotes['deadlines']},
    {src: 'kidney-flower_2'},
    {src: 'kiwi-flower', ...quotes['wilde']},
    {src: 'pink-flower'},
    {src: 'pomegranate-flower', ...quotes['book']},
    {src: 'red-back-flower'},
    {src: 'red-flower_1'},
    {src: 'red-flower_2'},
    {src: 'waving-flower', ...quotes['austen']},
  ];

  const randomLayer = (first: LayerName, second: LayerName, firstShare = MID_SHARE) => Math.random() < firstShare ? first : second
  const base = import.meta.env.BASE_URL;

  const photoTiles: Array<ImageSource> = photos.map(p => {
    const layer = p.quote ? randomLayer('front', 'mid') : 'back';
    return {
      kind: 'image',
      src: `${base}/images/${p.src}.jpeg`,
      quote: p.quote,
      author: p.author,
      layer: layer
    }
  });

  console.log('photoTiles: ', photoTiles);

  const sources: Placed[] = [...INTERESTS, ...iconTiles, ...photoTiles].map((s): Placed => ({
    ...s,
    layer: s.layer ?? (Math.random() < MID_SHARE ? 'mid' : 'back'),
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

  const sky = must<HTMLDivElement>('#sky');
  const countEl = must<HTMLElement>('#interestCount');
  const listEl = must<HTMLElement>('#interestList');
  const backdrop = must<HTMLElement>('.backdrop');

  const items: Floater[] = [];
  const count = sources.length;
  const areaSum = sources.reduce((a, s) => a + LAYERS[s.layer].scale ** 2, 0) || 1;
  const baseSize = Math.min(Math.sqrt((sky.clientWidth * sky.clientHeight * COVERAGE) / areaSum), sky.clientHeight * 0.4);

  // ---- Interest selection: one Set, three views kept in sync -------------
  const selected = new Set<string>();
  const floaters = new Map<string, Floater>();
  const checkboxes = new Map<string, HTMLInputElement>();
  const hueOf = new Map<string, number>();

  function pulse(el: HTMLElement): void {
    el.classList.remove('pulse');
    void el.offsetWidth;               // force reflow so the animation restarts
    el.classList.add('pulse');
  }

  /** Background blobs take the colors of the last three selections. */
  function updateGlow(): void {
    const h = [...selected].map((l) => hueOf.get(l) ?? 0).slice(-3);
    ['--g1', '--g2', '--g3'].forEach((prop, i) => {
      if (h.length === 0) { backdrop.style.removeProperty(prop); return; }
      const hue = [h[0], h[1] ?? h[0] + 40, h[2] ?? h[0] - 40][i];
      backdrop.style.setProperty(prop, 'hsl(' + (((hue % 360) + 360) % 360) + ' 80% 62%)');
    });
  }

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

  INTERESTS.forEach((o) => {
    hueOf.set(o.label, o.hue);
    const chip = document.createElement('label');
    chip.className = 'interest-chip';
    chip.style.setProperty('--hue', String(o.hue));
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
  const form = must<HTMLFormElement>('#signup');
  const emailInput = must<HTMLInputElement>('#email');
  const honeypot = must<HTMLInputElement>('input[name="hp_field"]');
  const submitBtn = must<HTMLButtonElement>('#signup button');
  const statusEl = must<HTMLElement>('#signupStatus');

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

  // ---- Hover bubble: a quote with its author, or plain text -------------
  const tip = document.createElement('div');
  tip.className = 'float-caption';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  function showTip(it: Floater): void {
    if (!it.quote && !it.text) return;
    tip.textContent = '';
    if (it.quote) {
      const q = document.createElement('span');
      q.className = 'float-caption-quote';
      q.textContent = '\u201C' + it.quote + '\u201D';
      tip.appendChild(q);
      if (it.author) {
        const a = document.createElement('span');
        a.className = 'float-caption-author';
        a.textContent = '\u2014 ' + it.author;
        tip.appendChild(a);
      }
    } else {
      tip.textContent = it.text ?? '';
    }
    tip.classList.toggle('quote', !!it.quote);
    tip.style.setProperty('--hue', String(it.hue ?? 250));
    tip.classList.add('show');

    const r = it.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 12, margin = 8;
    const above = r.top - t.height - gap > margin;   // flip below if there is no room above
    const left = clamp(r.left + r.width / 2 - t.width / 2, margin, window.innerWidth - t.width - margin);
    const top = above ? r.top - t.height - gap : r.bottom + gap;
    tip.classList.toggle('above', above);
    tip.classList.toggle('below', !above);
    tip.style.setProperty('--ax', clamp(r.left + r.width / 2 - left, 16, t.width - 16) + 'px');
    tip.style.transform = 'translate(' + left + 'px,' + top + 'px)';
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
      el.style.setProperty('--fs', Math.max(13, size * 0.2) + 'px');
      el.style.setProperty('--hue', String(s.hue));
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
      hue: s.kind === 'interest' ? s.hue : undefined,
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
    if (it.label) floaters.set(it.label, it);
    items.push(it);
    attach(it);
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
  scatter();
  if (reduced) return;                                 // static layout (dragging and clicking still work)

  // ======================================================================
  // 5. ENDLESS RANDOM DRIFT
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

  function applyTheme(pref: ThemePref) {
    const dark =
      pref === 'dark' ||
      (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }

  THEME_KEYS.forEach(theme => {
    const themeRadio = document.querySelector(`#theme-${theme}`);
    themeRadio?.addEventListener('mousedown', (e) => {
      // e.preventDefault();
      applyTheme(theme);
      console.log('themeRadio: ', themeRadio);
    });
  })
}
