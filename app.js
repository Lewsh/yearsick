// The landing page is the game: five sample photos, year only, with the app's own scoring.
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FIRST = 2010, LAST = 2026, START = 2016;
const ROUNDS = [
  { id: "72", year: 2023, stamp: "'23 07 14", alt: "a border collie on a pebble beach", lit: "#eceae6", pos: "50% 15%" },
  { id: "04", year: 2012, stamp: "'12 07 04", alt: "a Ferris wheel lit blue at night", lit: "#e9ebee" },
  { id: "40", year: 2018, stamp: "'18 07 05", alt: "someone standing at the end of a jetty on a lake", lit: "#e8ecef" },
  { id: "11", year: 2014, stamp: "'14 10 12", alt: "a basketball court under pastel tower blocks", lit: "#f0ece6" },
  { id: "59", year: 2020, stamp: "'20 04 11", alt: "a guitar on a patterned rug", lit: "#f1e9df" },
];
const points = (off) => [200, 110, 50, 20][Math.abs(off)] ?? 0;
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen"];

// --- Lines of type that fill the page ---------------------------------------
const axes = (el, wdth) => { el.style.fontVariationSettings = `"wght" 1000, "wdth" ${wdth.toFixed(1)}, "opsz" 144`; };
function fit(el) {
  const box = el.closest("h2").getBoundingClientRect(), css = getComputedStyle(el.closest("h2"));
  const room = box.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  const tallest = Math.min(+el.dataset.max || 260, innerHeight * .3);
  el.style.fontSize = tallest + "px"; axes(el, 25);
  const narrow = el.offsetWidth;
  if (narrow > room) { el.style.fontSize = tallest * room / narrow * .997 + "px"; return; }
  let a = 25, b = 151;
  for (let i = 0; i < 7; i++) { const m = (a + b) / 2; axes(el, m); el.offsetWidth > room ? b = m : a = m; }
  axes(el, a);
}

// --- The year: rests narrow, stretches with speed ----------------------------
let at = START, shown = START, stretch = 0, narrowest = 25;
const year = $("year"), ribbon = $("ribbon"), ticks = $("ticks"), play = $("play");
const GAP = () => Math.max(46, Math.min(84, ribbon.clientWidth / 7));
function fitYear() {
  const room = year.parentElement.clientWidth - parseFloat(getComputedStyle(year.parentElement).paddingLeft) - parseFloat(getComputedStyle(year.parentElement).paddingRight);
  const tall = Math.min(play.clientHeight * (innerWidth < 900 ? .2 : .42), 460);
  year.style.setProperty("--wdth", 25); year.style.fontSize = tall + "px";
  if (year.offsetWidth > room) { year.style.fontSize = tall * room / year.offsetWidth * .99 + "px"; narrowest = 25; }
  else {
    let a = 25, b = 151;
    for (let i = 0; i < 7; i++) { const m = (a + b) / 2; year.style.setProperty("--wdth", m); year.offsetWidth > room ? b = m : a = m; }
    narrowest = a; year.style.setProperty("--wdth", a);
  }
}
function drawTicks() {
  const g = GAP(); let h = "";
  for (let y = FIRST; y <= LAST; y++) {
    h += `<span class="y" style="left:${(y - FIRST) * g}px"></span><em style="left:${(y - FIRST) * g}px">${y}</em>`;
    if (y < LAST) for (const q of [.25, .5, .75]) h += `<span style="left:${(y - FIRST + q) * g}px"></span>`;
  }
  ticks.innerHTML = h; paint();
}
function paint() {
  ticks.style.transform = `translateX(${-(at - FIRST) * GAP()}px)`;
  const y = Math.max(FIRST, Math.min(LAST, Math.round(at)));
  if (y !== shown) { shown = y; year.textContent = y; ribbon.setAttribute("aria-valuenow", y); tick(); }
  if (!calm) {
    // Speed squeezes the digits sideways and lets them spring back.
    year.style.transform = stretch > .004 ? `scaleX(${1 - stretch * .34})` : "";
  }
}
let speed = 0, run = 0;
function glide(to, ms, ease) {
  cancelAnimationFrame(run);
  if (calm || !ms) { at = to; stretch = 0; paint(); return Promise.resolve(); }
  const from = at, t0 = performance.now(); let last = at;
  return new Promise((done) => {
    const f = (t) => {
      const k = Math.min(1, (t - t0) / ms); at = from + (to - from) * ease(k);
      stretch += (Math.min(1, Math.abs(at - last) * 5) - stretch) * .3; last = at; paint();
      if (k < 1) run = requestAnimationFrame(f); else { stretch = 0; paint(); done(); }
    };
    run = requestAnimationFrame(f);
  });
}
const out = (k) => 1 - (1 - k) ** 3;
const both = (k) => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const asking = () => play.dataset.state === "ask";
let held = null;
ribbon.addEventListener("pointerdown", (e) => {
  if (!asking()) return;
  cancelAnimationFrame(run); held = { x: e.clientX, t: performance.now() }; speed = 0; ribbon.setPointerCapture(e.pointerId);
});
ribbon.addEventListener("pointermove", (e) => {
  if (!held) return;
  const d = -(e.clientX - held.x) / GAP(), t = performance.now();
  speed = .6 * speed + .4 * d / Math.max(1, t - held.t); held = { x: e.clientX, t };
  at = Math.max(FIRST - .3, Math.min(LAST + .3, at + d)); stretch = Math.min(1, Math.abs(speed) * 60); touched(); paint();
});
const drop = () => {
  if (!held) return; held = null;
  const to = Math.max(FIRST, Math.min(LAST, Math.round(at + speed * 220)));
  glide(to, 260 + Math.abs(to - at) * 60, out);
};
ribbon.addEventListener("pointerup", drop); ribbon.addEventListener("pointercancel", drop);
const nudge = (by) => { if (asking()) { touched(); glide(Math.max(FIRST, Math.min(LAST, Math.round(at) + by)), 160, out); } };
$("earlier").onclick = () => nudge(-1); $("later").onclick = () => nudge(1);
ribbon.addEventListener("keydown", (e) => {
  const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }[e.key];
  if (by) { e.preventDefault(); nudge(by); }
});
function touched() { $("lead").textContent = "I say"; }

// --- Sound: off until asked for ----------------------------------------------
let ctx = null, on = false; const clips = {};
$("sound").onclick = async () => {
  on = !on; $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", on);
  if (on && !ctx) {
    ctx = new AudioContext();
    await Promise.all(["tick", "clunk", "rewind", "lights"].map(async (n) => {
      clips[n] = await ctx.decodeAudioData(await (await fetch(`assets/${n}.wav`)).arrayBuffer());
    }));
  }
};
function sound(n, loop = false) {
  if (!on || !clips[n]) return () => {};
  const s = ctx.createBufferSource(); s.buffer = clips[n]; s.loop = loop; s.connect(ctx.destination); s.start();
  return () => { try { s.stop(); } catch { /* already over */ } };
}
const tick = () => sound("tick");

// --- The date a camera burns in -----------------------------------------------
const SEG = [0x3f, 6, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 7, 0x7f, 0x6f];
function stamp(text) {
  const h = 100, t = 13.5, g = t * .16; let x = 0, d = "";
  const bar = (ax, ay, bx, by) => {
    d += ay === by
      ? `M${ax + g} ${ay}L${ax + g + t / 2} ${ay - t / 2}H${bx - g - t / 2}L${bx - g} ${ay}L${bx - g - t / 2} ${ay + t / 2}H${ax + g + t / 2}Z`
      : `M${ax} ${ay + g}L${ax + t / 2} ${ay + g + t / 2}V${by - g - t / 2}L${ax} ${by - g}L${ax - t / 2} ${by - g - t / 2}V${ay + g + t / 2}Z`;
  };
  for (const c of text) {
    if (c === "'") { d += `M${x + 8} 0h${t}l${-t * .3} 26h${-t * .7}Z`; x += 30; }
    else if (c === " ") x += 36;
    else {
      const b = SEG[+c], l = x + t / 2, r = x + 54 - t / 2, a = t / 2, m = 50, z = h - t / 2;
      if (b & 1) bar(l, a, r, a); if (b & 2) bar(r, a, r, m); if (b & 4) bar(r, m, r, z); if (b & 8) bar(l, z, r, z);
      if (b & 16) bar(l, m, l, z); if (b & 32) bar(l, a, l, m); if (b & 64) bar(l, m, r, m); x += 72;
    }
  }
  $("stamp").setAttribute("viewBox", `0 0 ${x} ${h}`);
  $("stamp").innerHTML = `<path d="${d}" fill="none" stroke="#3a0a00" stroke-opacity=".6" stroke-width="12"/><path d="${d}" fill="#ff9a3d" style="filter:drop-shadow(0 0 16px #ff7a1d)"/><path d="${d}" fill="#ffb066"/>`;
}

// --- Rounds --------------------------------------------------------------------
let n = 0; const scores = [];
const cells = [...$("strip").children];
function strip() {
  cells.forEach((c, i) => { c.style.setProperty("--x", (scores[i] === undefined ? 0 : Math.max(6, scores[i] / 2)) + "%"); c.classList.toggle("now", i === n && scores[i] === undefined); });
  $("strip").setAttribute("aria-label", `Five photos, ${scores.length} answered`);
}
function ask(i) {
  n = i; const r = ROUNDS[i], img = $("photo"), src = img.previousElementSibling;
  play.dataset.state = "ask"; play.style.setProperty("--lit", r.lit);
  img.style.opacity = 0;
  src.srcset = `assets/q${r.id}.webp`; img.src = `assets/q${r.id}-s.webp`; img.alt = "Sample photo: " + r.alt; img.style.setProperty("--pos", r.pos ?? "50% 50%");
  img.decode().catch(() => {}).then(() => { img.style.opacity = 1; });
  stamp(r.stamp);
  $("lead").textContent = "When was this?";
  $("say").textContent = "Another stranger's photo. Look at the light, the clothes, the gadgets.";
  $("lock").textContent = "Lock in"; $("full").hidden = true; at = START; paint(); fitYear(); strip();
}
async function lock() {
  const r = ROUNDS[n], said = shown, off = said - r.year;
  play.dataset.state = "moving"; sound("clunk"); $("say").textContent = "";
  await new Promise((f) => setTimeout(f, calm ? 0 : 420));
  const stop = off ? sound("rewind", true) : () => {};
  $("lead").textContent = off ? "Rewinding" : "It was";
  await glide(r.year, off ? 500 + Math.abs(off) * 150 : 0, both); stop();
  scores[n] = points(off); sound("lights"); play.dataset.state = "known"; $("lead").textContent = "It was"; strip(); fitYear();
  const total = scores.reduce((a, b) => a + b, 0), done = n === ROUNDS.length - 1;
  const how = off === 0 ? `You said ${said}. It was.` : `You said ${said}. ${words[Math.abs(off)]} ${Math.abs(off) === 1 ? "year" : "years"} off.`;
  $("say").textContent = done ? `${how} That makes ${total} out of 1,000, with strangers' photos. With yours, you were there.`
    : n === 0 ? `${how} The date is invented, this is a sample. With your own photos, you were there.` : `${how} ${scores[n]} of 200 points.`;
  $("lock").textContent = done ? "Play the whole game" : "Next photo";
  $("full").hidden = done; $("lock").focus({ preventScroll: true });
}
$("lock").onclick = () => {
  if (asking()) return void lock();
  if (n === ROUNDS.length - 1) return void (location.href = "play/");
  ask(n + 1);
  const next = ROUNDS[n + 1]; if (next) new Image().src = `assets/q${next.id}${innerWidth < 900 ? "-s" : ""}.webp`;
};

// --- The year that develops as you scroll ----------------------------------------
const wall = $("wall"), prints = [...wall.querySelectorAll(".grid img")], order = [6, 1, 10, 4, 8, 0, 11, 3, 7, 2, 9, 5];
function develop() {
  const r = wall.getBoundingClientRect(), p = calm ? 1 : Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
  prints.forEach((im, i) => im.style.setProperty("--d", Math.max(0, Math.min(1, p * 15 - order[i])).toFixed(3)));
  wall.style.setProperty("--p", Math.max(0, Math.min(1, p * 8 - 6.4)).toFixed(3));
}
addEventListener("scroll", develop, { passive: true });

function layout() { document.querySelectorAll("[data-fit]").forEach(fit); fitYear(); drawTicks(); develop(); }
let w = 0;
addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; layout(); } });
document.fonts.load("1000 40px YSFlex").finally(() => document.fonts.ready.then(() => { w = innerWidth; layout(); }));
play.style.setProperty("--lit", ROUNDS[0].lit); stamp(ROUNDS[0].stamp); strip(); layout();
