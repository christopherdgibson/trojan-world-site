/**
 * colorPanel.ts: a small floating panel for customising the page's colours live.
 *
 * It only edits CSS custom properties on <html>, so it sits beside the page without touching its code.
 * Choices are saved in localStorage and reapplied on the next visit.
 *
 * Usage (an ES module; call it after initGrowingIcons so the interest chips exist):
 *   import { initGrowingIcons } from './landing.js';
 *   import { initColorPanel } from './colorPanel.js';
 *   initGrowingIcons('#sky', '.');
 *   initColorPanel();
 *
 * Optional, to avoid a flash of the default colours, call this as early as you can:
 *   import { applySavedColors } from './colorPanel.js';  applySavedColors();
 *
 * The interest colours are found through the `data-index` attribute that landing.ts puts on each
 * chip: row N drives the CSS variable --hue-N, which the floating word and the chip with that index share.
 *
 * "Copy CSS" gives a :root { ... } block to paste into your stylesheet as the new defaults.
 * Compile: tsc colorPanel.ts --target es2021 --module es2020 --lib es2021,dom,dom.iterable --strict
 */

declare global {
  interface DocumentEventMap {
    'colors:change': CustomEvent<Record<string, string>>;
  }
}

export interface ColorField { kind: 'color'; label: string; prop: string; fallback?: string }
export interface RangeField {
  kind: 'range'; label: string; prop: string;
  min: number; max: number; step: number; fallback: number;
  hue?: boolean;                                      // draws a rainbow track
}
export type Field = ColorField | RangeField;
export interface Group { title: string; fields: Field[] }

export interface PanelOptions {
  panelSelector?: string;       // selector panel container; default
  groups?: Group[];             // replace the default colour fields
  interestChips?: string;       // selector for the interest chips; default '.interest-chip[data-index]'
  storageKey?: string;          // localStorage key; default 'landing-colors'
  open?: boolean;               // start with the panel open
}

const DEFAULT_KEY = 'landing-colors';

/** Each prop must match a custom property your stylesheet reads; `fallback` is shown until one is set. */
export const DEFAULT_GROUPS: Group[] = [
  { title: 'Page', fields: [
    { kind: 'color', label: 'Background', prop: '--bg' },
    { kind: 'color', label: 'Text', prop: '--fg' },
    { kind: 'color', label: 'Accent', prop: '--accent' },
  ] },
  { title: 'Ground', fields: [
    { kind: 'color', label: 'Soil', prop: '--soil' },
    { kind: 'color', label: 'Soil text', prop: '--soil-fg' },
    { kind: 'color', label: 'Button accent', prop: '--ground-accent', fallback: 'hsl(340 75% 78%)' },
  ] },
  { title: 'Garden', fields: [
    { kind: 'color', label: 'Stems', prop: '--stem' },
    { kind: 'color', label: 'Leaves', prop: '--leaf' },
  ] },
  { title: 'Glow', fields: [
    { kind: 'color', label: 'Colour 1', prop: '--glow-1', fallback: 'hsl(250 80% 68%)' },
    { kind: 'color', label: 'Colour 2', prop: '--glow-2', fallback: 'hsl(190 80% 62%)' },
    { kind: 'color', label: 'Colour 3', prop: '--glow-3', fallback: 'hsl(330 80% 72%)' },
    { kind: 'range', label: 'Strength', prop: '--glow', min: 0, max: 0.8, step: 0.01, fallback: 0.38 },
  ] },
];

const ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 10.7C22 6.4 17.5 3 12 3Z"/>' +
  '<circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>';

// The panel keeps its own fixed light look, so it stays readable whatever colours are chosen.
const PANEL_CSS = `
.cp { position: fixed; left: 16px; bottom: 16px; z-index: 200; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1d1c1a; }
.cp *, .cp *::before, .cp *::after { box-sizing: border-box; }
.cp-toggle { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(0,0,0,.18); background: #fff; color: #1d1c1a; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.2); }
.cp-toggle svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.cp button:focus-visible, .cp input:focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }
.cp-panel { bottom: 56px; position: absolute; left: 0; width: 300px; max-width: calc(100vw - 32px); max-height: min(70vh, 560px); overflow: auto; padding: 14px; background: #fff; border: 1px solid rgba(0,0,0,.15); border-radius: 14px; box-shadow: 0 16px 40px rgba(0,0,0,.28); z-index: 100; }
.cp-panel[hidden], .cp-out[hidden] { display: none; }
.cp-head { display: flex; justify-content: space-between; align-items: center; }
.cp-close { border: 0; background: none; font-size: 1.4rem; line-height: 1; cursor: pointer; color: inherit; }
.cp-group { border: 0; margin: 12px 0 0; padding: 0; }
.cp-group legend { padding: 0; margin-bottom: 4px; font-size: .75rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #6b6860; }
.cp-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 3px 0; }
.cp-row input[type="color"] { width: 44px; height: 28px; padding: 0; border: 1px solid #c9c6bd; border-radius: 6px; background: none; cursor: pointer; }
.cp-row input[type="range"] { flex: 1; min-width: 0; max-width: 140px; }
.cp-row output { width: 2.8em; text-align: right; font-variant-numeric: tabular-nums; color: #6b6860; }
.cp-hue { -webkit-appearance: none; appearance: none; height: 10px; border-radius: 6px; background: linear-gradient(90deg, hsl(0 70% 50%), hsl(60 70% 50%), hsl(120 70% 50%), hsl(180 70% 50%), hsl(240 70% 50%), hsl(300 70% 50%), hsl(360 70% 50%)); }
.cp-hue::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 2px solid #1d1c1a; }
.cp-hue::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: #fff; border: 2px solid #1d1c1a; }
.cp-actions { display: flex; gap: 8px; align-items: center; margin-top: 14px; }
.cp-actions button { padding: 7px 12px; border-radius: 999px; border: 1px solid rgba(0,0,0,.2); background: #fff; color: inherit; font: inherit; cursor: pointer; }
.cp-status { font-size: .8rem; color: #6b6860; }
.cp-out { width: 100%; height: 110px; margin-top: 10px; font: 12px/1.4 ui-monospace, Menlo, Consolas, monospace; }
`;

function readSaved(key: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeSaved(key: string, data: Record<string, string>): void {
  try {
    if (Object.keys(data).length) localStorage.setItem(key, JSON.stringify(data));
    else localStorage.removeItem(key);
  } catch { /* storage unavailable (private mode): the panel still works, it just won't remember */ }
}

/** Reapplies saved choices. Safe to call early, before the panel exists. */
export function applySavedColors(storageKey: string = DEFAULT_KEY): void {
  for (const [prop, value] of Object.entries(readSaved(storageKey))) {
    if (prop.startsWith('--')) document.documentElement.style.setProperty(prop, String(value));
  }
}

/** Any CSS colour to #rrggbb, which is what <input type="color"> needs. */
function toHex(css: string, fallback = '#000000'): string {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return fallback;
  ctx.fillStyle = '#000000';
  ctx.fillStyle = css;                                  // an invalid value leaves the previous one in place
  const v = String(ctx.fillStyle);
  return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, className = ''): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}

export function initColorPanel(options: PanelOptions = {}): void {
  const root = document.documentElement;
  const key = options.storageKey ?? DEFAULT_KEY;
  const saved = readSaved(key);
  applySavedColors(key);

  // One hue slider per interest, found through the data-index on its chip.
  const chips = Array.from(document.querySelectorAll<HTMLElement>(options.interestChips ?? '.interest-chip[data-index]'));
  const interestFields: RangeField[] = chips.map((chip) => ({
    kind: 'range', label: chip.textContent?.trim() || 'Interest ' + chip.dataset.index,
    prop: '--hue-' + chip.dataset.index, min: 0, max: 360, step: 1, fallback: 0, hue: true,
  }));
  const groups: Group[] = [...(options.groups ?? DEFAULT_GROUPS)];
  if (interestFields.length) groups.push({ title: 'Interest colours', fields: interestFields });

  const style = document.createElement('style');

  var panelCss = PANEL_CSS;
  if (options.panelSelector) {
    panelCss = panelCss.replace('.cp-panel { bottom: 56px;', '.cp-panel { bottom: 0;');
  }

  style.textContent = panelCss;

  document.head.appendChild(style);

  const wrap = h('div', 'cp');
  const toggle = h('button', 'cp-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Customise colours');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'cp-panel');
  toggle.innerHTML = ICON;

  const panel = h('div', 'cp-panel');
  panel.id = 'cp-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Colour settings');

  const head = h('div', 'cp-head');
  const title = h('strong');
  title.textContent = 'Colours';
  const close = h('button', 'cp-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '\u00D7';
  head.append(title, close);
  panel.appendChild(head);

  const inputs: Array<{ field: Field; input: HTMLInputElement; out?: HTMLOutputElement }> = [];
  const currentValue = (f: Field): string => getComputedStyle(root).getPropertyValue(f.prop).trim();

  function emit(): void {
    document.dispatchEvent(new CustomEvent<Record<string, string>>('colors:change', { detail: { ...saved } }));
  }
  function set(prop: string, value: string): void {
    root.style.setProperty(prop, value);
    saved[prop] = value;
    writeSaved(key, saved);
    emit();
  }
  function refresh(): void {                              // show what is really applied right now
    for (const { field, input, out } of inputs) {
      const raw = currentValue(field);
      if (field.kind === 'color') {
        input.value = toHex(raw || field.fallback || '#000000');
      } else {
        const n = parseFloat(raw);
        const v = Number.isFinite(n) ? n : field.fallback;
        input.value = String(v);
        if (out) out.value = String(v);
      }
    }
  }

  for (const group of groups) {
    const set_ = h('fieldset', 'cp-group');
    const legend = h('legend');
    legend.textContent = group.title;
    set_.appendChild(legend);
    for (const field of group.fields) {
      const row = h('label', 'cp-row');
      const name = h('span');
      name.textContent = field.label;
      const input = h('input');
      row.append(name, input);
      let out: HTMLOutputElement | undefined;
      if (field.kind === 'color') {
        input.type = 'color';
        input.addEventListener('input', () => set(field.prop, input.value));
      } else {
        input.type = 'range';
        input.min = String(field.min);
        input.max = String(field.max);
        input.step = String(field.step);
        if (field.hue) input.classList.add('cp-hue');
        out = h('output');
        row.appendChild(out);
        input.addEventListener('input', () => {
          if (out) out.value = input.value;
          set(field.prop, input.value);
        });
      }
      inputs.push({ field, input, out });
      set_.appendChild(row);
    }
    panel.appendChild(set_);
  }

  const actions = h('div', 'cp-actions');
  const reset = h('button');
  reset.type = 'button';
  reset.textContent = 'Reset';
  const copy = h('button');
  copy.type = 'button';
  copy.textContent = 'Copy CSS';
  const status = h('span', 'cp-status');
  actions.append(reset, copy, status);
  const out = h('textarea', 'cp-out');
  out.readOnly = true;
  out.hidden = true;
  out.setAttribute('aria-label', 'CSS for your changes');
  panel.append(actions, out);

  let flashTimer = 0;
  const flash = (msg: string): void => {
    status.textContent = msg;
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => { status.textContent = ''; }, 2000);
  };

  reset.addEventListener('click', () => {
    for (const prop of Object.keys(saved)) { root.style.removeProperty(prop); delete saved[prop]; }
    writeSaved(key, saved);
    refresh();
    emit();
    flash('Reset');
  });

  copy.addEventListener('click', async () => {
    const body = Object.entries(saved).map(([p, v]) => `  ${p}: ${v};`).join('\n');
    const text = body ? `:root {\n${body}\n}` : '/* no changes yet */';
    out.value = text;
    out.hidden = false;
    try {
      await navigator.clipboard.writeText(text);
      flash('Copied');
    } catch {
      out.select();                                       // clipboard blocked: leave it selected to copy by hand
      flash('Press Ctrl+C');
    }
  });

  function setOpen(open: boolean): void {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) refresh();
  }
  toggle.addEventListener('click', () => setOpen(Boolean(panel.hidden)));   // hidden now means: open it
  close.addEventListener('click', () => { setOpen(false); toggle.focus(); });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
  });

  // wrap.append(toggle, panel);
  wrap.append(panel);
  document.body.append(wrap);
  const panelParent = options.panelSelector ? document.querySelector(options.panelSelector) : document.body;
  panelParent?.appendChild(toggle);
  refresh();
  setOpen(options.open === true);
}
