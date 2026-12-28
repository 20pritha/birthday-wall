const $ = id => document.getElementById(id), DRAFT = "wall-draft", HOME = location.origin + location.pathname;
const mk = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const isDay = () => S.open, locked = w => !!w.sealed;
const any = l => l[Math.floor(Math.random() * l.length)], svg = (body, box = "0 0 100 100") => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
const PAPERS = { yellow: ["Yellow", "#ffe27d"], lined: ["Lined", "#ffffff"], graph: ["Graph", "#ffffff"], mint: ["Mint", "#c4ead2"], rose: ["Rose", "#ffd0da"], sky: ["Sky", "#cbe6f7"], lilac: ["Lilac", "#e2d6f7"], kraft: ["Kraft", "#d9b182"] };
const FONTS = { round: ["Bouncy", "Grandstander", 800], script: ["Script", "Pacifico", 400], retro: ["Retro", "Shrikhand", 400], chunky: ["Chunky", "Chango", 400], pixel: ["Pixel", "Pixelify Sans", 600], hand: ["Handwritten", "Reenie Beanie", 400], bubble: ["Bubble", "Bagel Fat One", 400], marker: ["Marker", "Permanent Marker", 400], brush: ["Brush", "Kaushan Script", 400], comic: ["Comic book", "Bangers", 400], elegant: ["Elegant", "DM Serif Display", 400], type: ["Typewriter", "Special Elite", 400], western: ["Western", "Rye", 400], groovy: ["Groovy", "Chicle", 400] };
const THEMES = {
  berry: ["Berry Hearts", ["berry", "hearts", "soft", 1, "flags"], ["strawberry", "cream", "berries"], "round"], teddy: ["Teddy Picnic", ["butter", "teddies", "bright", 1, "flags"], ["vanilla", "pink", "berries"], "round"],
  night: ["Starry Night", ["night", "stars", "bright", 0, "lights"], ["blueberry", "cream", "blueberries"], "script"], maple: ["Autumn Maple", ["kraft", "maple", "bright", 1, "maple"], ["chocolate", "butter", "cherries"], "retro"],
  bloom: ["Garden Party", ["garden", "flowers", "bright", 1, "lights"], ["matcha", "cream", "flowers"], "script"], sky: ["Balloon Sky", ["sky", "balloons", "bright", 2, "balloons"], ["vanilla", "blue", "raspberries"], "chunky"],
  retro: ["Retro Diner", ["cherry", "stripes", "soft", 1, "stars"], ["velvet", "cream", "cherries"], "retro"], snow: ["Snowy Woods", ["mint", "trees", "soft", 1, "lights"], ["chocolate", "mint", "berries"], "hand"], bunny: ["Bunny Hop", ["lilac", "bunnies", "soft", 1, "hearts"], ["strawberry", "pink", "flowers"], "round"]
};
const TITLES = ["Happy birthday, {name}!", "It's {name} Day", "¡Feliz cumpleaños, {name}!", "जन्मदिन मुबारक, {name}!", "Cake o'clock, {name}!", "Level up, {name}!", "Hip hip hooray, {name}!", "Make a wish, {name}!", "The {name} Show", "Party like it's {name} Day", "{name}, one lap wiser", "Main character: {name}"];
const KINDS = { note: "Note", doodle: "Doodle", song: "Song", memory: "Memory", coupon: "Coupon" };
const IDEAS = { note: ["The first thing I noticed about you was…", "This year, I dare you to…", "You make life better by…", "Nobody else would ever…"], doodle: ["Draw us as animals", "Draw their dream cake", "Draw their portrait in ten seconds"], song: ["This song is so you because…", "Every time this plays I think of…"], memory: ["Remember when we got completely lost and…", "I still laugh about the time…", "The day I knew we'd be friends…"], coupon: ["Good for one dinner on me", "Good for one airport pickup, no complaints", "Good for one rant, any length"] };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const soon = () => { const d = new Date(); d.setDate(d.getDate() + 12); return iso(d); };
const own = (o, k, d) => typeof k === "string" && Object.hasOwn(o, k) ? k : d, str = (v, n) => typeof v === "string" ? v.slice(0, n) : "", num = (v, lo, hi, d) => Number.isInteger(v) && v >= lo && v <= hi ? v : d;
const hue = (v, d) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d, MAXQS = 10, newQ = () => ({ q: "", a: ["", "", ""], r: 0 }), NO_QUIZ = () => ({ on: false, qs: [newQ(), newQ(), newQ()] });
const newChar = o => ({ skin: 2, eyes: "brown", hair: "short", hairColor: 0, face: "happy", brows: "medium", beard: "none", blush: "light", lips: "none", outfit: "#ffc933", clothes: "tee", hold: "none", extras: [], ...o });
const newPet = () => ({ pet: "none", coat: "white", marks: "plain", ears: "floppy", collar: "#e2405c", fin: "orange", petName: "" });
const blankWall = kind => ({ kind, name: "", date: soon(), age: "", showAge: true, title: TITLES[0], font: "round", theme: "berry", mood: "sweet",
  look: { color: "berry", pattern: "hearts", mode: "soft", size: 1, hang: "flags" }, cake: { flavour: "strawberry", icing: "cream", topping: "berries", sprinkles: true },
  me: { ...newChar({ extras: ["hat"] }), ...newPet(), pet2: newPet(), nick: "", facts: ["", "", ""], sign: false }, quiz: NO_QUIZ() });
const emptyWish = o => ({ id: "", n: "", kind: "note", m: "", paper: "yellow", shape: "straight", tape: "stripe", stickers: [], h: 0, opened: false, pub: false, art: [], song: "", link: "", when: "", treat: "candle", capsule: false, award: "", mini: null, ...o });

const MAXFACTS = 10;
/* Walls and wishes come from strangers. Keep only values the drawings know. */
// Characters saved before these choices existed kept their beard in extras and always had a little blush
const oldBeard = m => Array.isArray(m.extras) && ["beard", "goatee", "moustache", "stubble"].find(b => m.extras.includes(b)) || "none";
const cleanChar = m => ({ skin: num(m.skin, 0, SKINS.length - 1, 2), eyes: own(EYES, m.eyes, "brown"), hair: own(HAIRS, m.hair, "short"), hairColor: num(m.hairColor, 0, HAIRCOLORS.length - 1, 0), face: own(FACES, m.face, "happy"), brows: own(BROWS, m.brows, m.build === "strong" ? "thick" : "medium"), beard: own(BEARDS, m.beard, oldBeard(m)), blush: own(BLUSH, m.blush, "light"), lips: own(LIPS, m.lips, "none"), outfit: hue(m.outfit, "#ffc933"), clothes: own(CLOTHES, m.clothes, "tee"), hold: own(HOLDS, m.hold, "none"), extras: (Array.isArray(m.extras) ? m.extras : []).filter(e => own(EXTRAS, e, "")).slice(0, 12) });
const cleanPet = m => ({ pet: own(PETS, m.pet, "none"), coat: own(COATS, m.coat, "white"), marks: own(MARKS, m.marks, "plain"), ears: m.ears === "pointy" ? "pointy" : "floppy", collar: m.collar === "none" ? "none" : hue(m.collar, "#e2405c"), fin: own(FINS, m.fin, "orange"), petName: str(m.petName, 20) });
const cleanMini = m => m && typeof m === "object" && !Array.isArray(m) ? cleanChar(m) : null;
function cleanWall(r) {
  const d = blankWall("self"), x = r.design || {}, l = x.look || {}, c = x.cake || {}, m = x.me || {}, q = r.quiz || {};
  const quiz = NO_QUIZ(); quiz.on = q.on === true; if (Array.isArray(q.qs)) quiz.qs = r.owner ? Array.from({ length: Math.min(MAXQS, Math.max(3, q.qs.length)) }, (_, i) => ({ q: str(q.qs[i]?.q, 80), a: [0, 1, 2].map(j => str(q.qs[i]?.a?.[j], 40)), r: num(q.qs[i]?.r, 0, 2, 0) })) : q.qs.slice(0, MAXQS).map(z => ({ q: str(z?.q, 80), a: [0, 1, 2].map(j => str(z?.a?.[j], 40)) }));
  return { kind: r.kind, name: str(r.name, 30), date: r.date, age: r.age ? String(r.age) : "", showAge: x.showAge !== false, title: str(x.title, 60) || d.title, font: own(FONTS, x.font, "round"), theme: own(THEMES, x.theme, ""), mood: own(MOODS, x.mood, "sweet"), quiz,
    look: { color: own(COLORS, l.color, "") || hue(l.color, "berry"), pattern: own(PIC, l.pattern, "") || own(PLAIN, l.pattern, "hearts"), mode: l.mode === "bright" ? "bright" : "soft", size: num(l.size, 0, 2, 1), hang: ["lights", "none"].includes(l.hang) ? l.hang : own(PIC, l.hang, "flags") },
    cake: { flavour: own(FLAVOURS, c.flavour, "vanilla"), icing: own(ICINGS, c.icing, "cream"), topping: own(TOPPINGS, c.topping, "cherries"), sprinkles: c.sprinkles === true },
    me: { ...cleanChar(m), ...cleanPet(m), pet2: cleanPet(m.pet2 || {}), nick: str(m.nick, 24), facts: Array.from({ length: Math.min(MAXFACTS, Math.max(3, Array.isArray(m.facts) ? m.facts.length : 0)) }, (_, i) => str(m.facts?.[i], 40)), sign: m.sign === true } };
}
function cleanArt(a) {
  const ok = v => Number.isFinite(v) && Math.abs(v) < 3000;
  return (Array.isArray(a) ? a : []).slice(0, 1500).filter(s => s && num(s.c, 0, PENS.length - 1, -1) >= 0 && (Array.isArray(s.p) ? s.p.length > 1 && s.p.every(ok) && ok(s.w) : own(STAMPS, s.k, "") && ok(s.x) && ok(s.y) && ok(s.r)));
}
const cleanWish = w => emptyWish({ mini: cleanMini(w.mini), id: w.id, n: str(w.n, 40), paper: own(PAPERS, w.paper, "yellow"), capsule: w.capsule === true, sealed: w.sealed === true, kind: own(KINDS, w.kind, "note"), m: str(w.m, 300), shape: str(w.shape, 20), tape: own({ stripe: 1, dots: 1, plain: 1 }, w.tape, "stripe"),
  stickers: (Array.isArray(w.stickers) ? w.stickers : []).filter(k => own(PIC, k, "")).slice(0, 3), art: cleanArt(w.art), song: str(w.song, 80), link: str(w.link, 500), when: str(w.when, 40), opened: w.opened === true, pub: w.pub === true, award: str(w.award, 26), h: num(w.h, 0, 1e6, 0), me: hearts.includes(w.id) });

/* ---------- Server ---------- */
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked or full: carry on without it */ } }, forget = k => { try { localStorage.removeItem(k); } catch { /* storage blocked */ } };
if (!window.supabase) { $("loading").querySelector("p").textContent = "Part of this page didn't load. Check your connection or content blocker, then refresh."; throw new Error("supabase-js did not load"); }
// keepalive lets the last save finish when the tab is being closed
const sb = supabase.createClient(SITE.url, SITE.key, { global: { fetch: (url, o) => fetch(url, document.hidden ? { ...o, keepalive: true } : o) } });
const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args).abortSignal(AbortSignal.timeout(20000)); if (error) throw error; return data; };
const WHY = { sign_in: "Sign in first.", too_many_walls: "You've reached 20 walls. Delete one to make another.", bad_date: "Pick a birthday within the next year.", date_locked: "The date is locked once wishes arrive, so nobody can peek early.", wall_full: "This wall is full.", slow_down: "Lots of wishes are arriving at once. Try again in a minute.", no_wall: "This wall no longer exists.", quiz_changed: "The quiz just changed. Refresh and try again.", bad_link: "This birthday link no longer works.", own_wall: "You made this wall. The link is for the birthday person.", not_yours: "This isn't yours to change. You may need to sign in again." };
const why = e => { console.error(e); return WHY[e?.message] || (e?.code === "42501" && WHY.not_yours) || "That didn't work. Check your connection and try again."; };
let device = read("wall-device", null); if (!device) save("wall-device", device = crypto.randomUUID());
const hearts = read("wall-hearts", []), tokens = read("wall-tokens", {});
let user = null, busy = 0;
let S = { slug: "", wall: blankWall("self"), wishes: [], scores: [], treats: [], total: 0, open: false, later: false, owner: false, claimed: false };
let screen = "start", step = 1, tab = "wall", printing = false;
const toServer = w => { const { kind, name, date, age, quiz, ...design } = w; return { kind, name: name.trim(), date, age: age ? +age : null, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, quiz, design }; };
let saveTimer = null;
let saving = Promise.resolve();
const dateOk = () => S.slug && S.wall.date === S.saved?.date || S.wall.date >= iso(new Date()) && S.wall.date <= $("fDate").max;
function saveNow() { // one save at a time, so an older one can never land last
  clearTimeout(saveTimer); saveTimer = null; if (!S.slug || !S.owner || !S.wall.name.trim() || !dateOk()) return;
  const slug = S.slug, args = { p_slug: slug, p: toServer(S.wall) }; S.saved = { name: S.wall.name, date: S.wall.date }; busy++;
  saving = saving.then(() => rpc("update_wall", args)).catch(e => {
    const offline = !e?.code && !WHY[e?.message], text = why(e);
    if (offline && S.slug === slug) { toast("Not saved yet. Trying again in a moment."); saveTimer ??= setTimeout(saveNow, 8000); } else toast(text);
  }).finally(() => busy--);
}
addEventListener("visibilitychange", () => { if (document.hidden && saveTimer) saveNow(); });
const persist = () => { if (!document.body.classList.contains("setup")) return; if (S.slug) { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 800); } else save(DRAFT, S.wall); };
// An open dialog covers the page, so the message has to sit inside it
let tt; const toast = t => { ([...document.querySelectorAll("dialog[open]")].at(-1) || document.body).append($("toast")); $("toast").textContent = t; clearTimeout(tt); tt = setTimeout(() => $("toast").textContent = "", 3200); };
const nameOf = () => S.wall.name.trim() || "you";
const withName = t => t.replaceAll("{name}", () => S.wall.name.trim() || "…"), titleText = () => withName(S.wall.title);
// Remember where the name sits in a typed title, so it follows a later change of name
function keepName(text) {
  const n = S.wall.name.trim(); if (!n) return text;
  const t = text.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{M}\\p{N}])`, "gu"), "$1{name}");
  return t.length <= 60 ? t : text;
}
const dateOf = () => { const [y, m, d] = (S.wall.date || soon()).split("-").map(Number); return new Date(y, m - 1, d); };
const niceDate = (plus = 0) => { const d = dateOf(); d.setFullYear(d.getFullYear() + plus); return d.toLocaleDateString(undefined, { day: "numeric", month: "long", ...(plus && { year: "numeric" }) }); };
const slug = () => S.slug || "party", wallLink = () => `${HOME}?w=${S.slug}`;
function daysLeft() { const n = new Date(); return Math.max(0, Math.round((dateOf() - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5)); }
function starSign() { const d = dateOf(), k = (d.getMonth() + 1) * 100 + d.getDate(); return ([[119, "Capricorn"], [218, "Aquarius"], [320, "Pisces"], [419, "Aries"], [520, "Taurus"], [620, "Gemini"], [722, "Cancer"], [822, "Leo"], [922, "Virgo"], [1022, "Libra"], [1121, "Scorpio"], [1221, "Sagittarius"]].find(([m]) => k <= m) || [0, "Capricorn"])[1]; }
const still = matchMedia("(prefers-reduced-motion:reduce)");
function confetti(n = 80) { if (still.matches) return; n *= { calm: 0, party: 2 }[S.wall.mood] ?? 1; const [, , a, b, c] = palette(S.wall.look); for (let i = 0; i < n; i++) { const e = mk("i", "", "bit"); e.style.cssText = `left:${Math.random() * 100}vw;background:${[a, b, c, "#fff"][i % 4]};animation-delay:${Math.random() * .7}s;--x:${Math.random() * 160 - 80}px`; setTimeout(() => e.remove(), 3600); (document.querySelector("dialog[open]") || document.body).append(e); } }

const buzz = p => { if (!still.matches && S.wall.mood !== "calm") navigator.vibrate?.(p); }; // Android only, other phones ignore it
const phone = matchMedia("(max-width:899px)");
const replayClass = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };

/* Buttons that act as a choice. Built once, then only their pressed state changes. */
const syncs = [];
function group(id, items, get, set, draw, after = change) {
  const box = $(id), head = box.previousElementSibling; box.setAttribute("role", "group"); if (!box.hasAttribute("aria-label") && head?.tagName === "H3") box.setAttribute("aria-label", head.textContent);
  const bs = items.map(([v, label]) => { const b = mk("button", draw ? "" : label); b.type = "button"; if (draw) { draw(b, v, label); if (!b.textContent) { b.setAttribute("aria-label", label); b.title = label; } } b.onclick = () => { set(v); after(); }; box.append(b); return [b, v]; });
  const f = () => bs.forEach(([b, v]) => b.setAttribute("aria-pressed", [].concat(get()).includes(v))); syncs.push(f); return bs;
}
const named = o => Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]);
const swatch = c => (b, v) => b.style.background = c(v);
const toggle = (list, v, max = 9) => list.includes(v) ? list.filter(x => x !== v) : [...list, v].slice(-max);

/* Notes */
function miniEl(w) { const e = mk("span", "", "mini"); e.innerHTML = personSvg(w.mini, palette(S.wall.look)[2], "Mini character"); e.style.setProperty("--d", `${Math.random() * .5}s`); return e; }
function noteEl(w, opts = {}) {
  const n = mk("article", "", "note"), sheet = mk("div", "", "sheet"), tape = mk("i", "", "tape");
  tape.style.setProperty("--t", { stripe: "var(--b)", dots: "var(--c)", plain: "var(--a)" }[w.tape]);
  if (w.tape === "dots") tape.style.setProperty("--tp", "radial-gradient(#fffb 2.5px,#fff0 3px) 0 0/12px 12px"); if (w.tape === "plain") tape.style.setProperty("--tp", "linear-gradient(#fff3,#fff3)");
  sheet.dataset.p = w.paper; sheet.dataset.s = w.shape; sheet.style.setProperty("--p", PAPERS[w.paper][1]);
  if (w.award) { const a = mk("p", "", "ribbon"); a.innerHTML = svg(PIC.stars[1]("#c8452b")); a.append(w.award); sheet.append(a); }
  if (w.kind === "doodle" && w.art?.length) { const b = mk("button", "", "art"), cv = mk("canvas"); b.type = "button"; cv.width = 640; cv.height = 440; paintDoodle(cv, w.art); b.setAttribute("aria-label", "Replay doodle"); b.title = "Tap to replay"; b.onclick = () => replay(cv, w.art); b.append(cv); sheet.append(b); }
  if (w.kind === "song" && w.song) sheet.append(mk("p", "♪ " + w.song, "big"));
  if (w.kind === "memory") sheet.append(mk("p", w.when || "A memory", "big")); if (w.kind === "coupon") sheet.append(mk("p", "Birthday coupon", "big"));
  if (w.m) sheet.append(mk("p", w.m));
  if (w.kind === "song" && /^https:\/\//.test(w.link || "")) { const a = mk("a", "Listen"); a.href = w.link; a.target = "_blank"; a.rel = "noopener noreferrer"; sheet.append(a, mk("br")); }
  const by = mk("div", "", "by"); if (w.mini) by.append(miniEl(w)); by.append(mk("b", w.n || "Your name"));
  if (opts.heart) { const h = mk("button", "", "heart"), show = () => { h.textContent = "♥ " + w.h; h.setAttribute("aria-pressed", !!w.me); h.setAttribute("aria-label", `Love this, ${w.h}`); }; show();
    const flip = () => { w.me = !w.me; w.h += w.me ? 1 : -1; const i = hearts.indexOf(w.id); if (w.me) hearts.push(w.id); else if (i >= 0) hearts.splice(i, 1); save("wall-hearts", hearts); show(); };
    h.onclick = async () => { flip(); h.disabled = true; busy++; try { await rpc("heart", { p_id: w.id, p_device: device, p_on: w.me }); } catch (e) { flip(); toast(why(e)); } finally { busy--; h.disabled = false; } }; by.append(h); }
  sheet.append(by);
  if (opts.manage) { if (!w.pub) n.classList.add("priv"); const v = mk("button", w.pub ? "On the wall. Make private" : "Private. Put on the wall", "vis"); v.onclick = () => setWish(w, { pub: !w.pub }); sheet.append(v); if (isDay()) { const a = mk("button", w.award ? "Change award" : "Give an award", "vis"); a.style.cssText = "background:#ffe27d;color:var(--ink)"; a.onclick = () => openAward(w); sheet.append(a); } const x = mk("button", "Delete this wish", "minor"); x.onclick = () => removeWish(w); sheet.append(x); }
  else if (opts.heart && w.award) { const a = mk("button", "Share this award", "vis"); a.onclick = () => shareAward(w); sheet.append(a); }
  n.append(tape, sheet);
  const [, , a, b, c] = palette(S.wall.look); w.stickers.slice(0, 3).forEach((k, i) => { const s = mk("span", "", "stk s" + i); s.innerHTML = svg(PIC[k][1]([a, c, b][i], "#ffd35c", "#fff", "#fff")); n.append(s); });
  return n;
}
async function setWish(w, to) { if (w.saving) return false; w.saving = true; const old = { opened: w.opened, pub: w.pub, award: w.award }; Object.assign(w, to); wallView(); busy++; try { await rpc("set_wish", { p_id: w.id, p_opened: w.opened, p_pub: w.pub, p_award: w.award || null }); return true; } catch (e) { Object.assign(w, old); wallView(); toast(why(e)); return false; } finally { busy--; w.saving = false; } }
function removeWish(w) { const mine = !S.owner; ask(mine ? "Take back your wish?" : "Delete this wish?", mine ? "It disappears from the wall for good." : `${w.n}'s wish will be gone for good.`, mine ? "Take it back" : "Delete it", async () => { await rpc("delete_wish", { p_id: w.id, p_token: tokens[w.id] ?? null }); delete tokens[w.id]; save("wall-tokens", tokens); S.wishes = S.wishes.filter(x => x !== w); S.total--; wallView(); await loadWall(S.slug, true); }); }
function ask(title, text, label, act) { $("sureT").textContent = title; $("sureP").textContent = text; $("sureB").textContent = label; $("sureB").onclick = async () => { $("sureB").disabled = true; try { await act(); $("sure").close(); } catch (e) { toast(why(e)); } $("sureB").disabled = false; }; $("sure").showModal(); }
function envEl(w, tag = "div") { const e = mk(tag, "", "env"); if (w.capsule && isDay()) { e.classList.add("lock"); e.dataset.when = niceDate(1); } e.style.setProperty("--p", PAPERS[w.paper][1] === "#ffffff" ? "#fdf3e4" : PAPERS[w.paper][1]); const i = mk("i"); i.innerHTML = svg(PIC.hearts[1]("#fff")); e.append(i, mk("span", `From ${w.n}`, "from")); if (w.mini) { e.classList.add("has"); e.append(miniEl(w)); } return e; }

/* Drawing the page */
// Every cake starts with one layer and gets another for every 4 wishes, up to 6 so it still fits on a phone.
const layers = wishes => Math.min(6, 1 + Math.floor(wishes / 4));
// Who added each treat, in the same order as the treats. Left empty when some wishes are private, so a hidden name never shows.
const givers = r => r.wishes.length === r.treats.length ? r.wishes.map(w => str(w.n, 40)).reverse() : [];
const treatBy = i => S.givers?.[i] ? `${TREATS[S.treats[i]][0]} from ${S.givers[i]}` : "";
let tipT; const hideTip = () => { clearTimeout(tipT); $("tip").hidden = true; };
function showTip(el) {
  const text = treatBy(el.dataset.treat), tip = $("tip"); hideTip(); if (!text) return false;
  tip.textContent = text; tip.hidden = false; const r = el.getBoundingClientRect(), half = tip.offsetWidth / 2 + 8;
  tip.style.left = `${Math.max(half, Math.min(document.documentElement.clientWidth - half, r.left + r.width / 2))}px`; tip.style.top = `${r.top - 6}px`; return true;
}
function myCake() { const t = S.treats; return cakeSvg({ ...S.wall.cake, tiers: layers(t.length) }, S.wall.age, S.wall.showAge, t); }
const MOODS = {
  sweet: ["Sweet", "Leave a wish", "They'd love to hear from you", ["The first thing I noticed about you was…", "You make life better by…", "Thank you for the time you…"]],
  funny: ["Funny", "Roast them gently", "Be nice. Ish.", ["Nobody else would ever…", "I have photo evidence that you…", "This year, please stop…"]],
  party: ["Party", "Join the party", "The louder the better", ["This year, I dare you to…", "Our next night out will be…", "Your theme song is…"]],
  calm: ["Calm", "Leave a few kind words", "No rush. Say what you mean.", ["Something I admire in you is…", "I hope this year brings you…", "I feel at home with you when…"]]
};
const moodHint = { sweet: "Warm and gentle. Good for anyone.", funny: "Friends are nudged to tease you, kindly.", party: "Dares, high energy and double confetti.", calm: "Quiet words, neat cards, no confetti or movement." };
let cheering = false, cheerTimer; // everyone on the wall celebrates when the candles go out
function cheer(on) { clearTimeout(cheerTimer); cheering = on; document.body.classList.toggle("cheer", on); skin(); if (on) cheerTimer = setTimeout(() => cheer(false), 3000); }
// Tap the birthday person and they jump and say something
let saysN = 0, saysTimer;
$("person").onclick = () => {
  const own = S.owner || !S.slug, day = isDay() ? ["It's my day!", "Best birthday yet!", "Did you see my cake?"] : own ? ["Looking good!", "Is it cake time yet?", "No peeking!"] : ["Hi! Leave me a wish?", "Is it cake time yet?", "I can't wait!", "Don't tell me what you wrote!"];
  $("says").textContent = day[saysN++ % day.length]; clearTimeout(saysTimer); saysTimer = setTimeout(() => $("says").textContent = "", 2600); replayClass($("person"), "jump"); buzz(15);
};
let lastLook = "";
function skin() {
  const L = S.wall.look, p = palette(L), [uri, w, h] = wallTile(L), k = [.65, 1, 1.5][L.size], root = document.documentElement.style, pg = $("page").style, key = JSON.stringify(L);
  if (key !== lastLook) { lastLook = key; [["wall", p[1]], ["a", p[2]], ["b", p[3]], ["c", p[4]], ["tile", `url("${uri}")`], ["tz", `${w * k}px ${h * k}px`]].forEach(([n, v]) => root.setProperty("--" + n, v));
  pg.backgroundImage = `var(--grain),url("${uri}")`; pg.backgroundSize = `220px,${w * k}px ${h * k}px`; pg.backgroundColor = p[1];
  $("flags").innerHTML = garland(L.hang, p); $("flags").style.height = L.hang === "none" ? "30px" : ""; }
  const f = FONTS[S.wall.font]; $("title").style.setProperty("--tf", `"${f[1]}",sans-serif`); $("title").style.setProperty("--tw", f[2]); $("title").textContent = titleText();
  const c = myCake(); $("cakeArt").innerHTML = svg(c.body, c.box); hideTip(); $("cakeWho").textContent = S.treats.map((t, i) => treatBy(i)).filter(Boolean).join(", ");
  const m = S.wall.me; $("person").innerHTML = personSvg(cheering ? { ...m, face: "laugh" } : m, p[2]); const wide = $("person").firstChild.viewBox.baseVal.width; $("person").style.setProperty("--w", wide); $("person").setAttribute("aria-label", `Say hi to ${S.wall.name.trim() || "the birthday person"}`); document.body.classList.toggle("calm", S.wall.mood === "calm"); $("quizWho").textContent = S.wall.kind === "self" ? "you" : nameOf();
  const petNames = [m, m.pet2].filter(p => p.pet !== "none").map(p => p.petName.trim()).filter(Boolean);
  $("facts").replaceChildren(...[m.nick && `aka ${m.nick}`, ...m.facts.map(f => f.trim()), petNames.length && `${petNames.join(" and ")}${petNames.at(-1).endsWith("s") ? "'" : "'s"} human`, m.sign && starSign()].filter(Boolean).map(t => mk("span", t))); $("facts").parentElement.classList.toggle("many", $("facts").children.length > 4 || wide > 215);
}
let wallKey = "", wallFrom;
function wallView() {
  if (screen === "start") { $("dock").replaceChildren(); return; }
  const owner = S.owner, draft = !S.slug, maker = owner && S.wall.kind === "surprise" && !S.claimed, name = nameOf(), n = S.total, left = daysLeft();
  document.body.classList.toggle("owner", owner || draft); $("report").hidden = owner || draft;
  const today = iso(new Date()) === S.wall.date;
  $("sub").textContent = !S.open ? `${left ? `${left} ${left === 1 ? "day" : "days"} to go.` : "Opening very soon."} ${owner || draft ? "" : MOODS[S.wall.mood][2]}` : S.later ? "One year later" : today ? "Today's the day!" : `Opened on ${niceDate()}`;
  const st = $("status"); st.replaceChildren(); st.hidden = draft; const goal = [5, 10, 20, 50, 100, 200, 500].find(g => g > n) || 500, waiting = S.wishes.filter(w => !w.opened && !locked(w)).length;
  if (!S.open) {
    st.append(mk("strong", n ? `${n} ${n === 1 ? "wish" : "wishes"} sealed so far` : "No wishes yet")); const g = mk("div", "", "goal"), i = mk("i"); i.style.width = n / goal * 100 + "%"; g.append(i);
    st.append(g, mk("span", !n && !owner ? "Be the first to leave one." : owner ? (maker ? `You can check wishes now. ${name} gets them on ${niceDate()}.` : `No peeking! They open on ${niceDate()}.`) : `${goal - n} more to reach ${goal}. ${name} opens them on ${niceDate()}.`));
  } else if (owner) st.append(mk("strong", waiting ? `${waiting} ${waiting === 1 ? "wish is" : "wishes are"} waiting for you` : n ? "You've opened every wish" : "No wishes yet"), mk("span", maker ? "Send the birthday link from Share so they can open these themselves." : "You choose which ones everyone can see."), n ? partyRow() : "");
  else st.append(mk("strong", `${S.wishes.filter(w => w.pub).length} of ${n} wishes are on the wall`), mk("span", `${name} chooses which ones to share.`));
  if (!owner && S.wall.quiz.on && S.wall.quiz.qs.length && !S.later) { const b = mk("button", `How well do you know ${name}?`, "soft"), d = mk("div", "", "party"); b.onclick = playQuiz; d.append(b); st.append(d); }
  if (owner && !draft && (S.scores.length || S.wall.quiz.on && quizQs().length)) { const b = mk("button", "Quiz leaderboard", "soft"), d = mk("div", "", "party"); b.onclick = openBoard; d.append(b); st.append(d); }
  const list = S.wishes.filter(w => locked(w) ? !printing : S.open && owner && !w.opened ? false : printing === "pub" ? w.pub : true);
  // Typing in the editor redraws the page, so notes are rebuilt only when something on them changed
  const key = JSON.stringify([palette(S.wall.look), S.wall.date, owner, S.open, list.map(w => [w.id, w.opened, w.pub, w.award])]);
  if (key !== wallKey || wallFrom !== S.wishes) { wallKey = key; wallFrom = S.wishes; $("wall").classList.toggle("sealed", list.length > 1 && list.every(locked)); $("wall").replaceChildren(...list.map((w, i) => {
    let e = locked(w) ? envEl(w) : noteEl(w, { heart: true, manage: owner }); if (locked(w)) { const env = e; env.onclick = () => { replayClass(env, "wiggle"); buzz([10, 40, 10]); toast(`No peeking! Sealed until ${niceDate(w.capsule ? 1 : 0)}.`); }; } e.style.setProperty("--r", [-1.6, 1.2, -.7, 1.8, -1.1, .8][i % 6] + "deg");
    if (!owner && tokens[w.id]) { const b = mk("button", "Take back my wish", "soft"), box = mk("div", "", "envbox"); b.onclick = () => removeWish(w); box.append(e, b); e = box; } return e;
  })); }
  const btn = (t, f, alt) => { const b = mk("button", t, "btn" + (alt ? " alt" : "")); b.onclick = f; return b; };
  $("dock").replaceChildren(...(draft ? [btn("Keep editing", () => setup(step))] : owner ? [S.open && !!waiting && btn(`Open ${waiting} ${waiting === 1 ? "wish" : "wishes"}`, openWishes), btn("Personalize", () => personalize("wall"), S.open), btn("Share", openShare, true)] : [btn(MOODS[S.wall.mood][1], () => openWish()), btn("Share", openShare, true)]).filter(Boolean));
}
function change() { persist(); skin(); wallView(); syncs.forEach(f => f()); swatches(); steps(); }
const show = id => ["loading", "start", "wallpage", "gone"].forEach(x => $(x).hidden = x !== id);
function go(s) { screen = s; closeSetup(); show(s === "start" ? "start" : "wallpage"); change(); scrollTo(0, 0); if (s === "start") { document.title = "Birthday Wall"; $("report").hidden = true; myWalls(); } }
function dead(title, text, label, act) { loads++; closeSetup(); screen = "start"; show("gone"); $("goneT").textContent = title; $("goneP").textContent = text; $("goneB").textContent = label; $("goneB").onclick = act; wallView(); }
const goHome = () => { loads++; closeSetup(); history.replaceState(null, "", HOME); S = { ...S, slug: "", wall: blankWall("self"), wishes: [], scores: [], treats: [], total: 0, open: false, later: false, owner: false, claimed: false }; go("start"); };
let loads = 0, lastRaw = "";
const idle = () => S.slug && !document.hidden && !busy && !saveTimer && !printing && !document.body.classList.contains("setup") && !document.querySelector("dialog[open]");
// quiet: keep the page if it fails. poll: a background refresh, dropped if the person started doing something meanwhile
async function loadWall(slug = S.slug, quiet, poll) {
  const run = ++loads; let r; if (!poll) busy++;
  try { r = await rpc("get_wall", { p_slug: slug }); } catch (e) { why(e); if (run !== loads) return false; if (!quiet) dead("The wall didn't load", "Check your connection, then try again.", "Try again", () => location.reload()); return false; } finally { if (!poll) busy--; }
  const raw = iso(new Date()) + JSON.stringify(r); if (run !== loads || poll && (!idle() || raw === lastRaw)) return false; lastRaw = raw;
  if (!r) { dead("This wall isn't here", "The link may be cut off, or the wall was deleted.", "Make a birthday wall", goHome); return false; }
  const first = S.slug !== slug; if (first && !document.querySelector("meta[name=robots]")) { const m = mk("meta"); m.name = "robots"; m.content = "noindex"; document.head.append(m); } S = { slug: r.slug, wall: cleanWall(r), wishes: r.wishes.map(cleanWish), scores: r.scores, treats: r.treats.map(t => own(TREATS, t, "cherries")), givers: givers(r), total: r.total, open: r.open, later: r.capsulesOpen, owner: r.owner, claimed: r.claimed }; S.saved = { name: S.wall.name, date: S.wall.date };
  screen = r.owner ? "owner" : "friend"; document.title = `${S.wall.name}'s birthday wall`; if (first) go(screen); else change();
  if (r.owner && r.open && r.total && !read("seen-" + r.slug, false) && (r.kind === "self" || r.claimed)) { $("curT").textContent = `It's your day, ${nameOf()}!`; $("curtain").className = ""; if (!$("curtain").open) $("curtain").showModal(); }
  return true;
}
setInterval(() => { if (idle()) loadWall(S.slug, true, true); }, 30000);
$("curB").onclick = () => { save("seen-" + S.slug, true); $("curtain").className = "go"; confetti(120); setTimeout(() => $("curtain").close(), 1350); };
$("curtain").oncancel = () => save("seen-" + S.slug, true);
// A mouse shows the name on hover. On a touch screen, tapping a treat shows it and leaves the candles alone.
let touched = false; const treatAt = e => e.target.closest("[data-treat]");
$("cake").onpointerdown = e => { touched = e.pointerType !== "mouse"; };
$("cake").onpointerover = e => { if (e.pointerType !== "mouse") return; const t = treatAt(e); if (t) showTip(t); else hideTip(); };
$("cake").onpointerleave = e => { if (e.pointerType === "mouse") hideTip(); };
addEventListener("scroll", hideTip, { passive: true }); addEventListener("pointerdown", hideTip);
$("cake").onclick = e => { const t = touched && treatAt(e); touched = false; if (t && showTip(t)) { tipT = setTimeout(hideTip, 3000); return; } const o = $("cake").classList.toggle("out"); $("cakeText").textContent = o ? "Light them again" : "Blow out the candles"; if (o) { confetti(); buzz([30, 40, 80]); } cheer(o); };

/* Setup in three steps, with the real wall as the live preview */
function setup(n) { step = n; document.body.classList.add("setup"); $("panel").hidden = false; $("panel").scrollTop = 0; show("wallpage"); if (screen === "start") screen = "owner"; change(); if (n === 3) fillShare($("step3").querySelector(".sharebox")); $("panelT").focus({ preventScroll: true }); }
// Keep the thing being edited in view above the panel on small screens
function showEdited() { const e = { me: "person", cake: "cakeArt", title: "title" }[tab]; if (phone.matches) scrollTo(0, e ? $(e).getBoundingClientRect().top + scrollY - 16 : 0); }
function personalize(t) { tab = t; setup(2); showEdited(); showPicked(); const p = $("panel"); if (t !== "wall" && !phone.matches) p.scrollTop = $("tabs").offsetTop - 10; }
document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => personalize(b.dataset.edit));
function closeSetup() {
  if (S.slug && S.saved) { if (!S.wall.name.trim()) S.wall.name = S.saved.name; if (!dateOk()) S.wall.date = S.saved.date; } // never leave a wall without a name or a real date
  if (saveTimer) saveNow(); document.body.classList.remove("setup"); $("panel").hidden = true; }
function steps() {
  const self = S.wall.kind === "self"; [1, 2, 3].forEach(i => { $("step" + i).hidden = i !== step; $("dots").children[i - 1].className = i <= step ? "on" : ""; });
  $("panelT").textContent = ["Whose birthday?", "Make it theirs", "Send it out"][step - 1]; if (step === 2 && self) $("panelT").textContent = "Make it yours";
  $("lName").textContent = self ? "Your name" : "Their name"; $("back").style.visibility = step === 1 ? "hidden" : ""; $("next").textContent = step === 3 ? "See the wall" : step === 2 && !S.slug ? "Save and get link" : "Next";
  const fixed = !!S.slug && S.total > 0; $("fDate").disabled = fixed; $("dateHint").textContent = fixed ? "The date is locked because wishes have arrived." : ""; [...$("kind").children].forEach(b => b.disabled = !!S.slug); $("fDate").min = iso(new Date()); { const m = new Date(); m.setFullYear(m.getFullYear() + 1); $("fDate").max = iso(m); }
  $("quizBox").hidden = !S.wall.quiz.on; $("quizHint").textContent = quizQs().length ? "" : "Friends see the quiz once one question has two answers filled in.";
  $("sealHint").textContent = self ? `Wishes stay sealed until ${niceDate()}. Not even you can peek.` : `You can check wishes early. On ${niceDate()} you send a secret link, and the wall becomes theirs.`;
  document.querySelectorAll("#step2 [data-tab]").forEach(e => e.hidden = e.dataset.tab !== tab); $("themeBox").classList.toggle("off", tab !== "wall"); { const k = pet().pet; $("petBox").hidden = k === "none"; $("coatBox").hidden = k === "fish"; $("finBox").hidden = k !== "fish"; $("markBox").hidden = !["cat", "dog"].includes(k); $("earBox").hidden = k !== "dog"; }
}
$("next").onclick = async () => {
  if (step === 1) { const w = S.wall; if (!w.name.trim() || !w.date) { toast("Add a name and a birthday first."); return $(w.name.trim() ? "fDate" : "fName").focus(); } if (!$("fDate").disabled && !dateOk()) { toast(WHY.bad_date); return $("fDate").focus(); } }
  if (step === 2 && !S.slug) return createWall(); if (step === 3) return S.slug ? go("owner") : setup(1); setup(step + 1);
};
async function createWall() {
  if (!user) { save("wall-pending", true); return openAuth("up", "One last thing. Your account keeps your wall safe, and your friends won't need one."); }
  // Cleared first, so a second tab signing in at the same moment can't make the same wall twice
  forget("wall-pending"); $("next").disabled = true; $("next").textContent = "Saving…";
  try { const slug = await rpc("create_wall", { p: toServer(S.wall) }); forget(DRAFT); history.replaceState(null, "", `${HOME}?w=${slug}`); if (await loadWall(slug)) setup(3); } catch (e) { toast(why(e)); } $("next").disabled = false; steps();
}
$("back").onclick = () => setup(step - 1); $("panelX").onclick = () => { closeSetup(); change(); $("dock").firstChild?.focus({ preventScroll: true }); };
const begin = kind => { loads++; const d = read(DRAFT, null); let w = blankWall(kind); if (d) { try { const { kind: _k, name, date, age, quiz, ...design } = d; w = { ...cleanWall({ kind, name, date, age, quiz, design, owner: true }), kind }; if (!date || date < iso(new Date())) w.date = soon(); } catch { /* unusable draft */ } } S = { ...S, slug: "", wall: w, wishes: [], scores: [], treats: [], total: 0, open: false, later: false, owner: false, claimed: false }; screen = "owner"; setup(1); };
$("goSelf").onclick = () => begin("self"); $("goSurprise").onclick = () => begin("surprise");
const W = () => S.wall;
group("kind", [["self", "It's mine"], ["surprise", "It's a surprise"]], () => W().kind, v => W().kind = v);
const bind = (id, get, set) => { const e = $(id), box = e.type === "checkbox"; e[box ? "onchange" : "oninput"] = () => { set(box ? e.checked : e.value); change(); }; const f = () => { if (document.activeElement !== e || box) e[box ? "checked" : "value"] = get(); }; e.addEventListener("blur", () => setTimeout(f)); syncs.push(f); };
bind("fName", () => W().name, v => W().name = v); bind("fDate", () => W().date, v => W().date = v); bind("fAge", () => W().age, v => W().age = /^\d{1,3}$/.test(v) && +v > 0 && +v <= 120 ? String(+v) : "");
bind("fShowAge", () => W().showAge, v => W().showAge = v); bind("fSprinkles", () => W().cake.sprinkles, v => W().cake.sprinkles = v); bind("fNick", () => W().me.nick, v => W().me.nick = v); bind("fSign", () => W().me.sign, v => W().me.sign = v);
bind("fPetName", () => pet().petName, v => pet().petName = v);
function factRows() { // one row per thing, rebuilt only when the number of rows changes
  const list = W().me.facts, box = $("factList"); $("addFact").hidden = list.length >= MAXFACTS;
  if (box.children.length !== list.length) box.replaceChildren(...list.map((_, i) => {
    const row = mk("div", "", "fact"), e = mk("input", "", "f"), x = mk("button", "Remove", "soft"); e.maxLength = 40; e.setAttribute("aria-label", `Thing ${i + 1}`); e.oninput = () => { W().me.facts[i] = e.value; change(); };
    x.type = "button"; x.setAttribute("aria-label", `Remove thing ${i + 1}`); x.onclick = () => { W().me.facts.splice(i, 1); box.replaceChildren(); change(); (box.children[Math.min(i, box.children.length - 1)]?.firstChild ?? $("addFact")).focus(); }; row.append(e, x); return row;
  }));
  [...box.children].forEach((row, i) => { row.lastChild.hidden = list.length <= 3; if (document.activeElement !== row.firstChild) row.firstChild.value = list[i]; });
}
syncs.push(factRows); $("addFact").onclick = () => { if (W().me.facts.length >= MAXFACTS) return; W().me.facts.push(""); change(); $("factList").lastChild.firstChild.focus(); };
bind("fTitle", () => titleText(), v => W().title = keepName(v));
const themeLook = t => { const [color, pattern, mode, size, hang] = THEMES[t][1]; return { color, pattern, mode, size, hang }; };
const themeBtns = group("themes", named(THEMES), () => W().theme, t => { const [flavour, icing, topping] = THEMES[t][2]; Object.assign(W(), { theme: t, look: themeLook(t), font: THEMES[t][3] }); Object.assign(W().cake, { flavour, icing, topping }); }, (b, v, l) => b.append(mk("i"), l));
const tile = (e, look, k = .42) => { const [u, w, h] = wallTile(look); e.style.cssText = `background:${palette(look)[1]} url("${u}") 0 0/${w * k}px ${h * k}px`; };
themeBtns.forEach(([b, t]) => tile(b.firstChild, themeLook(t)));
group("tabs", [["wall", "Wall"], ["cake", "Cake"], ["me", "About me"], ["title", "Title"], ["mood", "Mood"], ["quiz", "Quiz"]], () => tab, v => { tab = v; if (phone.matches) $("panel").scrollTop = 0; showEdited(); }, null, () => { change(); showPicked(); });
// Long choice rows slide sideways on phones, so bring the chosen one into view
function showPicked() { document.querySelectorAll("#panel .pill").forEach(r => { const b = r.querySelector("[aria-pressed=true]"); if (b && r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - r.offsetLeft - 40; }); }
const tweak = f => v => { f(v); W().theme = ""; };
group("cols", named(COLORS), () => W().look.color, tweak(v => W().look.color = v), swatch(v => COLORS[v][1]));
function anyColour(id, start, set, after = change) { const l = mk("label"), i = mk("input"); i.type = "color"; i.value = start; i.setAttribute("aria-label", "Any colour"); l.title = "Any colour"; l.append(i); i.oninput = () => { set(i.value); after(); }; $(id).append(l); }
anyColour("cols", "#ff9ecb", tweak(v => W().look.color = v));
const patBtns = group("pats", [...named(PIC), ...named(PLAIN)], () => W().look.pattern, tweak(v => W().look.pattern = v), (b, v, l) => b.append(mk("i"), l));
let lastSw = ""; const swatches = () => { const k = W().look.color + W().look.mode; if (k !== lastSw) { lastSw = k; patBtns.forEach(([b, v]) => tile(b.firstChild, { ...W().look, pattern: v })); } };
group("modes", [["soft", "Soft, one colour"], ["bright", "Colourful"]], () => W().look.mode, tweak(v => W().look.mode = v)); group("sizes", [[0, "Small"], [1, "Medium"], [2, "Large"]], () => W().look.size, tweak(v => W().look.size = v));
group("hang", [["flags", "Flags"], ["hearts", "Hearts"], ["stars", "Stars"], ["balloons", "Balloons"], ["maple", "Leaves"], ["lights", "Lights"], ["none", "Nothing"]], () => W().look.hang, tweak(v => W().look.hang = v));
const dotted = o => (b, v, l) => { const i = mk("i", "", "dot"); i.style.background = o[v][1]; b.append(i, l); };
group("flavour", named(FLAVOURS), () => W().cake.flavour, v => W().cake.flavour = v, dotted(FLAVOURS)); group("icing", named(ICINGS), () => W().cake.icing, v => W().cake.icing = v, dotted(ICINGS));
group("topping", named(TOPPINGS), () => W().cake.topping, v => W().cake.topping = v, (b, v, l) => { if (v !== "none") { const i = mk("i", "", "pic"); i.innerHTML = svg(TOPPINGS[v][1](16, 28), "2 0 28 32"); b.append(i); } b.append(l); });
const DYES = [["#ffc933", "Yellow"], ["#ff9a3d", "Orange"], ["#e2405c", "Red"], ["#8f2438", "Burgundy"], ["#ff8fb0", "Pink"], ["#d94fa0", "Magenta"], ["#a26be0", "Purple"], ["#c9b5ee", "Lavender"], ["#2f7fd0", "Blue"], ["#9ed0f2", "Sky blue"], ["#27406f", "Navy"], ["#239a94", "Teal"], ["#4a9e5c", "Green"], ["#a9c69a", "Sage"], ["#a8794f", "Tan"], ["#f3e6d0", "Cream"], ["#ffffff", "White"], ["#3a3a52", "Charcoal"]];
/* One set of character controls, used for the birthday person and for each friend's mini */
function characterEditor(box, who, after, skinBox = box) {
  const add = (key, title, cls, items, draw, get = () => who()[key], set = v => who()[key] = v) => { const e = mk("div", "", cls); e.id = `${box}-${key}`; $(key === "skin" ? skinBox : box).append(mk("h3", title), e); group(e.id, items, get, set, draw, after); return e; };
  // Only one hat and one pair of glasses at a time
  const wear = v => { const same = [FULLHATS, Object.keys(EYEWEAR)].find(l => l.includes(v)) ?? []; who().extras = toggle(who().extras.filter(x => x === v || !same.includes(x)), v, 12); }, worn = () => who().extras;
  add("skin", "Skin", "sw", SKINS.map((c, i) => [i, `Skin tone ${i + 1}`]), swatch(v => SKINS[v])); add("eyes", "Eyes", "sw", named(EYES), swatch(v => EYES[v][1])); add("face", "Expression", "pill", named(FACES));
  for (const [len, keys] of Object.entries(HAIRLENGTHS)) add("hair" + len, `${len} hair`, "pill", keys.map(k => [k, HAIRS[k][0]]), undefined, () => who().hair, v => who().hair = v);
  add("hairColor", "Hair colour", "sw", HAIRCOLORS.map((c, i) => [i, `Colour ${i + 1}`]), swatch(v => HAIRCOLORS[v]));
  add("brows", "Eyebrows", "pill", named(BROWS)); add("beard", "Facial hair", "pill", named(BEARDS)); add("blush", "Blush", "pill", named(BLUSH));
  add("lashes", "Lashes", "pill", [[false, "No lashes"], [true, "Lashes"]], undefined, () => worn().includes("lashes"), v => { if (v !== worn().includes("lashes")) wear("lashes"); });
  add("lips", "Lipstick", "pill", named(LIPS), (b, v, l) => { if (LIPS[v][1]) { const i = mk("i", "", "dot"); i.style.background = LIPS[v][1]; b.append(i); } b.append(l); });
  add("clothes", "Clothes", "pill", named(CLOTHES)); anyColour(add("outfit", "Clothes colour", "sw", DYES, swatch(v => v)).id, "#ff9ecb", v => who().outfit = v, after);
  add("hold", "Holding", "pill", named(HOLDS)); add("headwear", "On the head", "pill", named(HEADWEAR), undefined, worn, wear); add("eyewear", "Glasses", "pill", named(EYEWEAR), undefined, worn, wear);
  add("extras", "Accessories and details", "pill", named(EXTRAS).filter(([k]) => !HEADWEAR[k] && !EYEWEAR[k] && k !== "lashes"), undefined, worn, wear);
}
// Shuffles the look. Skin tone, freckles, bindi, hearing aid and wheelchair stay as chosen.
const KEEP = ["freckles", "bindi", "aid", "chair"];
// Two sets, so a random look hangs together. Nothing in the editor is limited to one of them.
const LOOKS = [
  { hair: ["short", "side", "quiff", "buzz", "fade", "slick", "shortcurls", "manbun", "curly", "afro", "locs", "none"], clothes: ["tee", "striped", "polo", "shirt", "hoodie", "jumper", "denim", "leather", "suit"], head: ["hat", "crown", "beanie", "cap", "headphones"], eye: ["glasses", "square", "shades"], neck: ["muffler", "bowtie", "studs"], beard: ["none", "none", "stubble", "moustache", "goatee", "beard"], brows: ["medium", "thick"], blush: ["none", "none", "light"], lips: ["none"], lashes: 0 },
  { hair: ["short", ...HAIRLENGTHS.Medium.filter(h => h !== "manbun"), ...HAIRLENGTHS.Long], clothes: Object.keys(CLOTHES), head: Object.keys(HEADWEAR), eye: Object.keys(EYEWEAR), neck: ["studs", "hoops", "pearls", "chain", "muffler"], beard: ["none"], brows: ["thin", "medium"], blush: Object.keys(BLUSH), lips: ["none", "none", ...Object.keys(LIPS)], lashes: .6 }
];
function shuffle(c) {
  const L = any(LOOKS), maybe = (chance, list) => Math.random() < chance ? [any(list)] : [];
  return Object.assign(c, { eyes: any(Object.keys(EYES)), hair: any(L.hair), hairColor: Math.random() < .8 ? any([0, 0, 1, 1, 2, 3, 4]) : Math.floor(Math.random() * HAIRCOLORS.length), face: any(Object.keys(FACES)), brows: any(L.brows), beard: any(L.beard), blush: any(L.blush), lips: any(L.lips), clothes: any(L.clothes), outfit: any(DYES)[0], hold: Math.random() < .6 ? any(Object.keys(HOLDS)) : "none",
    extras: [...c.extras.filter(x => KEEP.includes(x)), ...maybe(L.lashes, ["lashes"]), ...maybe(.45, L.head), ...maybe(.3, L.eye), ...maybe(.35, L.neck)] });
}
characterEditor("meEdit", () => W().me, change); $("surprise").onclick = () => { shuffle(W().me); change(); showPicked(); };
let petSlot = 0; const pet = () => petSlot ? W().me.pet2 : W().me;
group("petSlot", [[0, "First pet"], [1, "Second pet"]], () => petSlot, v => petSlot = v); group("pet", named(PETS), () => pet().pet, v => pet().pet = v);
group("coat", named(COATS), () => pet().coat, v => pet().coat = v, swatch(v => COATS[v][1])); group("marks", named(MARKS), () => pet().marks, v => pet().marks = v); group("ears", [["floppy", "Floppy"], ["pointy", "Pointy"]], () => pet().ears, v => pet().ears = v); group("fin", named(FINS), () => pet().fin, v => pet().fin = v, swatch(v => FINS[v][1]));
group("collar", [["none", "None"], ["#e2405c", "Red"], ["#2f7fd0", "Blue"], ["#4a9e5c", "Green"], ["#a26be0", "Purple"], ["#ffc933", "Yellow"]], () => pet().collar, v => pet().collar = v);
group("mood", named(MOODS), () => W().mood, v => W().mood = v, (b, v, l) => b.append(mk("b", l), mk("span", moodHint[v]), mk("span", `Button friends tap: “${MOODS[v][1]}”`, "eg"), mk("span", `Idea they get: “${MOODS[v][3][0]}”`, "eg")));
{ const bs = group("titles", TITLES.map(t => [t, t]), () => W().title, v => W().title = v); syncs.push(() => bs.forEach(([b, t]) => { const l = withName(t); if (b.textContent !== l) b.textContent = l; })); } group("fonts", named(FONTS), () => W().font, v => W().font = v, (b, v, l) => { b.textContent = l; b.style.fontFamily = `"${FONTS[v][1]}"`; b.style.fontWeight = FONTS[v][2]; });

/* Leaving a wish */
const NOBODY = newChar(), myMini = () => cleanMini(read("wall-mini", null)); // a friend's last mini is remembered on their device
let D, pen = 0, tool = "pen", ideaN = 0; const blank = () => emptyWish({ paper: any(["yellow", "mint", "rose", "sky", "lilac"]), treat: any(Object.keys(TREATS)), mini: myMini() }); D = blank();
const draft = () => {
  $("wishHint").textContent = isDay() ? `${nameOf()} can open it right away, and chooses whether it goes on the wall.` : S.wall.kind === "self" ? `Sealed until ${niceDate()}. After that, ${nameOf()} chooses whether it goes on the wall.` : `The friend running this surprise can read your wish early. ${nameOf()} sees it on ${niceDate()}.`;
  syncs.forEach(f => f()); $("wDraw").hidden = D.kind !== "doodle"; $("wSongBox").hidden = D.kind !== "song"; $("wWhenBox").hidden = D.kind !== "memory";
  $("wMsgL").textContent = { note: "Your wish", doodle: "Add a caption (optional)", song: "Why this song? (optional)", memory: "What happened?", coupon: "What's it good for?" }[D.kind];
  $("miniAdd").hidden = !!D.mini; $("miniBox").hidden = !D.mini; $("miniPic").innerHTML = D.mini ? personSvg(D.mini, palette(S.wall.look)[2], "Your mini character") : "";
  const n = noteEl({ ...D, m: D.m || (D.kind === "doodle" && D.art.length ? "" : "Your words go here…") }); $("preview").replaceChildren(n); $("wMsg").style.setProperty("--p", PAPERS[D.paper][1]); paintDoodle($("pad"), D.art); $("wUndo").disabled = !D.art.length;
};
group("wKind", named(KINDS), () => D.kind, v => { D.kind = v; if (v === "coupon") D.shape = "ticket"; else if (D.shape === "ticket") D.shape = "straight"; $("ideaText").textContent = ""; $("wErr").textContent = ""; }, null, draft);
group("wPaper", named(PAPERS), () => D.paper, v => D.paper = v, (b, v) => { b.style.background = v === "lined" ? "repeating-linear-gradient(#fff 0 8px,#7db0d8 8px 9px)" : v === "graph" ? "conic-gradient(#fff 90deg,#cfe6df 0 180deg,#fff 0 270deg,#cfe6df 0) 0 0/16px 16px" : PAPERS[v][1]; }, draft);
group("wShape", [["straight", "Straight"], ["round", "Rounded"], ["leaf", "Leaf"], ["torn", "Torn"], ["ticket", "Ticket"]], () => D.shape, v => D.shape = v, null, draft); group("wTape", [["stripe", "Stripes"], ["dots", "Dots"], ["plain", "Plain"]], () => D.tape, v => D.tape = v, null, draft);
group("wStick", named(PIC), () => D.stickers, v => D.stickers = toggle(D.stickers, v, 3), (b, v) => b.innerHTML = svg(PIC[v][1]("#e2405c", "#ffd35c", "#ffb3c7", "#fff")), draft);
group("wTreat", named(TREATS), () => D.treat, v => D.treat = v, (b, v) => b.innerHTML = svg(TREATS[v][1](16, 28), "2 0 28 32"), draft);
characterEditor("miniEdit", () => D.mini ?? NOBODY, draft, "miniSkin");
$("miniAdd").onclick = () => { D.mini = shuffle(newChar()); // the skin picker sits right beside it, so nobody is handed a random skin tone
  draft(); $("miniMix").focus(); }; $("miniMix").onclick = () => { shuffle(D.mini); draft(); }; $("miniOff").onclick = () => { D.mini = null; draft(); $("miniAdd").focus(); };
$("wDrop").onclick = () => { D.art.push({ c: pen, k: tool === "pen" ? any(Object.keys(STAMPS)) : tool, x: 80 + Math.floor(Math.random() * 480), y: 80 + Math.floor(Math.random() * 280), r: 60 }); draft(); };
group("wPens", PENS.map((c, i) => [i, `Pen colour ${i + 1}`]), () => pen, v => pen = v, swatch(v => PENS[v]), draft); group("wTools", [["pen", "Pen"], ...Object.keys(STAMPS).map(k => [k, k[0].toUpperCase() + k.slice(1)])], () => tool, v => tool = v, null, draft);
for (const [id, k] of [["wMsg", "m"], ["wName", "n"], ["wSong", "song"], ["wLink", "link"], ["wWhen", "when"]]) $(id).oninput = () => { D[k] = $(id).value; draft(); };
$("idea").onclick = () => { const pool = D.kind === "note" ? MOODS[S.wall.mood][3] : IDEAS[D.kind], t = pool[ideaN++ % pool.length]; if (D.kind === "doodle" || (D.m && ![...Object.values(IDEAS), ...Object.values(MOODS).map(m => m[3])].flat().includes(D.m))) $("ideaText").textContent = t; else { D.m = $("wMsg").value = t; $("wMsg").focus(); draft(); } };
let cur = null; const pad = $("pad"), at = e => { const r = pad.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 640 / r.width), Math.round((e.clientY - r.top) * 440 / r.height)]; };
let padFrame = 0; const padSoon = () => { padFrame ||= requestAnimationFrame(() => { padFrame = 0; paintDoodle(pad, D.art); }); };
pad.onpointerdown = e => { if (e.button || cur) return; const [x, y] = at(e); pad.setPointerCapture(e.pointerId); if (D.art.length >= 400) return toast("That's a full doodle. Undo to keep drawing."); cur = tool === "pen" ? { c: pen, w: 9, p: [x, y] } : { c: pen, k: tool, x, y, r: 45 }; cur.id = e.pointerId; Object.defineProperty(cur, "id", { enumerable: false }); D.art.push(cur); padSoon(); };
pad.onpointermove = e => { if (cur?.id !== e.pointerId) return; const [x, y] = at(e); if (cur.p) { const l = cur.p.length; if (l < 1600 && Math.hypot(x - cur.p[l - 2], y - cur.p[l - 1]) > 4) cur.p.push(x, y); } else cur.r = Math.round(Math.min(200, Math.max(45, Math.hypot(x - cur.x, y - cur.y)))); padSoon(); };
pad.onpointerup = pad.onpointercancel = e => { if (cur?.id === e.pointerId) { cur = null; draft(); } }; $("wUndo").onclick = () => { D.art.pop(); draft(); };
function openWish() { $("wishT").textContent = MOODS[S.wall.mood][1]; draft(); $("wish").showModal(); }
$("wishForm").onsubmit = async e => {
  e.preventDefault(); D.m = D.m.trim(); D.n = D.n.trim(); const bad = (t, id) => { $("wErr").textContent = t; if (id) $(id).focus(); };
  if (D.kind === "doodle" ? !D.art.length : D.kind === "song" ? !D.song.trim() : !D.m) return bad({ doodle: "Draw something first.", song: "Add the song's name.", note: "Write your wish first.", memory: "Tell the memory first.", coupon: "Say what the coupon is good for." }[D.kind], { doodle: "", song: "wSong" }[D.kind] ?? "wMsg");
  if (D.kind === "song" && D.link && !/^https:\/\//.test(D.link)) return bad("Links need to start with https://", "wLink"); if (!D.n) return bad("Add your name.", "wName");
  if (JSON.stringify(D.art).length > 55000) return bad("This doodle is too detailed to send. Undo a few strokes.");
  const go1 = $("wishForm").querySelector(".end .btn"), token = D.token ??= crypto.randomUUID(), sealed = go1.textContent; go1.disabled = true; go1.textContent = "Sending…"; $("wErr").textContent = ""; busy++; // the same token on a retry, so one wish can't be posted twice
  try {
    const { n, kind, m, paper, shape, tape, stickers, art, song, link, when, treat, mini } = D;
    const id = await rpc("post_wish", { p_slug: S.slug, p: { n, kind, m, paper, shape, tape, stickers, art: kind === "doodle" ? art : [], song: kind === "song" ? song : "", link: kind === "song" ? link : "", when: kind === "memory" ? when : "", treat, mini }, p_token: token });
    if (mini) save("wall-mini", mini); else forget("wall-mini");
    tokens[id] = token; save("wall-tokens", tokens); $("sentEnv").replaceChildren(envEl(D)); D = blank(); D.n = n; ["wMsg", "wSong", "wLink", "wWhen"].forEach(i => $(i).value = ""); $("ideaText").textContent = ""; $("wish").close();
    if (!await loadWall(S.slug, true)) S.total++; $("sentP").textContent = `${nameOf()} ${isDay() ? "can open it now" : `will open it on ${niceDate()}`}. That's ${S.total} ${S.total === 1 ? "wish" : "wishes"} so far. Who else should be on this wall?`; $("sent").showModal(); confetti(); buzz([20, 60, 40]);
  } catch (x) { const t = why(x); bad(t); if (!$("wish").open) toast(t); } finally { busy--; go1.disabled = false; go1.textContent = sealed; }
};
$("invite").onclick = () => { $("sent").close(); openShare(); }; $("mine").onclick = () => { $("sent").close(); goHome(); };

/* Sharing */
function shareText() {
  const n = nameOf(), secret = S.wall.kind === "surprise" && !S.claimed;
  if (S.open) return `It's ${n}'s birthday! Add a wish to the wall: ${wallLink()}`;
  if (secret) return `Shh! We're making ${n} a surprise birthday wall. Add your wish: ${wallLink()}`;
  return S.owner ? `My birthday's coming up! Leave me a wish. It stays sealed until ${niceDate()}. ${wallLink()}` : `${n}'s birthday is coming up! Leave a wish. It stays sealed until ${niceDate()}. ${wallLink()}`;
}
function qrModules() { const q = qrcode(0, "M"); q.addData(wallLink()); q.make(); return q; }
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function backdrop(g, p, X, Y) {
  g.fillStyle = p[1]; g.fillRect(0, 0, X, Y); const [u, w, h] = wallTile(W().look), t = await loadImg(u), k = [1.3, 1.8, 2.6][W().look.size]; for (let y = 0; y < Y; y += h * k) for (let x = 0; x < X; x += w * k) g.drawImage(t, x, y, w * k + .5, h * k + .5);
  const fl = await loadImg(svgUri(1400, 90, garland(W().look.hang, p))); g.drawImage(fl, 0, 0, 2100, 135);
}
const wrapText = (g, text, size, face, max) => { let lines; do { g.font = face.replace(/\d+px/, size + "px"); lines = [""]; for (const wd of text.split(" ")) { const n = (lines.at(-1) + " " + wd).trim(); if (g.measureText(n).width > max && lines.at(-1)) lines.push(wd); else lines[lines.length - 1] = n; } size -= 6; } while (size > 40 && (lines.length > 3 || lines.some(l => g.measureText(l).width > max))); return [lines, size + 6]; };
async function story(cv) {
  const [X, Y] = [cv.width = 1080, cv.height = 1920], g = cv.getContext("2d"), p = palette(W().look), f = FONTS[W().font], font = `${f[2]} 100px "${f[1]}"`;
  await Promise.all([document.fonts.load(font), document.fonts.load('800 60px Grandstander'), document.fonts.load('600 40px "Shantell Sans"')]).catch(() => {});
  await backdrop(g, p, X, Y);
  g.textAlign = "center"; const wrap = (...a) => wrapText(g, ...a);
  const [lines, size] = wrap(titleText(), 124, font, 800), bh = lines.length * size * 1.15 + 190; g.save(); g.translate(X / 2, 210 + bh / 2); g.rotate(-.02); g.shadowColor = "#3a223355"; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = "#fff"; g.fillRect(-460, -bh / 2, 920, bh); g.shadowColor = "transparent"; g.fillStyle = p[2]; lines.forEach((l, i) => g.fillText(l, 0, -bh / 2 + 60 + size * (.85 + i * 1.15))); g.fillStyle = INK; g.font = '600 46px "Shantell Sans"'; g.fillText(W().kind === "self" || S.claimed ? (S.owner ? "Leave me a wish!" : "Leave a wish!") : "Help us surprise them!", 0, bh / 2 - 46); g.restore();
  const c = myCake(), ci = await loadImg(svgUri(c.w * 3, c.h * 3, c.body, c.box)), top = 250 + bh, room = 1400 - top, s = Math.min(room / c.h, 2.5); g.drawImage(ci, X / 2 - c.w * s / 2, top + (room - c.h * s) / 2, c.w * s, c.h * s);
  g.fillStyle = "#fff"; g.fillRect(150, 1430, 780, 330); const q = qrModules(), n = q.getModuleCount(), m = Math.floor(270 / n); g.fillStyle = INK; for (let r = 0; r < n; r++) for (let d = 0; d < n; d++) if (q.isDark(r, d)) g.fillRect(185 + d * m, 1430 + (330 - n * m) / 2 + r * m, m, m);
  g.textAlign = "left"; g.fillStyle = p[2]; g.font = "800 58px Grandstander"; g.fillText("Scan to add", 490, 1570); g.fillText("your wish", 490, 1636); g.fillStyle = INK; g.font = '600 34px "Shantell Sans"'; g.fillText(`Opens ${niceDate()}`, 490, 1700);
}
function fillShare(box) {
    const link = mk("div", "", "link"), copy = mk("button", "Copy", "soft"); copy.type = "button"; link.append(mk("code", wallLink().replace(/^https?:\/\//, "")), copy);
    copy.onclick = async () => { try { await navigator.clipboard.writeText(wallLink()); copy.textContent = "Copied"; setTimeout(() => copy.textContent = "Copy", 2000); } catch { copy.textContent = "Couldn't copy"; } };
    const cv = mk("canvas"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Story image with the title, cake and a QR code"); const side = mk("div", "", "stack"), wa = mk("a", "WhatsApp", "btn"), img = mk("button", "Share story image", "btn alt"), qr = mk("div", "", "qr");
    wa.href = "https://wa.me/?text=" + encodeURIComponent(shareText()); wa.target = "_blank"; wa.rel = "noopener noreferrer"; wa.style.cssText = "text-decoration:none;text-align:center";
    img.onclick = () => shareCanvas(cv, `${slug()}-birthday-wall.png`, shareText());
    const grid = mk("div", "", "sharegrid"); side.append(wa, img); if (navigator.share && phone.matches) { const more = mk("button", "Other apps", "btn alt"); more.type = "button"; more.onclick = () => navigator.share({ text: shareText() }).catch(e => { if (e.name !== "AbortError") toast("Couldn't open sharing. Copy the link instead."); }); wa.after(more); } side.append(qr); grid.append(cv, side); box.replaceChildren(link, grid); if (S.owner && S.wall.kind === "surprise" && !S.claimed) box.append(claimBox());
    try { qr.innerHTML = qrModules().createSvgTag({ cellSize: 4, margin: 4, scalable: true }); } catch (e) { console.error(e); } img.disabled = true; story(cv).then(() => img.disabled = false, e => { console.error(e); cv.hidden = true; img.hidden = true; });
}
async function shareCanvas(cv, name, text) {
  const b = await new Promise(ok => cv.toBlob(ok, "image/png")); if (!b) return toast("Couldn't make the image. Try again.");
  const file = new File([b], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file], text }); } catch (e) { if (e.name === "AbortError") return; } } // closed the share sheet, or sharing is blocked and we save instead
  const a = mk("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("Image saved to your downloads.");
}
function claimBox() {
  const box = mk("div", "", "hint"), b = mk("button", "Get the birthday link", "soft"), out = mk("div"); b.type = "button"; box.style.marginTop = "1rem";
  box.append(mk("strong", `The secret link for ${nameOf()}`), mk("p", `Send this one only to ${nameOf()}. From ${niceDate()} it hands the wall over to them. Whoever opens it first can claim the wall.`), b, out);
  b.onclick = async () => { b.disabled = true; try { const url = `${HOME}#claim=${await rpc("new_claim", { p_slug: S.slug })}`, row = mk("div", "", "link"), c = mk("button", "Copy", "soft"); c.type = "button"; c.onclick = async () => { try { await navigator.clipboard.writeText(url); c.textContent = "Copied"; } catch { c.textContent = "Couldn't copy"; } }; row.append(mk("code", url.replace(/^https?:\/\//, "")), c); out.replaceChildren(row, mk("p", "Copy it now. Getting a new link turns this one off.")); b.textContent = "Get a new link"; } catch (e) { toast(why(e)); } b.disabled = false; };
  return box;
}
function openShare() { fillShare($("share").querySelector(".sharebox")); $("share").showModal(); }

/* Opening wishes one at a time */
function openWishes() { $("opener").showModal(); nextWish(); }
function nextWish() {
  const left = S.wishes.filter(w => !w.opened && !locked(w)), w = left.at(-1), st = $("stage"); $("count").textContent = left.length ? `${left.length} to open` : "All opened";
  if (!w) { const b = mk("div", "", "sayit"), r = mk("div", "", "row"), a = mk("button", "See my wall", "btn"), k = mk("button", "Play my recap", "btn alt"), caps = S.wishes.filter(locked).length; a.onclick = () => $("opener").close(); k.onclick = () => { $("opener").close(); openRecap(); }; r.append(a, k); b.append(mk("h2", "That's everyone who loves you"), mk("p", `${S.total - caps} ${S.total - caps === 1 ? "wish" : "wishes"}, all yours to keep.${caps ? ` Plus ${caps} locked until next year.` : ""}`), r); st.replaceChildren(b); confetti(120); return; }
  const e = envEl(w, "button"); e.setAttribute("aria-label", `Open the wish from ${w.n}`); e.classList.add("invite"); st.replaceChildren(e, mk("p", "Tap to open", "taphint")); e.focus();
  e.onclick = () => { if (e.classList.contains("open")) return; e.classList.add("open"); buzz(25); setTimeout(() => { if (!$("opener").open || !e.isConnected) return; const n = noteEl(w), r = mk("div", "", "row"), pub = mk("button", "Put it on the wall", "btn"), priv = mk("button", "Keep it private", "btn alt"); const pick = async v => { pub.disabled = priv.disabled = true; if (await setWish(w, { opened: true, pub: v })) nextWish(); else pub.disabled = priv.disabled = false; }; pub.onclick = () => pick(true); priv.onclick = () => pick(false); r.append(pub, priv); st.replaceChildren(n, r); pub.focus(); confetti(30); const cv = n.querySelector("canvas"); if (cv) replay(cv, w.art); }, 550); };
}
$("opener").addEventListener("close", change);

/* Keeping it */
function printWall(mode) {
  if (!window.print) return toast("This browser can't print. Open the wall in Safari or Chrome.");
  printing = mode; $("keep").close(); wallView();
  // Phones carry on running while the print window is open, so private wishes only return once it closes
  const done = () => { if (printing) { printing = false; wallView(); } };
  setTimeout(() => { addEventListener("afterprint", done, { once: true }); window.print(); setTimeout(() => addEventListener("pointerdown", done, { once: true }), 500); }, 150);
}
$("printPub").onclick = () => printWall("pub"); $("printAll").onclick = () => printWall("all");

/* Shareable cards: awards, thank-you and recap all use one poster */
let posterRun = 0;
async function poster(cv, { top, big, text = "" }) {
  const run = ++posterRun, off = mk("canvas"), X = off.width = 1080, Y = off.height = 1920, g = off.getContext("2d"), p = palette(W().look), f = FONTS[W().font], face = `${f[2]} 100px "${f[1]}"`, body = '600 50px "Shantell Sans"';
  cv.setAttribute("aria-label", [top, big, text].filter(Boolean).join(". "));
  await Promise.all([document.fonts.load(face), document.fonts.load(body), document.fonts.load("800 50px Grandstander")]).catch(() => {});
  await backdrop(g, p, X, Y); g.textAlign = "center";
  const [bl, bs] = wrapText(g, big, big.length < 5 ? 300 : 150, face, 780), [tl, ts] = text ? wrapText(g, text, 54, body, 760) : [[], 0], bh = 230 + bl.length * bs * 1.15 + tl.length * ts * 1.35;
  const c = myCake(), k = Math.min(2.1, (Y - 400 - bh) / c.h), all = bh + 60 + c.h * k, y0 = Math.max(170, (Y - 90 - all) / 2 + 60);
  g.save(); g.translate(X / 2, y0 + bh / 2); g.rotate(-.02); g.shadowColor = "#3a223355"; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = "#fff"; g.fillRect(-460, -bh / 2, 920, bh); g.shadowColor = "transparent";
  g.fillStyle = INK; const [hl, hs] = wrapText(g, top, 54, body, 780); hl.slice(0, 1).forEach(l => g.fillText(l, 0, -bh / 2 + 60 + hs * .8));
  g.fillStyle = p[2]; g.font = face.replace("100px", bs + "px"); bl.forEach((l, i) => g.fillText(l, 0, -bh / 2 + 130 + bs * (.85 + i * 1.15)));
  g.fillStyle = INK; g.font = body.replace("50px", ts + "px"); tl.forEach((l, i) => g.fillText(l, 0, -bh / 2 + 165 + bl.length * bs * 1.15 + ts * (.8 + i * 1.35))); g.restore();
  const img = await loadImg(svgUri(c.w * 3, c.h * 3, c.body, c.box)); g.drawImage(img, X / 2 - c.w * k / 2, y0 + bh + 60, c.w * k, c.h * k);
  g.font = "800 40px Grandstander"; const foot = "Make yours: " + HOME.replace(/^https?:\/\//, "").replace(/\/$/, ""), fw = Math.min(900, g.measureText(foot).width + 80); g.fillStyle = "#fff"; g.fillRect(X / 2 - fw / 2, Y - 130, fw, 76); g.fillStyle = INK; g.fillText(foot, X / 2, Y - 80, 840);
  if (run !== posterRun) return false; // a newer card was asked for while this one was drawing
  cv.width = X; cv.height = Y; cv.getContext("2d").drawImage(off, 0, 0); return true;
}
let slides = [], slide = 0;
const paintCard = async () => { $("cardShare").disabled = true; try { if (await poster($("cardCv"), slides[slide])) $("cardShare").disabled = false; } catch (e) { console.error(e); toast("Couldn't draw that card."); } };
function showCard(title, list, mode) {
  slides = list; slide = 0; $("cardT").textContent = title; $("cardMsg").hidden = mode !== "thanks"; $("slideNav").hidden = list.length < 2; $("cardShare").textContent = list.length > 1 ? "Share this slide" : "Share image"; turn(0); $("cardDlg").showModal();
}
function turn(n) { slide = Math.min(slides.length - 1, Math.max(0, slide + n)); $("slideN").textContent = `${slide + 1} of ${slides.length}`; $("slideBack").disabled = !slide; $("slideNext").disabled = slide === slides.length - 1; paintCard(); }
$("slideBack").onclick = () => turn(-1); $("slideNext").onclick = () => turn(1);
$("cardShare").onclick = () => shareCanvas($("cardCv"), `${slug()}-birthday-card.png`, HOME);
let thanksTimer; $("thanks").oninput = () => { slides = [{ top: "To everyone on my wall", big: "Thank you!", text: $("thanks").value.trim() }]; clearTimeout(thanksTimer); thanksTimer = setTimeout(paintCard, 250); };
function openThanks() { $("thanks").value ||= "You made my day. I read every single one."; showCard("Thank-you card", [{ top: "To everyone on my wall", big: "Thank you!", text: $("thanks").value }], "thanks"); }
const shareAward = w => showCard("Share this award", [{ top: `${w.n} wins`, big: w.award, text: `on ${nameOf()}'s birthday wall` }]);
function partyRow() { const d = mk("div", "", "party"); for (const [t, f] of [["Birthday recap", openRecap], ["Thank-you card", openThanks], ["Save or print", () => $("keep").showModal()]]) { const b = mk("button", t, "soft"); b.onclick = f; d.append(b); } return d; }
const DULL = new Set("about after again also always another because been before being could does doesn done ever every from good have here into just like made make more much need never only other over really should since some still than that their them then there these they thing this time very want were what when where which while will with without would year years your you're birthday happy".split(" "));
function openRecap() { // quotes only wishes that are on the wall, so nothing private slips out
  const pub = S.wishes.filter(w => w.opened && w.pub), tally = l => [...l.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0];
  const out = [{ top: "My birthday in numbers", big: String(S.total), text: S.total === 1 ? "wish landed on my wall" : "wishes landed on my wall" }];
  const word = tally(pub.flatMap(w => [...new Set(w.m.toLowerCase().match(/\p{L}[\p{L}\p{M}']{3,}/gu) || [])]).filter(x => !DULL.has(x))); if (word?.[1] > 1) out.push({ top: "My friends' favourite word", big: `"${word[0]}"`, text: `It came up in ${word[1]} wishes` });
  const cp = pub.find(w => w.kind === "coupon"); if (cp) out.push({ top: "I'm holding you to this", big: "Coupon", text: `${cp.m} (${cp.n})` });
  for (const w of pub.filter(w => w.award).slice(0, 3)) out.push({ top: `${w.n} wins`, big: w.award });
  const best = [...S.scores].sort((a, b) => b.s - a.s)[0]; if (S.wall.quiz.on && best) out.push({ top: "Knows me best", big: best.n, text: `${best.s} out of ${quizQs().length} on my quiz` });
  out.push({ top: "That's a wrap", big: "Best birthday yet", text: "Thank you, all of you" }); showCard("Birthday recap", out);
}

/* Awards */
const AWARDS = ["Made me cry", "Funniest", "Best memory", "Best doodle", "Biggest surprise", "Knows me too well"]; let prize = null;
group("awards", AWARDS.map(a => [a, a]), () => prize?.pick, v => { prize.pick = v; $("awardOwn").value = ""; }, null, () => syncs.forEach(f => f()));
function openAward(w) { prize = { w, pick: AWARDS.includes(w.award) ? w.award : "" }; $("awardP").textContent = `For ${w.n}. Everyone who can see the wish sees the award.`; $("awardOwn").value = w.award && !prize.pick ? w.award : ""; syncs.forEach(f => f()); $("award").showModal(); }
$("awardOwn").oninput = () => { prize.pick = ""; syncs.forEach(f => f()); };
$("awardOk").onclick = () => { const a = $("awardOwn").value.trim() || prize.pick; if (!a) return toast("Pick an award first."); $("award").close(); setWish(prize.w, { award: a }).then(ok => ok && confetti(30)); };
$("awardNone").onclick = () => { $("award").close(); setWish(prize.w, { award: "" }); };

/* Birthday quiz */
const quizQs = () => S.wall.quiz.qs.filter(q => q.q.trim() && (q.r === undefined || q.a[q.r].trim()) && q.a.filter(a => a.trim()).length > 1);
bind("fQuiz", () => W().quiz.on, v => W().quiz.on = v);
// Every question box is built once; only as many as the quiz has are shown
Array.from({ length: MAXQS }, (_, i) => {
  const fs = mk("fieldset", "", "qset"), input = (id, label, max) => { const e = mk("input", "", "f"); e.id = id; e.maxLength = max; e.setAttribute("aria-label", label); return e; };
  fs.append(mk("legend", `Question ${i + 1}`), input(`q${i}`, `Question ${i + 1}`, 80));
  [0, 1, 2].forEach(j => { const row = mk("div", "", "qrow"), rad = mk("input"); rad.type = "radio"; rad.name = `right${i}`; rad.setAttribute("aria-label", `Answer ${j + 1} is right`); rad.onchange = () => { W().quiz.qs[i].r = j; change(); }; syncs.push(() => rad.checked = W().quiz.qs[i]?.r === j); row.append(rad, input(`q${i}a${j}`, `Question ${i + 1}, answer ${j + 1}`, 40)); fs.append(row); });
  const x = mk("button", "Remove question", "soft"); x.type = "button"; x.setAttribute("aria-label", `Remove question ${i + 1}`); x.onclick = () => { W().quiz.qs.splice(i, 1); change(); $(`q${Math.min(i, W().quiz.qs.length - 1)}`).focus(); }; fs.append(x);
  syncs.push(() => { const n = W().quiz.qs.length; fs.hidden = i >= n; x.hidden = n <= 3; });
  $("quizEdit").append(fs); bind(`q${i}`, () => W().quiz.qs[i]?.q ?? "", v => W().quiz.qs[i].q = v); [0, 1, 2].forEach(j => bind(`q${i}a${j}`, () => W().quiz.qs[i]?.a[j] ?? "", v => W().quiz.qs[i].a[j] = v));
});
syncs.push(() => $("addQ").hidden = W().quiz.qs.length >= MAXQS);
$("addQ").onclick = () => { const q = W().quiz.qs; if (q.length >= MAXQS) return; q.push(newQ()); change(); $(`q${q.length - 1}`).focus(); };
// The first 10 names, then a button that shows everyone else
function boardEl(scores) {
  const ol = mk("ol", "", "board"), add = (x, i) => { const li = mk("li"); li.append(mk("b", `${i + 1}. ${x.n}`), mk("span", String(x.s))); ol.append(li); return li; };
  scores.slice(0, 10).forEach(add); if (scores.length <= 10) return [ol];
  const more = mk("button", `Show ${scores.length - 10} more`, "soft"); more.type = "button";
  more.onclick = () => { const first = scores.slice(10).map((x, i) => add(x, i + 10))[0]; more.remove(); first.tabIndex = -1; first.focus(); };
  return [ol, more];
}
function openBoard() {
  const n = S.scores.length, of = quizQs().length; $("quizT").textContent = "Quiz leaderboard";
  $("quizBody").replaceChildren(...n ? [mk("p", `${n} ${n === 1 ? "person has" : "people have"} played. The number is how many they got right${of ? ` out of ${of}` : ""}.`), ...boardEl(S.scores)] : [mk("p", "Nobody has played yet. Friends can start your quiz from your wall.")]); $("quiz").showModal();
}
function playQuiz() {
  const qs = S.wall.quiz.qs, body = $("quizBody"), picks = []; let name = D.n.trim(); $("quizT").textContent = `How well do you know ${nameOf()}?`;
  const finish = async () => {
    body.replaceChildren(mk("p", "Checking your answers…")); let r; try { r = await rpc("play_quiz", { p_slug: S.slug, p_name: name, p_device: device, p_answers: picks }); } catch (e) { body.replaceChildren(mk("p", why(e))); return; }
    S.scores = r.scores; const all = r.score === qs.length, marks = mk("ul", "", "board"); qs.forEach((q, i) => { const li = mk("li"); li.append(mk("b", q.q), mk("span", picks[i] === r.right[i] ? "Right!" : `It's ${q.a[r.right[i]]}`)); marks.append(li); });
    const b = mk("button", "Now leave a wish", "btn"); b.onclick = () => { $("quiz").close(); D.n = $("wName").value = name; openWish(); };
    body.replaceChildren(mk("h3", `${r.score} of ${qs.length}. ${all ? "You know them inside out!" : r.score ? "Not bad at all." : "Time for a long catch-up."}`), marks, mk("h3", "Leaderboard"), ...boardEl(r.scores), mk("p", "Only your first try counts here."), b); b.focus(); if (all) confetti();
  };
  const next = i => { if (i === qs.length) return finish(); const list = mk("div", "", "answers"); qs[i].a.forEach((a, j) => { if (!a.trim()) return; const b = mk("button", a); b.onclick = () => { picks[i] = j; next(i + 1); }; list.append(b); }); body.replaceChildren(mk("p", `Question ${i + 1} of ${qs.length}`), mk("h3", qs[i].q), list); list.firstChild?.focus(); };
  const form = mk("form"), lab = mk("label", "Your name"), inp = mk("input", "", "f"), b = mk("button", "Start", "btn"); inp.id = "quizName"; lab.htmlFor = "quizName"; inp.maxLength = 40; inp.required = true; inp.value = name; form.append(lab, inp, b); form.onsubmit = e => { e.preventDefault(); name = inp.value.trim(); if (name) next(0); };
  body.replaceChildren(form); $("quiz").showModal(); inp.focus();
}

/* ---------- Accounts ---------- */
let mode = "in";
const AUTH = { in: ["Sign in", "Sign in", "current-password"], up: ["Create your account", "Create account", "new-password"], forgot: ["Reset your password", "Email me a link", ""], fresh: ["Choose a new password", "Save password", "new-password"] };
function openAuth(m, text = "") {
  mode = m; const [t, b, ac] = AUTH[m]; $("authT").textContent = t; $("authGo").textContent = b; $("authP").textContent = text; $("authErr").textContent = ""; $("authForm").hidden = false; $("authE").hidden = m === "fresh"; $("email").disabled = m === "fresh"; $("authW").hidden = m === "forgot"; $("pw").disabled = m === "forgot"; $("pw").value = ""; $("pw").autocomplete = ac || "off";
  const alt = (label, to) => { const x = mk("button", label, "soft"); x.type = "button"; x.onclick = () => openAuth(to, m === "up" || to === "up" ? $("authP").textContent : ""); return x; };
  $("authAlt").replaceChildren(...(m === "in" ? [alt("Create an account", "up"), alt("Forgot password?", "forgot")] : m === "fresh" ? [] : [alt("I have an account", "in")])); $("authAlt").style.marginTop = "1rem"; if (!$("auth").open) $("auth").showModal();
}
const told = (t, p) => { $("authT").textContent = t; $("authP").textContent = p; $("authForm").hidden = true; $("authAlt").replaceChildren(); };
// The email link signs in whichever device opens it, so this device keeps trying until the address is confirmed.
function waitForEmail(email, password) {
  told("Check your email", `Open the link we sent to ${email}. Any device works, and this page carries on by itself.`);
  const note = mk("p"), b = mk("button", "I opened the link", "btn"), until = Date.now() + 10 * 60e3; note.setAttribute("role", "status"); let busy = false, done = false;
  const attempt = async tapped => {
    if (busy || done) return; busy = true; let error; try { ({ error } = await sb.auth.signInWithPassword({ email, password })); } catch (x) { error = x; } busy = false; if (done) { if (!error) await arrived(); return; }
    if (!error) { stop(); $("auth").close(); toast("Email confirmed. You're signed in."); return arrived(); }
    if (error.code === "invalid_credentials") { stop(); return openAuth("in", "You may already have an account with this email. Sign in, or reset your password."); }
    if (tapped) note.textContent = error.code === "email_not_confirmed" ? "Not confirmed yet. Open the link in your email, then try again." : "That didn't work. Wait a minute, then try again.";
  };
  const timer = setInterval(() => Date.now() > until ? clearInterval(timer) : attempt(), 15e3), back = () => attempt();
  const stop = () => { done = true; clearInterval(timer); removeEventListener("focus", back); $("auth").removeEventListener("close", stop); };
  addEventListener("focus", back); $("auth").addEventListener("close", stop); b.type = "button"; b.onclick = () => attempt(true); $("authAlt").replaceChildren(b, note); b.focus();
}
$("authForm").onsubmit = async e => {
  e.preventDefault(); const email = $("email").value.trim(), password = $("pw").value; $("authErr").textContent = ""; $("authGo").disabled = true; $("authGo").textContent = "One moment…"; const ready = () => { $("authGo").disabled = false; $("authGo").textContent = AUTH[mode][1]; };
  try {
    if (mode === "in") { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; $("auth").close(); await arrived(); }
    if (mode === "up") { const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: HOME } }); if (error) throw error; if (data.session) { $("auth").close(); await arrived(); } else waitForEmail(email, password); }
    if (mode === "forgot") { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: HOME }); if (error) throw error; told("Check your email", `If ${email} has an account, a reset link is on its way.`); }
    if (mode === "fresh") { const { error } = await sb.auth.updateUser({ password }); if (error) throw error; $("auth").close(); toast("Password saved."); await arrived(); }
  } catch (x) { if (mode === "in" && x.code === "email_not_confirmed") { ready(); return waitForEmail(email, password); } console.error(x); $("authErr").textContent = { invalid_credentials: "That email and password don't match.", email_not_confirmed: "Open the link in your email first.", user_already_exists: "You already have an account. Sign in instead.", weak_password: "Pick a longer or less common password.", over_email_send_rate_limit: "Too many emails were sent just now. Try again in an hour.", same_password: "That's your current password. Pick a new one." }[x.code] || "That didn't work. Check the details and try again."; }
  ready();
};
function nav() { $("navWalls").hidden = !user; $("navAccount").textContent = user ? "Account" : "Sign in"; }
$("navAccount").onclick = () => { if (!user) return openAuth("in"); $("accE").textContent = `Signed in as ${user.email}`; $("account").showModal(); };
$("navWalls").onclick = () => { closeSetup(); goHome(); }; $("home").onclick = e => { e.preventDefault(); closeSetup(); goHome(); };
$("signOut").onclick = async () => { closeSetup(); await saving; const { error } = await sb.auth.signOut().catch(error => ({ error })); if (error) await sb.auth.signOut({ scope: "local" }).catch(why); user = null; nav(); $("account").close(); goHome(); };
$("delAcc").onclick = () => { $("account").close(); ask("Delete your account?", "Your account, every wall you own and all their wishes will be gone for good.", "Delete everything", async () => { await rpc("delete_account"); await sb.auth.signOut({ scope: "local" }); user = null; nav(); goHome(); toast("Your account is deleted."); }); };
async function myWalls() {
  $("mineBox").hidden = true; if (!user) return; let list; try { list = await rpc("my_walls"); } catch (e) { return toast(why(e)); } $("mineBox").hidden = !list.length;
  $("mineList").replaceChildren(...list.map(w => { const li = mk("li"), a = mk("a", `${w.name}'s wall`), d = mk("button", "Delete", "soft"); a.href = `${HOME}?w=${w.slug}`; d.setAttribute("aria-label", `Delete ${w.name}'s wall`); d.onclick = () => ask(`Delete ${w.name}'s wall?`, `The wall and its ${w.total} ${w.total === 1 ? "wish" : "wishes"} will be gone for good.`, "Delete wall", async () => { await rpc("delete_wall", { p_slug: w.slug }); await myWalls(); }); li.append(a, mk("span", `${w.total} ${w.total === 1 ? "wish" : "wishes"}`), d); return li; }));
}
$("report").onclick = () => $("reportDlg").showModal();
$("reportForm").onsubmit = async e => { e.preventDefault(); const t = $("repW").value.trim(); if (!t) return; const b = e.submitter; b.disabled = true; try { await rpc("report_wall", { p_slug: S.slug, p_reason: t }); $("repW").value = ""; $("reportDlg").close(); toast("Thanks. We'll take a look."); } catch (x) { toast(why(x)); } b.disabled = false; };

/* ---------- Birthday link, and starting up ---------- */
async function claim(token) {
  let info; try { info = await rpc("claim_info", { p_token: token }); } catch (e) { why(e); return dead("That didn't load", "Check your connection, then try again.", "Try again", () => location.reload()); }
  const leave = () => { forget("wall-claim"); goHome(); };
  if (!info) return dead("This link no longer works", "Someone may have made a newer one. Ask the friend who sent it.", "Go to the start", leave);
  if (!info.open) { const [y, m, d] = info.date.split("-").map(Number); return dead("No peeking!", `This link opens on ${new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "long" })}. Keep it safe until then.`, "Go to the start", leave); }
  dead(`Happy birthday, ${str(info.name, 30)}!`, "Your friends made you a wall full of wishes. Make it yours, then open them one by one.", "Make this wall mine", async () => {
    save("wall-claim", token); if (!user) return openAuth("up", "Create an account so the wall is yours to keep.");
    $("goneB").disabled = true; try { const slug = await rpc("claim_wall", { p_token: token }); forget("wall-claim"); history.replaceState(null, "", `${HOME}?w=${slug}`); await loadWall(slug); } catch (e) { toast(why(e)); } $("goneB").disabled = false;
  });
}
async function arrived() { // runs after every sign-in
  user = (await sb.auth.getSession()).data.session?.user ?? null; nav(); if (!user) return;
  const c = read("wall-claim", null); if (c) return claim(c);
  if (read("wall-pending", false) && read(DRAFT, null)) { const k = read(DRAFT, null).kind === "surprise" ? "surprise" : "self"; begin(k); setup(2); return createWall(); }
  if (S.slug) return loadWall(); if (document.body.classList.contains("setup")) return change(); go("start"); // signing in halfway through setup keeps you there
}
document.querySelectorAll("dialog").forEach(d => d.addEventListener("close", () => { if (d.contains($("toast"))) document.body.append($("toast")); }));
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());
sb.auth.onAuthStateChange((event, session) => { user = session?.user ?? null; nav(); if (event === "PASSWORD_RECOVERY") setTimeout(() => openAuth("fresh"), 0); });
(async () => {
  const hash = location.hash, token = hash.match(/^#claim=([0-9a-f]{64})$/)?.[1], slug = new URLSearchParams(location.search).get("w"), cameFromEmail = hash.includes("access_token="), bad = hash.includes("error_code=");
  user = (await sb.auth.getSession()).data.session?.user ?? null; nav();
  if (token) return claim(token); if (slug) return loadWall(slug); go("start");
  if (bad) openAuth("in", "That email link has expired or was already used. Sign in, or ask for a new one."); else if (cameFromEmail && !hash.includes("type=recovery")) {
    const elsewhere = user && !read("wall-claim", null) && !(read("wall-pending", false) && read(DRAFT, null)); await arrived();
    if (elsewhere) { told("Email confirmed", "Started on another device? Go back to it and your wall carries on there. Or close this and make a wall here."); $("auth").showModal(); }
  }
})().catch(e => { why(e); dead("That didn't load", "Check your connection, then try again.", "Try again", () => location.reload()); });
