const C = window.WALL, $ = id => document.getElementById(id);
const live = !!(C.supabaseUrl && C.supabaseKey);
const INK = "#111111";
const INKS = [["Black", INK], ["Red", "#ff3b3b"], ["Orange", "#ff9500"], ["Yellow", "#ffd91a"], ["Green", "#16a34a"], ["Blue", "#1746ff"], ["Pink", "#ff7ac6"], ["White", "#ffffff"]];
const COLORS = [["Yellow", "#ffd91a"], ["Pink", "#ff9ed2"], ["Sky", "#7fd3ff"], ["Lime", "#c6f24e"], ["Orange", "#ffab5e"], ["Lilac", "#c9b3ff"], ["White", "#ffffff"], ["Coral", "#ff8a80"]];
const PATTERNS = ["Plain", "Dots", "Stripes", "Checks", "Grid", "Confetti"];
const FRAMES = ["Square", "Round", "Leaf", "Speech bubble"];
const FONTS = ["Clean", "Handwritten", "Pixel", "Chunky"];
const REACTIONS = [["❤️", "Love"], ["😂", "Funny"], ["🎉", "Party"], ["😭", "Crying"], ["🔥", "Fire"]];
const SIZES = [["Thin", 5], ["Medium", 12], ["Thick", 26]];
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const STAMPS = {
  heart: "M50 90L14 52C-6 28 22 2 50 30C78 2 106 28 86 52Z",
  star: "M50 5L61 38H96L68 59L79 93L50 72L21 93L32 59L4 38H39Z",
  balloon: "M50 76C42 84 58 88 50 98M50 6C80 6 86 34 74 52C68 62 58 68 50 70C42 68 32 62 26 52C14 34 20 6 50 6ZM44 78L50 69L56 78Z",
  cake: "M10 54H90V92H10ZM24 34H76V54H24ZM46 16H54V34H46ZM50 2L55 11L50 16L45 11Z",
  gift: "M14 42H86V92H14ZM8 26H92V44H8ZM43 26H57V92H43ZM50 26L28 8L24 24ZM50 26L72 8L76 24Z",
  hat: "M50 14L84 90H16ZM39 39L67 52M29 61L77 74" + ring(50, 10, 8),
  flower: ring(50, 24, 17) + ring(75, 42, 17) + ring(66, 71, 17) + ring(34, 71, 17) + ring(25, 42, 17) + ring(50, 50, 14),
  bolt: "M58 4L18 56H46L38 96L82 40H54Z"
};
const SHAPES = { line: "M10 90L90 10", oval: ring(50, 50, 42), box: "M10 14H90V86H10Z", tri: "M50 10L92 88H8Z" };
const paths = Object.fromEntries(Object.entries(STAMPS).map(([k, d]) => [k, new Path2D(d)]));
const BOARD_W = 2360, CARD_W = 260, MAX_DOODLE = 40000;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let toastTimer;
function toast(t) { $("toast").textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").textContent = "", 4000); }

/* ---------- Doodles: a list of small drawing steps, not an image ---------- */
function drawStep(g, s, t = 1) {
  g.save();
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = g.fillStyle = INKS[s.c]?.[1] ?? INK;
  g.lineWidth = s.w;
  if (s.t === "pen" || s.t === "rub") {
    if (s.t === "rub") g.globalCompositeOperation = "destination-out";
    const n = Math.max(1, Math.ceil(s.p.length / 2 * t));
    g.beginPath(); g.moveTo(s.p[0], s.p[1]); g.lineTo(s.p[0], s.p[1]);
    for (let i = 1; i < n; i++) g.lineTo(s.p[i * 2], s.p[i * 2 + 1]);
    g.stroke();
  } else if (s.t === "stamp") {
    const k = Math.max(.01, s.r / 50 * t);
    g.translate(s.x, s.y); g.scale(k, k); g.translate(-50, -50);
    g.fill(paths[s.k]); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(paths[s.k]);
  } else {
    const X = s.x + (s.X - s.x) * t, Y = s.y + (s.Y - s.y) * t;
    g.beginPath();
    if (s.t === "line") { g.moveTo(s.x, s.y); g.lineTo(X, Y); }
    if (s.t === "box") g.rect(s.x, s.y, X - s.x, Y - s.y);
    if (s.t === "oval") g.ellipse((s.x + X) / 2, (s.y + Y) / 2, Math.abs(X - s.x) / 2, Math.abs(Y - s.y) / 2, 0, 0, 7);
    if (s.t === "tri") { g.moveTo((s.x + X) / 2, s.y); g.lineTo(X, Y); g.lineTo(s.x, Y); g.closePath(); }
    if (s.f && s.t !== "line") { g.fill(); g.strokeStyle = INK; }
    g.stroke();
  }
  g.restore();
}
function paint(cv, steps) { const g = cv.getContext("2d"); g.clearRect(0, 0, 800, 600); steps.forEach(s => drawStep(g, s)); }
// Cards come from other people, so keep only steps that are well formed.
function cleanSteps(a) {
  if (!Array.isArray(a)) return [];
  const num = v => Number.isFinite(v) && Math.abs(v) <= 5000;
  return a.slice(0, 2000).filter(s => {
    if (!s || typeof s !== "object" || !INKS[s.c]) return false;
    if (s.t === "pen" || s.t === "rub") return num(s.w) && Array.isArray(s.p) && s.p.length >= 2 && s.p.length % 2 === 0 && s.p.every(num);
    if (s.t === "stamp") return Object.hasOwn(STAMPS, s.k) && [s.x, s.y, s.r].every(num);
    return Object.hasOwn(SHAPES, s.t) && [s.x, s.y, s.X, s.Y, s.w].every(num);
  });
}
const playing = new WeakMap();
function stopReplay(cv) { cancelAnimationFrame(playing.get(cv)); playing.delete(cv); }
function replay(cv, steps) {
  stopReplay(cv);
  if (!steps.length) return;
  const g = cv.getContext("2d");
  const cost = steps.map(s => s.p ? 80 + s.p.length * 6 : 220);
  const total = cost.reduce((a, b) => a + b, 0), speed = Math.max(1, total / 5000);
  let start = null;
  const tick = now => {
    start ??= now;
    let left = (now - start) * speed;
    g.clearRect(0, 0, 800, 600);
    for (let i = 0; i < steps.length && left > 0; i++) { drawStep(g, steps[i], Math.min(1, left / cost[i])); left -= cost[i]; }
    if ((now - start) * speed < total) playing.set(cv, requestAnimationFrame(tick));
    else { playing.delete(cv); paint(cv, steps); }
  };
  playing.set(cv, requestAnimationFrame(tick));
}

/* ---------- Storage: this browser in preview, Supabase when live ---------- */
let sb = null, host = false;
const tokens = read("wall-tokens", {}), mine = read("wall-reacts", {});
let device = read("wall-device", null);
if (!device) save("wall-device", device = crypto.randomUUID());
const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };
const local = () => read("wall-cards", []);
const patchLocal = (id, fn) => save("wall-cards", local().map(c => c.id === id ? fn(c) : c));
const store = live ? {
  state: () => rpc("wall_state"),
  async cards(ids) { const out = []; for (let i = 0; i < ids.length; i += 50) out.push(...await rpc("wall_cards", { p_ids: ids.slice(i, i + 50) })); return out; },
  add: (card, token) => rpc("add_card", { p_card: card, p_token: token }),
  async move(id, x, y) { if (!await rpc("move_card", { p_id: id, p_token: tokens[id] ?? null, p_x: x, p_y: y })) throw new Error("not allowed"); },
  async del(id) { if (!await rpc("delete_card", { p_id: id, p_token: tokens[id] ?? null })) throw new Error("not allowed"); },
  react: (id, e, on) => rpc("react", { p_id: id, p_emoji: e, p_device: device, p_on: on })
} : {
  state: async () => local().map(c => ({ id: c.id, x: c.x, y: c.y, r: c.r })),
  cards: async ids => local().filter(c => ids.includes(c.id)),
  async add(card) { const id = crypto.randomUUID(); save("wall-cards", [...local(), { ...card, id, r: [0, 0, 0, 0, 0] }]); return id; },
  async move(id, x, y) { patchLocal(id, c => ({ ...c, x, y })); },
  async del(id) { save("wall-cards", local().filter(c => c.id !== id)); },
  async react(id, e, on) { patchLocal(id, c => ({ ...c, r: c.r.map((n, i) => i === e ? Math.max(0, n + (on ? 1 : -1)) : n) })); }
};

/* ---------- The wall ---------- */
const wall = new Map(); // id -> { node, x, y, busy, counts }
let view = read("wall-view", null) ?? (innerWidth < 700 ? "list" : "board"), scale = 1, topZ = 1;

function dress(node, d) {
  node.style.setProperty("--c", (COLORS[d.color] ?? COLORS[0])[1]);
  node.dataset.p = d.pattern; node.dataset.s = d.shape; node.dataset.f = d.font;
}
function buildCard(c) {
  const node = el("article", "", "card"), item = { node, x: c.x, y: c.y, busy: 0, counts: [] };
  node.setAttribute("aria-label", `Card from ${c.name}`);
  dress(node, c);
  if (tokens[c.id] || host) node.append(ownBar(c, item));
  const steps = cleanSteps(c.doodle);
  if (steps.length) {
    const b = el("button", "", "paper"), cv = el("canvas");
    cv.width = 800; cv.height = 600; paint(cv, steps);
    b.setAttribute("aria-label", `Replay ${c.name}'s doodle`); b.title = "Tap to replay";
    b.onclick = () => replay(cv, steps);
    b.append(cv); node.append(b);
  }
  if (c.message) node.append(el("p", c.message, "msg"));
  if (/^https:\/\//.test(c.link ?? "")) {
    try {
      const a = el("a", "Open " + new URL(c.link).hostname.replace(/^(www|open)\./, ""), "song");
      a.href = c.link; a.target = "_blank"; a.rel = "noopener noreferrer"; node.append(a);
    } catch { /* unusable link */ }
  }
  node.append(el("p", c.name, "who"));
  const row = el("div", "", "reacts");
  item.buttons = REACTIONS.map(([icon, label], i) => {
    const b = el("button");
    b.onclick = async () => {
      const on = !mine[c.id]?.includes(i);
      const set = v => { mine[c.id] = (mine[c.id] ?? []).filter(n => n !== i).concat(v ? i : []); save("wall-reacts", mine); };
      set(on); item.counts[i] = Math.max(0, (item.counts[i] ?? 0) + (on ? 1 : -1)); item.busy++; showCounts(item, c.id);
      if (on) { const f = el("span", icon, "fly"); f.onanimationend = () => f.remove(); b.append(f); }
      try { await store.react(c.id, i, on); } catch (e) { console.error(e); set(!on); toast("That reaction didn't save. Try again."); }
      finally { item.busy--; refresh(); }
    };
    b.dataset.label = label; b.dataset.icon = icon; row.append(b);
    return b;
  });
  node.append(row);
  place(item);
  return item;
}
function showCounts(item, id) {
  item.buttons.forEach((b, i) => {
    const n = item.counts[i] || 0, text = b.dataset.icon + (n ? " " + n : "");
    if (b.firstChild?.nodeType === 3) b.firstChild.data = text; else b.prepend(text);
    b.setAttribute("aria-pressed", !!mine[id]?.includes(i));
    b.setAttribute("aria-label", `${b.dataset.label}, ${n}`);
  });
}
function ownBar(c, item) {
  const bar = el("div", "", "own"), grip = el("button", "Drag to move", "grip"), del = el("button", "Delete");
  let drag = null, keyTimer, armTimer;
  const commit = async () => {
    item.busy++;
    try { await store.move(c.id, item.x, item.y); } catch (e) { console.error(e); toast("That move didn't save. Try again."); }
    finally { item.busy--; layout(); refresh(); }
  };
  const to = (x, y) => { item.x = Math.round(clamp(x, 0, BOARD_W - CARD_W)); item.y = Math.round(clamp(y, 0, 20000)); place(item); };
  grip.onpointerdown = e => {
    if (e.button) return;
    grip.setPointerCapture(e.pointerId);
    const v = $("view"); item.busy++;
    drag = { px: e.clientX + v.scrollLeft, py: e.clientY + v.scrollTop, x: item.x, y: item.y };
    item.node.style.zIndex = ++topZ; item.node.classList.add("lift");
  };
  grip.onpointermove = e => {
    if (!drag) return;
    const v = $("view"), r = v.getBoundingClientRect(), edge = 45;
    if (e.clientX > r.right - edge) v.scrollLeft += 14; else if (e.clientX < r.left + edge) v.scrollLeft -= 14;
    if (e.clientY > r.bottom - edge) v.scrollTop += 14; else if (e.clientY < r.top + edge) v.scrollTop -= 14;
    to(drag.x + (e.clientX + v.scrollLeft - drag.px) / scale, drag.y + (e.clientY + v.scrollTop - drag.py) / scale);
  };
  grip.onpointerup = grip.onpointercancel = () => {
    if (!drag) return;
    const moved = drag.x !== item.x || drag.y !== item.y;
    drag = null; item.busy--; item.node.classList.remove("lift");
    if (moved) commit();
  };
  grip.onkeydown = e => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!d) return;
    e.preventDefault(); to(item.x + d[0], item.y + d[1]);
    if (keyTimer) clearTimeout(keyTimer); else item.busy++;
    keyTimer = setTimeout(() => { keyTimer = null; item.busy--; commit(); }, 500);
  };
  grip.setAttribute("aria-label", "Move card: drag, or use arrow keys");
  del.onclick = async () => {
    if (!del.dataset.armed) {
      del.dataset.armed = 1; del.textContent = "Sure?";
      armTimer = setTimeout(() => { delete del.dataset.armed; del.textContent = "Delete"; }, 4000);
      return;
    }
    clearTimeout(armTimer); del.disabled = true;
    try { await store.del(c.id); delete tokens[c.id]; save("wall-tokens", tokens); await refresh(); }
    catch (e) { console.error(e); del.disabled = false; toast("Couldn't delete that card. Try again."); }
  };
  bar.append(grip, del);
  return bar;
}
function place(item) { item.node.style.left = item.x + "px"; item.node.style.top = item.y + "px"; }
function layout() {
  let h = 900;
  for (const i of wall.values()) h = Math.max(h, i.y + i.node.offsetHeight + 120);
  if (view === "board") h = Math.max(h, $("view").clientHeight / scale);
  $("board").style.cssText = `width:${BOARD_W}px;height:${h}px;transform:scale(${scale})`;
  $("sizer").style.width = BOARD_W * scale + "px"; $("sizer").style.height = h * scale + "px";
}
// Closest open spot to the top centre of the board.
function freeSpot(h) {
  const items = [...wall.values()].map(i => [i.x, i.y, i.node.offsetHeight]), mid = (BOARD_W - CARD_W) / 2, spots = [];
  for (let y = 40; y < 19000; y += 40) {
    for (let k = -3; k <= 3; k++) {
      const x = mid + k * 300;
      if (!items.some(([a, b, ih]) => Math.abs(a - x) < CARD_W + 24 && y < b + ih + 30 && b < y + h + 30)) spots.push([Math.abs(k) * 300 + y * 1.3, x, y]);
    }
    if (spots.length > 60) break;
  }
  spots.sort((a, b) => a[0] - b[0]);
  return spots.length ? spots[0].slice(1) : [mid, 40];
}
let running = null, again = false, loaded = false;
function refresh() {
  if (running) { again = true; return running; }
  running = (async () => { do { again = false; await sync(); } while (again); })().finally(() => running = null);
  return running;
}
async function sync() {
  try {
    const state = await store.state(), ids = new Set(state.map(s => s.id));
    const missing = state.filter(s => !wall.has(s.id)).map(s => s.id);
    if (missing.length) {
      const got = new Map((await store.cards(missing)).map(c => [c.id, c]));
      for (const id of missing) {
        const c = got.get(id); if (!c) continue;
        const item = buildCard(c);
        if (loaded) item.node.classList.add("new");
        wall.set(id, item); $("board").append(item.node);
      }
    }
    for (const [id, item] of wall) if (!ids.has(id)) { item.node.remove(); wall.delete(id); }
    for (const s of state) {
      const item = wall.get(s.id);
      if (!item || item.busy) continue;
      if (item.x !== s.x || item.y !== s.y) { item.x = s.x; item.y = s.y; place(item); }
      item.counts = [...s.r]; showCounts(item, s.id);
    }
    loaded = true; layout();
    $("empty").hidden = wall.size > 0;
    if (!wall.size) $("empty").replaceChildren(el("strong", "The wall is empty"), "Make the first card.");
  } catch (e) {
    console.error(e);
    if (!loaded) $("empty").replaceChildren(el("strong", "The wall didn't load"), "Check your connection, then refresh.");
  }
}
function centre() { const v = $("view"); v.scrollLeft = (BOARD_W * scale - v.clientWidth) / 2; v.scrollTop = 0; }
function setView(v) {
  view = v; document.body.classList.toggle("board", v === "board"); document.body.classList.toggle("list", v === "list");
  [...$("views").children].forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
  layout(); if (v === "board") centre(); else $("view").scrollTop = 0;
}
$("views").onclick = e => { const v = e.target.dataset.v; if (v) { save("wall-view", v); setView(v); } };
$("zoom").onclick = e => {
  const z = e.target.dataset.z; if (z == null) return;
  const v = $("view"), cx = (v.scrollLeft + v.clientWidth / 2) / scale, cy = (v.scrollTop + v.clientHeight / 2) / scale;
  if (z === "0") {
    if (!wall.size) { scale = 1; layout(); return centre(); }
    const a = [...wall.values()], x0 = Math.min(...a.map(i => i.x)) - 40, x1 = Math.max(...a.map(i => i.x)) + CARD_W + 40;
    const y0 = Math.min(...a.map(i => i.y)) - 40, y1 = Math.max(...a.map(i => i.y + i.node.offsetHeight)) + 40;
    scale = clamp(Math.min(v.clientWidth / (x1 - x0), v.clientHeight / (y1 - y0)), .25, 1); layout();
    v.scrollLeft = (x0 + x1) / 2 * scale - v.clientWidth / 2; v.scrollTop = y0 * scale;
  } else {
    scale = clamp(scale * (z === "1" ? 1.25 : .8), .25, 2); layout();
    v.scrollLeft = cx * scale - v.clientWidth / 2; v.scrollTop = cy * scale - v.clientHeight / 2;
  }
};
let pan = null;
$("view").onpointerdown = e => {
  if (e.pointerType !== "mouse" || e.button || view !== "board" || e.target.closest(".card")) return;
  const v = $("view"), r = v.getBoundingClientRect();
  if (e.clientX - r.left >= v.clientWidth || e.clientY - r.top >= v.clientHeight) return; // scrollbar
  pan = [e.clientX + v.scrollLeft, e.clientY + v.scrollTop]; v.setPointerCapture(e.pointerId); document.body.classList.add("panning");
};
$("view").onpointermove = e => { if (pan) { $("view").scrollLeft = pan[0] - e.clientX; $("view").scrollTop = pan[1] - e.clientY; } };
$("view").onpointerup = $("view").onpointercancel = () => { pan = null; document.body.classList.remove("panning"); };
addEventListener("resize", layout);

/* ---------- Card maker ---------- */
let steps = [], tool = "pen", ink = 0, size = 12, current = null;
const design = { color: Math.floor(Math.random() * COLORS.length), pattern: 0, shape: 0, font: 0 };
const pad = $("pad");
const press = (box, on) => box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", on(b)));
function icon(d, fill) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS(s.namespaceURI, "path");
  s.setAttribute("viewBox", "0 0 100 100"); p.setAttribute("d", d); p.setAttribute("fill", fill); p.setAttribute("stroke", INK); p.setAttribute("stroke-width", 6); p.setAttribute("stroke-linejoin", "round");
  s.append(p); return s;
}
function option(box, label, fn, content) {
  const b = el("button", content ? "" : label); b.type = "button";
  if (content) { b.className = "pic"; b.setAttribute("aria-label", label); b.title = label; b.append(content); }
  b.onclick = fn; $(box).append(b); return b;
}
function pickTool(t) { tool = t; for (const id of ["pens", "shapes", "stamps"]) press($(id), b => b.dataset.tool === t); }
option("pens", "Pen", () => pickTool("pen")).dataset.tool = "pen";
option("pens", "Eraser", () => pickTool("rub")).dataset.tool = "rub";
for (const [k, name] of [["line", "Line"], ["oval", "Circle"], ["box", "Box"], ["tri", "Triangle"]]) option("shapes", name, () => pickTool(k), icon(SHAPES[k], "none")).dataset.tool = k;
for (const k in STAMPS) option("stamps", k[0].toUpperCase() + k.slice(1) + " stamp", () => pickTool("stamp:" + k), icon(STAMPS[k], "var(--now)")).dataset.tool = "stamp:" + k;
function pickInk(i) { ink = i; $("t-draw").style.setProperty("--now", INKS[i][1]); press($("inks"), b => +b.dataset.i === i); }
INKS.forEach(([n, c], i) => { const b = option("inks", n, () => { pickInk(i); if (tool === "rub") pickTool("pen"); }, el("span")); b.dataset.i = i; b.classList.add("swatch"); b.style.setProperty("--c", c); });
function pickSize(w) { size = w; press($("sizes"), b => +b.dataset.w === w); }
SIZES.forEach(([n, w]) => option("sizes", n, () => pickSize(w)).dataset.w = w);

function redesign() {
  dress($("draft"), design);
  for (const [box, key] of [["colors", "color"], ["patterns", "pattern"], ["frames", "shape"], ["fonts", "font"]]) press($(box), b => +b.dataset.i === design[key]);
  for (const b of $("patterns").children) b.style.setProperty("--c", COLORS[design.color][1]);
}
const designOption = (box, key, names, attr) => names.forEach((n, i) => {
  const b = option(box, n, () => { design[key] = i; redesign(); });
  b.dataset.i = i;
  if (attr) { b.classList.add("card"); b.dataset[attr] = i; b.style.setProperty("--c", "#fff"); }
  return b;
});
COLORS.forEach(([n, c], i) => { const b = option("colors", n, () => { design.color = i; redesign(); }, el("span")); b.dataset.i = i; b.classList.add("swatch"); b.style.setProperty("--c", c); });
designOption("patterns", "pattern", PATTERNS, "p");
designOption("frames", "shape", FRAMES, "s");
designOption("fonts", "font", FONTS, "f");
for (const b of $("fonts").children) b.style.fontFamily = "var(--f)";
$("shuffle").onclick = () => {
  const r = n => Math.floor(Math.random() * n), old = design.color;
  Object.assign(design, { color: (old + 1 + r(COLORS.length - 1)) % COLORS.length, pattern: r(PATTERNS.length), shape: r(FRAMES.length), font: r(FONTS.length) }); redesign();
};
$("tabs").onclick = e => { const t = e.target.dataset.t; if (t) tab(t); };
function tab(t) { $("t-draw").hidden = t !== "draw"; $("t-design").hidden = t !== "design"; press($("tabs"), b => b.dataset.t === t); }

const at = e => { const r = pad.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 800 / r.width), Math.round((e.clientY - r.top) * 600 / r.height)]; };
function redraw() {
  stopReplay(pad); paint(pad, current ? [...steps, current] : steps);
  $("hint").hidden = !!(steps.length || current);
  for (const id of ["undo", "clear", "play"]) $(id).disabled = !steps.length;
}
pad.onpointerdown = e => {
  if (e.button || current) return;
  if (JSON.stringify(steps).length > MAX_DOODLE - 4000) { $("err").textContent = "This doodle is full. Undo something to keep drawing."; return; }
  e.preventDefault(); pad.setPointerCapture(e.pointerId);
  const [x, y] = at(e);
  if (tool === "pen" || tool === "rub") current = { t: tool, c: ink, w: tool === "rub" ? size * 2 : size, p: [x, y] };
  else if (tool.startsWith("stamp:")) current = { t: "stamp", k: tool.slice(6), c: ink, x, y, r: 60 };
  else current = { t: tool, c: ink, w: size, f: $("fill").checked ? 1 : 0, x, y, X: x, Y: y };
  redraw();
};
pad.onpointermove = e => {
  if (!current) return;
  const [x, y] = at(e);
  if (current.p) {
    const p = current.p, n = p.length;
    if (Math.hypot(x - p[n - 2], y - p[n - 1]) < 5) return;
    if (n > 900) { const { t, c, w } = current; steps.push(current); current = { t, c, w, p: [p[n - 2], p[n - 1], x, y] }; if (JSON.stringify(steps).length > MAX_DOODLE - 4000) return finish(); }
    else p.push(x, y);
  } else if (current.t === "stamp") current.r = Math.round(clamp(Math.hypot(x - current.x, y - current.y), 60, 400));
  else { current.X = x; current.Y = y; }
  redraw();
};
function finish() {
  if (!current) return;
  if ("X" in current && Math.hypot(current.X - current.x, current.Y - current.y) < 12) { current.X = current.x + 140; current.Y = current.y + 110; }
  steps.push(current); current = null; redraw();
}
pad.onpointerup = pad.onpointercancel = finish;
$("undo").onclick = () => { steps.pop(); $("err").textContent = ""; redraw(); };
$("clear").onclick = () => { steps = []; $("err").textContent = ""; redraw(); };
$("play").onclick = () => replay(pad, steps);

$("add").onclick = () => $("dlg").showModal();
$("cancel").onclick = () => $("dlg").close();
$("form").onsubmit = async e => {
  e.preventDefault();
  const fail = (t, focus) => { $("err").textContent = t; focus?.focus(); };
  const card = { name: $("name").value.trim(), message: $("msg").value.trim(), link: $("link").value.trim() || null, doodle: steps, ...design };
  if (!card.name) return fail("Add your name to the card.", $("name"));
  if (card.link && !(/^https:\/\//.test(card.link) && URL.canParse(card.link))) { tab("design"); return fail("Links need to start with https://", $("link")); }
  if (!card.message && !card.link && !steps.length) return fail("Draw or write something first.", $("msg"));
  fail(""); $("send").disabled = true;
  try {
    [card.x, card.y] = freeSpot((steps.length ? 190 : 0) + 170 + Math.ceil(card.message.length / 20) * 26 + (card.link ? 50 : 0));
    const token = crypto.randomUUID(), id = await store.add(card, token);
    tokens[id] = token; save("wall-tokens", tokens);
    $("msg").value = $("link").value = ""; steps = []; redraw(); tab("draw"); $("dlg").close();
    await refresh();
    wall.get(id)?.node.scrollIntoView({ block: "center", inline: "center" });
    toast(view === "board" ? "It's up! Drag the black bar to move your card." : "It's up!");
  } catch (x) { console.error(x); fail("That didn't post. Your card is still here, so try again."); }
  finally { $("send").disabled = false; }
};

/* ---------- Host mode: add #host to the address ---------- */
async function checkHost() { const { data: { session } } = await sb.auth.getSession(); return session ? !!await rpc("is_host") : false; }
$("loginForm").onsubmit = async e => {
  e.preventDefault(); $("loginErr").textContent = "";
  try {
    const { error } = await sb.auth.signInWithPassword({ email: $("email").value, password: $("pw").value });
    if (error) throw error;
    if (!await checkHost()) throw new Error("Signed in, but this account isn't in the hosts table.");
    location.replace(location.pathname);
  } catch (x) { $("loginErr").textContent = x.message; }
};

/* ---------- Start ---------- */
$("title").textContent = `Happy birthday, ${C.name}!`;
document.title = `${C.name}'s birthday wall`;
let sub = "Leave a doodle, a note or a song.";
if (C.birthday) {
  const [y, m, d] = C.birthday.split("-").map(Number), now = new Date();
  const days = Math.round((new Date(y, m - 1, d) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  if (days >= 0) sub = (days === 0 ? "It's today! " : days === 1 ? "One day to go. " : `${days} days to go. `) + sub;
}
$("sub").textContent = live ? sub : sub + " (Preview: cards stay in this browser.)";
pickTool("pen"); pickInk(0); pickSize(12); tab("draw"); redesign(); redraw(); setView(view);
try {
  if (live) {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    sb = createClient(C.supabaseUrl, C.supabaseKey);
    host = await checkHost().catch(() => false);
    if (location.hash === "#host" && !host) $("login").showModal();
    setInterval(() => { if (!document.hidden) refresh(); }, 8000);
  }
  await refresh(); if (view === "board") centre();
} catch (e) { console.error(e); $("empty").replaceChildren(el("strong", "The wall didn't load"), "Check your connection, then refresh."); }
