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
const ICINGS = { cream: ["Cream", "#ffffff"], pink: ["Pink", "#ff9dbb"], choco: ["Chocolate", "#5b3426"], blue: ["Blue", "#8fcdf0"], butter: ["Butter", "#ffdf7e"], mint: ["Mint", "#a6e3cd"] };
const TOPPINGS = {
  cherries: ["Cherries", (x, y) => path(`M${x} ${y - 14}q3-10 12-13`, "none", 'stroke="#4b7a1e" stroke-width="2.5"') + circ(x, y - 8, 8, "#d92f4b") + circ(x - 3, y - 11, 2, "#fff")],
  berries: ["Strawberries", (x, y) => path(`M${x - 9} ${y - 13}q9-7 18 0q-1 13-9 17q-8-4-9-17z`, "#e23b53") + path(`M${x - 8} ${y - 14}l4-5 4 3 4-3 4 5-8 3z`, "#4b9a4a")],
  stars: ["Stars", (x, y) => `<g transform="translate(${x - 11} ${y - 20}) scale(.22)">${PIC.stars[1]("#ffc933")}</g>`],
  hearts: ["Hearts", (x, y) => `<g transform="translate(${x - 11} ${y - 20}) scale(.22)">${PIC.hearts[1]("#ff5f86")}</g>`],
  flowers: ["Flowers", (x, y) => `<g transform="translate(${x - 12} ${y - 20}) scale(.24)">${PIC.flowers[1]("#ffffff", "#ffc933")}</g>`],
  donuts: ["Donuts", (x, y) => circ(x, y - 10, 10, "#c98a4b") + circ(x, y - 10.5, 8.6, "#ff9dc4") + circ(x, y - 10, 3.4, "#fff3e0") + circ(x - 5, y - 14, 1.3, "#fff") + circ(x + 5, y - 7, 1.3, "#ffe27d")],
  macarons: ["Macarons", (x, y) => oval(x, y - 14, 10, 5.5, "#b6a1ec") + `<rect x="${x - 9}" y="${y - 12}" width="18" height="4" rx="2" fill="#fff"/>` + oval(x, y - 6, 10, 5, "#a48be0")],
  none: ["Nothing", () => ""]
};
const TREATS = { ...Object.fromEntries(Object.entries(TOPPINGS).filter(([k]) => k !== "none")), candle: ["Candle", (x, y) => `<rect x="${x - 3}" y="${y - 17}" width="6" height="17" rx="1.5" fill="#5fb6e8"/>` + `<g transform="translate(${x} ${y - 17}) scale(.5)">${FLAME(0, 0)}</g>`] };
const FLAME = (x, y) => path(`M${x} ${y - 24}c9 12 9 22 0 24c-9-2-9-12 0-24z`, "#ffb52e", 'class="flame"');
// Each friend adds one treat; the newest ones that fit are shown.
function cakeSvg(c, age, showAge, treats = []) {
  const rows = [6, 4, 3].slice(0, c.tiers), queue = treats.slice(-rows.reduce((a, b) => a + b, 0));
  const body = FLAVOURS[c.flavour][1], ice = ICINGS[c.icing][1], n = c.tiers, W = 260, H = 300, plate = 278, th = 52;
  let s = oval(130, plate, 122, 13, "#ffffff") + oval(130, plate - 2, 108, 8, "#e9dfe6");
  const dot = ["#ff5f86", "#ffc933", "#5fb6e8", "#5aa469"];
  let top = plate - 4;
  for (let i = 0; i < n; i++) {
    const w = 196 - i * 50, x = 130 - w / 2, y = top - th;
    s += path(`M${x} ${y + 6}h${w}v${th - 10}q${-w / 2} 14 ${-w} 0z`, body) + path(`M${x} ${y + th - 12}q${w / 2} 14 ${w} 0v8q${-w / 2} 14 ${-w} 0z`, "#00000014");
    const k = Math.round(w / 25), step = w / k; let d = `M${x} ${y + 8}Q130 ${y - 6} ${x + w} ${y + 8}v8`;
    for (let j = 0; j < k; j++) d += `q${-step / 2} ${j % 2 ? 15 : 25} ${-step} 0`;
    s += path(d + "z", ice);
    const here = queue.splice(0, rows[i]);
    here.forEach((t, j) => { if (TREATS[t]) s += TREATS[t][1](130 + (j - (here.length - 1) / 2) * 30, y + th - 3); });
    if (c.sprinkles && !here.length) for (let j = 0; j < k; j++) s += `<rect x="${x + step * (j + .5) - 4}" y="${y + 36 + (j % 2) * 5}" width="8" height="3.5" rx="1.7" fill="${dot[(j + i) % 4]}" transform="rotate(${j * 47} ${x + step * (j + .5)} ${y + 38})"/>`;
    if (i < n - 1) for (const e of [x + 12, x + w - 12]) s += TOPPINGS[c.topping][1](e, y + 8);
    else for (const e of [x + 13, x + w - 13]) s += TOPPINGS[c.topping][1](e, y + 8);
    top = y + 4;
  }
  const digits = showAge && age ? String(age) : "";
  if (digits) [...digits].forEach((ch, i) => { const x = 130 + (i - (digits.length - 1) / 2) * 25; s += FLAME(x, top - 41) + `<text x="${x}" y="${top}" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="50" fill="${["#ff5f86", "#2f8fd0", "#3f9a5a"][i % 3]}" stroke="#fff" stroke-width="5" paint-order="stroke">${ch}</text>`; });
  else [-22, 0, 22].forEach((dx, i) => { s += `<rect x="${125 + dx}" y="${top - 34}" width="10" height="36" rx="2" fill="${["#5aa469", "#ff5f86", "#2f8fd0"][i]}"/>` + FLAME(130 + dx, top - 36); });
  const y0 = Math.max(0, top - 74);
  return { box: `0 ${y0} ${W} ${H - y0}`, w: W, h: H - y0, body: s };
}

/* Character */
const SKINS = ["#ffe0cc", "#f3c39d", "#dfa274", "#b97a50", "#8a5636", "#5d3825"];
const HAIRS = { short: "Short", bob: "Bob", long: "Long", bun: "Bun", curly: "Curly", afro: "Afro", braids: "Braids", locs: "Locs", ponytail: "Ponytail", scarf: "Headscarf", turban: "Turban", none: "No hair" };
const HAIRCOLORS = ["#2a1c1c", "#5d3a26", "#a5653a", "#e3b65c", "#c4473a", "#9a9aa5", "#f28ab5", "#5b84d6"];
const EXTRAS = { hat: "Party hat", glasses: "Glasses", crown: "Crown", beard: "Beard", flower: "Flower", bindi: "Bindi", freckles: "Freckles", headphones: "Headphones", aid: "Hearing aid", chair: "Wheelchair" };
const CLOTHES = { tee: "T-shirt", hoodie: "Hoodie", kurta: "Kurta", sari: "Sari", suit: "Suit", dress: "Party dress" };
const PETS = { none: "No pet", cat: "Cat", dog: "Dog", rabbit: "Rabbit", parrot: "Parrot" };
function personSvg(p, accent) {
  const sk = SKINS[p.skin], hc = HAIRCOLORS[p.hairColor], h = p.hair, has = x => p.extras.includes(x);
  let s = "";
  if (has("chair")) s += `<rect x="28" y="112" width="104" height="72" rx="12" fill="#5b5f7a"/>` + path("M28 122H12M132 122H148", "none", 'stroke="#3a3a52" stroke-width="7" stroke-linecap="round"');
  if (h === "braids") for (const x of [43, 117]) for (let i = 0; i < 6; i++) s += oval(x + (i % 2 ? 3 : -3), 84 + i * 11, 9, 8, i === 5 ? accent : hc);
  if (h === "locs") for (let i = 0; i < 9; i++) s += `<rect x="${39 + i * 9.4}" y="50" width="8" height="${74 + (i % 3) * 9}" rx="4" fill="${hc}"/>`;
  if (h === "ponytail") s += path("M104 34C150 20 146 92 122 116C132 80 118 62 100 50Z", hc);
  if (h === "long") s += path("M42 70C34 20 126 20 118 70L126 140H34Z", hc);
  if (h === "bob") s += path("M42 70C34 20 126 20 118 70L122 108Q80 122 38 108Z", hc);
  if (h === "bun") s += circ(80, 26, 17, hc);
  if (h === "afro") s += circ(80, 64, 52, hc);
  if (h === "curly") s += [[44, 62], [40, 82], [46, 102], [116, 62], [120, 82], [114, 102], [56, 44], [104, 44], [80, 36]].map(([x, y]) => circ(x, y, 17, hc)).join("");
  if (h === "scarf") s += path("M38 76C34 22 126 22 122 76C124 110 120 128 130 146H30C40 128 36 110 38 76Z", hc);
  s += path("M70 100h20v26H70z", sk) + path("M24 184C24 138 50 124 80 124S136 138 136 184Z", p.outfit) + path("M66 124q14 15 28 0z", sk);
  const o = p.outfit, soft = mix(o, "#ffffff", .5), deep = mix(o, "#2a1626", .35), cl = p.clothes;
  if (cl === "tee") s += `<g transform="translate(69 146) scale(.22)">${PIC.hearts[1]("#ffffff")}</g>`;
  if (cl === "hoodie") s += path("M52 126Q80 160 108 126L114 134Q80 176 46 134Z", deep) + path("M70 148v18M90 148v18", "none", 'stroke="#fff" stroke-width="3" stroke-linecap="round"');
  if (cl === "kurta") s += path("M66 124L80 144L94 124L99 129L80 156L61 129Z", soft) + path("M80 150V184", "none", `stroke="${soft}" stroke-width="7"`) + [156, 166, 176].map(y => circ(80, y, 2, deep)).join("");
  if (cl === "sari") s += path("M36 136Q48 126 64 124L136 172V184H92Z", soft) + path("M62 125L136 174", "none", 'stroke="#ffc933" stroke-width="4"');
  if (cl === "suit") s += path("M64 124L80 170L96 124Z", "#ffffff") + path("M64 124L80 172L56 146ZM96 124L80 172L104 146Z", deep) + path("M76 132H84L86 158L80 166L74 158Z", accent);
  if (cl === "dress") s += path("M58 126Q80 158 102 126L96 124Q80 140 64 124Z", sk) + [64, 71, 80, 89, 96].map((x, i) => circ(x, [130, 136, 139, 136, 130][i], 3, "#fff6d8")).join("") + [[44, 160], [64, 170], [98, 168], [118, 158]].map(([x, y]) => circ(x, y, 3, soft)).join("");
  if (has("chair")) for (const x of [21, 139]) s += `<circle cx="${x}" cy="164" r="17" fill="none" stroke="${INK}" stroke-width="6"/>` + circ(x, 164, 4, accent);
  if (has("headphones")) s += path("M44 78C40 24 120 24 116 78", "none", `stroke="${INK}" stroke-width="7"`);
  if (h !== "scarf") s += circ(46, 80, 7, sk) + circ(114, 80, 7, sk);
  s += oval(80, 78, 34, 37, sk);
  if (has("beard")) s += path("M47 82Q48 118 80 120Q112 118 113 82Q106 98 92 94Q80 88 68 94Q54 98 47 82Z", ["scarf", "turban"].includes(h) ? "#3b2622" : hc);
  if (p.skin > 3) s += oval(67, 77, 6.5, 5.5, "#fff") + oval(93, 77, 6.5, 5.5, "#fff");
  const face = p.skin > 3 ? "#1c0d10" : INK;
  s += circ(67, 77, 3.8, face) + circ(93, 77, 3.8, face) + circ(59, 89, 5.5, "#ff6f8a66") + circ(101, 89, 5.5, "#ff6f8a66") + path("M69 95q11 11 22 0", has("beard") ? "#fff" : "none", `stroke="${face}" stroke-width="3" stroke-linecap="round"`);
  if (["short", "bun", "curly", "afro", "locs"].includes(h)) s += path("M45 74C40 28 120 28 115 74C110 58 98 53 82 56C66 60 52 58 45 74Z", hc);
  if (["long", "bob", "braids", "ponytail"].includes(h)) s += path("M44 80C38 28 122 28 116 80C112 62 98 58 80 50C64 60 50 62 44 80Z", hc);
  if (h === "scarf") s += path("M44 82C38 34 122 34 116 82C112 58 98 50 80 50S48 58 44 82ZM48 100Q80 134 112 100L120 136Q80 154 40 136Z", mix(hc, "#ffffff", .14));
  if (h === "turban") s += path("M38 72C10 4 150 4 122 72C112 58 98 50 80 38C62 50 48 58 38 72Z", hc) + path("M34 56Q52 40 80 38Q108 40 126 56M33 42Q54 26 80 28Q106 26 127 42M44 26Q62 15 80 19Q98 15 116 26", "none", `stroke="${mix(hc, "#ffffff", .42)}" stroke-width="3.5" stroke-linecap="round"`);
  if (has("freckles")) s += [[60, 86], [65, 90], [56, 92], [100, 86], [95, 90], [104, 92]].map(([x, y]) => circ(x, y, 1.5, mix(sk, "#5d2a16", .5))).join("");
  if (has("bindi")) s += circ(80, 65, 3, "#e0234e");
  if (has("aid")) s += path("M47 69q-11 2-9 15", "none", 'stroke="#4a63d8" stroke-width="6" stroke-linecap="round"') + circ(45, 85, 4, "#9fb0ff");
  if (has("headphones")) s += `<rect x="36" y="66" width="14" height="27" rx="7" fill="${accent}"/><rect x="110" y="66" width="14" height="27" rx="7" fill="${accent}"/>`;
  if (has("glasses")) s += `<g fill="#ffffff55" stroke="${INK}" stroke-width="3"><circle cx="66" cy="78" r="11"/><circle cx="94" cy="78" r="11"/><path d="M77 78h6"/></g>`;
  if (has("hat")) s += path("M80 -6L103 44Q80 34 57 44Z", accent) + circ(74, 26, 4, "#fff") + circ(87, 32, 4, "#fff") + circ(80, -6, 7, "#ffd35c");
  if (has("crown")) s += path("M54 44L50 14L66 28L80 8L94 28L110 14L106 44Q80 34 54 44Z", "#ffc933") + circ(80, 29, 4, "#e2405c");
  if (has("flower")) s += `<g transform="translate(98 34) scale(.32)">${PIC.flowers[1]("#ff8fb0", "#ffd35c")}</g>`;
  const eyes = (x, y, g) => circ(x - g, y, 4, INK) + circ(x + g, y, 4, INK), pets = {
    cat: () => path("M74 92Q100 88 92 62", "none", 'stroke="#f2a65a" stroke-width="9" stroke-linecap="round"') + path("M22 100C18 58 82 58 78 100Z", "#f2a65a") + path("M24 10L40 24H60L76 10L78 44Q74 66 50 66Q26 66 22 44Z", "#f2a65a") + eyes(50, 42, 12) + path("M46 50h8l-4 5z", "#d9546c") + path("M14 48l16 3M14 58l16-2M86 48l-16 3M86 58l-16-2", "none", `stroke="${INK}" stroke-width="2"`),
    dog: () => path("M22 100C18 58 82 58 78 100Z", "#c08a5a") + circ(50, 38, 28, "#c08a5a") + oval(22, 38, 10, 22, "#80553a") + oval(78, 38, 10, 22, "#80553a") + oval(50, 50, 15, 11, "#fff3e0") + eyes(50, 34, 11) + oval(50, 46, 6, 4, INK) + path("M46 56q4 12 8 0z", "#f07a8c"),
    rabbit: () => path("M24 100C20 66 80 66 76 100Z", "#f3e9ee") + `<g transform="translate(10 -4) scale(.8)">${PIC.bunnies[1]("#f3e9ee", "#ffb3c7")}</g>`,
    parrot: () => path("M42 84L30 104H62L58 84Z", "#2f7fd0") + oval(50, 54, 25, 36, "#49a860") + oval(50, 64, 14, 20, "#ffd35c") + circ(41, 34, 8, "#fff") + circ(59, 34, 8, "#fff") + circ(42, 34, 4, INK) + circ(58, 34, 4, INK) + path("M43 41H57L50 55Z", "#ff9a3d") + path("M26 50Q14 70 28 84ZM74 50Q86 70 72 84Z", "#e2405c")
  }, pet = pets[p.pet];
  if (pet) s += `<g transform="translate(${has("chair") ? 158 : 142} 116) scale(.68)">${pet()}</g>`;
  return `<svg viewBox="0 -16 ${pet ? (has("chair") ? 228 : 212) : 160} 200" role="img" aria-label="The birthday person's character">${s}</svg>`;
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
