// Flight conditions at home: cloud ceiling, visibility and temperature from the nearest fresh airport report (the checklist's own METAR Worker).
const HOME = { lat: 35.5257, lon: -78.6797, name: "Willow Springs" };
const METAR_URL = "https://uas-metar.fisherofmen58.workers.dev/metar?lat=35.5&lon=-78.7";
const MAX_MI = 30, MAX_AGE_MIN = 90, TOP_FT = 10000;
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground, ink, gray, accent }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };
const YEL = "#F4CE23", TRACK = "#FFFFFF2E", SOFT = "#FFFFFFB3", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const S = system({ ground: "#121214", ink: "#FFFFFF", gray: SOFT, accent: YEL });
const { t, second, round } = S;
const COVER = { FEW: "Few", SCT: "Sct", BKN: "Bkn", OVC: "Ovc", OVX: "Obscd", VV: "Obscd" }, SOLID = ["BKN", "OVC", "OVX", "VV"];
const comma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const distMi = (a, b, c, d) => { const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 7917.6 * Math.asin(Math.sqrt(h)); };
const ceilingOf = layers => { let c = null; for (const l of layers) if (SOLID.includes(l.c) && typeof l.b === "number" && (c === null || l.b < c)) c = l.b; return c; };
const visOf = v => { if (v == null || v === "") return null; const n = parseFloat(v); return isFinite(n) ? { mi: n, plus: /\+/.test(String(v)) } : null; };
const norm = (st, now) => ({ id: st.icaoId || "?", d: distMi(HOME.lat, HOME.lon, st.lat, st.lon), at: st.obsTime ? st.obsTime * 1000 : null, temp: st.temp, dew: st.dewp, vis: visOf(st.visib),
  layers: (st.clouds || []).filter(c => typeof c.base === "number").map(c => ({ c: c.cover, b: c.base })), ceil: ceilingOf((st.clouds || []).filter(c => typeof c.base === "number").map(c => ({ c: c.cover, b: c.base }))) });
// Text for each reading, in the person's units.
const ceilTxt = e => (e.ceil == null ? "None" : comma(e.ceil));
const visTxt = (e, ctx) => (e.vis ? (ctx.units.system === "metric" ? Math.round(e.vis.mi * 16.09) / 10 + " km" : (e.vis.plus ? e.vis.mi + "+" : e.vis.mi) + " mi") : "--");
const tempTxt = (v, ctx) => (typeof v === "number" ? (ctx.units.temperature === "fahrenheit" ? Math.round(v * 9 / 5 + 32) + "\u00B0F" : Math.round(v) + "\u00B0C") : "--");
const layerTxt = l => (COVER[l.c] || l.c) + " " + comma(l.b);
// The motif: a 0 to 10,000 ft ladder. Broken and overcast layers are wide bars, few and scattered are short; the ceiling is yellow.
const ladder = (e, h) => ZStack({ align: "topLeading", width: 40, height: h, label: "Cloud layers up to " + comma(TOP_FT) + " feet" }, RoundedRectangle({ radius: 12, fill: TRACK, width: 40, height: h }),
  e.layers.map(l => { const solid = SOLID.includes(l.c); return Capsule({ fill: l.b === e.ceil ? YEL : SOFT, width: solid ? 40 : 22, height: 6, offset: { x: solid ? 0 : 9, y: Math.max(0, Math.min(h - 6, h - Math.min(1, l.b / TOP_FT) * h - 3)) } }); }));
const row = (label, value) => HStack({ height: 28, maxWidth: "infinity" }, second(label, 15), Spacer(), t(value, 17, "semibold"));

widget = {
  layout: 2,
  initialState: { st: null, near: [] },
  refreshMinutes: 30,
  async load(ctx) {
    const r = await fetch(METAR_URL);
    if (!r.ok) throw new Error("HTTP " + r.status + " for airport reports: " + (await r.text()).slice(0, 200));
    const list = await r.json();
    if (!Array.isArray(list) || !list.length) throw new Error("No airport reports");
    const all = list.map(st => norm(st, ctx.now)).filter(x => isFinite(x.d)).sort((a, b) => a.d - b.d);
    let pool = all.filter(x => x.d <= MAX_MI); if (!pool.length) pool = [all[0]];
    const fresh = pool.filter(x => x.at === null || (ctx.now - x.at) / 60000 <= MAX_AGE_MIN); if (fresh.length) pool = fresh;
    ctx.state.st = pool[0];
    ctx.state.near = pool.slice(1, 5).map(x => ({ id: x.id, d: x.d, ceil: x.ceil, vis: x.vis }));
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const W = ctx.width, f = ctx.family, e = ctx.state.st, root = { ...S.root, align: "leading" };
    if (!e) return VStack({ ...root, spacing: 4 }, second("Ceiling", 15, LEFT), t("--", 34, "bold", LEFT), t(ctx.loadError ? "No report" : "Loading", 17, "semibold", LEFT));
    const hero = (size) => HStack({ align: "bottom", spacing: 4, ...LEFT }, t(ceilTxt(e), size, "bold", { accentable: true, contentTransition: "numericText" }), e.ceil == null ? null : second("ft", 15, { fixedSize: true }));
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: f === "medium" ? "topTrailing" : "trailing" });
    if (f === "small") return VStack({ ...root, spacing: 4 }, second(e.id + " ceiling", 15, LEFT), hero(34), t("Vis " + visTxt(e, ctx), 17, "semibold", LEFT), t("Temp " + tempTxt(e.temp, ctx), 17, "semibold", LEFT));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "top" }, ladder(e, 100),
      ZStack({ align: "topTrailing", ...FULL }, VStack({ spacing: 8, align: "leading", ...LEFT }, second(e.id + " ceiling", 15, LEFT), hero(28), t("Visibility " + visTxt(e, ctx), 17, "semibold", LEFT), t("Temperature " + tempTxt(e.temp, ctx), 17, "semibold", LEFT)), again));
    const big = f === "extraLarge", hd = HStack({ ...LEFT, spacing: 8 }, t(HOME.name, 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }), second("Airport report", 15), again);
    const layersTxt = e.layers.length ? e.layers.slice(0, 3).map(l => second(layerTxt(l), 15, LEFT)) : [second("Sky clear", 15, LEFT)];
    const rows3 = [row("Visibility", visTxt(e, ctx)), row("Temperature", tempTxt(e.temp, ctx)), row("Dew point", tempTxt(e.dew, ctx))];
    const top = HStack({ spacing: 16, align: "top", ...LEFT }, ladder(e, big ? 262 : 140), VStack({ spacing: 6, align: "leading", ...LEFT }, second("Ceiling", 15, LEFT), hero(big ? 48 : 34), layersTxt, big ? [Spacer({ minLength: 8 }), rows3] : null));
    const foot = HStack({ spacing: 4, padding: { top: 8 }, ...LEFT }, second(e.id + " \u00B7 " + Math.round(e.d) + " mi \u00B7", 15, { fixedSize: true }), e.at ? Text({ date: e.at, style: "relative" }, { font: 15, color: SOFT, lineLimit: 1 }) : null);
    const near = ctx.state.near, gap = Spacer({ minLength: big ? 12 : 6 });
    const nearRow = x => HStack({ height: 28, spacing: 8, maxWidth: "infinity" }, t(x.id, 15, "semibold", { width: 52, frameAlign: "leading" }), second(Math.round(x.d) + " mi", 15, { width: 56, frameAlign: "leading" }), second(x.ceil == null ? "No ceiling" : "Ceil " + comma(x.ceil), 15, LEFT), t(visTxt(x, ctx), 15, "semibold", { fixedSize: true }));
    return VStack({ ...root, spacing: 0 }, hd, gap, top, gap, big ? null : rows3, foot,
      big && near.length ? [gap, second("Other airports nearby", 15, { ...LEFT, padding: { bottom: 6 } }), near.map(nearRow)] : null);
  },
};
