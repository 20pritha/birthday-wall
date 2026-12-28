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
  const rows = Array.from({ length: n }, (_, i) => Math.floor(wide(i) / 32)), queue = treats.map((t, i) => [t, i]).slice(-rows.reduce((a, b) => a + b, 0));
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
    // The clear box makes each treat easier to point at or tap
    here.forEach(([t, at], j) => { const tx = 130 + (j - (here.length - 1) / 2) * 30; if (TREATS[t]) s += `<g data-treat="${at}"><rect x="${tx - 15}" y="${y + th - 34}" width="30" height="36" fill="#fff" fill-opacity="0"/>${TREATS[t][1](tx, y + th - 3)}</g>`; });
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
  fade: ["Fade", null, c => `<g opacity=".45">${path("M47.5 70C47 32 113 32 112.5 70C109 56 97 50 80 50S51 56 47.5 70Z", c)}</g>` + path("M51 57C45 27 62 25 82 26C105 27 115 36 109 57C101 50 92 49 80 49S59 50 51 57Z", c) + line("M64 37Q78 31 95 35", shine(c), 3)],
  slick: ["Slicked back", null, c => path("M45 72C40 30 60 21 84 22C108 23 120 42 115 72C112 58 106 50 98 46C84 42 68 43 60 48C52 53 48 60 45 72Z", c) + line("M62 42Q72 29 90 28M76 40Q86 32 100 34M91 41Q99 38 106 42", shine(c), 2.5)],
  shortcurls: ["Short curls", null, curls([[48, 61], [51, 50], [60, 42], [71, 37], [84, 36], [96, 39], [106, 46], [112, 58], [62, 50], [74, 46], [87, 46], [99, 51]], 9)],
  manbun: ["Top knot", c => circ(80, 31, 12, c) + line("M74 26Q79 22 86 25", shine(c), 2.5), cap],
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
const EXTRAS = { ...HEADWEAR, ...EYEWEAR, studs: "Studs", hoops: "Hoops", pearls: "Pearls", chain: "Heart necklace", muffler: "Neck scarf", bowtie: "Bow tie", lashes: "Lashes", freckles: "Freckles", bindi: "Bindi", aid: "Hearing aid", chair: "Wheelchair" };
const HAIRLENGTHS = { Short: ["short", "side", "quiff", "buzz", "fade", "slick", "shortcurls", "none"], Medium: ["bob", "wavybob", "curly", "afro", "puffs", "bun", "manbun", "spacebuns"], Long: ["long", "wavy", "longcurls", "braids", "locs", "ponytail", "pigtails"] };
const BROWS = { thin: ["Thin", 2], medium: ["Medium", 3], thick: ["Thick", 4.5] };
const BLUSH = { none: ["No blush", 0], light: ["Light", .42], rosy: ["Rosy", .62] };
const BEARDS = { none: "None", stubble: "Stubble", moustache: "Moustache", goatee: "Goatee", beard: "Beard" };
const LIPS = { none: ["None"], pink: ["Pink", "#ec6a92"], red: ["Red", "#d3203f"], berry: ["Berry", "#9c2457"], coral: ["Coral", "#f2745c"], nude: ["Nude", "#b5695c"] };
const FULLHATS = ["hat", "crown", "beanie", "cap", "sunhat"];
const CLOTHES = { tee: "T-shirt", striped: "Striped tee", polo: "Polo", shirt: "Shirt", hoodie: "Hoodie", jumper: "Knit jumper", dungarees: "Dungarees", denim: "Denim jacket", leather: "Leather jacket", floral: "Floral dress", dress: "Party dress", sari: "Sari", suit: "Suit" };
const FACES = { happy: "Happy", laugh: "Laughing", wink: "Wink", hearts: "Heart eyes", cheeky: "Cheeky", wow: "Surprised", sleepy: "Sleepy" };
const HOLDS = { none: "Nothing", balloon: "Balloons", flowers: "Flowers", cupcake: "Cupcake", coffee: "Coffee", book: "Book", slice: "Cake slice", icecream: "Ice cream", boba: "Bubble tea", sign: "Birthday sign", teddy: "Teddy bear", sparkler: "Sparkler", trophy: "Trophy", camera: "Camera", mic: "Microphone", paint: "Paint palette", controller: "Game controller", guitar: "Guitar", football: "Football", cricket: "Cricket bat" };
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

/* Clothes */
const BODY = "M20 200C20 160 30 138 56 129Q68 124 80 124Q92 124 104 129C130 138 140 160 140 200Z", ARM = "M20 200C20 160 30 138 52 130Q41 152 43 200Z", both = g => g + `<g transform="translate(160 0) scale(-1 1)">${g}</g>`;
const EDGE = [[129, 56], [135, 44], [143, 34], [153, 28.3], [164, 24.5], [173, 22], [186, 20.6], [200, 20]];
const edgeAt = y => { const i = Math.max(1, EDGE.findIndex(e => e[0] >= y)), [a, b] = EDGE[i - 1], [c, d] = EDGE[i]; return b + (d - b) * (y - a) / (c - a); };
const band = (y, c, w, extra = "") => { const x = edgeAt(y) + .6; return path(`M${x} ${y}Q80 ${y + 6} ${160 - x} ${y}`, "none", `stroke="${c}" stroke-width="${w}" ${extra}`); };
const pic = (k, x, y, z, ...c) => `<g transform="translate(${x - 50 * z} ${y - 50 * z}) scale(${z})">${PIC[k][1](...c)}</g>`;
const BARE = ["tee", "polo", "floral", "dress", "sari"]; // these leave the forearms bare
const JACKET = { denim: "#5f88bd", leather: "#3b3542" };
const sleeveOf = p => JACKET[p.clothes] || (p.clothes === "dungarees" ? "#fff6ea" : p.outfit);
function clothesSvg(p, sk, accent) {
  const o = p.outfit, k = p.clothes, pale = lum(o) > .7, soft = pale ? mix(o, accent, .32) : mix(o, "#ffffff", .5), deep = mix(o, "#2a1626", .35), print = pale ? accent : "#ffffff", main = sleeveOf(p), dark = mix(main, "#2a1626", .4);
  const neck = path("M65 122Q80 143 95 122Z", sk), shade = both(path(ARM, dark, 'opacity=".16"') + line("M43 162Q41 182 43 200", dark, 2, 'opacity=".55"')) + line("M52 190Q58 184 62 176M108 190Q102 184 98 176", dark, 1.8, 'opacity=".25"');
  const bare = hem => both(path("M21.5 172Q32 178 43 173.5L43 200H20Z", sk) + path("M21.7 173Q32 179 42.5 174", "none", `stroke="${hem}" stroke-width="5"`)), seam = `stroke="${deep}" stroke-width="1.5" stroke-linejoin="round"`;
  let s = path(BODY, main);
  if (k === "tee") s += shade + pic("hearts", 80, 169, .4, print) + both(circ(73, 166, 2.2, pale ? "#fff" : deep)) + line("M75 172Q80 177 85 172", pale ? "#fff" : deep, 2) + both(line("M58 157L55 153M52 165L47 164", print, 2.2)) + bare(soft) + neck + line("M64 123.5Q80 146 96 123.5", soft, 5) + line("M61 126Q80 151 99 126", deep, 1.2, 'opacity=".5"');
  if (k === "striped") s += [147, 158, 169, 180, 191].map(y => band(y, print, 5)).join("") + shade + neck + line("M64 123.5Q80 146 96 123.5", soft, 5) + pic("hearts", 98, 152, .11, accent === o ? "#ffd35c" : accent);
  if (k === "polo") s += path("M43.5 160Q80 167 116.5 160V178Q80 185 43.5 178Z", soft) + line("M44 160Q80 167 116 160M44 178Q80 185 116 178", "#ffffff", 2.5) + shade + bare(soft) + neck + path("M74 138H86V163Q80 165 74 163Z", mix(o, "#ffffff", .16), seam) + [146, 155].map(y => circ(80, y, 1.9, "#ffffff")).join("") + both(path("M63 121L80 142L68 151L52 129Q57 124 63 121Z", soft, seam)) + pic("stars", 100, 152, .1, "#ffd35c");
  if (k === "shirt") s += [148, 166, 184].map(y => band(y, soft, 8, 'opacity=".75"') + band(y + 7, deep, 1.5, 'opacity=".6"')).join("") + [52, 66, 94, 108].map(x => line(`M${x} ${x === 52 || x === 108 ? 134 : 146}V200`, x % 4 ? "#ffffff" : deep, 5, 'opacity=".3"')).join("") + shade + path("M75.5 140H84.5V200H75.5Z", mix(o, "#ffffff", .2), seam) + [152, 167, 182, 195].map(y => circ(80, y, 2, "#ffffff") + circ(80, y, .8, deep)).join("") + path("M92 157H109V172L100.5 176L92 172Z", mix(o, "#ffffff", .2), seam) + line("M92 161H109", deep, 1.2) + neck + both(path("M63 120L80 141L66 152L51 129Q57 123 63 120Z", mix(o, "#ffffff", .28), seam));
  if (k === "hoodie") s += shade + both(line("M27 162Q35 166 41 165", soft, 5) + line("M24 171Q33 175 42 174", soft, 5)) + path("M56 200L62 177Q80 181 98 177L104 200Z", mix(o, "#2a1626", .12), seam) + line("M62 178Q59 189 53 194M98 178Q101 189 107 194", deep, 1.8) + path("M47 133Q48 113 62 113Q80 134 98 113Q112 113 113 133Q100 157 80 157Q60 157 47 133Z", mix(o, "#ffffff", .14), seam) + path("M57 122Q80 154 103 122Q97 143 80 145Q63 143 57 122Z", deep) + path("M66 121Q80 139 94 121Z", sk) + both(line("M70 150Q68 160 70 170", "#ffffff", 3) + line("M70 170V174", "#ffd35c", 3.5)) + pic("stars", 98, 163, .13, "#ffd35c");
  if (k === "jumper") s += band(150, soft, 3) + band(173, soft, 3) + Array.from({ length: 9 }, (_, i) => path(`M${36 + i * 11 - 4.5} ${162 + 5 - Math.abs(i - 4) * 1.1}l4.5-6 4.5 6-4.5 6z`, i % 2 ? "#ffd35c" : print)).join("") + [180.5, 187].map((y, r) => Array.from({ length: 12 }, (_, i) => circ(25 + i * 10 + r * 0, y + 4 - Math.abs(i - 5.5) * .7, 1.5, r ? soft : print)).join("")).join("") + shade + Array.from({ length: 19 }, (_, i) => line(`M${26 + i * 6} 195V200`, deep, 1.8, 'opacity=".5"')).join("") + path("M61 116Q80 128 99 116L102 131Q80 150 58 131Z", soft, seam) + [66, 73, 80, 87, 94].map(x => line(`M${x} ${124 - Math.abs(x - 80) * .16}L${x + (x - 80) * .1} ${139 - Math.abs(x - 80) * .3}`, deep, 1.3, 'opacity=".45"')).join("");
  if (k === "dungarees") s += [150, 161, 172].map(y => band(y, pale ? soft : mix(o, "#ffffff", .25), 4)).join("") + shade + neck + line("M65 124Q80 145 95 124", mix(o, "#ffffff", .25), 3.5) + path("M55 153Q80 158 105 153L107 182H118V200H42V182H53Z", o, seam) + both(line("M58 154L51 131", o, 9) + line("M55 152L49 132", mix(o, "#ffffff", .35), 1.2, 'stroke-dasharray="3 3"')) + both(circ(59.5, 157, 4, "#ffd35c") + circ(59.5, 157, 1.6, "#c99117")) + path("M67 164H93V179Q80 187 67 179Z", mix(o, "#ffffff", .14), seam) + line("M67 168.5H93", mix(o, "#ffffff", .5), 1.2, 'stroke-dasharray="3 3"') + pic("flowers", 86, 162, .13, "#ffffff", "#ffd35c") + line("M55 190H105", mix(o, "#ffffff", .35), 1.2, 'stroke-dasharray="3 3"');
  if (k === "denim" || k === "leather") {
    const j = main, hi = mix(j, "#ffffff", .22), lo = mix(j, "#15131f", .38), st = `stroke="${lo}" stroke-width="1.5" stroke-linejoin="round"`, stitch = (d, c = "#f5cf86") => line(d, c, 1.4, 'stroke-dasharray="3.5 2.5"');
    s += path("M62 126H98L100 200H60Z", o) + [150, 161, 172, 183, 194].map(y => line(`M61 ${y}H99`, soft, 3.5, 'opacity=".8"')).join("") + neck + line("M65 124Q80 145 95 124", soft, 3.5);
    if (k === "denim") s += both(path("M62 125Q50 130 50 140L63 200H43Q41 180 43 162L44 134Q52 128 62 125Z", j) + path("M61 126L66 200H58Z", hi, st) + stitch("M45 152H62M59 150L61.5 199M46 157L49 199") + path("M46 158H59.5V163L53 168L46 163Z", hi, st) + circ(53, 164, 1.5, "#f5cf86") + line("M25 182Q33 186 42 184", lo, 1.5) + stitch("M25 186Q33 190 42 188") + [160, 174, 188].map(y => circ(62.5, y, 1.9, "#e9ddc8")).join("")) + shade +
      both([[63, 121, 6], [58, 126, 7], [55, 133, 7], [57, 140, 7], [62, 146, 6]].map(([x, y, r]) => circ(x, y, r, "#e5d3b5")).join("") + [[63, 120, 5], [58, 125, 6], [55, 132, 6], [57, 139, 6], [62, 145, 5]].map(([x, y, r]) => circ(x, y, r, "#fff4df")).join("")) + pic("hearts", 105, 176, .11, "#ff5f86") + pic("stars", 113, 180, .1, "#ffd35c");
    else s += both(path("M62 125Q50 130 44 134L43 200H64Z", j) + line("M31 146Q26 160 25 178", hi, 3, 'opacity=".7"') + line("M25 184Q33 188 42 186M25 189Q33 193 42 191", lo, 2)) + shade + path("M98 125L106 150L84 200H104L117 200L116 134Z", j) + line("M104 150L85 199", "#d9d6e2", 2.8, 'stroke-dasharray="2 1.2"') + both(path("M62 119L70 151L55 163L50 150L56 147L45 136Q52 125 62 119Z", hi, st) + circ(54, 137, 1.3, "#e8e6f0") + circ(58, 131, 1.3, "#e8e6f0") + circ(57, 156, 1.3, "#e8e6f0")) + line("M46 178L58 172M101 177L112 172", "#d9d6e2", 2.2) + path("M43 190H117V197H43Z", lo) + `<rect x="73" y="188" width="13" height="11" rx="2" fill="none" stroke="#d9d6e2" stroke-width="2.2"/>`;
  }
  if (k === "floral" || k === "dress" || k === "sari") s = path(BODY, sk) + both(path(ARM, mix(sk, "#6b2a1a", .5), 'opacity=".13"') + line("M43 164Q41 184 43 200", mix(sk, "#6b2a1a", .4), 1.8));
  if (k === "floral") {
    const bloom = [["#ff8fb0", "#ffd35c"], ["#ffffff", "#ffb02e"], ["#ffd35c", "#e2405c"], ["#b9a4f5", "#ffffff"]];
    s += path("M51 146Q66 137 80 152Q94 137 109 146L113 180L120 200H40L47 180Z", o, seam) + [[58, 156, .15], [74, 163, .13], [91, 158, .16], [104, 168, .14], [60, 172, .14], [84, 175, .12], [56, 194, .16], [76, 195, .14], [97, 194, .16], [113, 197, .11]].map(([x, y, z], i) => path(`M${x} ${y}q9-1 11 6q-9 1-11-6z`, "#4f9a5c") + pic("flowers", x, y, z, ...(o === bloom[i % 4][0] ? bloom[(i + 1) % 4] : bloom[i % 4]))).join("") + path("M47.5 179Q80 187 112.5 179L114 186Q80 194 46 186Z", soft, seam) + path("M80 186L70 180V192ZM80 186L90 180V192Z", soft, seam) + circ(80, 186, 2.8, deep) +
      both(path("M50 130Q61 136 56 147Q46 163 30 162Q22 160 27 150Q35 134 50 130Z", o, seam) + line("M46 136Q38 146 35 158M51 139Q46 150 43 159", deep, 1.3, 'opacity=".5"') + path("M29 158Q40 164 52 153", "none", `stroke="${soft}" stroke-width="4.5" stroke-linecap="round"`) + pic("flowers", 42, 148, .11, "#ffffff", "#ffd35c"));
  }
  if (k === "dress") {
    const gold = "#f3c14b", puff = pale ? soft : mix(o, "#ffffff", .2), glit = [soft, "#ffffff", pale ? accent : "#ffe9a8"];
    s += path("M50 150Q65 138 80 153Q95 138 110 150L112 181L121 200H39L48 181Z", o, seam) + [157, 164, 171, 178].map((y, r) => Array.from({ length: 9 - r % 2 }, (_, i) => circ(54 + i * 6.5 + r % 2 * 3.250, y, i % 4 === r % 4 ? 1.9 : 1.2, glit[(i + r) % 3])).join("")).join("") + path("M47.5 180Q80 187 112.5 180L113.5 186Q80 193 46.5 186Z", gold) + circ(80, 187, 4, "#fff6d8") + circ(80, 187, 2.4, accent) + [[52, 196], [66, 194], [95, 194], [109, 196]].map(([x, y]) => pic("stars", x, y, .09, glit[2])).join("") + line("M60 189L55 200M100 189L105 200M80 192V200", deep, 1.5, 'opacity=".4"') +
      both(path("M22 160Q18 149 30 145Q36 138 46 142Q55 140 58 149Q52 154 47 157Q43 165 35 163Q27 168 22 160Z", puff, seam) + path("M27 157Q26 150 35 149Q43 145 51 149Q42 153 38 157Q32 161 27 157Z", mix(puff, "#ffffff", .35), 'opacity=".7"') + pic("stars", 34, 155, .06, "#ffffff"));
  }
  if (k === "sari") s += path("M49 143Q64 146 80 141Q96 146 111 143L113 200H47Z", deep, seam) + both(path("M50 131Q40 137 31 149L28 166Q36 171 44 167L50 146Z", deep, seam) + line("M28 164Q36 169 44 165", "#ffd35c", 3)) + path("M53 129L66 126Q96 158 122 178L133 200H47V183Q72 176 53 129Z", o, seam) + line("M65 127Q95 159 121 178L132 199", "#ffc933", 5) + line("M65 127Q95 159 121 178L132 199", "#c9821b", 1.2, 'stroke-dasharray="2 3"') + line("M58 133Q82 172 100 199M54 134Q74 174 76 199", deep, 1.5, 'opacity=".4"') + [[70, 150], [78, 166], [92, 172], [66, 186], [88, 190], [108, 188]].map(([x, y]) => pic("flowers", x, y, .07, pale ? accent : "#ffe9a8", "#ffc933")).join("");
  if (k === "suit") s += shade + path("M62 122L80 178L98 122Z", "#ffffff") + neck + both(path("M64 121L80 141L70 148L60 128Z", "#ffffff", 'stroke="#c9c2cf" stroke-width="1.2" stroke-linejoin="round"')) + (p.extras.includes("bowtie") ? "" : path("M75 140H85L83 148H77Z", accent, `stroke="${mix(accent, "#2a1626", .35)}" stroke-width="1"`) + path("M77 148H83L87 170L80 178L73 170Z", accent) + line("M76 158L84 154M75 166L86 161", "#ffffff", 1.8, 'opacity=".6"')) + both(path("M61 122L80 180L77 188L52 160L58 154L49 148Q50 134 61 122Z", mix(o, "#ffffff", .13), seam)) + line("M80 182V200", deep, 1.8) + circ(84, 189, 2.2, deep) + path("M95 161L98 154L101 159L105 153L107 160Z", "#ffffff") + line("M94 161H109", deep, 2.2) + both(line("M50 184H62", deep, 2));
  if (k === "tee" || k === "polo" || k === "striped" || k === "hoodie") s += line("M35 146Q31 151 29.5 157", "#ffffff", 2.5, 'opacity=".28"');
  return s;
}

// What the character holds, with the arm and hand that hold it
function heldSvg(k, sk, accent, sleeve, friend) {
  const rim = mix(sk, "#6b2a1a", .35), hand = (x, y) => circ(x, y, 7.5, rim) + circ(x, y, 6.3, sk), at = (x, y, z, g) => `<g transform="translate(${x} ${y}) scale(${z})">${g}</g>`;
  const arm = (x, y) => { const d = `M${x > 80 ? 133 : 27} 196Q${x > 80 ? x + 13 : x - 13} ${y + 18} ${x} ${y}`; return line(d, mix(sleeve, "#2a1626", .4), 15.5) + line(d, sleeve, 13); };
  if (k === "balloon") {
    const one = (x, y, c, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` + path("M-4 25L0 18L4 25Z", mix(c, "#2a1626", .2)) + path("M0 -20C19 -20 18 6 0 20C-18 6 -19 -20 0 -20Z", c) + path("M9 -13C15 -5 12 6 0 20C14 6 17 -8 9 -13Z", mix(c, "#2a1626", .18), 'opacity=".6"') + line("M-9 -4Q-10 -13 -3 -15", "#ffffff", 3.2, 'opacity=".85"') + "</g>";
    return line("M126 170Q140 120 137 44M126 170Q150 118 161 32M126 170Q152 130 171 66", "#8b7284", 1.6) + arm(126, 170) + one(161, 8, "#ffc933", 6) + one(136, 20, "#ff6f94", -9) + one(172, 41, "#58aee6", 13) + path("M126 160l-7-5v9zM126 160l7-5v9z", "#ff6f94") + hand(126, 170);
  }
  if (k === "flowers") return arm(112, 168) + line("M112 166L104 138M112 166L116 132M112 166L128 140", "#4a9e5c", 3) + at(92, 122, .24, PIC.flowers[1]("#ff8fb0", "#ffd35c")) + at(105, 112, .24, PIC.flowers[1]("#ffffff", "#ffc933")) + at(117, 124, .24, PIC.flowers[1]("#b48cf0", "#ffd35c")) + path("M100 148L112 176L126 148Q113 156 100 148Z", "#fff3e0", 'stroke="#d9c3a6" stroke-width="1.2"') + hand(112, 168);
  if (k === "cupcake") return arm(124, 172) + path("M100 150H126L122 171H104Z", "#a86f45") + line("M107 152L109 169M113 152V169M119 152L117 169", "#ffe9c7", 1.8) + path("M97 151Q95 141 103 140Q104 131 113 130Q122 131 123 140Q131 141 129 151Q113 157 97 151Z", "#ff9dbb", 'stroke="#d9728f" stroke-width="1.2"') + circ(113, 129, 4, "#e2405c") + hand(123, 172);
  if (k === "coffee") return arm(122, 165) + line("M106 134q-4-5 0-9M114 134q-4-5 0-9", "#ffffff", 2.5) + path("M98 142H122L119 174H101Z", "#fff8ef", 'stroke="#c9b6a4" stroke-width="1.5"') + path("M99 150H121L119.5 165H100.5Z", accent) + pic("hearts", 110, 157.5, .08, "#ffffff") + `<rect x="96" y="138" width="28" height="6" rx="3" fill="#6b4a3a"/>` + hand(122, 164);
  if (k === "book") {
    const cover = mix(accent, "#2a1626", .12);
    return arm(46, 172) + arm(114, 172) + path("M41 149Q61 141 80 151Q99 141 119 149V189Q99 181 80 191Q61 181 41 189Z", cover, `stroke="${mix(accent, "#2a1626", .45)}" stroke-width="2" stroke-linejoin="round"`) + path("M45 147Q63 140 80 150Q97 140 115 147V184Q97 177 80 187Q63 177 45 184Z", "#e6d6bd") + path("M46 145Q63 138 80 148V185Q63 175 46 182Z", "#fffaf0") + path("M114 145Q97 138 80 148V185Q97 175 114 182Z", "#fff4e2") + path("M80 148V185Q74 180 70 179V145Q76 146 80 148Z", "#d9c3a6", 'opacity=".4"') +
      line("M52 151Q63 148 73 152M52 158Q63 155 73 159M52 165Q63 162 73 166M52 172Q60 169 66 171", "#b9a68f", 1.8) + pic("hearts", 98, 157, .17, accent) + line("M88 171Q98 167 108 169", "#b9a68f", 1.8) + path("M85 147L90 145V163L87.5 160L85 164Z", "#ffc933") + hand(45, 172) + hand(115, 172);
  }
  if (k === "controller") return arm(47, 174) + arm(113, 174) + path("M56 154Q80 147 104 154Q115 158 114 175Q110 184 101 175L96 170H64L59 175Q50 184 46 175Q45 158 56 154Z", "#f4f1fa", 'stroke="#8d8796" stroke-width="2"') + line("M62 158V166M58 162H66", INK, 3) + circ(94, 162, 2.6, "#4a9e5c") + circ(100, 158, 2.6, "#e2405c") + circ(100, 166, 2.6, "#2f7fd0") + circ(76, 163, 2, "#8d8796") + circ(84, 163, 2, "#8d8796") + hand(47, 173) + hand(113, 173);
  if (k === "guitar") return arm(122, 140) + `<g transform="translate(0 6) rotate(-28 80 158)">` + `<rect x="92" y="154" width="56" height="7" rx="2" fill="#6b4a3a"/><rect x="146" y="151" width="13" height="13" rx="3" fill="#3a2a26"/>` + circ(58, 158, 20.5, "#8a5426") + circ(82, 158, 16.5, "#8a5426") + circ(58, 158, 19, "#d08e4a") + circ(82, 158, 15, "#d08e4a") + circ(70, 158, 7, "#3a2a26") + `<rect x="47" y="151" width="4" height="14" rx="1.5" fill="#3a2a26"/>` + line("M50 156H148M50 159H148", "#fff3e0", 1) + "</g>" + arm(62, 178) + hand(63, 177) + hand(122, 142);
  if (k === "slice") return arm(117, 177) + path("M91 150H129V169H91Z", "#f7d9a0", 'stroke="#c99a62" stroke-width="1.2"') + path("M91 157.5H129V161.5H91Z", "#ff8fb0") + path("M91 151L121 136Q129 142 129 151Z", "#fff6ea", 'stroke="#dccfc4" stroke-width="1.2" stroke-linejoin="round"') + path("M91 150H129V154q-3 5-6.3 0q-3 6-6.3 0q-3 5-6.3 0q-3 6-6.3 0q-3 5-6.3 0q-3 4-6.5 0z", "#fff6ea") + TOPPINGS.berries[1](117, 146) + oval(110, 171, 25, 4.5, "#ffffff", 'stroke="#c9b6c4" stroke-width="1.5"') + hand(117, 177);
  if (k === "icecream") return arm(114, 173) + path("M100 146H126L113 184Z", "#e0a558", 'stroke="#a86f35" stroke-width="1.4" stroke-linejoin="round"') + line("M104 152L118 168M110 147L121 160M122 152L108 168M116 147L105 159", "#a86f35", 1.2, 'opacity=".7"') + circ(105, 140, 9.5, "#ff9dbb") + circ(121, 140, 9.5, "#a6e3cd") + circ(113, 128, 10, "#fff3d6") + path("M96 143q3 7 7 3q4 6 9 1q5 5 9-1q5 5 9-3z", "#ff9dbb") + line("M108 125l3 2M116 123l-1 3M113 131l3 1", "#e2405c", 2) + circ(113, 117, 3.8, "#d92f4b") + hand(114, 174);
  if (k === "boba") return arm(123, 166) + line("M113 146L119 117", "#ff6f94", 5) + path("M98 141H126L122 180H102Z", "#e3b98d", 'stroke="#fff8ef" stroke-width="2.5" stroke-linejoin="round"') + path("M100.5 143H107L109 178H104Z", "#ffffff", 'opacity=".35"') + [[106, 175], [112, 176], [118, 175], [109, 169.5], [115.5, 169.5], [107, 164], [118, 163.5]].map(([x, y]) => circ(x, y, 2.9, "#3a2320")).join("") + path("M97 141Q98 129 112 129Q126 129 127 141Z", "#ffffff", 'opacity=".6"') + line("M96 141H128", "#fff8ef", 4) + hand(124, 166);
  if (k === "sign") return arm(28, 170) + arm(132, 170) + `<g transform="rotate(-2 80 168)"><rect x="28" y="145" width="104" height="46" rx="6" fill="#fffaf0" stroke="${accent}" stroke-width="3.5"/><g font-family="Grandstander,sans-serif" font-weight="800" text-anchor="middle"><text x="80" y="164" font-size="14" fill="${INK}">${friend ? "Happy" : "It's my"}</text><text x="80" y="183" font-size="18" fill="${mix(accent, "#2a1626", .2)}">birthday!</text></g>` + pic("stars", 43, 158, .12, "#ffc933") + pic("hearts", 117, 158, .12, "#ff6f94") + "</g>" + hand(29, 171) + hand(131, 169);
  if (k === "teddy") {
    const fur = "#c98f5a", edge = 'stroke="#8f5f36" stroke-width="1.4"', pale = "#f0d3ab";
    return arm(56, 178) + arm(104, 178) + both(oval(65, 149, 6.5, 6.5, fur, edge) + circ(65, 149, 3.2, pale) + oval(65, 194, 8, 7, fur, edge)) + oval(80, 183, 17, 18, fur, edge) + oval(80, 186, 10, 11, pale) + oval(80, 158, 17, 15, fur, edge) + oval(80, 163.5, 7.5, 5.5, pale) + both(circ(73.5, 156, 2, INK)) + oval(80, 161, 2.6, 1.9, INK) + line("M77 165Q80 167.5 83 165", INK, 1.3) + path("M80 174l-9-4.5v9zM80 174l9-4.5v9z", "#e2405c") + circ(80, 174, 2.4, "#b02f44") + both(oval(66, 178, 9, 5, fur, edge)) + hand(57, 180) + hand(103, 180);
  }
  if (k === "sparkler") return arm(125, 172) + line("M124 176L137 124", "#6b6474", 2.5) + Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, n = i % 2 ? 12 : 18, at = d => `${(138 + Math.cos(a) * d).toFixed(1)} ${(119 + Math.sin(a) * d).toFixed(1)}`; return line(`M${at(5)}L${at(n)}`, i % 2 ? "#ffffff" : "#ffb02e", i % 2 ? 1.8 : 2.4); }).join("") + circ(138, 119, 6, "#ffd35c") + circ(138, 119, 3.2, "#ffffff") + hand(125, 172);
  if (k === "trophy") return arm(58, 176) + arm(102, 176) + both(path("M64 146Q49 144 52 156Q55 166 68 166", "none", 'stroke="#d99a17" stroke-width="4.5"')) + path("M62 141H98Q99 168 84 173V181H76V173Q61 168 62 141Z", "#ffc933", 'stroke="#c9861a" stroke-width="1.5" stroke-linejoin="round"') + path("M66 144H71Q70 160 77 169Q66 163 66 144Z", "#fff0b0") + `<rect x="60" y="138" width="40" height="5.5" rx="2.7" fill="#ffdc6b" stroke="#c9861a" stroke-width="1.2"/>` + pic("stars", 82, 156, .17, "#ffffff") + path("M66 181H94L97 194H63Z", "#6b4a3a") + `<rect x="72" y="184" width="16" height="6" rx="1.5" fill="#ffdc6b"/>` + hand(62, 180) + hand(98, 180);
  if (k === "camera") return arm(50, 173) + arm(110, 173) + path("M68 150L72 142H88L92 150Z", "#4a4456") + `<rect x="60" y="145" width="9" height="6" rx="2" fill="#e2405c"/><rect x="50" y="149" width="60" height="37" rx="6" fill="#4a4456" stroke="#2b2633" stroke-width="1.5"/><rect x="50.7" y="157" width="58.6" height="19" fill="${accent}"/>` + circ(80, 167.5, 15, "#e9e5f0") + circ(80, 167.5, 12, "#2b2633") + circ(80, 167.5, 7.5, "#4f7fb8") + circ(77, 164.5, 2.5, "#ffffff") + `<rect x="95" y="151.5" width="10" height="4.5" rx="1.5" fill="#ffe9a8"/>` + hand(50, 175) + hand(110, 175);
  if (k === "mic") return arm(117, 158) + line("M119 164L107 132", "#2b2633", 8) + line("M118 160L108.5 135", "#6b6474", 2) + line("M103 132.5L110 129.5", accent, 4) + circ(103, 123, 9, "#8d8796") + circ(103, 123, 7.6, "#c9c4d3") + line("M97 120L108 128M99 116.5L110 124M98 127L106 116.5M103 130L110 120", "#8d8796", 1.1) + hand(116, 156);
  if (k === "paint") return arm(48, 178) + arm(120, 166) + path("M80 151Q104 152 101 171Q99 180 90 177Q82 175 83 183Q83 191 70 190Q42 186 44 168Q48 150 80 151Z", "#e0b27a", 'stroke="#a8743f" stroke-width="1.5"') + [[59, 164, "#e2405c"], [71, 158, "#ffc933"], [85, 159, "#4aa56a"], [93, 167, "#2f7fd0"], [70, 180, "#a26be0"]].map(([x, y, c]) => circ(x, y, 4.5, c) + circ(x - 1.3, y - 1.3, 1.2, "#ffffff")).join("") + oval(56, 177, 5, 4, mix(sleeve, "#2a1626", .25)) + line("M122 172L112 143", "#c98d4f", 3.5) + line("M112.5 144.5L110.5 138.5", "#c9c4d3", 4.5) + path("M107 139L105 127Q113 130 114 137Z", "#e2405c") + hand(49, 180) + hand(120, 166);
  if (k === "football") return arm(124, 176) + circ(107, 169, 18, "#8d8796") + circ(107, 169, 16.8, "#ffffff") + path("M107 162L113.7 166.8L111.1 174.7H102.9L100.3 166.8Z", INK) + line("M107 162V155M113.7 166.8L121 164M111.1 174.7L115.5 181M102.9 174.7L98.5 181M100.3 166.8L93 164", INK, 1.5) + path("M101 153.5Q107 151 113 153.5L107 157.5ZM121.5 160.5Q124.5 166 123.3 172L118.5 167ZM92.5 160.5Q89.5 166 90.7 172L95.5 167ZM112 184.7Q117 183 119.5 179.5L113.5 179ZM102 184.7Q97 183 94.5 179.5L100.5 179Z", INK) + hand(123, 178);
  if (k === "cricket") return arm(124, 172) + `<g transform="rotate(14 124 172)">` + path("M116 98Q124 93 132 98V143Q131 150 127 152H121Q117 150 116 143Z", "#ecc98f", 'stroke="#a8743f" stroke-width="1.5" stroke-linejoin="round"') + line("M124 99V145", "#c99a5c", 1.5) + path("M116.7 112H131.3V124H116.7Z", accent) + pic("stars", 124, 118, .09, "#ffffff") + `<rect x="121" y="151" width="6" height="33" rx="3" fill="#2f7fd0"/>` + line("M121.5 157L126.5 155M121.5 162L126.5 160", "#ffffff", 1) + "</g>" + hand(124, 172);
  return "";
}

const BEARD = "M47 82Q48 118 80 120Q112 118 113 82Q106 98 92 94Q80 88 68 94Q54 98 47 82Z";
// Friends' characters pass a label; without one this is the birthday person
function personSvg(p, accent, label) {
  const friend = !!label; label ??= "The birthday person's character";
  const sk = SKINS[p.skin], hc = HAIRCOLORS[p.hairColor], has = x => p.extras.includes(x), hatOn = FULLHATS.some(has), hair = HAIRS[p.hair];
  const warm = mix(sk, "#6b2a1a", .3), dark = "#2b161d", flip = both, beard = p.beard, lip = LIPS[p.lips][1], rim = lip ? `stroke="${lip}" stroke-width="3.4" stroke-linejoin="round"` : "";
  let s = "";
  if (has("chair")) s += `<rect x="26" y="112" width="108" height="88" rx="12" fill="#5b5f7a"/>` + line("M28 122H12M132 122H148", "#3a3a52", 7);
  if (hair[1]) s += hair[1](hc, accent);
  s += path("M70 100h20v26H70z", sk) + clothesSvg(p, sk, accent) + path("M70 112Q80 120 90 112V117Q80 127 70 117Z", warm);
  // Round the neck
  if (has("pearls")) s += [[63, 124], [67, 131], [73, 136], [80, 138], [87, 136], [93, 131], [97, 124]].map(([x, y]) => circ(x, y, 3.4, "#d9cdd6") + circ(x - .3, y - .3, 2.9, "#fffaf2")).join("");
  if (has("chain")) s += line("M65 122Q80 156 95 122", "#e0a526", 2) + `<g transform="translate(74 136) scale(.12)">${PIC.hearts[1]("#e2405c")}</g>`;
  if (has("bowtie")) s += path("M80 133L63 124V143ZM80 133L97 124V143Z", accent) + circ(80, 133, 4.5, mix(accent, "#2a1626", .3));
  if (has("muffler")) s += path("M88 130L108 134L104 172L88 170Z", mix(accent, "#2a1626", .18)) + line("M91 164L103 166", "#ffffff", 3) + path("M54 116Q80 134 106 116Q114 126 106 136Q80 150 54 136Q46 126 54 116Z", accent) + line("M62 128Q80 138 98 128", mix(accent, "#ffffff", .45), 3);
  if (has("chair")) for (const x of [21, 139]) s += `<circle cx="${x}" cy="181" r="17" fill="none" stroke="${INK}" stroke-width="6"/>` + circ(x, 181, 4, accent);
  if (has("headphones")) s += line("M44 78C40 24 120 24 116 78", INK, 7);
  // Head and face: the same shapes on every skin tone
  s += flip(circ(46, 80, 7, sk) + line("M44 78Q48 80 45 84", warm, 1.8)) + oval(80, 78, 34, 37, sk);
  if (beard === "stubble") s += `<g opacity=".3" transform="translate(5.6 4.9) scale(.93)">${path(BEARD, hc)}</g>`;
  if (beard === "goatee") s += path("M69 108Q80 113 91 108Q92 120 80 121Q68 120 69 108Z", hc);
  if (beard === "beard") s += path(BEARD, hc);
  if (p.blush !== "none") s += flip(oval(57.5, 89, 5.5, 4, "#ff5f7d", `opacity="${BLUSH[p.blush][1]}"`));
  const iris = EYES[p.eyes][1];
  const mood = p.face, closed = d => line(d, dark, 3), shut = { laugh: "M59 79Q66 70 73 79", sleepy: "M59 76Q66 83 73 76" }[mood], openEye = x => mood === "hearts" ? `<g transform="translate(${x - 9} 68) scale(.18)">${PIC.hearts[1]("#e8264f")}</g>` : oval(x, 77, 7, 7.5, "#ffffff", `stroke="${dark}" stroke-width="1.2" stroke-opacity=".35"`) + circ(x, 77.5, 5, iris) + circ(x, 77.5, 2.7, "#1c0d10") + circ(x + 1.8, 75.3, 1.6, "#ffffff"), lid = line("M59 74.5Q65.5 67.5 73 74", dark, 2.5) + (has("lashes") ? line("M59.5 74L55.5 71M62 71.3L59.5 67.3", dark, 2) : "");
  s += shut ? flip(closed(shut)) : openEye(66) + (mood === "wink" ? closed("M87 79Q94 70 101 79") : openEye(94)) + (mood === "hearts" ? "" : mood === "wink" ? lid : flip(lid));
  s += flip(`<g transform="translate(0 ${mood === "wow" ? -3 : 0})">` + line("M58 64.5Q65 60 72 63.5", mix(mix(hc, dark, .35), sk, .12), BROWS[p.brows][1]) + "</g>");
  s += line("M78 87Q81 90 84 86.5", warm, 2.4) + (mood === "wow" ? oval(80, 100, 5, 6.5, "#7d2338", rim) + oval(80, 103.5, 3, 2, "#f0788c")
    : mood === "sleepy" ? oval(80, 99, 3.5, 3, "#7d2338", rim) + line("M117 40h9l-9 10h9M130 22h7l-7 8h7", "#ffffff", 3)
    : path(mood === "laugh" ? "M66 93Q80 98 94 93Q92 110 80 110Q68 110 66 93Z" : "M69 95Q80 99 91 95Q89 107 80 107Q71 107 69 95Z", "#7d2338", rim) + path("M71.5 96.3Q80 99 88.5 96.3L87.5 99.8Q80 102 72.5 99.8Z", "#ffffff") + (mood === "cheeky" ? path("M75 102Q80 100 86 102V108Q85 113 80.5 113Q76 113 75 108Z", "#f0788c") + line("M80.5 103V108", "#d0556d", 1.5) : oval(80, mood === "laugh" ? 106.5 : 104.8, 4, 1.8, "#f0788c")));
  if (beard === "moustache" || beard === "goatee") s += path("M80 91Q73 86 65 92Q60 95 57 91Q60 101 70 98Q77 97 80 94Q83 97 90 98Q100 101 103 91Q100 95 95 92Q87 86 80 91Z", hc);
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
  if (p.hold && p.hold !== "none") s += heldSvg(p.hold, sk, accent, BARE.includes(p.clothes) ? sk : sleeveOf(p), friend);
  const chair = has("chair") ? 18 : 0, one = p.pet && p.pet !== "none", two = p.pet2 && p.pet2.pet !== "none", left = two ? -56 - chair : 0, right = Math.max(one ? 212 + chair : 160, p.hold === "balloon" ? 194 : 0);
  if (one) s += `<g transform="translate(${140 + chair} 128) scale(.7)">${petSvg(p)}</g>`;
  if (two) s += `<g transform="translate(${20 - chair} 128) scale(-.7 .7)">${petSvg(p.pet2)}</g>`;
  return `<svg viewBox="${left} -16 ${right - left} 216" role="img" aria-label="${label}">${s}</svg>`;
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
  const tick = now => { if (!cv.isConnected) return; start ??= now; let left = (now - start) * speed; g.clearRect(0, 0, 640, 440); for (let i = 0; i < steps.length && left > 0; i++) { drawStep(g, steps[i], Math.min(1, left / cost[i])); left -= cost[i]; } if ((now - start) * speed < total) replays.set(cv, requestAnimationFrame(tick)); else paintDoodle(cv, steps); };
  replays.set(cv, requestAnimationFrame(tick));
}
