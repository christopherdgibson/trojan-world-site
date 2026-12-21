// src/ts/landing-float.ts
function initFloatingIcons(skyId) {
  const SIGNUP_ENDPOINT = "";
  const LAYERS = {
    front: { scale: 1.4, blur: 0, opacity: 1, speed: 40, z: 30 },
    mid: { scale: 1, blur: 0, opacity: 0.95, speed: 26, z: 20 },
    back: { scale: 0.6, blur: 1, opacity: 0.7, speed: 14, z: 10 }
  };
  const MID_SHARE = 0.4;
  const COVERAGE = 0.3;
  const MIN_SIZE = 40;
  const MAX_SIZE = 260;
  const THEME_KEYS = ["system", "light", "dark"];
  const INTEREST_DATA = [
    { label: "Workshops", layer: "front" },
    { label: "Lunchtime", layer: "front" },
    { label: "Co-working", layer: "mid" },
    { label: "Gallery", layer: "mid" }
    // { label: 'Design',      layer: 'front', quote: 'Design is not just what it looks like and feels like. Design is how it works.', author: 'Steve Jobs' },
    // { label: 'Music',       layer: 'front', quote: 'Without music, life would be a mistake.', author: 'Friedrich Nietzsche' },
    // { label: 'Travel',      layer: 'mid',   quote: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
    // { label: 'Coding',      layer: 'mid',   quote: 'Programs must be written for people to read, and only incidentally for machines to execute.', author: 'Harold Abelson' },
    // { label: 'Photography', quote: 'You don’t take a photograph, you make it.', author: 'Ansel Adams' },
    // { label: 'Cooking',     quote: 'The only real stumbling block is fear of failure.', author: 'Julia Child' },
    // { label: 'Reading',     quote: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka' },
    // { label: 'Fitness',     quote: 'It is exercise alone that supports the spirits, and keeps the mind in vigor.', author: 'Cicero' },
  ];
  const INTERESTS = INTEREST_DATA.map((o, i) => ({
    ...o,
    kind: "interest",
    hue: (i * 37 + 215) % 360
  }));
  const quotes = {
    muse: { quote: "The Muse invoked, sit down to write; blot out, correct, insert, refine, enlarge, diminish, interline.", author: "Jonathan Swift" },
    promise: { quote: "The most glorious moments in your life are not the so-called days of success, but rather those days when out of dejection and despair you feel rise in you a challenge to life, and the promise of future accomplishments.", author: "Gustave Flaubert" },
    perfection: { quote: "Perfection is attained by slow degrees; it requires the hand of time.", author: "Voltaire" },
    austen: { quote: "Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch.", author: "Jane Austen" },
    deadlines: { quote: "I love deadlines. I like the whooshing sound they make as they fly by.", author: "Douglas Adams" },
    wilde: { quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde" },
    book: { quote: "A book must be the axe for the frozen sea within us.", author: "Franz Kafka" }
  };
  const icons = {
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
  const iconLayers = { star: "front", heart: "mid" };
  function tile(paths, hue) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="hsl(' + hue + ' 75% 60%)"/><g transform="translate(24 24) scale(2)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + "</g></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const iconTiles = Object.entries(icons).map(([name, paths], i) => ({
    kind: "image",
    src: tile(paths, (i * 37 + 100) % 360),
    /*text: name,*/
    layer: "back"
    /* iconLayers[name as PartialKeys] */
  }));
  const photos = [
    { src: "aqua-flower", ...quotes["muse"], layer: "front" },
    { src: "blue-flower", ...quotes["promise"], layer: "front" },
    { src: "butcher-flower_1", ...quotes["perfection"], layer: "front" },
    { src: "kidney-flower_1", ...quotes["deadlines"] },
    { src: "kiwi-flower", ...quotes["wilde"] },
    { src: "pomegranate-flower", ...quotes["book"] },
    { src: "waving-flower", ...quotes["austen"] }
    // {src: 'butcher-flower_2'},
    // {src: 'kidney-flower_2'},
    // {src: 'pink-flower'},
    // {src: 'red-back-flower'},
    // {src: 'red-flower_1'},
    // {src: 'red-flower_2'},
  ];
  const randomLayer = (first, second, firstShare = MID_SHARE) => Math.random() < firstShare ? first : second;
  const base = "";
  const photoTiles = photos.map((p) => {
    const layer = p.quote ? randomLayer("front", "mid") : "back";
    return {
      kind: "image",
      src: `${base}/images/${p.src}.jpeg`,
      quote: p.quote,
      author: p.author,
      layer
    };
  });
  const sources = [...INTERESTS, ...iconTiles, ...photoTiles].map((s) => ({
    ...s,
    layer: s.layer ?? (Math.random() < MID_SHARE ? "mid" : "back")
  }));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function must(selector) {
    const el = document.querySelector(selector);
    if (!el) throw new Error("landing.ts: missing element " + selector);
    return el;
  }
  const sky = document.querySelector(skyId);
  if (!sky) {
    console.log("landing.ts: missing element ");
    return;
  }
  const countEl = must("#interestCount");
  const listEl = must("#interestList");
  const backdrop = must(".backdrop");
  const items = [];
  const count = sources.length;
  const areaSum = sources.reduce((a, s) => a + LAYERS[s.layer].scale ** 2, 0) || 1;
  const baseSize = Math.min(Math.sqrt(sky.clientWidth * sky.clientHeight * COVERAGE / areaSum), sky.clientHeight * 0.4);
  const selected = /* @__PURE__ */ new Set();
  const floaters = /* @__PURE__ */ new Map();
  const checkboxes = /* @__PURE__ */ new Map();
  const hueOf = /* @__PURE__ */ new Map();
  function pulse(el) {
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  }
  function updateGlow() {
    const h = [...selected].map((l) => hueOf.get(l) ?? 0).slice(-3);
    ["--g1", "--g2", "--g3"].forEach((prop, i) => {
      if (h.length === 0) {
        backdrop.style.removeProperty(prop);
        return;
      }
      const hue = [h[0], h[1] ?? h[0] + 40, h[2] ?? h[0] - 40][i];
      backdrop.style.setProperty(prop, "hsl(" + (hue % 360 + 360) % 360 + " 80% 62%)");
    });
  }
  function setInterest(label, on) {
    if (on === selected.has(label)) return;
    if (on) selected.add(label);
    else selected.delete(label);
    const box = checkboxes.get(label);
    if (box) box.checked = on;
    const f = floaters.get(label);
    if (f) {
      f.el.classList.toggle("selected", on);
      f.el.setAttribute("aria-pressed", String(on));
      pulse(f.el);
    }
    countEl.textContent = selected.size ? selected.size + " selected" : "None selected yet";
    updateGlow();
    document.dispatchEvent(new CustomEvent("interests:change", { detail: [...selected] }));
  }
  INTERESTS.forEach((o) => {
    hueOf.set(o.label, o.hue);
    const chip = document.createElement("label");
    chip.className = "interest-chip";
    chip.style.setProperty("--hue", String(o.hue));
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = o.label;
    input.addEventListener("change", () => setInterest(o.label, input.checked));
    const text = document.createElement("span");
    text.textContent = o.label;
    chip.append(input, text);
    listEl.appendChild(chip);
    checkboxes.set(o.label, input);
  });
  const form = must("#signup");
  const emailInput = must("#email");
  const honeypot = must('input[name="hp_field"]');
  const submitBtn = must("#signup button");
  const statusEl = must("#signupStatus");
  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("error", isError);
  }
  function succeed(interests) {
    const names = new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(interests);
    setStatus(interests.length ? "You\u2019re on the list! We\u2019ll send updates on " + names + "." : "You\u2019re on the list! We\u2019ll send you a bit of everything.");
    emailInput.disabled = true;
    submitBtn.textContent = "Subscribed \u2713";
    submitBtn.disabled = true;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (honeypot.value) {
      succeed([]);
      return;
    }
    if (!emailInput.checkValidity()) {
      setStatus("Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    const payload = { email: emailInput.value.trim(), interests: [...selected] };
    submitBtn.disabled = true;
    setStatus("Subscribing\u2026");
    try {
      if (SIGNUP_ENDPOINT) {
        const res = await fetch(SIGNUP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
      } else {
        console.log("Signup (demo mode, nothing sent):", payload);
      }
      succeed(payload.interests);
    } catch {
      submitBtn.disabled = false;
      setStatus("Something went wrong. Please try again.", true);
    }
  });
  const tip = document.createElement("div");
  tip.className = "float-caption";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);
  function showTip(it) {
    if (!it.quote && !it.text) return;
    tip.textContent = "";
    if (it.quote) {
      const q = document.createElement("span");
      q.className = "float-caption-quote";
      q.textContent = "\u201C" + it.quote + "\u201D";
      tip.appendChild(q);
      if (it.author) {
        const a = document.createElement("span");
        a.className = "float-caption-author";
        a.textContent = "\u2014 " + it.author;
        tip.appendChild(a);
      }
    } else {
      tip.textContent = it.text ?? "";
    }
    tip.classList.toggle("quote", !!it.quote);
    tip.style.setProperty("--hue", String(it.hue ?? 250));
    tip.classList.add("show");
    const r = it.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 12, margin = 8;
    const above = r.top - t.height - gap > margin;
    const left = clamp(r.left + r.width / 2 - t.width / 2, margin, window.innerWidth - t.width - margin);
    const top = above ? r.top - t.height - gap : r.bottom + gap;
    tip.classList.toggle("above", above);
    tip.classList.toggle("below", !above);
    tip.style.setProperty("--ax", clamp(r.left + r.width / 2 - left, 16, t.width - 16) + "px");
    tip.style.transform = "translate(" + left + "px," + top + "px)";
  }
  const hideTip = () => tip.classList.remove("show");
  function attach(it) {
    if (!sky) return;
    const el = it.el;
    let offX = 0, offY = 0, startX = 0, startY = 0, moved = false;
    let vx = 0, vy = 0;
    let last = { x: 0, y: 0, t: 0 };
    const local = (e) => {
      const s = sky.getBoundingClientRect();
      return { x: e.clientX - s.left, y: e.clientY - s.top };
    };
    const place = () => {
      el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    };
    el.addEventListener("pointerenter", () => {
      it.hover = true;
      if (it.dragging) return;
      it.anim?.pause();
      showTip(it);
    });
    el.addEventListener("pointerleave", () => {
      it.hover = false;
      hideTip();
      if (!it.dragging) it.anim?.play();
    });
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      it.dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add("dragging");
      el.setPointerCapture(e.pointerId);
      hideTip();
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      it.x = m.m41;
      it.y = m.m42;
      if (it.anim) {
        it.anim.cancel();
        it.anim = null;
      }
      place();
      const p = local(e);
      offX = p.x - it.x;
      offY = p.y - it.y;
      last = { x: p.x, y: p.y, t: performance.now() };
      vx = vy = 0;
    });
    el.addEventListener("pointermove", (e) => {
      if (!it.dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
      const p = local(e);
      const now = performance.now();
      it.x = clamp(p.x - offX, 0, sky.clientWidth - it.w);
      it.y = clamp(p.y - offY, 0, sky.clientHeight - it.h);
      place();
      const dt = Math.max(1, now - last.t);
      vx = vx * 0.7 + (p.x - last.x) / dt * 0.3;
      vy = vy * 0.7 + (p.y - last.y) / dt * 0.3;
      last = { x: p.x, y: p.y, t: now };
    });
    function release(e) {
      if (!sky) return;
      if (!it.dragging) return;
      it.dragging = false;
      el.classList.remove("dragging");
      const click = !moved && e.type === "pointerup";
      if (click && it.label) setInterest(it.label, !selected.has(it.label));
      if (click || performance.now() - last.t > 100) vx = vy = 0;
      const fast = Math.hypot(vx, vy) > 0.05;
      it.hover = e.pointerType === "mouse" && !fast && el.matches(":hover");
      if (it.hover) showTip(it);
      if (reduced) return;
      drift(it, fast ? {
        x: clamp(it.x + vx * 700, 0, sky.clientWidth - it.w),
        y: clamp(it.y + vy * 700, 0, sky.clientHeight - it.h)
      } : void 0);
    }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    const label = it.label;
    if (label !== null) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setInterest(label, !selected.has(label));
        }
      });
    }
  }
  sources.forEach((s) => {
    const L = LAYERS[s.layer];
    const size = clamp(baseSize * L.scale * rand(0.9, 1.1), MIN_SIZE, MAX_SIZE);
    const el = document.createElement("div");
    el.className = "float";
    el.dataset.layer = s.layer;
    el.style.zIndex = String(L.z);
    el.style.setProperty("--o", String(L.opacity));
    el.style.setProperty("--b", L.blur + "px");
    el.style.setProperty("--bob", rand(2.5, 6).toFixed(2) + "s");
    el.style.setProperty("--delay", "-" + rand(0, 6).toFixed(2) + "s");
    el.style.setProperty("--bobname", Math.random() < 0.5 ? "bobA" : "bobB");
    if (s.kind === "interest") {
      const face = document.createElement("span");
      face.className = "float-face";
      face.textContent = s.label;
      el.style.setProperty("--fs", Math.max(13, size * 0.2) + "px");
      el.style.setProperty("--hue", String(s.hue));
      el.setAttribute("role", "button");
      el.setAttribute("aria-pressed", "false");
      el.tabIndex = 0;
      el.appendChild(face);
    } else {
      const img = new Image();
      img.src = s.src;
      img.alt = s.text || s.author || "";
      img.draggable = false;
      el.style.setProperty("--s", size + "px");
      el.appendChild(img);
    }
    sky.appendChild(el);
    const isInterest = s.kind === "interest";
    const it = {
      el,
      label: s.kind === "interest" ? s.label : null,
      hue: s.kind === "interest" ? s.hue : void 0,
      quote: s.quote,
      author: s.author,
      text: s.text,
      speed: L.speed,
      x: 0,
      y: 0,
      w: isInterest ? el.offsetWidth : size,
      // words are measured, images are square
      h: isInterest ? el.offsetHeight : size,
      anim: null,
      hover: false,
      dragging: false
    };
    if (it.label) floaters.set(it.label, it);
    items.push(it);
    attach(it);
  });
  function scatter() {
    if (!sky) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const cols = Math.ceil(Math.sqrt(count * W / H));
    const rows = Math.ceil(count / cols);
    items.slice().sort(() => Math.random() - 0.5).forEach((it, n) => {
      const c = n % cols, r = Math.floor(n / cols);
      it.x = clamp((c + Math.random()) * W / cols - it.w / 2, 0, Math.max(0, W - it.w));
      it.y = clamp((r + Math.random()) * H / rows - it.h / 2, 0, Math.max(0, H - it.h));
      it.el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    });
  }
  scatter();
  if (reduced) return;
  function drift(it, throwTo) {
    if (!sky || it.dragging) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const nx = throwTo ? throwTo.x : rand(0, Math.max(0, W - it.w));
    const ny = throwTo ? throwTo.y : rand(0, Math.max(0, H - it.h));
    const dist = Math.hypot(nx - it.x, ny - it.y);
    const duration = throwTo ? 1200 : Math.max(4e3, dist / it.speed * 1e3) * rand(0.8, 1.4);
    const anim = it.el.animate(
      [
        { transform: "translate(" + it.x + "px," + it.y + "px)" },
        { transform: "translate(" + nx + "px," + ny + "px)" }
      ],
      { duration, easing: throwTo ? "cubic-bezier(.15,.7,.3,1)" : "cubic-bezier(.45,.05,.55,.95)" }
    );
    it.anim = anim;
    if (it.hover) anim.pause();
    anim.onfinish = () => {
      it.x = nx;
      it.y = ny;
      it.el.style.transform = "translate(" + nx + "px," + ny + "px)";
      it.anim = null;
      drift(it);
    };
  }
  items.forEach((it) => setTimeout(() => drift(it), rand(0, 1500)));
  function applyTheme(pref) {
    const dark = pref === "dark" || pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
  THEME_KEYS.forEach((theme) => {
    const themeRadio = document.querySelector(`#theme-${theme}`);
    themeRadio?.addEventListener("mousedown", (e) => {
      applyTheme(theme);
      console.log("themeRadio: ", themeRadio);
    });
  });
}

// src/ts/landing-grow-v1.ts
function initGrowingIconsV1(skySelector) {
  const SIGNUP_ENDPOINT = "";
  const LAYERS = {
    front: { scale: 1.4, blur: 0, opacity: 1, speed: 40, z: 30 },
    mid: { scale: 1, blur: 0, opacity: 0.95, speed: 26, z: 20 },
    back: { scale: 0.6, blur: 0.6, opacity: 0.75, speed: 14, z: 10 }
  };
  const MID_SHARE = 0.4;
  const COVERAGE = 0.3;
  const MIN_SIZE = 40;
  const MAX_SIZE = 260;
  const INTEREST_DATA = [
    { label: "Workshops", layer: "front" },
    { label: "Lunchtime", layer: "front" },
    { label: "Co-working", layer: "mid" },
    { label: "Gallery", layer: "mid" }
  ];
  const INTERESTS = INTEREST_DATA.map((o, i) => ({
    ...o,
    kind: "interest",
    hue: (i * 37 + 215) % 360
  }));
  const quotes = {
    muse: { quote: "The Muse invoked, sit down to write; blot out, correct, insert, refine, enlarge, diminish, interline.", author: "Jonathan Swift" },
    promise: { quote: "The most glorious moments in your life are not the so-called days of success, but rather those days when out of dejection and despair you feel rise in you a challenge to life, and the promise of future accomplishments.", author: "Gustave Flaubert" },
    perfection: { quote: "Perfection is attained by slow degrees; it requires the hand of time.", author: "Voltaire" },
    austen: { quote: "Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch.", author: "Jane Austen" },
    deadlines: { quote: "I love deadlines. I like the whooshing sound they make as they fly by.", author: "Douglas Adams" },
    wilde: { quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde" },
    book: { quote: "A book must be the axe for the frozen sea within us.", author: "Franz Kafka" }
  };
  const photos = [
    // {src: 'blue-flower-pruned', ...quotes['promise'], layer: 'front'},
    // {src: 'kidney-flower-1-pruned', ...quotes['deadlines']}
    // {src: 'aqua-flower', ...quotes['muse'], layer: 'front'},
    // {src: 'blue_flower', ...quotes['promise'], layer: 'front'},
    // {src: 'butcher-flower_1', ...quotes['perfection'], layer: 'front'},
    // {src: 'butcher-flower_2'},
    // {src: 'kidney-flower_1', ...quotes['deadlines']},
    // {src: 'kidney-flower_2'},
    // {src: 'kiwi-flower', ...quotes['wilde']},
    // {src: 'pink-flower'},
    // {src: 'pomegranate-flower', ...quotes['book']},
    // {src: 'red-back-flower'},
    // {src: 'red-flower_1'},
    // {src: 'red-flower_2'},
    // {src: 'waving-flower', ...quotes['austen']},
  ];
  const randomLayer = (first, second, firstShare = MID_SHARE) => Math.random() < firstShare ? first : second;
  const base = "";
  const flowerPhotos = photos.map((p) => {
    const layer = p.quote ? randomLayer("front", "mid") : "back";
    return {
      kind: "image",
      src: `${base}/images/${p.src}.png`,
      quote: p.quote,
      author: p.author,
      layer
    };
  });
  const photoSources = photos.map((p) => ({ ...p, kind: "image" }));
  const sources = [...INTERESTS].map((s) => ({
    ...s,
    layer: s.layer ?? randomLayer("mid", "back")
  }));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function must(selector) {
    const el = document.querySelector(selector);
    if (!el) throw new Error("landing.ts: missing element " + selector);
    return el;
  }
  const sky = document.querySelector(skySelector);
  if (!sky) return;
  const countEl = must("#interestCount");
  const listEl = must("#interestList");
  const backdrop = must(".backdrop");
  const items = [];
  const count = sources.length;
  const areaSum = sources.reduce((a, s) => a + LAYERS[s.layer].scale ** 2, 0) || 1;
  const baseSize = Math.min(Math.sqrt(sky.clientWidth * sky.clientHeight * COVERAGE / areaSum), sky.clientHeight * 0.4);
  const selected = /* @__PURE__ */ new Set();
  const floaters = /* @__PURE__ */ new Map();
  const checkboxes = /* @__PURE__ */ new Map();
  const hueOf = /* @__PURE__ */ new Map();
  function pulse(el) {
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  }
  function updateGlow() {
    const h = [...selected].map((l) => hueOf.get(l) ?? 0).slice(-3);
    ["--g1", "--g2", "--g3"].forEach((prop, i) => {
      if (h.length === 0) {
        backdrop.style.removeProperty(prop);
        return;
      }
      const hue = [h[0], h[1] ?? h[0] + 40, h[2] ?? h[0] - 40][i];
      backdrop.style.setProperty(prop, "hsl(" + (hue % 360 + 360) % 360 + " 80% 62%)");
    });
  }
  function setInterest(label, on) {
    if (on === selected.has(label)) return;
    if (on) selected.add(label);
    else selected.delete(label);
    const box = checkboxes.get(label);
    if (box) box.checked = on;
    const f = floaters.get(label);
    if (f) {
      f.el.classList.toggle("selected", on);
      f.el.setAttribute("aria-pressed", String(on));
      pulse(f.el);
    }
    countEl.textContent = selected.size ? selected.size + " selected" : "None selected yet";
    updateGlow();
    document.dispatchEvent(new CustomEvent("interests:change", { detail: [...selected] }));
  }
  INTERESTS.forEach((o) => {
    hueOf.set(o.label, o.hue);
    const chip = document.createElement("label");
    chip.className = "interest-chip";
    chip.style.setProperty("--hue", String(o.hue));
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = o.label;
    input.addEventListener("change", () => setInterest(o.label, input.checked));
    const text = document.createElement("span");
    text.textContent = o.label;
    chip.append(input, text);
    listEl.appendChild(chip);
    checkboxes.set(o.label, input);
  });
  const form = must("#signup");
  const emailInput = must("#email");
  const honeypot = must('input[name="hp_field"]');
  const submitBtn = must("#signup button");
  const statusEl = must("#signupStatus");
  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("error", isError);
  }
  function succeed(interests) {
    const names = new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(interests);
    setStatus(interests.length ? "You\u2019re on the list! We\u2019ll send updates on " + names + "." : "You\u2019re on the list! We\u2019ll send you a bit of everything.");
    emailInput.disabled = true;
    submitBtn.textContent = "Subscribed \u2713";
    submitBtn.disabled = true;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (honeypot.value) {
      succeed([]);
      return;
    }
    if (!emailInput.checkValidity()) {
      setStatus("Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    const payload = { email: emailInput.value.trim(), interests: [...selected] };
    submitBtn.disabled = true;
    setStatus("Subscribing\u2026");
    try {
      if (SIGNUP_ENDPOINT) {
        const res = await fetch(SIGNUP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
      } else {
        console.log("Signup (demo mode, nothing sent):", payload);
      }
      succeed(payload.interests);
    } catch {
      submitBtn.disabled = false;
      setStatus("Something went wrong. Please try again.", true);
    }
  });
  const tip = document.createElement("div");
  tip.className = "float-caption";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);
  function showTip(it) {
    if (!it.quote && !it.text) return;
    tip.textContent = "";
    if (it.quote) {
      const q = document.createElement("span");
      q.className = "float-caption-quote";
      q.textContent = "\u201C" + it.quote + "\u201D";
      tip.appendChild(q);
      if (it.author) {
        const a = document.createElement("span");
        a.className = "float-caption-author";
        a.textContent = "\u2014 " + it.author;
        tip.appendChild(a);
      }
    } else {
      tip.textContent = it.text ?? "";
    }
    tip.classList.toggle("quote", !!it.quote);
    tip.style.setProperty("--hue", String(it.hue ?? 250));
    tip.classList.add("show");
    const r = it.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 12, margin = 8;
    const above = r.top - t.height - gap > margin;
    const left = clamp(r.left + r.width / 2 - t.width / 2, margin, window.innerWidth - t.width - margin);
    const top = above ? r.top - t.height - gap : r.bottom + gap;
    tip.classList.toggle("above", above);
    tip.classList.toggle("below", !above);
    tip.style.setProperty("--ax", clamp(r.left + r.width / 2 - left, 16, t.width - 16) + "px");
    tip.style.transform = "translate(" + left + "px," + top + "px)";
  }
  const hideTip = () => tip.classList.remove("show");
  function attach(it) {
    if (!sky) return;
    const el = it.el;
    let offX = 0, offY = 0, startX = 0, startY = 0, moved = false;
    let vx = 0, vy = 0;
    let last = { x: 0, y: 0, t: 0 };
    const local = (e) => {
      const s = sky.getBoundingClientRect();
      return { x: e.clientX - s.left, y: e.clientY - s.top };
    };
    const place = () => {
      el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    };
    el.addEventListener("pointerenter", () => {
      it.hover = true;
      if (it.dragging) return;
      it.anim?.pause();
      showTip(it);
    });
    el.addEventListener("pointerleave", () => {
      it.hover = false;
      hideTip();
      if (!it.dragging) it.anim?.play();
    });
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      it.dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add("dragging");
      el.setPointerCapture(e.pointerId);
      hideTip();
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      it.x = m.m41;
      it.y = m.m42;
      if (it.anim) {
        it.anim.cancel();
        it.anim = null;
      }
      place();
      const p = local(e);
      offX = p.x - it.x;
      offY = p.y - it.y;
      last = { x: p.x, y: p.y, t: performance.now() };
      vx = vy = 0;
    });
    el.addEventListener("pointermove", (e) => {
      if (!it.dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
      const p = local(e);
      const now = performance.now();
      it.x = clamp(p.x - offX, 0, sky.clientWidth - it.w);
      it.y = clamp(p.y - offY, 0, sky.clientHeight - it.h);
      place();
      const dt = Math.max(1, now - last.t);
      vx = vx * 0.7 + (p.x - last.x) / dt * 0.3;
      vy = vy * 0.7 + (p.y - last.y) / dt * 0.3;
      last = { x: p.x, y: p.y, t: now };
    });
    function release(e) {
      if (!sky) return;
      if (!it.dragging) return;
      it.dragging = false;
      el.classList.remove("dragging");
      const click = !moved && e.type === "pointerup";
      if (click && it.label) setInterest(it.label, !selected.has(it.label));
      if (click || performance.now() - last.t > 100) vx = vy = 0;
      const fast = Math.hypot(vx, vy) > 0.05;
      it.hover = e.pointerType === "mouse" && !fast && el.matches(":hover");
      if (it.hover) showTip(it);
      if (reduced) return;
      drift(it, fast ? {
        x: clamp(it.x + vx * 700, 0, sky.clientWidth - it.w),
        y: clamp(it.y + vy * 700, 0, sky.clientHeight - it.h)
      } : void 0);
    }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    const label = it.label;
    if (label !== null) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setInterest(label, !selected.has(label));
        }
      });
    }
  }
  sources.forEach((s) => {
    const L = LAYERS[s.layer];
    const size = clamp(baseSize * L.scale * rand(0.9, 1.1), MIN_SIZE, MAX_SIZE);
    const el = document.createElement("div");
    el.className = "float";
    el.dataset.layer = s.layer;
    el.style.zIndex = String(L.z);
    el.style.setProperty("--o", String(L.opacity));
    el.style.setProperty("--b", L.blur + "px");
    el.style.setProperty("--bob", rand(2.5, 6).toFixed(2) + "s");
    el.style.setProperty("--delay", "-" + rand(0, 6).toFixed(2) + "s");
    el.style.setProperty("--bobname", Math.random() < 0.5 ? "bobA" : "bobB");
    if (s.kind === "interest") {
      const face = document.createElement("span");
      face.className = "float-face";
      face.textContent = s.label;
      el.style.setProperty("--fs", Math.min(44, Math.max(18, size * 0.22)) + "px");
      el.style.setProperty("--hue", String(s.hue));
      el.setAttribute("role", "button");
      el.setAttribute("aria-pressed", "false");
      el.tabIndex = 0;
      el.appendChild(face);
    } else {
      const img = new Image();
      img.src = s.src;
      img.alt = s.text || s.author || "";
      img.draggable = false;
      el.style.setProperty("--s", size + "px");
      el.appendChild(img);
    }
    sky.appendChild(el);
    const isInterest = s.kind === "interest";
    const it = {
      el,
      label: s.kind === "interest" ? s.label : null,
      hue: s.kind === "interest" ? s.hue : void 0,
      quote: s.quote,
      author: s.author,
      text: s.text,
      speed: L.speed,
      x: 0,
      y: 0,
      w: isInterest ? el.offsetWidth : size,
      // words are measured, images are square
      h: isInterest ? el.offsetHeight : size,
      anim: null,
      hover: false,
      dragging: false
    };
    if (it.label) floaters.set(it.label, it);
    items.push(it);
    attach(it);
  });
  void document.fonts.ready.then(() => {
    items.forEach((it) => {
      if (it.label) {
        it.w = it.el.offsetWidth;
        it.h = it.el.offsetHeight;
      }
    });
  });
  function scatter() {
    if (!sky) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const cols = Math.ceil(Math.sqrt(count * W / H));
    const rows = Math.ceil(count / cols);
    items.slice().sort(() => Math.random() - 0.5).forEach((it, n) => {
      const c = n % cols, r = Math.floor(n / cols);
      it.x = clamp((c + Math.random()) * W / cols - it.w / 2, 0, Math.max(0, W - it.w));
      it.y = clamp((r + Math.random()) * H / rows - it.h / 2, 0, Math.max(0, H - it.h));
      it.el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    });
  }
  const FLOWER_PHOTOS = flowerPhotos;
  const ORIGIN_PLAN = ["ground", "ceiling", "ground", "left", "ground", "right", "ground", "ceiling"];
  const BLOOM_MIN = 64, BLOOM_MAX = 150;
  const PLACEHOLDERS = [
    { hue: 340, quote: "The earth laughs in flowers.", author: "Ralph Waldo Emerson" },
    { hue: 285, quote: "Nothing is so beautiful as Spring.", author: "Gerard Manley Hopkins" },
    { hue: 20, quote: "I wandered lonely as a cloud.", author: "William Wordsworth" },
    { hue: 320, quote: "Hope is the thing with feathers.", author: "Emily Dickinson" },
    { hue: 255, quote: "To see a World in a Grain of Sand, and a Heaven in a Wild Flower.", author: "William Blake" },
    { hue: 8, quote: "What is a weed? A plant whose virtues have not yet been discovered.", author: "Ralph Waldo Emerson" }
  ];
  const garden = must("#garden");
  const replayBtn = must("#replay");
  const SVG_NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;
  let flowers = [];
  let raf = 0;
  let gardenWidth = 0;
  const easeOut = (u) => 1 - Math.pow(1 - u, 2.2);
  const easeOutBack = (u) => 1 + 2.1 * Math.pow(u - 1, 3) + 1.1 * Math.pow(u - 1, 2);
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }
  function placeholderBloom(hue) {
    let petals = "";
    for (let k = 0; k < 9; k++) petals += `<ellipse cx="50" cy="26" rx="10" ry="23" transform="rotate(${k * 40} 50 50)"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 58 C48 74 52 88 50 100" fill="none" stroke="hsl(130 25% 38%)" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(0 -14) translate(50 50) scale(.72) translate(-50 -50)" fill="hsl(${hue} 70% 72%)" fill-opacity=".85" stroke="hsl(${hue} 60% 55%)" stroke-width=".9">${petals}</g><circle cx="50" cy="36" r="7" fill="hsl(${(hue + 40) % 360} 85% 62%)"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function flowerSpecs() {
    if (FLOWER_PHOTOS.length) return FLOWER_PHOTOS.map((p, i) => ({ ...p, hue: p.hue ?? (i * 53 + 330) % 360 }));
    return PLACEHOLDERS.map((p) => ({ src: placeholderBloom(p.hue), quote: p.quote, author: p.author, hue: p.hue }));
  }
  const specs = flowerSpecs();
  function rootFor(o, k, count2, W, H) {
    const f = clamp((k + 0.5 + rand(-0.25, 0.25)) / count2, 0.06, 0.94);
    switch (o) {
      case "ground":
        return { x: W * f, y: H + 4, theta: -Math.PI / 2 };
      case "ceiling":
        return { x: W * f, y: -4, theta: Math.PI / 2 };
      case "left":
        return { x: -4, y: H * (0.15 + 0.6 * f), theta: 0 };
      default:
        return { x: W + 4, y: H * (0.15 + 0.6 * f), theta: Math.PI };
    }
  }
  function stemPoints(x0, y0, theta, length, curl) {
    const N = 26, step = length / N;
    const amp = 0.2 + curl * 0.8;
    const freq = rand(1, 1.7), phase = rand(0, TAU);
    const coil = (curl * 2 + 0.3) * (Math.random() < 0.5 ? -1 : 1) * rand(0.7, 1);
    const pts = [{ x: x0, y: y0 }];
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
  function toPath(pts) {
    const f = (n) => n.toFixed(1);
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)},${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)},${f(p2.x)} ${f(p2.y)}`;
    }
    return d;
  }
  function fits(pts, size, W, H) {
    const end = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ux = end.x - prev.x, uy = end.y - prev.y, m = Math.hypot(ux, uy) || 1;
    const cx = end.x + ux / m * size * 0.5, cy = end.y + uy / m * size * 0.5;
    const r = size * 0.6;
    return cx > r && cx < W - r && cy > r && cy < H - r && pts.every((p) => p.x > -30 && p.x < W + 30 && p.y > -30 && p.y < H + 30);
  }
  function grow(f, u) {
    const t = easeOut(u);
    for (const s of f.stems) {
      s.el.style.strokeDashoffset = String(s.len * (1 - t));
      s.el.style.opacity = t > 0 ? "1" : "0";
    }
    const main = f.stems[0];
    const at = main.len * t;
    const p = main.el.getPointAtLength(at);
    const q = main.el.getPointAtLength(Math.max(0, at - 2));
    const ang = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
    for (const l of f.leaves) {
      const s = clamp((t - l.at) / 0.12, 0, 1);
      l.el.setAttribute("transform", `translate(${l.x} ${l.y}) rotate(${l.angle}) scale(${s})`);
    }
    const b = clamp((t - 0.5) / 0.5, 0, 1);
    const sc = Math.max(1e-3, b > 0 ? easeOutBack(b) : 0);
    f.bloom.setAttribute(
      "transform",
      `translate(${p.x} ${p.y}) rotate(${ang + 90 + f.tilt}) scale(${sc}) translate(${-f.size / 2} ${-f.size})`
    );
  }
  function plant(animate) {
    cancelAnimationFrame(raf);
    hideTip();
    garden.textContent = "";
    const W = garden.clientWidth, H = garden.clientHeight;
    gardenWidth = W;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
    garden.appendChild(svg);
    const n = specs.length;
    const plan = specs.map((_, i) => ORIGIN_PLAN[i % ORIGIN_PLAN.length]);
    const total = { ground: 0, ceiling: 0, left: 0, right: 0 };
    const seen = { ground: 0, ceiling: 0, left: 0, right: 0 };
    plan.forEach((o) => {
      total[o]++;
    });
    flowers = [];
    specs.forEach((spec, i) => {
      const origin = plan[i];
      const size = clamp(W / n * 0.6, BLOOM_MIN, BLOOM_MAX) * rand(0.85, 1.1);
      const root = rootFor(origin, seen[origin]++, total[origin], W, H);
      const reach = origin === "ground" ? H * rand(0.5, 0.8) : origin === "ceiling" ? H * rand(0.35, 0.55) : clamp(W * rand(0.15, 0.3), 120, H * 0.5);
      const curl = origin === "ground" ? rand(0.1, 0.4) : rand(0.8, 1);
      let pts = [];
      for (let attempt = 0; attempt < 14; attempt++) {
        pts = stemPoints(root.x, root.y, root.theta, reach * Math.pow(0.94, attempt), curl);
        if (fits(pts, size, W, H)) break;
      }
      const shaky = pts.map((p, k) => k === 0 ? p : { x: p.x + rand(-2, 2), y: p.y + rand(-2, 2) });
      const g = svgEl("g");
      g.style.transformOrigin = `${root.x}px ${root.y}px`;
      g.style.setProperty("--sway-dur", rand(6, 10).toFixed(1) + "s");
      g.style.setProperty("--sway-delay", "-" + rand(0, 8).toFixed(1) + "s");
      const strokes = [[toPath(pts), 2.6], [toPath(shaky), 1.1]];
      const stems = strokes.map(([d, w]) => {
        const el = svgEl("path", { d, class: "stem", "stroke-width": w });
        g.appendChild(el);
        return { el, len: 0 };
      });
      svg.appendChild(g);
      for (const s of stems) {
        s.len = s.el.getTotalLength();
        s.el.style.strokeDasharray = String(s.len);
      }
      const main = stems[0];
      const leaves = [0.28, 0.46, 0.64].map((at, k) => {
        const l = rand(26, 40) * (size / 110), side = k % 2 ? 1 : -1;
        const el = svgEl("path", {
          class: "leaf",
          d: `M0 0 C${l * 0.3} ${-l * 0.34},${l * 0.7} ${-l * 0.34},${l} 0 C${l * 0.7} ${l * 0.22},${l * 0.3} ${l * 0.22},0 0Z`
        });
        const p = main.el.getPointAtLength(main.len * at);
        const q = main.el.getPointAtLength(main.len * at + 2);
        g.appendChild(el);
        return { el, at, x: p.x, y: p.y, angle: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + side * 55 };
      });
      const bloom = svgEl("image", { width: size, height: size, preserveAspectRatio: "xMidYMax meet", href: spec.src, class: "bloom" });
      const target = { el: bloom, quote: spec.quote, author: spec.author, hue: spec.hue };
      bloom.addEventListener("pointerenter", () => showTip(target));
      bloom.addEventListener("pointerleave", hideTip);
      g.appendChild(bloom);
      flowers.push({ g, stems, leaves, bloom, size, tilt: rand(-6, 6), delay: rand(0, 2400), duration: rand(3200, 5200), done: false });
    });
    const t0 = performance.now();
    const tick = (now) => {
      let running = false;
      for (const f of flowers) {
        const u = animate ? clamp((now - t0 - f.delay) / f.duration, 0, 1) : 1;
        grow(f, u);
        if (u < 1) running = true;
        else if (!f.done) {
          f.done = true;
          if (!reduced) f.g.classList.add("sway");
        }
      }
      if (running) raf = requestAnimationFrame(tick);
    };
    tick(t0);
  }
  plant(!reduced);
  replayBtn.hidden = reduced;
  replayBtn.addEventListener("click", () => plant(true));
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (garden.clientWidth !== gardenWidth) plant(false);
    }, 250);
  });
  scatter();
  if (reduced) return;
  function drift(it, throwTo) {
    if (!sky || it.dragging) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const nx = throwTo ? throwTo.x : rand(0, Math.max(0, W - it.w));
    const ny = throwTo ? throwTo.y : rand(0, Math.max(0, H - it.h));
    const dist = Math.hypot(nx - it.x, ny - it.y);
    const duration = throwTo ? 1200 : Math.max(4e3, dist / it.speed * 1e3) * rand(0.8, 1.4);
    const anim = it.el.animate(
      [
        { transform: "translate(" + it.x + "px," + it.y + "px)" },
        { transform: "translate(" + nx + "px," + ny + "px)" }
      ],
      { duration, easing: throwTo ? "cubic-bezier(.15,.7,.3,1)" : "cubic-bezier(.45,.05,.55,.95)" }
    );
    it.anim = anim;
    if (it.hover) anim.pause();
    anim.onfinish = () => {
      it.x = nx;
      it.y = ny;
      it.el.style.transform = "translate(" + nx + "px," + ny + "px)";
      it.anim = null;
      drift(it);
    };
  }
  items.forEach((it) => setTimeout(() => drift(it), rand(0, 1500)));
}

// src/ts/landing-grow.ts
function initGrowingIcons(skySelector) {
  const SIGNUP_ENDPOINT = "";
  const LAYERS = {
    front: { scale: 1.4, blur: 0, opacity: 1, speed: 40, z: 30 },
    mid: { scale: 1, blur: 0, opacity: 0.95, speed: 26, z: 20 },
    back: { scale: 0.6, blur: 0.6, opacity: 0.75, speed: 14, z: 10 }
  };
  const MID_SHARE = 0.4;
  const COVERAGE = 0.3;
  const MIN_SIZE = 40;
  const MAX_SIZE = 260;
  const INTEREST_DATA = [
    { label: "Workshops", layer: "front" },
    { label: "Lunchtime", layer: "front" },
    { label: "Co-working", layer: "mid" },
    { label: "Gallery", layer: "mid" }
  ];
  const INTERESTS = INTEREST_DATA.map((o, i) => ({
    ...o,
    kind: "interest",
    hue: (i * 37 + 215) % 360
  }));
  const quotes = {
    muse: { quote: "The Muse invoked, sit down to write; blot out, correct, insert, refine, enlarge, diminish, interline.", author: "Jonathan Swift" },
    promise: { quote: "The most glorious moments in your life are not the so-called days of success, but rather those days when out of dejection and despair you feel rise in you a challenge to life, and the promise of future accomplishments.", author: "Gustave Flaubert" },
    perfection: { quote: "Perfection is attained by slow degrees; it requires the hand of time.", author: "Voltaire" },
    austen: { quote: "Oh! do not attack me with your watch. A watch is always too fast or too slow. I cannot be dictated to by a watch.", author: "Jane Austen" },
    deadlines: { quote: "I love deadlines. I like the whooshing sound they make as they fly by.", author: "Douglas Adams" },
    wilde: { quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde" },
    book: { quote: "A book must be the axe for the frozen sea within us.", author: "Franz Kafka" }
  };
  const photos = [
    { src: "blue-flower-pruned", ...quotes["promise"], anchor: { side: "bottom", at: 0.5 }, origin: "ground", layer: "front" },
    { src: "kidney-flower-1-pruned", ...quotes["deadlines"], anchor: { side: "bottom", at: 0.5 }, origin: "ceiling" },
    { src: "red-flower-1-pruned", ...quotes["wilde"], anchor: { side: "bottom", at: 0.05 }, origin: "right" },
    { src: "butcher-flower-2-pruned", ...quotes["austen"], anchor: { side: "left", at: 0.5 }, origin: "left" }
  ];
  const randomLayer = (first, second, firstShare = MID_SHARE) => Math.random() < firstShare ? first : second;
  const base = "";
  const flowerPhotos = photos.map((p) => {
    const layer = p.quote ? randomLayer("front", "mid") : "back";
    return {
      ...p,
      // carries quote, author, anchor, origin and rootAt through
      kind: "image",
      src: `${base}/images/${p.src}.png`,
      layer
    };
  });
  const FLOATING_PHOTOS = [];
  const sources = [...INTERESTS, ...FLOATING_PHOTOS].map((s) => ({
    ...s,
    layer: s.layer ?? randomLayer("mid", "back")
  }));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function must(selector) {
    const el = document.querySelector(selector);
    if (!el) throw new Error("landing.ts: missing element " + selector);
    return el;
  }
  const sky = must(skySelector);
  const countEl = must("#interestCount");
  const listEl = must("#interestList");
  const backdrop = must(".backdrop");
  const items = [];
  const count = sources.length;
  const areaSum = sources.reduce((a, s) => a + LAYERS[s.layer].scale ** 2, 0) || 1;
  const baseSize = Math.min(Math.sqrt(sky.clientWidth * sky.clientHeight * COVERAGE / areaSum), sky.clientHeight * 0.4);
  const selected = /* @__PURE__ */ new Set();
  const floaters = /* @__PURE__ */ new Map();
  const checkboxes = /* @__PURE__ */ new Map();
  const hueOf = /* @__PURE__ */ new Map();
  function pulse(el) {
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  }
  function updateGlow() {
    const h = [...selected].map((l) => hueOf.get(l) ?? 0).slice(-3);
    ["--g1", "--g2", "--g3"].forEach((prop, i) => {
      if (h.length === 0) {
        backdrop.style.removeProperty(prop);
        return;
      }
      const hue = [h[0], h[1] ?? h[0] + 40, h[2] ?? h[0] - 40][i];
      backdrop.style.setProperty(prop, "hsl(" + (hue % 360 + 360) % 360 + " 80% 62%)");
    });
  }
  function setInterest(label, on) {
    if (on === selected.has(label)) return;
    if (on) selected.add(label);
    else selected.delete(label);
    const box = checkboxes.get(label);
    if (box) box.checked = on;
    const f = floaters.get(label);
    if (f) {
      f.el.classList.toggle("selected", on);
      f.el.setAttribute("aria-pressed", String(on));
      pulse(f.el);
    }
    countEl.textContent = selected.size ? selected.size + " selected" : "None selected yet";
    updateGlow();
    document.dispatchEvent(new CustomEvent("interests:change", { detail: [...selected] }));
  }
  INTERESTS.forEach((o) => {
    hueOf.set(o.label, o.hue);
    const chip = document.createElement("label");
    chip.className = "interest-chip";
    chip.style.setProperty("--hue", String(o.hue));
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = o.label;
    input.addEventListener("change", () => setInterest(o.label, input.checked));
    const text = document.createElement("span");
    text.textContent = o.label;
    chip.append(input, text);
    listEl.appendChild(chip);
    checkboxes.set(o.label, input);
  });
  const form = must("#signup");
  const emailInput = must("#email");
  const honeypot = must('input[name="hp_field"]');
  const submitBtn = must("#signup button");
  const statusEl = must("#signupStatus");
  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("error", isError);
  }
  function succeed(interests) {
    const names = new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(interests);
    setStatus(interests.length ? "You\u2019re on the list! We\u2019ll send updates on " + names + "." : "You\u2019re on the list! We\u2019ll send you a bit of everything.");
    emailInput.disabled = true;
    submitBtn.textContent = "Subscribed \u2713";
    submitBtn.disabled = true;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (honeypot.value) {
      succeed([]);
      return;
    }
    if (!emailInput.checkValidity()) {
      setStatus("Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    const payload = { email: emailInput.value.trim(), interests: [...selected] };
    submitBtn.disabled = true;
    setStatus("Subscribing\u2026");
    try {
      if (SIGNUP_ENDPOINT) {
        const res = await fetch(SIGNUP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
      } else {
        console.log("Signup (demo mode, nothing sent):", payload);
      }
      succeed(payload.interests);
    } catch {
      submitBtn.disabled = false;
      setStatus("Something went wrong. Please try again.", true);
    }
  });
  const tip = document.createElement("div");
  tip.className = "float-caption";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);
  function showTip(it) {
    if (!it.quote && !it.text) return;
    tip.textContent = "";
    if (it.quote) {
      const q = document.createElement("span");
      q.className = "float-caption-quote";
      q.textContent = "\u201C" + it.quote + "\u201D";
      tip.appendChild(q);
      if (it.author) {
        const a = document.createElement("span");
        a.className = "float-caption-author";
        a.textContent = "\u2014 " + it.author;
        tip.appendChild(a);
      }
    } else {
      tip.textContent = it.text ?? "";
    }
    tip.classList.toggle("quote", !!it.quote);
    tip.style.setProperty("--hue", String(it.hue ?? 250));
    tip.classList.add("show");
    const r = it.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 12, margin = 8;
    const above = r.top - t.height - gap > margin;
    const left = clamp(r.left + r.width / 2 - t.width / 2, margin, window.innerWidth - t.width - margin);
    const top = above ? r.top - t.height - gap : r.bottom + gap;
    tip.classList.toggle("above", above);
    tip.classList.toggle("below", !above);
    tip.style.setProperty("--ax", clamp(r.left + r.width / 2 - left, 16, t.width - 16) + "px");
    tip.style.transform = "translate(" + left + "px," + top + "px)";
  }
  const hideTip = () => tip.classList.remove("show");
  function attach(it) {
    const el = it.el;
    let offX = 0, offY = 0, startX = 0, startY = 0, moved = false;
    let vx = 0, vy = 0;
    let last = { x: 0, y: 0, t: 0 };
    const local = (e) => {
      const s = sky.getBoundingClientRect();
      return { x: e.clientX - s.left, y: e.clientY - s.top };
    };
    const place = () => {
      el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    };
    el.addEventListener("pointerenter", () => {
      it.hover = true;
      if (it.dragging) return;
      it.anim?.pause();
      showTip(it);
    });
    el.addEventListener("pointerleave", () => {
      it.hover = false;
      hideTip();
      if (!it.dragging) it.anim?.play();
    });
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      it.dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add("dragging");
      el.setPointerCapture(e.pointerId);
      hideTip();
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      it.x = m.m41;
      it.y = m.m42;
      if (it.anim) {
        it.anim.cancel();
        it.anim = null;
      }
      place();
      const p = local(e);
      offX = p.x - it.x;
      offY = p.y - it.y;
      last = { x: p.x, y: p.y, t: performance.now() };
      vx = vy = 0;
    });
    el.addEventListener("pointermove", (e) => {
      if (!it.dragging) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
      const p = local(e);
      const now = performance.now();
      it.x = clamp(p.x - offX, 0, sky.clientWidth - it.w);
      it.y = clamp(p.y - offY, 0, sky.clientHeight - it.h);
      place();
      const dt = Math.max(1, now - last.t);
      vx = vx * 0.7 + (p.x - last.x) / dt * 0.3;
      vy = vy * 0.7 + (p.y - last.y) / dt * 0.3;
      last = { x: p.x, y: p.y, t: now };
    });
    function release(e) {
      if (!it.dragging) return;
      it.dragging = false;
      el.classList.remove("dragging");
      const click = !moved && e.type === "pointerup";
      if (click && it.label) setInterest(it.label, !selected.has(it.label));
      if (click || performance.now() - last.t > 100) vx = vy = 0;
      const fast = Math.hypot(vx, vy) > 0.05;
      it.hover = e.pointerType === "mouse" && !fast && el.matches(":hover");
      if (it.hover) showTip(it);
      if (reduced) return;
      drift(it, fast ? {
        x: clamp(it.x + vx * 700, 0, sky.clientWidth - it.w),
        y: clamp(it.y + vy * 700, 0, sky.clientHeight - it.h)
      } : void 0);
    }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    const label = it.label;
    if (label !== null) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setInterest(label, !selected.has(label));
        }
      });
    }
  }
  sources.forEach((s) => {
    const L = LAYERS[s.layer];
    const size = clamp(baseSize * L.scale * rand(0.9, 1.1), MIN_SIZE, MAX_SIZE);
    const el = document.createElement("div");
    el.className = "float";
    el.dataset.layer = s.layer;
    el.style.zIndex = String(L.z);
    el.style.setProperty("--o", String(L.opacity));
    el.style.setProperty("--b", L.blur + "px");
    el.style.setProperty("--bob", rand(2.5, 6).toFixed(2) + "s");
    el.style.setProperty("--delay", "-" + rand(0, 6).toFixed(2) + "s");
    el.style.setProperty("--bobname", Math.random() < 0.5 ? "bobA" : "bobB");
    if (s.kind === "interest") {
      const face = document.createElement("span");
      face.className = "float-face";
      face.textContent = s.label;
      el.style.setProperty("--fs", Math.min(44, Math.max(18, size * 0.22)) + "px");
      el.style.setProperty("--hue", String(s.hue));
      el.setAttribute("role", "button");
      el.setAttribute("aria-pressed", "false");
      el.tabIndex = 0;
      el.appendChild(face);
    } else {
      const img = new Image();
      img.src = s.src;
      img.alt = s.text || s.author || "";
      img.draggable = false;
      el.style.setProperty("--s", size + "px");
      el.appendChild(img);
    }
    sky.appendChild(el);
    const isInterest = s.kind === "interest";
    const it = {
      el,
      label: s.kind === "interest" ? s.label : null,
      hue: s.kind === "interest" ? s.hue : void 0,
      quote: s.quote,
      author: s.author,
      text: s.text,
      speed: L.speed,
      x: 0,
      y: 0,
      w: isInterest ? el.offsetWidth : size,
      // words are measured, images are square
      h: isInterest ? el.offsetHeight : size,
      anim: null,
      hover: false,
      dragging: false
    };
    if (it.label) floaters.set(it.label, it);
    items.push(it);
    attach(it);
  });
  void document.fonts.ready.then(() => {
    items.forEach((it) => {
      if (it.label) {
        it.w = it.el.offsetWidth;
        it.h = it.el.offsetHeight;
      }
    });
  });
  function scatter() {
    const W = sky.clientWidth, H = sky.clientHeight;
    const cols = Math.ceil(Math.sqrt(count * W / H));
    const rows = Math.ceil(count / cols);
    items.slice().sort(() => Math.random() - 0.5).forEach((it, n) => {
      const c = n % cols, r = Math.floor(n / cols);
      it.x = clamp((c + Math.random()) * W / cols - it.w / 2, 0, Math.max(0, W - it.w));
      it.y = clamp((r + Math.random()) * H / rows - it.h / 2, 0, Math.max(0, H - it.h));
      it.el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
    });
  }
  const FLOWER_PHOTOS = flowerPhotos;
  const ORIGIN_PLAN = ["ground", "ceiling", "ground", "left", "ground", "right", "ground", "ceiling"];
  const SIDE_ORIGIN = { bottom: "ground", top: "ceiling", left: "left", right: "right" };
  const FACING = { bottom: -90, top: 90, left: 0, right: 180 };
  const BLOOM_MIN = 64, BLOOM_MAX = 150;
  const PLACEHOLDERS = [
    { hue: 340, quote: "The earth laughs in flowers.", author: "Ralph Waldo Emerson" },
    { hue: 285, quote: "Nothing is so beautiful as Spring.", author: "Gerard Manley Hopkins" },
    { hue: 20, quote: "I wandered lonely as a cloud.", author: "William Wordsworth" },
    { hue: 320, quote: "Hope is the thing with feathers.", author: "Emily Dickinson" },
    { hue: 255, quote: "To see a World in a Grain of Sand, and a Heaven in a Wild Flower.", author: "William Blake" },
    { hue: 8, quote: "What is a weed? A plant whose virtues have not yet been discovered.", author: "Ralph Waldo Emerson" }
  ];
  const garden = must("#garden");
  const replayBtn = must("#replay");
  const SVG_NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;
  let specs = [];
  let flowers = [];
  let raf = 0;
  let gardenWidth = 0;
  const easeOut = (u) => 1 - Math.pow(1 - u, 2.2);
  const easeOutBack = (u) => 1 + 2.1 * Math.pow(u - 1, 3) + 1.1 * Math.pow(u - 1, 2);
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }
  function placeholderBloom(hue) {
    let petals = "";
    for (let k = 0; k < 9; k++) petals += `<ellipse cx="50" cy="26" rx="10" ry="23" transform="rotate(${k * 40} 50 50)"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 58 C48 74 52 88 50 100" fill="none" stroke="hsl(130 25% 38%)" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(0 -14) translate(50 50) scale(.72) translate(-50 -50)" fill="hsl(${hue} 70% 72%)" fill-opacity=".85" stroke="hsl(${hue} 60% 55%)" stroke-width=".9">${petals}</g><circle cx="50" cy="36" r="7" fill="hsl(${(hue + 40) % 360} 85% 62%)"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function loadSpecs() {
    if (!FLOWER_PHOTOS.length) {
      return PLACEHOLDERS.map((p) => ({
        src: placeholderBloom(p.hue),
        quote: p.quote,
        author: p.author,
        hue: p.hue,
        w: 100,
        h: 100,
        side: "bottom",
        at: 0.5,
        anchored: false
      }));
    }
    return Promise.all(FLOWER_PHOTOS.map(async (p, i) => {
      const hue = p.hue ?? (i * 53 + 330) % 360;
      const dims = await loadImage(p.src);
      if (!dims) console.warn("landing.ts: could not load " + p.src + ", showing a placeholder bloom instead");
      return {
        src: dims ? p.src : placeholderBloom(hue),
        quote: p.quote,
        author: p.author,
        hue,
        w: dims ? dims.w : 100,
        h: dims ? dims.h : 100,
        side: p.anchor?.side ?? "bottom",
        at: clamp(p.anchor?.at ?? 0.5, 0, 1),
        anchored: p.anchor !== void 0,
        origin: p.origin,
        rootAt: p.rootAt
      };
    }));
  }
  function rootFor(o, k, count2, W, H, at) {
    const f = at ?? clamp((k + 0.5 + rand(-0.25, 0.25)) / count2, 0.06, 0.94);
    const g = at ?? 0.15 + 0.6 * f;
    switch (o) {
      case "ground":
        return { x: W * f, y: H + 4, theta: -Math.PI / 2 };
      case "ceiling":
        return { x: W * f, y: -4, theta: Math.PI / 2 };
      case "left":
        return { x: -4, y: H * g, theta: 0 };
      default:
        return { x: W + 4, y: H * g, theta: Math.PI };
    }
  }
  function stemPoints(x0, y0, theta, length, curl) {
    const N = 26, step = length / N;
    const amp = 0.2 + curl * 0.8;
    const freq = rand(1, 1.7), phase = rand(0, TAU);
    const coil = (curl * 2 + 0.3) * (Math.random() < 0.5 ? -1 : 1) * rand(0.7, 1);
    const pts = [{ x: x0, y: y0 }];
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
  function toPath(pts) {
    const f = (n) => n.toFixed(1);
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)},${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)},${f(p2.x)} ${f(p2.y)}`;
    }
    return d;
  }
  function fits(pts, size, W, H) {
    const end = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ux = end.x - prev.x, uy = end.y - prev.y, m = Math.hypot(ux, uy) || 1;
    const cx = end.x + ux / m * size * 0.5, cy = end.y + uy / m * size * 0.5;
    const r = size * 0.6;
    return cx > r && cx < W - r && cy > r && cy < H - r && pts.every((p) => p.x > -30 && p.x < W + 30 && p.y > -30 && p.y < H + 30);
  }
  function grow(f, u) {
    const t = easeOut(u);
    for (const s of f.stems) {
      s.el.style.strokeDashoffset = String(s.len * (1 - t));
      s.el.style.opacity = t > 0 ? "1" : "0";
    }
    const main = f.stems[0];
    const at = main.len * t;
    const p = main.el.getPointAtLength(at);
    const q = main.el.getPointAtLength(Math.max(0, at - 2));
    const ang = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
    for (const l of f.leaves) {
      const s = clamp((t - l.at) / 0.12, 0, 1);
      l.el.setAttribute("transform", `translate(${l.x} ${l.y}) rotate(${l.angle}) scale(${s})`);
    }
    const b = clamp((t - 0.5) / 0.5, 0, 1);
    const sc = Math.max(1e-3, b > 0 ? easeOutBack(b) : 0);
    f.bloom.setAttribute(
      "transform",
      `translate(${p.x} ${p.y}) rotate(${ang - f.facing + f.tilt}) scale(${sc}) translate(${-f.ax} ${-f.ay})`
    );
  }
  function plant(animate) {
    if (!specs.length) return;
    cancelAnimationFrame(raf);
    hideTip();
    garden.textContent = "";
    const W = garden.clientWidth, H = garden.clientHeight;
    gardenWidth = W;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
    garden.appendChild(svg);
    const n = specs.length;
    const plan = specs.map((s, i) => s.origin ?? (s.anchored ? SIDE_ORIGIN[s.side] : ORIGIN_PLAN[i % ORIGIN_PLAN.length]));
    const total = { ground: 0, ceiling: 0, left: 0, right: 0 };
    const seen = { ground: 0, ceiling: 0, left: 0, right: 0 };
    specs.forEach((s, i) => {
      if (s.rootAt === void 0) total[plan[i]]++;
    });
    flowers = [];
    specs.forEach((spec, i) => {
      const origin = plan[i];
      const size = clamp(W / n * 0.6, BLOOM_MIN, BLOOM_MAX) * rand(0.85, 1.1);
      const root = rootFor(origin, spec.rootAt === void 0 ? seen[origin]++ : 0, Math.max(1, total[origin]), W, H, spec.rootAt);
      const reach = origin === "ground" ? H * rand(0.5, 0.8) : origin === "ceiling" ? H * rand(0.35, 0.55) : clamp(W * rand(0.15, 0.3), 120, H * 0.5);
      const curl = origin === "ground" ? rand(0.1, 0.4) : rand(0.8, 1);
      let pts = [];
      for (let attempt = 0; attempt < 14; attempt++) {
        pts = stemPoints(root.x, root.y, root.theta, reach * Math.pow(0.94, attempt), curl);
        if (fits(pts, size, W, H)) break;
      }
      const shaky = pts.map((p, k) => k === 0 ? p : { x: p.x + rand(-2, 2), y: p.y + rand(-2, 2) });
      const g = svgEl("g");
      g.style.transformOrigin = `${root.x}px ${root.y}px`;
      g.style.setProperty("--sway-dur", rand(6, 10).toFixed(1) + "s");
      g.style.setProperty("--sway-delay", "-" + rand(0, 8).toFixed(1) + "s");
      const strokes = [[toPath(pts), 2.6], [toPath(shaky), 1.1]];
      const stems = strokes.map(([d, w]) => {
        const el = svgEl("path", { d, class: "stem", "stroke-width": w });
        g.appendChild(el);
        return { el, len: 0 };
      });
      svg.appendChild(g);
      for (const s of stems) {
        s.len = s.el.getTotalLength();
        s.el.style.strokeDasharray = String(s.len);
      }
      const main = stems[0];
      const leaves = [0.28, 0.46, 0.64].map((at, k) => {
        const l = rand(26, 40) * (size / 110), side = k % 2 ? 1 : -1;
        const el = svgEl("path", {
          class: "leaf",
          d: `M0 0 C${l * 0.3} ${-l * 0.34},${l * 0.7} ${-l * 0.34},${l} 0 C${l * 0.7} ${l * 0.22},${l * 0.3} ${l * 0.22},0 0Z`
        });
        const p = main.el.getPointAtLength(main.len * at);
        const q = main.el.getPointAtLength(main.len * at + 2);
        g.appendChild(el);
        return { el, at, x: p.x, y: p.y, angle: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + side * 55 };
      });
      const scale = size / Math.max(spec.w, spec.h);
      const dw = spec.w * scale, dh = spec.h * scale;
      const [ax, ay] = spec.side === "bottom" ? [spec.at * dw, dh] : spec.side === "top" ? [spec.at * dw, 0] : spec.side === "left" ? [0, spec.at * dh] : [dw, spec.at * dh];
      const bloom = svgEl("image", { width: dw, height: dh, preserveAspectRatio: "none", href: spec.src, class: "bloom" });
      const target = { el: bloom, quote: spec.quote, author: spec.author, hue: spec.hue };
      bloom.addEventListener("pointerenter", () => showTip(target));
      bloom.addEventListener("pointerleave", hideTip);
      g.appendChild(bloom);
      flowers.push({
        g,
        stems,
        leaves,
        bloom,
        size,
        ax,
        ay,
        facing: FACING[spec.side],
        tilt: rand(-6, 6),
        delay: rand(0, 2400),
        duration: rand(3200, 5200),
        done: false
      });
    });
    const t0 = performance.now();
    const tick = (now) => {
      let running = false;
      for (const f of flowers) {
        const u = animate ? clamp((now - t0 - f.delay) / f.duration, 0, 1) : 1;
        grow(f, u);
        if (u < 1) running = true;
        else if (!f.done) {
          f.done = true;
          if (!reduced) f.g.classList.add("sway");
        }
      }
      if (running) raf = requestAnimationFrame(tick);
    };
    tick(t0);
  }
  void loadSpecs().then((loaded) => {
    specs = loaded;
    plant(!reduced);
  });
  replayBtn.hidden = reduced;
  replayBtn.addEventListener("click", () => plant(true));
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (garden.clientWidth !== gardenWidth) plant(false);
    }, 250);
  });
  scatter();
  if (reduced) return;
  function drift(it, throwTo) {
    if (it.dragging) return;
    const W = sky.clientWidth, H = sky.clientHeight;
    const nx = throwTo ? throwTo.x : rand(0, Math.max(0, W - it.w));
    const ny = throwTo ? throwTo.y : rand(0, Math.max(0, H - it.h));
    const dist = Math.hypot(nx - it.x, ny - it.y);
    const duration = throwTo ? 1200 : Math.max(4e3, dist / it.speed * 1e3) * rand(0.8, 1.4);
    const anim = it.el.animate(
      [
        { transform: "translate(" + it.x + "px," + it.y + "px)" },
        { transform: "translate(" + nx + "px," + ny + "px)" }
      ],
      { duration, easing: throwTo ? "cubic-bezier(.15,.7,.3,1)" : "cubic-bezier(.45,.05,.55,.95)" }
    );
    it.anim = anim;
    if (it.hover) anim.pause();
    anim.onfinish = () => {
      it.x = nx;
      it.y = ny;
      it.el.style.transform = "translate(" + nx + "px," + ny + "px)";
      it.anim = null;
      drift(it);
    };
  }
  items.forEach((it) => setTimeout(() => drift(it), rand(0, 1500)));
}

// src/ts/main.ts
initFloatingIcons("#sky");
initGrowingIconsV1("#sky-grow-v1");
initGrowingIcons("#sky-grow");
initThemeToggle("data-theme-toggle", "data-theme");
function initThemeToggle(toggleAttr, themeAttr) {
  const root = document.documentElement;
  const themeToggle = document.querySelector(`[${toggleAttr}]`);
  const applyTheme = (theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
      root.dataset.theme = theme;
    }
  };
  const initialTheme = root.getAttribute(themeAttr) === "dark" ? "dark" : "light";
  applyTheme(initialTheme);
  themeToggle?.addEventListener("click", (e) => {
    const current = root.getAttribute(themeAttr) === "dark" ? "dark" : "light";
    applyTheme(current == "dark" ? "light" : "dark");
  });
}
