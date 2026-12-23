/**
 * ha80s-digital-clock
 * A Home Assistant Lovelace card showing the current time as a seven segment
 * LED display, in classic red or one of several cyberpunk themes.
 */

const CARD_VERSION = "1.2.0";

// Digit geometry (SVG units)
const DW = 50; // digit width
const DH = 90; // digit height
const ST = 10; // segment thickness
const SG = 1.6; // gap between segments
const DIGIT_GAP = 14; // space between digits
const COLON_W = 22; // width reserved for a colon
const AMPM_W = 34; // width reserved for the AM/PM indicator
const PAD = 8; // outer padding
const SKEW = -6; // italic lean, like real LED displays

// Which segments are lit for each digit (a b c d e f g)
const DIGITS = {
  0: "abcdef",
  1: "bc",
  2: "abdeg",
  3: "abcdg",
  4: "bcfg",
  5: "acdfg",
  6: "acdefg",
  7: "abc",
  8: "abcdefg",
  9: "abcdfg",
};

function hSeg(yc) {
  const h = ST / 2;
  const x0 = h + SG;
  const x1 = DW - h - SG;
  return `${x0},${yc} ${x0 + h},${yc - h} ${x1 - h},${yc - h} ${x1},${yc} ${x1 - h},${yc + h} ${x0 + h},${yc + h}`;
}

function vSeg(xc, yTop, yBottom) {
  const h = ST / 2;
  const y0 = yTop + SG;
  const y1 = yBottom - SG;
  return `${xc},${y0} ${xc + h},${y0 + h} ${xc + h},${y1 - h} ${xc},${y1} ${xc - h},${y1 - h} ${xc - h},${y0 + h}`;
}

const SEGMENTS = {
  a: hSeg(ST / 2),
  g: hSeg(DH / 2),
  d: hSeg(DH - ST / 2),
  f: vSeg(ST / 2, ST / 2, DH / 2),
  b: vSeg(DW - ST / 2, ST / 2, DH / 2),
  e: vSeg(ST / 2, DH / 2, DH - ST / 2),
  c: vSeg(DW - ST / 2, DH / 2, DH - ST / 2),
};

const mix = (col, pct) => `color-mix(in srgb, ${col} ${pct}%, transparent)`;

// Each theme sets default colours plus optional extras: an SVG paint for the
// segments, the glow filter, card CSS and decorative overlay markup.
const THEMES = {
  classic: {
    name: "Classic red LED",
    defaults: { color: "#ff2a1a", accent: "#ff2a1a", background: "#0b0202", ghost_opacity: 0.08 },
    glow: (c) => `drop-shadow(0 0 1px ${c.color}) drop-shadow(0 0 4px ${mix(c.color, 45)})`,
  },
  neon: {
    name: "Cyberpunk: Neon night",
    defaults: { color: "#00f0ff", accent: "#ff2bd6", background: "#0a0618", ghost_opacity: 0.07 },
    glow: (c) =>
      `drop-shadow(-1px 0 0 ${mix(c.accent, 75)}) drop-shadow(0 0 1px ${c.color}) drop-shadow(0 0 3px ${mix(c.color, 40)})`,
    css: (c) => `
      ha-card {
        border: 1px solid ${mix(c.accent, 70)};
        box-shadow: 0 0 14px ${mix(c.accent, 35)}, inset 0 0 40px ${mix(c.accent, 14)};
        background-image:
          linear-gradient(${mix(c.color, 7)} 1px, transparent 1px),
          linear-gradient(90deg, ${mix(c.color, 7)} 1px, transparent 1px);
        background-size: 22px 22px;
      }
      .title { color: ${c.accent}; }`,
    overlay: () => `<div class="scan"></div>`,
  },
  hazard: {
    name: "Cyberpunk: Hazard yellow",
    defaults: { color: "#14110f", accent: "#ff003c", background: "#fcee0a", ghost_opacity: 0.09 },
    glow: (c) => `drop-shadow(3px 0 0 ${mix(c.accent, 75)})`,
    css: (c) => `
      ha-card {
        border-radius: 0;
        clip-path: polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px));
        padding: 26px 18px 22px;
      }
      svg { animation: glitch 7s infinite steps(1); }
      @keyframes glitch {
        0%, 90%, 100% { transform: none; filter: none; clip-path: none; }
        91% { transform: translate(-5px, 0) skewX(-6deg); filter: drop-shadow(5px 0 0 #00e5ff); }
        93% { transform: translate(4px, 1px); clip-path: inset(18% 0 46% 0); }
        95% { transform: translate(-2px, -1px); filter: drop-shadow(-4px 0 0 ${c.accent}); }
        96% { transform: none; filter: none; clip-path: none; }
      }
      .tag { position: absolute; top: 8px; left: 14px; font: 700 11px/1 monospace; color: ${c.accent}; letter-spacing: 0.08em; }
      .stripe {
        position: absolute; right: 26px; bottom: 9px; width: 72px; height: 7px;
        background: repeating-linear-gradient(-45deg, ${c.color} 0 5px, transparent 5px 10px);
      }
      .title { color: ${c.color}; opacity: 0.85; }`,
    overlay: () => `<div class="tag">SYS//TIME</div><div class="stripe"></div>`,
  },
  synthwave: {
    name: "Cyberpunk: Synthwave",
    defaults: { color: "#ff3cac", accent: "#2bd2ff", background: "#12002b", ghost_opacity: 0.08 },
    fill: () => "url(#sw)",
    defs: () => `<linearGradient id="sw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${DH}">
        <stop offset="0" stop-color="#ffe66d"/><stop offset="0.5" stop-color="#ff3cac"/><stop offset="1" stop-color="#8b3cff"/>
      </linearGradient>`,
    glow: (c) => `drop-shadow(0 0 1.5px ${mix(c.color, 70)}) drop-shadow(0 0 3px ${mix("#8b3cff", 55)})`,
    css: (c) => `
      ha-card { background: linear-gradient(180deg, ${c.background} 0%, #2a0845 58%, ${c.background} 100%); }
      .floor {
        position: absolute; left: -50%; right: -50%; bottom: -8%; height: 55%;
        background-image: linear-gradient(${c.accent} 2px, transparent 2px), linear-gradient(90deg, ${c.accent} 2px, transparent 2px);
        background-size: 44px 30px;
        transform: perspective(160px) rotateX(58deg); transform-origin: bottom;
        -webkit-mask-image: linear-gradient(to top, #000 10%, transparent 90%);
        mask-image: linear-gradient(to top, #000 10%, transparent 90%);
        opacity: 0.45; animation: drive 2.4s linear infinite;
      }
      @keyframes drive { to { background-position: 0 30px; } }
      .title { color: ${c.accent}; }`,
    overlay: () => `<div class="floor"></div>`,
  },
  hud: {
    name: "Cyberpunk: Netrunner HUD",
    defaults: { color: "#00ff9c", accent: "#00ff9c", background: "#020a07", ghost_opacity: 0.06 },
    glow: (c) => `drop-shadow(0 0 2px ${c.color}) drop-shadow(0 0 6px ${mix(c.color, 45)})`,
    css: (c) => `
      ha-card { padding: 30px 24px; border-radius: 4px; }
      .hud { position: absolute; inset: 8px; pointer-events: none; font: 10px/1 monospace; color: ${mix(c.accent, 75)}; letter-spacing: 0.12em; }
      .hud i { position: absolute; width: 14px; height: 14px; border: 0 solid ${c.accent}; }
      .hud i:nth-child(1) { top: 0; left: 0; border-width: 2px 0 0 2px; }
      .hud i:nth-child(2) { top: 0; right: 0; border-width: 2px 2px 0 0; }
      .hud i:nth-child(3) { bottom: 0; left: 0; border-width: 0 0 2px 2px; }
      .hud i:nth-child(4) { bottom: 0; right: 0; border-width: 0 2px 2px 0; }
      .hud b { position: absolute; top: 4px; font-weight: 400; }
      .hud b:nth-of-type(1) { left: 22px; }
      .hud b:nth-of-type(2) { right: 22px; }
      .hud u { position: absolute; left: 22px; right: 22px; bottom: 5px; height: 2px; background: ${mix(c.accent, 18)}; }
      .hud u::after { content: ""; position: absolute; inset: 0 auto 0 0; width: calc(var(--p, 0) * 100%); background: ${c.accent}; box-shadow: 0 0 6px ${c.accent}; }
      .title { color: ${c.accent}; }`,
    overlay: () =>
      `<div class="hud"><i></i><i></i><i></i><i></i><b>SYS.CLOCK</b><b>NODE-07 // ONLINE</b><u></u></div><div class="scan"></div>`,
  },
};

const formatters = {};
function getFormatter(timeZone) {
  const key = timeZone || "local";
  if (!formatters[key]) {
    formatters[key] = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      ...(timeZone ? { timeZone } : {}),
    });
  }
  return formatters[key];
}

class Ha80sDigitalClock extends HTMLElement {
  static getStubConfig() {
    return { theme: "classic", show_seconds: false };
  }

  static getConfigElement() {
    return document.createElement("ha80s-digital-clock-editor");
  }

  setConfig(config) {
    const theme = THEMES[config.theme] ? config.theme : "classic";
    this._config = {
      show_seconds: false,
      hour_format: 24,
      blink_colon: true,
      glow: true,
      time_zone: "local",
      ...THEMES[theme].defaults,
      ...config,
      theme,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 6, rows: 2, min_columns: 3, min_rows: 1 };
  }

  connectedCallback() {
    this._start();
  }

  disconnectedCallback() {
    clearTimeout(this._timer);
    this._timer = null;
  }

  _start() {
    clearTimeout(this._timer);
    const loop = () => {
      this._tick();
      // Wake up on each half second so the colon blinks in step with the clock
      const ms = Date.now() % 500;
      this._timer = setTimeout(loop, 500 - ms + 5);
    };
    loop();
  }

  _timeZone() {
    const tz = this._config.time_zone;
    if (!tz || tz === "local") return undefined;
    if (tz === "server") return this._hass?.config?.time_zone;
    return tz;
  }

  _tick() {
    if (!this._digitEls) return;
    const now = new Date();
    let parts;
    try {
      parts = getFormatter(this._timeZone()).formatToParts(now);
    } catch (e) {
      parts = getFormatter(undefined).formatToParts(now);
    }
    const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
    const twelve = Number(this._config.hour_format) === 12;
    let hour = get("hour");
    const pm = Number(hour) >= 12;
    if (twelve) {
      // 12 hour clocks blank the leading zero, e.g. " 7:05"
      hour = String(Number(hour) % 12 || 12).padStart(2, " ");
    }
    const text = hour + get("minute") + (this._config.show_seconds ? get("second") : "");

    if (text !== this._lastText) {
      this._lastText = text;
      this._digitEls.forEach((segs, i) => {
        const lit = DIGITS[text[i]] || "";
        for (const [name, el] of Object.entries(segs)) {
          el.classList.toggle("on", lit.includes(name));
        }
      });
      if (this._amEl) {
        this._amEl.classList.toggle("on", twelve && !pm);
        this._pmEl.classList.toggle("on", twelve && pm);
      }
    }

    // Seconds progress, used by themes that draw a sweep bar
    this._card.style.setProperty("--p", (Number(get("second")) / 59).toFixed(3));

    const colonOn = !this._config.blink_colon || now.getMilliseconds() < 500;
    this._colonEls.forEach((el) => el.classList.toggle("on", colonOn));
  }

  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const c = this._config;
    const digitCount = c.show_seconds ? 6 : 4;

    let x = PAD;
    let body = "";
    const digitIds = [];
    for (let i = 0; i < digitCount; i++) {
      if (i > 0 && i % 2 === 0) {
        // colon
        const cx = x - DIGIT_GAP / 2 + COLON_W / 2;
        const r = ST / 2 + 0.5;
        body += `<g class="colon"><circle class="seg" cx="${cx}" cy="${DH * 0.3}" r="${r}"/><circle class="seg" cx="${cx}" cy="${DH * 0.7}" r="${r}"/></g>`;
        x += COLON_W;
      }
      // In 12 hour mode the leading digit is only ever blank or 1, so it
      // gets a narrow slot with just the two right hand segments
      const half = i === 0 && Number(c.hour_format) === 12;
      const segNames = half ? ["b", "c"] : Object.keys(SEGMENTS);
      const ox = half ? x - (DW - ST) : x;
      body += `<g class="digit" data-i="${i}" transform="translate(${ox},0)">`;
      for (const name of segNames) {
        body += `<polygon class="seg" data-s="${name}" points="${SEGMENTS[name]}"/>`;
      }
      body += `</g>`;
      digitIds.push(i);
      x += (half ? ST : DW) + DIGIT_GAP;
    }
    if (Number(c.hour_format) === 12) {
      // AM / PM indicator stacked to the right of the digits
      const fs = DH * 0.24;
      body += `<text class="seg ampm" data-p="am" x="${x - DIGIT_GAP / 2}" y="${DH * 0.3 + fs * 0.35}" font-size="${fs}">AM</text>`;
      body += `<text class="seg ampm" data-p="pm" x="${x - DIGIT_GAP / 2}" y="${DH * 0.7 + fs * 0.35}" font-size="${fs}">PM</text>`;
      x += AMPM_W;
    }
    const lean = Math.tan((-SKEW * Math.PI) / 180) * DH;
    const width = x - DIGIT_GAP + PAD + lean;
    const height = DH + PAD * 2;
    const t = THEMES[c.theme];

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        ha-card {
          position: relative;
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: ${c.background};
          padding: 16px;
          overflow: hidden;
        }
        .title {
          color: ${c.color};
          opacity: 0.7;
          font-family: monospace;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          font-size: 0.8em;
          margin-bottom: 8px;
          text-align: center;
        }
        .title, svg { position: relative; z-index: 1; }
        svg { width: 100%; height: auto; max-height: 100%; min-height: 0; display: block; }
        .seg { fill: ${t.fill?.(c) ?? c.color}; opacity: ${c.ghost_opacity}; transition: opacity 0.08s linear; }
        .seg.on, .colon.on .seg { opacity: 1; }
        .ampm { font-family: "Arial Narrow", Arial, sans-serif; font-weight: bold; }
        ${c.glow ? `.seg.on, .colon.on .seg { filter: ${t.glow(c)}; }` : ""}
        .scan {
          position: absolute; inset: 0; pointer-events: none; z-index: 2;
          background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.28) 0 1px, transparent 1px 3px);
        }
        ${t.css?.(c) ?? ""}
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
      </style>
      <ha-card>
        ${t.overlay?.(c) ?? ""}
        ${c.title ? `<div class="title">${String(c.title).replace(/[&<>"]/g, "")}</div>` : ""}
        <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Clock">
          ${t.defs ? `<defs>${t.defs(c)}</defs>` : ""}
          <g transform="translate(${lean},${PAD}) skewX(${SKEW})">${body}</g>
        </svg>
      </ha-card>
    `;

    this._digitEls = digitIds.map((i) => {
      const g = this.shadowRoot.querySelector(`.digit[data-i="${i}"]`);
      const segs = {};
      g.querySelectorAll(".seg").forEach((el) => (segs[el.dataset.s] = el));
      return segs;
    });
    this._card = this.shadowRoot.querySelector("ha-card");
    this._colonEls = [...this.shadowRoot.querySelectorAll(".colon")];
    this._amEl = this.shadowRoot.querySelector('.ampm[data-p="am"]');
    this._pmEl = this.shadowRoot.querySelector('.ampm[data-p="pm"]');
    this._lastText = null;
    this._tick();
  }
}

// Visual editor shown in the dashboard's card dialog
const EDITOR_SCHEMA = [
  {
    name: "theme",
    selector: {
      select: { mode: "dropdown", options: Object.entries(THEMES).map(([value, t]) => ({ value, label: t.name })) },
    },
  },
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "hour_format",
        selector: { select: { mode: "dropdown", options: [{ value: "24", label: "24 hour" }, { value: "12", label: "12 hour" }] } },
      },
      { name: "time_zone", selector: { text: {} } },
      { name: "show_seconds", selector: { boolean: {} } },
      { name: "blink_colon", selector: { boolean: {} } },
      { name: "glow", selector: { boolean: {} } },
      { name: "ghost_opacity", selector: { number: { min: 0, max: 1, step: 0.01, mode: "slider" } } },
    ],
  },
  { name: "title", selector: { text: {} } },
];

const EDITOR_LABELS = {
  theme: "Theme",
  hour_format: "Hour format",
  time_zone: "Time zone (local, server or e.g. Europe/Madrid)",
  show_seconds: "Show seconds",
  blink_colon: "Blink colon",
  glow: "Glow",
  ghost_opacity: "Unlit segment brightness",
  title: "Title (optional)",
};

class Ha80sDigitalClockEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
  }

  async _render() {
    this._ready ??= this._build();
    await this._ready;
    const c = this._config || {};
    this._form.hass = this._hass;
    this._form.schema = EDITOR_SCHEMA;
    this._form.data = {
      show_seconds: false,
      blink_colon: true,
      glow: true,
      time_zone: "local",
      ...c,
      theme: THEMES[c.theme] ? c.theme : "classic",
      hour_format: String(c.hour_format ?? 24),
    };
  }

  async _build() {
    // ha-form is loaded lazily by Home Assistant; opening a built-in card
    // editor once makes sure it is defined
    if (!customElements.get("ha-form") && window.loadCardHelpers) {
      const helpers = await window.loadCardHelpers();
      const card = await helpers.createCardElement({ type: "entities", entities: [] });
      await card.constructor.getConfigElement?.();
    }
    this._form = document.createElement("ha-form");
    this._form.computeLabel = (s) => EDITOR_LABELS[s.name] ?? s.name;
    this._form.addEventListener("value-changed", (ev) => {
      const config = { ...ev.detail.value };
      if (config.hour_format) config.hour_format = Number(config.hour_format);
      // Drop cleared fields so theme defaults apply again
      for (const k of Object.keys(config)) if (config[k] === "" || config[k] == null) delete config[k];
      this._config = config;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    });
    this.append(this._form);
  }
}

customElements.define("ha80s-digital-clock", Ha80sDigitalClock);
customElements.define("ha80s-digital-clock-editor", Ha80sDigitalClockEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "ha80s-digital-clock",
  name: "SlopClock",
  description: "Seven segment LED clock with classic red and cyberpunk themes.",
  preview: true,
});

console.info(`%c HA80S-DIGITAL-CLOCK %c v${CARD_VERSION} `, "color:#ff2a1a;background:#000;font-weight:bold", "color:#000;background:#ff2a1a");
