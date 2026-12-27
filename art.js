// Every drawing on the wall is made here from fixed shapes, never from what people type.
const INK = "#3a2233";
const circ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const path = (d, f, extra = "") => `<path d="${d}" fill="${f}" ${extra}/>`;
const oval = (x, y, rx, ry, f, extra = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
const PIC = { // each fits a 100 x 100 box
  hearts: ["Hearts", a => path("M50 90L14 52C-6 28 22 2 50 30C78 2 106 28 86 52Z", a)],
  stars: ["Stars", a => path("M50 4L62 37L97 38L69 59L79 93L50 73L21 93L31 59L3 38L38 37Z", a)],
  balloons: ["Balloons", (a, b, d, w) => path("M50 72q-14 12 0 26", "none", `stroke="${a}" stroke-width="3"`) + path("M50 4C82 4 80 50 50 70C20 50 18 4 50 4ZM43 77L50 67L57 77Z", a) + path("M34 34q0-14 11-18", "none", `stroke="${w}" stroke-width="5" stroke-linecap="round"`)],
  candles: ["Candles", (a, b, d, w) => path("M36 38H64V98H36Z", a) + path("M36 58L64 46M36 76L64 64M36 94L64 82", "none", `stroke="${w}" stroke-width="6"`) + path("M50 2C62 16 60 30 50 32C40 30 38 16 50 2Z", b)],
  cakes: ["Cakes", (a, b, d) => path("M10 58H90V94H10Z", b) + path("M26 34H74V58H26Z", a) + path("M10 56H90V66Q80 78 70 66Q60 78 50 66Q40 78 30 66Q20 78 10 66Z", d) + path("M46 16H54V34H46Z", d) + path("M50 1Q58 10 50 15Q42 10 50 1Z", b)],
  teddies: ["Teddies", (a, b) => circ(22, 24, 17, a) + circ(78, 24, 17, a) + circ(22, 24, 8, b) + circ(78, 24, 8, b) + circ(50, 52, 40, a) + oval(50, 66, 19, 15, b) + circ(35, 44, 5, INK) + circ(65, 44, 5, INK) + oval(50, 60, 7, 5, INK)],
  bunnies: ["Bunnies", (a, b) => oval(34, 26, 12, 26, a) + oval(66, 26, 12, 26, a) + oval(34, 28, 5, 17, b) + oval(66, 28, 5, 17, b) + circ(50, 66, 32, a) + circ(39, 60, 4, INK) + circ(61, 60, 4, INK) + circ(50, 71, 5, b)],
  trees: ["Trees", (a, b) => path("M44 80H56V98H44Z", b) + path("M50 2L74 34H64L82 58H70L90 84H10L30 58H18L36 34H26Z", a)],
  maple: ["Maple", a => path("M50 4L58 22L70 15L67 38L80 30L83 39L97 37L89 52L95 57L72 74L74 82L53 79L52 98H48L47 79L26 82L28 74L5 57L11 52L3 37L17 39L20 30L33 38L30 15L42 22Z", a)],
  flowers: ["Flowers", (a, b) => [0, 72, 144, 216, 288].map(r => oval(50, 25, 17, 22, a, `transform="rotate(${r} 50 50)"`)).join("") + circ(50, 50, 14, b)],
  gifts: ["Gifts", (a, b) => path("M14 44H86V94H14ZM8 28H92V44H8Z", a) + path("M43 28H57V94H43ZM50 28L24 8L20 26ZM50 28L76 8L80 26Z", b)],
  clouds: ["Clouds", a => path("M24 76C2 76 2 48 22 48C24 24 56 20 62 42C82 34 98 50 90 64C88 74 80 76 76 76Z", a)]
};
const PLAIN = { gingham: "Gingham", dots: "Dots", stripes: "Stripes", plain: "Plain" };
const COLORS = {
  berry: ["Strawberry", "#f7b9c8", "#d92f4b", "#ffcf4a", "#5aa469"], peach: ["Peach", "#ffc9a3", "#c8452b", "#fff0a8", "#4f9d8b"],
  butter: ["Butter", "#ffe28a", "#b8501f", "#ff9d8a", "#5b9bd0"], lime: ["Lime", "#d3e58a", "#4b7a1e", "#ff9db5", "#ffcf4a"],
  garden: ["Garden", "#a8d09a", "#2f7042", "#ffb3c7", "#ffd35c"], mint: ["Mint", "#b3e5d3", "#18766a", "#ffb09a", "#ffd86b"],
  sky: ["Sky", "#a9d5ee", "#2468b4", "#ffd35c", "#f0708a"], lilac: ["Lilac", "#d3c1f0", "#7440b0", "#ffd76a", "#f388a8"],
  kraft: ["Kraft", "#d8b48a", "#94401f", "#fff0cf", "#5c8f6a"], cherry: ["Cherry", "#c93a50", "#a81f38", "#ffd35c", "#ffc2cf"],
  night: ["Night", "#35376e", "#b8336a", "#ffd35c", "#7cc7e8"]
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const lum = h => { const [r, g, b] = hex(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
function palette(look) {
  if (COLORS[look.color]) return COLORS[look.color];
  const w = look.color; let a = mix(w, "#7a1030", .25);
  while (1.05 / (lum(a) + .05) < 4.7) a = mix(a, "#20101c", .08); // keep white button text readable
  return ["Custom", w, a, "#ffd35c", lum(w) < .25 ? "#ffc2cf" : "#5b9bd0"];
}
const svgUri = (w, h, body, box = `0 0 ${w} ${h}`) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${body}</svg>`)}`;
// Returns [image address, width, height] of the repeating tile.
function wallTile(look) {
  const [, w, a, b, d] = palette(look), dark = lum(w) < .25;
  const s1 = mix(w, dark ? "#ffffff" : a, dark ? .17 : .22), s2 = mix(w, "#ffffff", dark ? .3 : .5);
  const rect = (x, y, W, H, f, o = 1) => `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${f}" opacity="${o}"/>`;
  if (look.pattern === "plain") return [svgUri(40, 40, ""), 40, 40];
  if (look.pattern === "gingham") return [svgUri(56, 56, rect(0, 0, 28, 56, s1, .5) + rect(0, 0, 56, 28, s1, .5)), 56, 56];
  if (look.pattern === "dots") return [svgUri(64, 64, circ(16, 16, 9, s2) + circ(48, 48, 9, s1)), 64, 64];
  if (look.pattern === "stripes") return [svgUri(72, 72, rect(0, 0, 36, 72, s1)), 72, 72];
  const strong = dark ? "#ff8fa8" : a;
  const sets = look.mode === "soft" ? [[s1, s2, s2], [s2, s1, s1], [s1, s2, s2], [s2, s1, s1]] : [[strong, b, "#ffffff"], [d, "#ffffff", strong], [b, strong, "#ffffff"], ["#ffffff", b, strong]];
  const spots = [[20, 16, -12], [120, 16, 10], [70, 102, 8], [170, 102, -9]];
  const body = spots.map(([x, y, r], i) => { const one = dx => `<g transform="translate(${x + dx} ${y}) rotate(${r} 30 30) scale(.6)">${PIC[look.pattern][1](...sets[i], w)}</g>`; return one(0) + (x > 130 ? one(-200) : ""); }).join("");
  return [svgUri(200, 172, body), 200, 172];
}
function garland(kind, [, , a, b, d]) {
  if (kind === "none") return "";
  let f = path("M0 8Q350 46 700 12T1400 10", "none", 'stroke="#fff" stroke-width="3"');
  for (let i = 0; i < 20; i++) {
    const x = 20 + i * 70, y = x < 700 ? 8 + Math.sin(x / 700 * Math.PI) * 19 : 12 - Math.sin((x - 700) / 700 * Math.PI) * 15, v = [a, b, "#ffffff", d][i % 4];
    if (kind === "flags") f += path(`M${x} ${y}h48l-24 52z`, v);
    else if (kind === "lights") f += circ(x + 24, y + 24, 24, "#ffe27d55") + `<rect x="${x + 19}" y="${y}" width="10" height="10" fill="${INK}"/>` + oval(x + 24, y + 23, 11, 14, i % 2 ? "#ffd35c" : "#fff3c4");
    else f += `<g transform="translate(${x} ${y + 2}) scale(.48)">${PIC[kind][1](v, b, "#fff", "#fff")}</g>`;
  }
  return f;
}

/* Cake */
const FLAVOURS = { vanilla: ["Vanilla", "#ffe9c7"], chocolate: ["Chocolate", "#80503a"], strawberry: ["Strawberry", "#f7a8b8"], matcha: ["Matcha", "#b9d08c"], velvet: ["Red velvet", "#b23a4c"], blueberry: ["Blueberry", "#a9a4dc"] };
const ICINGS = { cream: ["Cream", "#fffaf2"], butter: ["Buttercream", "#ffe59a"], lemon: ["Lemon", "#fff07a"], peach: ["Peach", "#ffbd94"], caramel: ["Caramel", "#d99a55"], mocha: ["Mocha", "#a67c61"], choco: ["Chocolate", "#5b3426"], pink: ["Strawberry", "#ff9dbb"], raspberry: ["Raspberry", "#d94f80"], velvet: ["Red velvet", "#b02f44"], blue: ["Blueberry", "#8d8ad6"], lavender: ["Lavender", "#cdb9f0"], mint: ["Mint", "#a6e3cd"], pistachio: ["Pistachio", "#bfd28f"] };
// Drawn with their base at (x, y), about 22 wide
const TOPPINGS = {
  cherries: ["Cherries", (x, y) => path(`M${x} ${y - 14}q3-10 12-13`, "none", 'stroke="#4b7a1e" stroke-width="2.5"') + circ(x, y - 8, 8, "#d92f4b") + circ(x - 3, y - 11, 2, "#fff")],
  berries: ["Strawberries", (x, y) => path(`M${x - 9} ${y - 13}q9-7 18 0q-1 13-9 17q-8-4-9-17z`, "#e23b53") + [[-4, -8], [3, -9], [0, -4]].map(([a, b]) => circ(x + a, y + b, 1, "#ffe27d")).join("") + path(`M${x - 8} ${y - 14}l4-5 4 3 4-3 4 5-8 3z`, "#4b9a4a")],
  blueberries: ["Blueberries", (x, y) => [[-6, -5], [6, -5], [0, -13]].map(([a, b]) => circ(x + a, y + b, 6.3, "#4c5cae") + circ(x + a, y + b - 1, 2.4, "#2f3a7d") + circ(x + a - 2.5, y + b - 3, 1.3, "#c3cbf5")).join("")],
  raspberries: ["Raspberries", (x, y) => [[-5, -13], [0, -14], [5, -13], [-6.5, -9], [0, -9], [6.5, -9], [-4, -4.5], [4, -4.5], [0, -1.5]].map(([a, b]) => circ(x + a, y + b, 3.6, "#c22f5e") + circ(x + a - 1, y + b - 1, 1.1, "#f08fb0")).join("") + path(`M${x - 6} ${y - 17}l6-4 6 4-6 2z`, "#4b9a4a")],
  cream: ["Whipped cream", (x, y) => oval(x, y - 4, 11, 5.5, "#fffdf8", 'stroke="#dccfc4" stroke-width="1.2"') + oval(x, y - 10, 8, 4.8, "#fffdf8", 'stroke="#dccfc4" stroke-width="1.2"') + path(`M${x - 5} ${y - 14}Q${x - 2} ${y - 17} ${x + 1} ${y - 23}Q${x + 6} ${y - 17} ${x + 5} ${y - 13}Q${x} ${y - 10} ${x - 5} ${y - 14}Z`, "#fffdf8", 'stroke="#dccfc4" stroke-width="1.2"')],
  shards: ["Chocolate shards", (x, y) => path(`M${x - 10} ${y}L${x - 8} ${y - 17}L${x - 1} ${y - 13}L${x - 2} ${y}Z`, "#6b3d2a") + path(`M${x - 2} ${y}L${x + 3} ${y - 24}L${x + 8} ${y - 10}L${x + 7} ${y}Z`, "#4a281c") + path(`M${x + 3} ${y - 24}L${x + 8} ${y - 10}L${x + 5} ${y - 9}Z`, "#8a5640")],
  cookies: ["Cookies", (x, y) => circ(x, y - 10, 10.5, "#c98d4f") + circ(x - 1, y - 11, 8.8, "#dca667") + [[-5, -13], [2, -16], [4, -9], [-3, -6]].map(([a, b]) => circ(x + a, y + b, 2, "#4a281c")).join("")],
  wafers: ["Wafer rolls", (x, y) => [[-5, -14], [5, 14]].map(([a, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x + a - 3.5}" y="${y - 26}" width="7" height="26" rx="2" fill="#dba765"/>` + path(`M${x + a - 3.5} ${y - 18}l7-5M${x + a - 3.5} ${y - 10}l7-5M${x + a - 3.5} ${y - 2}l7-5`, "none", 'stroke="#6b3d2a" stroke-width="2"') + "</g>").join("")],
  citrus: ["Orange slices", (x, y) => circ(x, y - 10, 11, "#f58a1f") + circ(x, y - 10, 9, "#fff1d6") + [0, 60, 120, 180, 240, 300].map(r => `<path d="M${x} ${y - 11.2}L${x - 3.2} ${y - 17.4}Q${x} ${y - 19} ${x + 3.2} ${y - 17.4}Z" fill="#ffa640" transform="rotate(${r} ${x} ${y - 10})"/>`).join("")],
  flowers: ["Edible flowers", (x, y) => `<g transform="translate(${x - 12} ${y - 20}) scale(.24)">${PIC.flowers[1]("#ffffff", "#ffc933")}</g>`],
  none: ["Nothing", () => ""]
};
const TREATS = { ...Object.fromEntries(Object.entries(TOPPINGS).filter(([k]) => k !== "none")), candle: ["Candle", (x, y) => `<rect x="${x - 3}" y="${y - 17}" width="6" height="17" rx="1.5" fill="#5fb6e8"/>` + `<g transform="translate(${x} ${y - 17}) scale(.5)">${FLAME(0, 0)}</g>`] };
const FLAME = (x, y) => path(`M${x} ${y - 24}c9 12 9 22 0 24c-9-2-9-12 0-24z`, "#ffb52e", 'class="flame"');
// Each friend adds one treat; the newest ones that fit are shown.
function cakeSvg(c, age, showAge, treats = []) {
  const n = c.tiers, W = 260, H = 300, plate = 278, th = n > 3 ? 46 : 52, shrink = n > 3 ? 120 / (n - 1) : 50, wide = i => 196 - i * shrink;
  const rows = Array.from({ length: n }, (_, i) => Math.floor(wide(i) / 32)), queue = treats.slice(-rows.reduce((a, b) => a + b, 0));
  const body = FLAVOURS[c.flavour][1], ice = ICINGS[c.icing][1], digits = showAge && age ? String(age) : "";
  let s = oval(130, plate, 122, 13, "#ffffff") + oval(130, plate - 2, 108, 8, "#e9dfe6");
  const dot = ["#ff5f86", "#ffc933", "#5fb6e8", "#5aa469"];
  let top = plate - 4;
  for (let i = 0; i < n; i++) {
    const w = wide(i), x = 130 - w / 2, y = top - th;
    s += path(`M${x} ${y + 6}h${w}v${th - 10}q${-w / 2} 14 ${-w} 0z`, body) + path(`M${x} ${y + th - 12}q${w / 2} 14 ${w} 0v8q${-w / 2} 14 ${-w} 0z`, "#00000014");
    const k = Math.round(w / 25), step = w / k; let d = `M${x} ${y + 8}Q130 ${y - 6} ${x + w} ${y + 8}v8`;
    for (let j = 0; j < k; j++) d += `q${-step / 2} ${j % 2 ? 15 : 25} ${-step} 0`;
    s += path(d + "z", mix(ice, "#2a1626", .28), 'transform="translate(0 2)" opacity=".55"') + path(d + "z", ice);
    const here = queue.splice(0, rows[i]);
    here.forEach((t, j) => { if (TREATS[t]) s += TREATS[t][1](130 + (j - (here.length - 1) / 2) * 30, y + th - 3); });
    if (c.sprinkles && !here.length) for (let j = 0; j < k; j++) s += `<rect x="${x + step * (j + .5) - 4}" y="${y + 36 + (j % 2) * 5}" width="8" height="3.5" rx="1.7" fill="${dot[(j + i) % 4]}" transform="rotate(${j * 47} ${x + step * (j + .5)} ${y + 38})"/>`;
    // Toppings sit on each ledge, and on the top layer as far in as the candles
    const inner = digits ? digits.length * 13 + 12 : 40, spots = [];
    for (let e = 12; e < w / 2 - (i < n - 1 ? wide(i + 1) / 2 - 4 : inner); e += 23) spots.push(e);
    if (!spots.length) spots.push(8);
    for (const e of spots.reverse()) for (const q of [x + e, x + w - e]) s += TOPPINGS[c.topping][1](q, y + 8 - (e > 12 ? 3 : 0));
    top = y + 4;
  }
  if (digits) [...digits].forEach((ch, i) => { const x = 130 + (i - (digits.length - 1) / 2) * 25; s += FLAME(x, top - 41) + `<text x="${x}" y="${top}" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="50" fill="${["#ff5f86", "#2f8fd0", "#3f9a5a"][i % 3]}" stroke="#fff" stroke-width="5" paint-order="stroke">${ch}</text>`; });
  else [-22, 0, 22].forEach((dx, i) => { s += `<rect x="${125 + dx}" y="${top - 34}" width="10" height="36" rx="2" fill="${["#5aa469", "#ff5f86", "#2f8fd0"][i]}"/>` + FLAME(130 + dx, top - 36); });
  const y0 = top - 74;
  return { box: `0 ${y0} ${W} ${H - y0}`, w: W, h: H - y0, body: s };
}

/* Character */
const SKINS = ["#ffe0cc", "#f3c39d", "#dfa274", "#b97a50", "#8a5636", "#5d3825"];
const EYES = { brown: ["Brown", "#7a4a2b"], dark: ["Dark brown", "#43281f"], hazel: ["Hazel", "#a07a35"], amber: ["Amber", "#d08a1e"], green: ["Green", "#3f9560"], blue: ["Blue", "#3f8fd6"], grey: ["Grey", "#7f8d9c"], violet: ["Violet", "#8a63cf"] };
const line = (d, c, w, extra = "") => path(d, "none", `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const shine = c => mix(c, "#ffffff", .22);
// Fringes shared by several hairstyles
const FRINGE = {
  crop: c => path("M45 74C40 28 120 28 115 74C110 58 98 53 82 56C66 60 52 58 45 74Z", c) + line("M60 50Q74 44 92 47", shine(c), 3.5),
  swept: c => path("M44 80C38 28 122 28 116 80C112 62 98 58 80 50C64 60 50 62 44 80Z", c) + line("M88 41Q102 45 108 57", shine(c), 3.5),
  parted: c => path("M43 82C34 26 126 26 117 82C115 70 109 66 104 60C96 64 86 56 80 44C74 56 64 64 56 60C51 66 45 70 43 82Z", c) + line("M70 43Q58 46 53 56M90 43Q102 46 107 56", shine(c), 3)
};
const cap = c => path("M44 74C38 28 122 28 116 74C108 50 96 46 80 46S52 50 44 74Z", c) + line("M60 48Q72 42 86 43", shine(c), 3);
const curls = (list, r) => c => list.map(([x, y]) => circ(x, y, r, c)).join("");
// Each hairstyle: name, what sits behind the head, what sits in front, and what falls over the shoulders
const HAIRS = {
  short: ["Short", null, FRINGE.crop],
  side: ["Side part", null, c => path("M45 76C38 26 122 22 116 76C113 64 109 58 103 54C84 62 66 58 58 46C56 58 48 62 45 76Z", c) + line("M66 41Q84 48 102 45", shine(c), 3.5)],
  quiff: ["Quiff", null, c => path("M45 74C42 50 48 40 56 36C58 16 100 12 112 28C120 38 118 56 115 74C111 60 104 54 96 52C82 56 66 54 58 52C51 56 48 62 45 74Z", c) + line("M66 34Q82 22 100 28M70 42Q84 34 100 38", shine(c), 3)],
  buzz: ["Buzz cut", null, c => `<g opacity=".8">${path("M45 70C42 30 118 30 115 70C110 54 98 48 80 48S50 54 45 70Z", c)}</g>`],
  bob: ["Bob", c => path("M42 70C34 20 126 20 118 70L122 108Q80 122 38 108Z", c), FRINGE.swept],
  wavybob: ["Short waves", c => path("M43 66C32 18 128 18 117 66Q130 78 121 90Q132 102 120 114Q108 122 98 112H62Q52 122 40 114Q28 102 39 90Q30 78 43 66Z", c), FRINGE.parted],
  long: ["Long", c => path("M42 70C34 20 126 20 118 70L126 140H34Z", c), FRINGE.swept],
  wavy: ["Long waves", c => path("M43 66C32 18 128 18 117 66Q131 80 121 94Q134 108 122 122Q132 136 120 150H40Q28 136 38 122Q26 108 39 94Q29 80 43 66Z", c), FRINGE.parted,
    c => { const l = "M45 74Q36 86 43 97Q30 110 39 122Q28 136 39 148Q46 160 56 154Q66 146 57 134Q64 122 53 110Q58 98 49 90Q51 82 45 74Z", s = "M42 101Q37 111 45 121Q37 134 47 146"; const half = path(l, c) + line(s, shine(c), 2.5); return half + `<g transform="translate(160 0) scale(-1 1)">${half}</g>`; }],
  curly: ["Curly", curls([[44, 62], [40, 82], [46, 102], [116, 62], [120, 82], [114, 102], [56, 44], [104, 44], [80, 36]], 17), c => FRINGE.crop(c) + curls([[56, 50], [70, 45], [85, 46], [100, 49]], 9)(c)],
  longcurls: ["Long curls", curls([[44, 60], [36, 80], [34, 102], [36, 124], [44, 142], [116, 60], [124, 80], [126, 102], [124, 124], [116, 142], [56, 42], [104, 42], [80, 34]], 18), c => FRINGE.crop(c) + curls([[54, 52], [68, 45], [84, 45], [100, 49]], 10)(c)],
  afro: ["Afro", c => circ(80, 62, 52, c), FRINGE.crop],
  puffs: ["Two puffs", c => circ(44, 34, 23, c) + circ(116, 34, 23, c), cap],
  bun: ["Bun", c => circ(80, 26, 17, c) + line("M71 22Q78 14 88 19", shine(c), 3), FRINGE.crop],
  spacebuns: ["Space buns", c => circ(52, 32, 15, c) + circ(108, 32, 15, c), FRINGE.parted],
  braids: ["Braids", (c, a) => [43, 117].map(x => [0, 1, 2, 3, 4, 5].map(i => oval(x + (i % 2 ? 3 : -3), 84 + i * 11, 9, 8, i === 5 ? a : c)).join("")).join(""), FRINGE.swept],
  locs: ["Locs", c => Array.from({ length: 9 }, (_, i) => `<rect x="${39 + i * 9.4}" y="50" width="8" height="${74 + (i % 3) * 9}" rx="4" fill="${c}"/>`).join(""), FRINGE.crop],
  ponytail: ["Ponytail", c => path("M104 34C150 20 146 92 122 116C132 80 118 62 100 50Z", c) + line("M122 42Q136 58 131 84", shine(c), 3), FRINGE.swept],
  pigtails: ["Pigtails", (c, a) => { const t = path("M46 66C14 56 12 104 30 122C32 106 48 96 50 80Z", c) + line("M33 76Q25 88 28 102", shine(c), 3) + circ(44, 72, 6, a); return t + `<g transform="translate(160 0) scale(-1 1)">${t}</g>`; }, FRINGE.parted],
  none: ["No hair", null, null]
};
const HAIRCOLORS = ["#2a1c1c", "#5d3a26", "#a5653a", "#e3b65c", "#c4473a", "#9a9aa5", "#f28ab5", "#5b84d6", "#7b2d2d", "#f3e3b8", "#eceaf0", "#8e5cc9", "#2f9c95"];
const HEADWEAR = { hat: "Party hat", crown: "Crown", beanie: "Beanie", cap: "Cap", sunhat: "Sun hat", bow: "Bow", flower: "Flower", band: "Headband", headphones: "Headphones" };
const EYEWEAR = { glasses: "Glasses", square: "Square glasses", shades: "Sunglasses", heartshades: "Heart glasses" };
const EXTRAS = { ...HEADWEAR, ...EYEWEAR, studs: "Studs", hoops: "Hoops", pearls: "Pearls", chain: "Heart necklace", muffler: "Neck scarf", bowtie: "Bow tie", lashes: "Lashes", freckles: "Freckles", bindi: "Bindi", beard: "Beard", moustache: "Moustache", aid: "Hearing aid", chair: "Wheelchair" };
const FULLHATS = ["hat", "crown", "beanie", "cap", "sunhat"];
const CLOTHES = { tee: "T-shirt", striped: "Striped tee", polo: "Polo", shirt: "Shirt", hoodie: "Hoodie", jumper: "Knit jumper", dungarees: "Dungarees", denim: "Denim jacket", leather: "Leather jacket", floral: "Floral dress", dress: "Party dress", sari: "Sari", suit: "Suit" };
const FACES = { happy: "Happy", laugh: "Laughing", wink: "Wink", hearts: "Heart eyes", cheeky: "Cheeky", wow: "Surprised", sleepy: "Sleepy" };
const HOLDS = { none: "Nothing", balloon: "Balloon", flowers: "Flowers", cupcake: "Cupcake", coffee: "Coffee", book: "Book", controller: "Game controller", guitar: "Guitar" };
const PETS = { none: "No pet", cat: "Cat", dog: "Dog", hamster: "Hamster", fish: "Fish" };
const FINS = { orange: ["Orange", "#ff8a3d"], gold: ["Gold", "#ffc933"], red: ["Red", "#e2405c"], blue: ["Blue", "#2f7fd0"], purple: ["Purple", "#a26be0"] };
const COATS = { white: ["White", "#fdf8f4"], cream: ["Cream", "#f0d5a8"], ginger: ["Ginger", "#f2a65a"], brown: ["Brown", "#a86f45"], grey: ["Grey", "#a9adba"], black: ["Black", "#4a434d"] };
const MARKS = { plain: "Plain", patches: "Patches", stripes: "Stripes", socks: "White socks" };
const PATCHES = { white: "#a86f45", cream: "#b9793f", ginger: "#fff3e0", brown: "#fff3e0", grey: "#ffffff", black: "#ffffff" };

const petEye = (x, y) => circ(x, y, 5.6, "#ffffff") + circ(x, y, 4.5, INK) + circ(x + 1.5, y - 1.5, 1.5, "#ffffff");
function petSvg(p) {
  if (p.pet === "fish") {
    const c = FINS[p.fin][1], d = mix(c, "#2a1626", .25);
    return circ(50, 64, 37, "#8fb9cf") + circ(50, 64, 35, "#eaf7fd") + path("M16.5 54Q34 48 50 54T83.5 54A35 35 0 1 1 16.5 54Z", "#a9dcf2") + path("M24 86Q50 74 76 86Q64 99 50 99Q36 99 24 86Z", "#f0cf8e") +
      path("M62 66L78 55Q74 66 78 78Z", d) + path("M42 56Q52 46 58 57Z", d) + oval(48, 66, 18, 12, c) + path("M50 66q8 1 7 8-8 0-7-8z", d) + petEye(39, 64) + circ(29, 50, 2.5, "#ffffff") + circ(25, 42, 1.8, "#ffffff") + oval(50, 29.5, 21, 3.5, "#ffffff", 'stroke="#8fb9cf" stroke-width="2"');
  }
  if (p.pet === "hamster") {
    const f = COATS[p.coat][1], edge = mix(f, INK, .28), st = `stroke="${edge}" stroke-width="2"`;
    return circ(27, 40, 10, f).replace("/>", ` ${st}/>`) + circ(73, 40, 10, f).replace("/>", ` ${st}/>`) + circ(27, 40, 5, "#f7b0bb") + circ(73, 40, 5, "#f7b0bb") + oval(50, 68, 34, 32, f, st) + path("M17.5 62Q20 37 50 36.5Q80 37 82.5 62Q66 44 50 60Q34 44 17.5 62Z", mix(f, "#a8703f", .45)) + oval(50, 82, 20, 16, mix(f, "#ffffff", .7)) + oval(34, 68, 11, 9, mix(f, "#ffffff", .7)) + oval(66, 68, 11, 9, mix(f, "#ffffff", .7)) +
      petEye(37, 56) + petEye(63, 56) + oval(50, 62, 4, 3, "#d9546c") + line("M45 67Q48 70 50 66Q52 70 55 67", INK, 2) + oval(43, 82, 5, 4, "#f7b0bb") + oval(57, 82, 5, 4, "#f7b0bb") + oval(38, 99, 8, 4, "#f7b0bb") + oval(62, 99, 8, 4, "#f7b0bb");
  }
  const cat = p.pet === "cat", f = COATS[p.coat][1], m = PATCHES[p.coat], edge = mix(f, INK, .28), ear = cat ? "#f7b0bb" : p.marks === "patches" ? m : mix(f, INK, .16), st = `stroke="${edge}" stroke-width="2" stroke-linejoin="round"`;
  let s = cat ? line("M72 94Q102 92 92 62", edge, 12) + line("M72 94Q102 92 92 62", f, 8.5) : line("M74 90Q90 84 90 68", edge, 12) + line("M74 90Q90 84 90 68", f, 8.5);
  s += path("M22 100C18 58 82 58 78 100Z", f, st);
  if (p.marks === "patches") s += path("M60 72Q78 76 77.5 98H62Q54 84 60 72Z", m);
  if (p.marks === "stripes") s += line("M25 82L35 85M24 91L34 93M75 82L65 85M76 91L66 93", edge, 3.5);
  s += oval(38, 98, 10, 6, p.marks === "socks" ? "#ffffff" : f, st) + oval(62, 98, 10, 6, p.marks === "socks" ? "#ffffff" : f, st);
  if (cat) s += path("M24 10L40 22H60L76 10L79 42Q75 67 50 67Q25 67 21 42Z", f, st) + path("M28 17L37 25L27 31ZM72 17L63 25L73 31Z", ear);
  else {
    if (p.ears === "pointy") s += path("M22 36Q12 12 22 -4Q38 2 44 20ZM78 36Q88 12 78 -4Q62 2 56 20Z", f, st) + path("M24 22Q20 10 24 4Q32 8 36 16ZM76 22Q80 10 76 4Q68 8 64 16Z", "#f7b0bb");
    s += circ(50, 38, 28.5, edge) + circ(50, 38, 27.5, f);
  }
  if (p.marks === "patches") s += cat ? path("M24 11L39 23Q48 34 38 46Q28 48 21.5 40Z", m) + path("M28 17L37 25L27 31Z", ear) : oval(38, 33, 13, 14, m);
  if (p.marks === "stripes") s += line("M50 21V29M42 22L44 29M58 22L56 29", edge, 3);
  if (!cat && p.ears !== "pointy") s += oval(23, 38, 9.5, 21, ear, st) + oval(77, 38, 9.5, 21, ear, st);
  if (p.collar !== "none") s += line(cat ? "M32 68Q50 76 68 68" : "M32 65Q50 75 68 65", p.collar, 6) + circ(50, cat ? 75 : 73, 4.5, "#ffd35c");
  if (!cat) s += oval(50, 51, 15, 11.5, mix(f, "#ffffff", .65));
  for (const x of [38, 62]) s += petEye(x, cat ? 42 : 35);
  s += cat ? path("M46 50h8l-4 5z", "#d9546c") + line("M44 58Q47 60 50 56Q53 60 56 58", INK, 2) + line("M14 48l14 3M14 58l14-2M86 48l-14 3M86 58l-14-2", mix(f, INK, .6), 1.8) : path("M46 55q4 12 8 0z", "#f07a8c") + oval(50, 47, 6, 4, INK) + line("M42 53Q46 57 50 53Q54 57 58 53", INK, 2);
  return s;
}

// What the character holds, with the hand that holds it
function heldSvg(k, sk, accent) {
  const hand = (x, y) => circ(x, y, 7.5, mix(sk, "#6b2a1a", .3)) + circ(x, y, 6.3, sk), at = (x, y, z, g) => `<g transform="translate(${x} ${y}) scale(${z})">${g}</g>`;
  if (k === "balloon") return line("M118 166Q130 110 140 40", "#ffffff", 2) + at(119, 6, .42, path("M50 4C88 4 86 54 50 74C14 54 12 4 50 4ZM42 82L50 70L58 82Z", accent) + line("M32 38q0-16 13-21", "#ffffff", 6)) + hand(118, 166);
  if (k === "flowers") return line("M112 166L104 138M112 166L116 132M112 166L128 140", "#4a9e5c", 3) + at(92, 122, .24, PIC.flowers[1]("#ff8fb0", "#ffd35c")) + at(105, 112, .24, PIC.flowers[1]("#ffffff", "#ffc933")) + at(117, 124, .24, PIC.flowers[1]("#b48cf0", "#ffd35c")) + path("M100 148L112 172L126 148Q113 156 100 148Z", "#fff3e0") + hand(112, 166);
  if (k === "cupcake") return path("M100 150H126L122 170H104Z", "#a86f45") + line("M107 152L109 168M113 152V168M119 152L117 168", "#ffe9c7", 1.8) + path("M97 151Q95 141 103 140Q104 131 113 130Q122 131 123 140Q131 141 129 151Q113 157 97 151Z", "#ff9dbb") + circ(113, 129, 4, "#e2405c") + hand(124, 168);
  if (k === "coffee") return line("M106 134q-4-5 0-9M114 134q-4-5 0-9", "#ffffff", 2.5) + path("M98 142H122L119 172H101Z", "#fff8ef", 'stroke="#c9b6a4" stroke-width="1.5"') + path("M99 150H121L119.5 163H100.5Z", accent) + `<rect x="96" y="138" width="28" height="6" rx="3" fill="#6b4a3a"/>` + hand(122, 160);
  if (k === "book") return path("M50 146Q66 140 80 148Q94 140 110 146V178Q94 172 80 180Q66 172 50 178Z", accent, `stroke="${mix(accent, "#2a1626", .35)}" stroke-width="2" stroke-linejoin="round"`) + line("M80 149V179", mix(accent, "#2a1626", .35), 2) + at(89, 153, .13, PIC.hearts[1]("#ffffff")) + line("M58 155L72 154M58 162L72 161", "#ffffff", 2.2) + hand(49, 166) + hand(111, 166);
  if (k === "controller") return path("M56 152Q80 145 104 152Q115 156 114 173Q110 182 101 173L96 168H64L59 173Q50 182 46 173Q45 156 56 152Z", "#f4f1fa", 'stroke="#8d8796" stroke-width="2"') + line("M62 156V164M58 160H66", INK, 3) + circ(94, 160, 2.6, "#4a9e5c") + circ(100, 156, 2.6, "#e2405c") + circ(100, 164, 2.6, "#2f7fd0") + circ(76, 161, 2, "#8d8796") + circ(84, 161, 2, "#8d8796") + hand(47, 170) + hand(113, 170);
  if (k === "guitar") return `<g transform="rotate(-28 80 158)">` + `<rect x="92" y="154" width="56" height="7" rx="2" fill="#6b4a3a"/><rect x="146" y="151" width="13" height="13" rx="3" fill="#3a2a26"/>` + circ(58, 158, 19, "#c4813f") + circ(82, 158, 15, "#c4813f") + circ(70, 158, 7, "#3a2a26") + `<rect x="47" y="151" width="4" height="14" rx="1.5" fill="#3a2a26"/>` + line("M50 156H148M50 159H148", "#fff3e0", 1) + "</g>" + hand(64, 172) + hand(122, 136);
  return "";
}

function personSvg(p, accent, label = "The birthday person's character") {
  const sk = SKINS[p.skin], hc = HAIRCOLORS[p.hairColor], has = x => p.extras.includes(x), hatOn = FULLHATS.some(has), hair = HAIRS[p.hair];
  const warm = mix(sk, "#6b2a1a", .3), dark = "#2b161d", flip = g => g + `<g transform="translate(160 0) scale(-1 1)">${g}</g>`;
  let s = "";
  if (has("chair")) s += `<rect x="28" y="112" width="104" height="72" rx="12" fill="#5b5f7a"/>` + line("M28 122H12M132 122H148", "#3a3a52", 7);
  if (hair[1]) s += hair[1](hc, accent);
  // Neck, body and clothes
  const o = p.outfit, pale = lum(o) > .7, soft = pale ? mix(o, accent, .3) : mix(o, "#ffffff", .5), deep = mix(o, "#2a1626", .35), cl = p.clothes, print = pale ? accent : "#ffffff", body = "M24 184C24 138 50 124 80 124S136 138 136 184Z", neck = path("M66 124q14 15 28 0z", sk);
  const jacket = cl === "denim" ? "#5b82b5" : "#38323f";
  s += path("M70 100h20v26H70z", sk) + path("M70 110h20v5Q80 124 70 116Z", warm) + path(body, o) + neck;
  if (cl === "tee") s += line("M65 125Q80 143 95 125", deep, 2.5) + `<g transform="translate(69 146) scale(.22)">${PIC.hearts[1](print)}</g>`;
  if (cl === "striped") s += [147, 160, 173].map((y, i) => line(`M${[38, 31, 28][i]} ${y}Q80 ${y + 7} ${[122, 129, 132][i]} ${y}`, print, 5)).join("") + line("M65 125Q80 143 95 125", deep, 2.5);
  if (cl === "polo") s += path("M64 123L80 141L70 150L56 128ZM96 123L80 141L90 150L104 128Z", soft) + line("M80 142V160", deep, 2.5) + circ(80, 149, 1.8, "#fff") + circ(80, 156, 1.8, "#fff");
  if (cl === "shirt") s += line("M80 140V184", deep, 2) + path("M64 122L80 140L68 149L54 128ZM96 122L80 140L92 149L106 128Z", soft, `stroke="${deep}" stroke-width="1.5" stroke-linejoin="round"`) + [151, 163, 175].map(y => circ(84, y, 2, deep)).join("") + path("M98 156h16v13q-8 5-16 0z", deep, 'opacity=".45"');
  if (cl === "hoodie") s += path("M52 126Q80 160 108 126L114 134Q80 176 46 134Z", deep) + line("M70 148v18M90 148v18", "#ffffff", 3);
  if (cl === "jumper") s += path("M62 120Q80 142 98 120L102 129Q80 153 58 129Z", soft) + [0, 1, 2, 3, 4, 5].map(i => path(`M${36 + i * 15} 160l7-8 7 8-7 8z`, print)).join("") + line("M32 174H128", soft, 4);
  if (cl === "dungarees") s += path(body, "#fff6ea") + [148, 160].map(y => line(`M38 ${y}H122`, mix(o, "#ffffff", .25), 4)).join("") + neck + path("M56 146H104V184H56Z", o) + line("M58 147L50 129M102 147L110 129", o, 8) + circ(59, 149, 4, "#ffd35c") + circ(101, 149, 4, "#ffd35c") + path("M69 158h22v10q-11 8-22 0z", deep, 'opacity=".5"');
  if (cl === "denim" || cl === "leather") {
    const j = jacket, seam = cl === "denim" ? "#f2cf8b" : "#8d8796";
    s += line("M65 125Q80 143 95 125", deep, 2.5) + flip(path("M24 184C24 142 42 129 62 125L68 184Z", j) + path("M62 122L70 150L52 142L50 129Z", mix(j, "#ffffff", .2)) + line("M67 156L69 183", seam, 2, 'stroke-dasharray="4 4"') + (cl === "denim" ? path("M38 158h16v11q-8 5-16 0z", mix(j, "#1d2c4a", .25)) + circ(46, 161, 1.8, seam) : line("M38 160L54 166", seam, 2.5)));
  }
  if (cl === "floral" || cl === "dress") s += path("M58 126Q80 158 102 126L96 124Q80 140 64 124Z", sk);
  if (cl === "floral") s += [[40, 158], [58, 150], [76, 162], [96, 152], [116, 162], [56, 174], [96, 176], [34, 176], [124, 178]].map(([x, y]) => `<g transform="translate(${x - 6} ${y - 6}) scale(.13)">${PIC.flowers[1](print, "#ffc933")}</g>`).join("");
  if (cl === "dress") s += [64, 71, 80, 89, 96].map((x, i) => circ(x, [130, 136, 139, 136, 130][i], 3, "#fff6d8")).join("") + [[44, 160], [64, 170], [98, 168], [118, 158]].map(([x, y]) => `<g transform="translate(${x - 5} ${y - 5}) scale(.1)">${PIC.stars[1](pale ? accent : "#fff6d8")}</g>`).join("");
  if (cl === "sari") s += path("M36 136Q48 126 64 124L136 172V184H92Z", soft) + line("M62 125L136 174", "#ffc933", 4);
  if (cl === "suit") s += path("M64 124L80 170L96 124Z", "#ffffff") + path("M64 124L80 172L56 146ZM96 124L80 172L104 146Z", deep) + (has("bowtie") ? "" : path("M76 132H84L86 158L80 166L74 158Z", accent));
  // Round the neck
  if (has("pearls")) s += [[63, 124], [67, 131], [73, 136], [80, 138], [87, 136], [93, 131], [97, 124]].map(([x, y]) => circ(x, y, 3.4, "#d9cdd6") + circ(x - .3, y - .3, 2.9, "#fffaf2")).join("");
  if (has("chain")) s += line("M65 122Q80 156 95 122", "#e0a526", 2) + `<g transform="translate(74 136) scale(.12)">${PIC.hearts[1]("#e2405c")}</g>`;
  if (has("bowtie")) s += path("M80 133L63 124V143ZM80 133L97 124V143Z", accent) + circ(80, 133, 4.5, mix(accent, "#2a1626", .3));
  if (has("muffler")) s += path("M88 130L108 134L104 172L88 170Z", mix(accent, "#2a1626", .18)) + line("M91 164L103 166", "#ffffff", 3) + path("M54 116Q80 134 106 116Q114 126 106 136Q80 150 54 136Q46 126 54 116Z", accent) + line("M62 128Q80 138 98 128", mix(accent, "#ffffff", .45), 3);
  if (has("chair")) for (const x of [21, 139]) s += `<circle cx="${x}" cy="164" r="17" fill="none" stroke="${INK}" stroke-width="6"/>` + circ(x, 164, 4, accent);
  if (has("headphones")) s += line("M44 78C40 24 120 24 116 78", INK, 7);
  // Head and face: the same shapes on every skin tone
  s += flip(circ(46, 80, 7, sk) + line("M44 78Q48 80 45 84", warm, 1.8)) + oval(80, 78, 34, 37, sk);
  if (has("beard")) s += path("M47 82Q48 118 80 120Q112 118 113 82Q106 98 92 94Q80 88 68 94Q54 98 47 82Z", hc);
  s += flip(oval(57.5, 89, 5.5, 4, "#ff5f7d", 'opacity=".42"'));
  const iris = EYES[p.eyes][1];
  const mood = p.face, closed = d => line(d, dark, 3), shut = { laugh: "M59 79Q66 70 73 79", sleepy: "M59 76Q66 83 73 76" }[mood], openEye = x => mood === "hearts" ? `<g transform="translate(${x - 9} 68) scale(.18)">${PIC.hearts[1]("#e8264f")}</g>` : oval(x, 77, 7, 7.5, "#ffffff", `stroke="${dark}" stroke-width="1.2" stroke-opacity=".35"`) + circ(x, 77.5, 5, iris) + circ(x, 77.5, 2.7, "#1c0d10") + circ(x + 1.8, 75.3, 1.6, "#ffffff"), lid = line("M59 74.5Q65.5 67.5 73 74", dark, 2.5) + (has("lashes") ? line("M59.5 74L55.5 71M62 71.3L59.5 67.3", dark, 2) : "");
  s += shut ? flip(closed(shut)) : openEye(66) + (mood === "wink" ? closed("M87 79Q94 70 101 79") : openEye(94)) + (mood === "hearts" ? "" : mood === "wink" ? lid : flip(lid));
  s += flip(`<g transform="translate(0 ${mood === "wow" ? -3 : 0})">` + line("M58 64.5Q65 60 72 63.5", mix(mix(hc, dark, .35), sk, .12), 3) + "</g>");
  s += line("M78 87Q81 90 84 86.5", warm, 2.4) + (mood === "wow" ? oval(80, 100, 5, 6.5, "#7d2338") + oval(80, 103.5, 3, 2, "#f0788c")
    : mood === "sleepy" ? oval(80, 99, 3.5, 3, "#7d2338") + line("M117 40h9l-9 10h9M130 22h7l-7 8h7", "#ffffff", 3)
    : path(mood === "laugh" ? "M66 93Q80 98 94 93Q92 110 80 110Q68 110 66 93Z" : "M69 95Q80 99 91 95Q89 107 80 107Q71 107 69 95Z", "#7d2338") + path("M71.5 96.3Q80 99 88.5 96.3L87.5 99.8Q80 102 72.5 99.8Z", "#ffffff") + (mood === "cheeky" ? path("M75 102Q80 100 86 102V108Q85 113 80.5 113Q76 113 75 108Z", "#f0788c") + line("M80.5 103V108", "#d0556d", 1.5) : oval(80, mood === "laugh" ? 106.5 : 104.8, 4, 1.8, "#f0788c")));
  if (has("moustache")) s += path("M80 91Q73 86 65 92Q60 95 57 91Q60 101 70 98Q77 97 80 94Q83 97 90 98Q100 101 103 91Q100 95 95 92Q87 86 80 91Z", hc);
  if (has("freckles")) s += [[60, 86], [65, 89.5], [56, 92], [100, 86], [95, 89.5], [104, 92]].map(([x, y]) => circ(x, y, 1.4, mix(sk, "#4d1f10", .5))).join("");
  if (hair[2]) s += hair[2](hc, accent);
  if (hair[3]) s += hair[3](hc, accent);
  if (has("bindi")) s += circ(80, 65, 3, "#e0234e");
  if (has("aid")) s += line("M47 69q-11 2-9 15", "#4a63d8", 6) + circ(45, 85, 4, "#9fb0ff");
  if (has("studs")) s += flip(circ(45, 89, 3.2, "#ffd35c") + circ(44, 88, 1, "#ffffff"));
  if (has("hoops")) s += flip(`<circle cx="44" cy="95" r="7" fill="none" stroke="#e0a526" stroke-width="2.8"/>`);
  if (has("headphones")) s += flip(`<rect x="36" y="66" width="14" height="27" rx="7" fill="${accent}"/>`);
  const frame = (d, fill, c = INK) => `<g fill="${fill}" stroke="${c}" stroke-width="3" stroke-linejoin="round">${d}</g>`;
  if (has("glasses")) s += frame(`<circle cx="65.5" cy="78" r="12"/><circle cx="94.5" cy="78" r="12"/><path d="M77.5 77h5" fill="none"/>`, "#ffffff2e");
  if (has("square")) s += frame(`<rect x="53" y="68" width="24" height="20" rx="5"/><rect x="83" y="68" width="24" height="20" rx="5"/><path d="M77 75h6" fill="none"/>`, "#ffffff2e");
  if (has("shades")) s += frame(`<path d="M52 69H77V78Q75 90 64 90Q53 89 52 69ZM108 69H83V78Q85 90 96 90Q107 89 108 69Z"/><path d="M77 72h6" fill="none"/>`, "#2c2335") + line("M58 74L63 73M88 74L93 73", "#ffffff88", 2.5);
  if (has("heartshades")) s += flip(`<g transform="translate(49 62) scale(.33)">${PIC.hearts[1]("#ff4f7b")}</g>`) + line("M77 74h6", "#d92f5b", 3) + line("M58 73L61 71M87 73L90 71", "#ffffffaa", 2.5);
  if (has("band")) s += path("M44 63C46 26 114 26 116 63L110 57C104 36 56 36 50 57Z", accent) + line("M62 43Q72 38 84 38", mix(accent, "#ffffff", .5), 2.5);
  if (has("beanie")) s += path("M43 56C38 8 122 8 117 56Z", accent) + `<rect x="39" y="45" width="82" height="15" rx="7.5" fill="${mix(accent, "#2a1626", .22)}"/>` + line("M55 48V56M68 48V57M80 48V57M92 48V57M105 48V56", mix(accent, "#ffffff", .3), 2) + circ(80, 13, 9, "#ffffff");
  if (has("cap")) s += path("M43 58C38 12 122 12 117 58Q80 46 43 58Z", accent) + path("M46 56Q80 40 114 56Q138 60 134 67Q110 58 80 57Q58 57 46 62Z", mix(accent, "#2a1626", .25)) + circ(80, 22, 3.5, "#ffffff");
  if (has("sunhat")) s += path("M50 48C48 6 112 6 110 48Z", "#f0cf8e") + oval(80, 50, 60, 11, "#e3bb70") + oval(80, 47.5, 52, 7, "#f0cf8e") + path("M50 38Q80 48 110 38L110 47Q80 56 50 47Z", accent);
  if (has("hat")) s += path("M80 -6L103 44Q80 34 57 44Z", accent) + circ(74, 26, 4, "#fff") + circ(87, 32, 4, "#fff") + circ(80, -6, 7, "#ffd35c");
  if (has("crown")) s += path("M54 44L50 14L66 28L80 8L94 28L110 14L106 44Q80 34 54 44Z", "#ffc933") + circ(80, 29, 4, "#e2405c");
  if (has("bow")) s += `<g transform="translate(${hatOn ? "106 58" : "102 42"}) rotate(18)">` + path("M0 0L-17 -11Q-20 0 -17 11ZM0 0L17 -11Q20 0 17 11Z", accent, `stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"`) + circ(0, 0, 5, mix(accent, "#2a1626", .25)) + "</g>";
  if (has("flower")) s += `<g transform="translate(${hatOn ? "100 48" : "98 34"}) scale(.32)">${PIC.flowers[1]("#ff8fb0", "#ffd35c")}</g>`;
  if (p.hold && p.hold !== "none") s += heldSvg(p.hold, sk, accent);
  const chair = has("chair") ? 18 : 0, one = p.pet && p.pet !== "none", two = p.pet2 && p.pet2.pet !== "none", left = two ? -56 - chair : 0, right = one ? 212 + chair : 160;
  if (one) s += `<g transform="translate(${140 + chair} 112) scale(.7)">${petSvg(p)}</g>`;
  if (two) s += `<g transform="translate(${20 - chair} 112) scale(-.7 .7)">${petSvg(p.pet2)}</g>`;
  return `<svg viewBox="${left} -16 ${right - left} 200" role="img" aria-label="${label}">${s}</svg>`;
}

/* Doodles are saved as drawing steps, which also lets them replay */
const STAMPS = { heart: "M50 90L14 52C-6 28 22 2 50 30C78 2 106 28 86 52Z", star: "M50 4L62 37L97 38L69 59L79 93L50 73L21 93L31 59L3 38L38 37Z", balloon: "M50 72C42 82 58 88 50 98M50 4C82 4 80 50 50 70C20 50 18 4 50 4ZM43 77L50 67L57 77Z", cake: "M10 54H90V92H10ZM24 34H76V54H24ZM46 16H54V34H46ZM50 2L55 11L50 16L45 11Z", gift: "M14 44H86V94H14ZM8 28H92V44H8ZM43 28H57V94H43ZM50 28L24 8L20 26ZM50 28L76 8L80 26Z" };
const PENS = ["#3a2233", "#e2405c", "#ff9a3d", "#ffc933", "#4a9e5c", "#2f7fd0", "#a26be0", "#ffffff"];
function drawStep(g, s, t = 1) {
  g.save(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = g.fillStyle = PENS[s.c];
  if (s.p) { g.lineWidth = s.w; g.beginPath(); g.moveTo(s.p[0], s.p[1]); g.lineTo(s.p[0], s.p[1]); for (let i = 1; i < Math.ceil(s.p.length / 2 * t); i++) g.lineTo(s.p[i * 2], s.p[i * 2 + 1]); g.stroke(); }
  else { const k = Math.max(.01, s.r / 50 * t), q = new Path2D(STAMPS[s.k]); g.translate(s.x, s.y); g.scale(k, k); g.translate(-50, -50); g.fill(q); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(q); }
  g.restore();
}
function paintDoodle(cv, steps) { const g = cv.getContext("2d"); g.clearRect(0, 0, 640, 440); steps.forEach(s => drawStep(g, s)); }
const replays = new WeakMap();
function replay(cv, steps) {
  cancelAnimationFrame(replays.get(cv));
  const g = cv.getContext("2d"), cost = steps.map(s => s.p ? 90 + s.p.length * 7 : 260), total = cost.reduce((a, b) => a + b, 0), speed = Math.max(1, total / 4500); let start;
  const tick = now => { start ??= now; let left = (now - start) * speed; g.clearRect(0, 0, 640, 440); for (let i = 0; i < steps.length && left > 0; i++) { drawStep(g, steps[i], Math.min(1, left / cost[i])); left -= cost[i]; } if ((now - start) * speed < total) replays.set(cv, requestAnimationFrame(tick)); else paintDoodle(cv, steps); };
  replays.set(cv, requestAnimationFrame(tick));
}
