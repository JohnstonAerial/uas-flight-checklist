// Afterglow sky score: next sunrise and sunset forecast for home. Forecast only (no live satellite or airport blend).
const HOME = { lat: 35.53, lon: -78.68, name: "Willow Springs", zone: "America/New_York" };
const URL_BASE = "https://afterglow-push-test.fisherofmen58.workers.dev/forecast?lat=" + HOME.lat + "&lon=" + HOME.lon + "&format=json&event=";
const APP = "https://afterglow.johnstonaerial.com/";
const BANDS = [["Flat", 0, 25, "#9AA0AE"], ["Fair", 26, 43, "#F4CE23"], ["Good", 44, 69, "#7BD88F"], ["Great", 70, 84, "#FFA24A"], ["Epic", 85, 100, "#FF6FA3"]];
const bandOf = s => BANDS.filter(b => s >= b[1]).pop();
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };
const G = "#121214", S = system({ ground: G, well: "#232326", ink: "#FFFFFF", gray: "#FFFFFFB3", accent: "#F4CE23", muted: "#FFFFFF8C" });
const { t, second, round } = S, TRACK = "#FFFFFF2E", LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const dayKey = (ms, ctx) => formatOf("en-CA", { timeZone: HOME.zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const clock = (ms, ctx) => formatOf(ctx.locale, ctx.units.hours === 12 ? { hour: "numeric", minute: "2-digit", hour12: true, timeZone: HOME.zone } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: HOME.zone }).format(new Date(ms));
// The two events, soonest first. next: the first not yet over (else the last).
const events = ctx => { const e = ctx.state.ev; if (!e) return []; return [["Sunrise", e.sunrise], ["Sunset", e.sunset]].filter(x => x[1]).map(([name, d]) => ({ name, ...d, ms: Date.parse(d.time), band: bandOf(d.score) })).sort((a, b) => a.ms - b.ms); };
const nextOf = (list, now) => list.filter(e => e.ms > now)[0] ?? list[list.length - 1];
const tmrw = (e, ctx) => dayKey(e.ms, ctx) !== dayKey(ctx.now, ctx);
// A flat half sun on a horizon line, in the band color.
const sun = (c, w) => ZStack({ align: "bottom", width: w, height: w / 2 + 2, label: "Sun on the horizon" }, draw([["A", 0.5, 1, 1, 180, 360], ["Z"]], w, w / 2, { fill: c }), Rectangle({ fill: "#FFFFFF59", height: 2, width: w }));
const cloudBar = (name, v, w, c) => HStack({ spacing: 8, height: 24, maxWidth: "infinity" }, second(name, 15, { width: 48, frameAlign: "leading" }),
  ZStack({ align: "leading", width: w, height: 8 }, Capsule({ fill: TRACK, width: w, height: 8 }), v > 0 ? Capsule({ fill: c, width: Math.max(8, w * v / 100), height: 8 }) : null),
  t(v + "%", 15, "semibold", { width: 44, frameAlign: "trailing", monospacedDigit: true }));
const layers = (e, w) => VStack({ spacing: 0, maxWidth: "infinity" }, cloudBar("High", e.high, w, e.band[3]), cloudBar("Mid", e.mid, w, e.band[3]), cloudBar("Low", e.low, w, e.band[3]));
const scale = (e, w) => { const nx = BANDS[BANDS.indexOf(e.band) + 1], at = Math.min(100, e.score) / 100 * w;
  return VStack({ spacing: 8, ...LEFT }, ZStack({ align: "topLeading", width: w, height: 16 },
    HStack({ spacing: 2, frameAlign: "leading", offset: { y: 3 } }, BANDS.map(b => Rectangle({ fill: b === e.band ? b[3] : TRACK, width: (b[2] - b[1] + 1) / 100 * w - 2, height: 10 }))),
    Circle({ fill: "#FFFFFF", width: 16, height: 16, offset: { x: Math.min(at, w - 16) } })),
    second(e.band[0] + " is " + e.band[1] + " to " + e.band[2] + (nx ? ". " + nx[0] + " starts at " + nx[1] + "." : "."), 13, { ...LEFT, minScale: 0.9 })); };

widget = {
  layout: 2,
  initialState: { ev: null },
  refreshMinutes: 30,
  async load(ctx) {
    const get = async kind => { const r = await fetch(URL_BASE + kind); if (!r.ok) throw new Error("HTTP " + r.status + " for forecast " + kind + ": " + (await r.text()).slice(0, 200)); const d = await r.json(); if (!d || d.ok === false || typeof d.score !== "number") throw new Error("Bad forecast reply for " + kind); return { score: d.score, label: d.label ?? bandOf(d.score)[0], high: d.high ?? 0, mid: d.mid ?? 0, low: d.low ?? 0, time: d.time }; };
    const [sunrise, sunset] = await Promise.all([get("sunrise"), get("sunset")]);
    ctx.state.ev = { sunrise, sunset };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { return events(ctx).filter(e => e.ms > ctx.now).map(e => ({ at: e.ms + 60000, state: {} })); },
  render(ctx) {
    const W = ctx.width, f = ctx.family, list = events(ctx), root = { ...S.root, align: "leading" };
    if (!list.length) return VStack({ ...root, spacing: 4 }, second("Sky score", 13, LEFT), t("--", 48, "bold", LEFT), t(ctx.loadError ? "No score" : "Loading", 17, "semibold", LEFT));
    const nx = nextOf(list, ctx.now), head = e => e.name + " " + clock(e.ms, ctx), tag = e => e.label + (tmrw(e, ctx) ? " \u00B7 tmrw" : "");
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: f === "medium" ? "bottomTrailing" : "trailing" }), open = Link(APP, HStack({ spacing: 6, height: 32, ...LEFT }, Icon("arrow-square-out", { font: 17, color: "#F4CE23" }), t("Open Afterglow", 15, "semibold", { color: "#F4CE23" })));
    const ghost = Rectangle({ fill: "#00000000", width: 32, height: 32 });
    if (f === "small") return VStack({ ...root, spacing: 2 }, second(head(nx), 13, LEFT), HStack({ align: "bottom", ...LEFT }, t(nx.score, 48, "bold", { color: nx.band[3], accentable: true, contentTransition: "numericText" }), Spacer(), sun(nx.band[3], 44)), t(tag(nx), 17, "semibold", { color: nx.band[3], ...LEFT }), second("Forecast", 15, { ...LEFT, color: S.muted, padding: { top: 4 } }));
    const colW = (W - 40 - 12) / 2, col = (e, last) => VStack({ spacing: 2, width: colW, align: "leading" }, second(head(e), 15, LEFT),
      HStack({ align: "bottom", ...LEFT }, t(e.score, 34, "bold", { color: e.band[3], accentable: true, contentTransition: "numericText" }), Spacer(), sun(e.band[3], 36)), t(tag(e), 17, "semibold", { color: e.band[3], ...LEFT }),
      HStack({ spacing: 0, align: "bottom", height: 32, ...LEFT }, second("H " + e.high + " M " + e.mid + " L " + e.low, 15), Spacer(), last ? again : ghost));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" }, list.map((e, i) => col(e, i === list.length - 1)));
    const big = f === "extraLarge", bw = W - 40 - 48 - 44 - 16, hd = HStack({ ...LEFT, spacing: 8 }, t(HOME.name, 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }), second("Forecast", 15), again);
    const block = e => VStack({ spacing: big ? 8 : 6, ...LEFT }, HStack({ align: "bottom", spacing: 8, ...LEFT }, t(e.score, 34, "bold", { color: e.band[3], accentable: true }), t(e.label, 17, "semibold", { color: e.band[3] }), Spacer(), second(head(e) + (tmrw(e, ctx) ? " tmrw" : ""), 15)), layers(e, bw));
    const gap = big ? Spacer({ minLength: 8 }) : Spacer({ minLength: 4 });
    return VStack({ ...root, spacing: 0 }, hd, gap, list.map(e => [block(e), gap]), big ? [scale(nx, W - 40), Spacer({ minLength: 8 })] : null, open);
  },
};
