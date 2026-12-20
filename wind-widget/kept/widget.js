// Flight wind at home: wind, gusts and wind at ~400 ft (120 m) from the same model the checklist uses (Open-Meteo, no key).
const HOME = { lat: 35.5257, lon: -78.6797, name: "Willow Springs", zone: "America/New_York" };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const system = ({ ground, well, ink, gray, accent, muted }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };
const YEL = "#F4CE23", TRACK = "#FFFFFF2E", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const S = system({ ground: "#121214", well: "#232326", ink: "#FFFFFF", gray: "#FFFFFFB3", accent: YEL, muted: "#FFFFFF8C" });
const { t, second, round } = S;
const DIRS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const dirOf = d => (typeof d === "number" ? DIRS[Math.round(d / 22.5) % 16] : "");
const n0 = v => (typeof v === "number" ? Math.round(v) : "--");
const hourLabel = (ms, ctx) => formatOf(ctx.locale, ctx.units.hours === 12 ? { hour: "numeric", hour12: true, timeZone: HOME.zone } : { hour: "2-digit", hourCycle: "h23", timeZone: HOME.zone }).format(new Date(ms));
const bar = (name, v, max, w, c, lw = 64) => HStack({ spacing: 8, height: 24, maxWidth: "infinity" }, second(name, 15, { width: lw, frameAlign: "leading" }),
  ZStack({ align: "leading", width: w, height: 8 }, Capsule({ fill: TRACK, width: w, height: 8 }), v > 0 ? Capsule({ fill: c, width: Math.max(8, Math.min(1, v / max) * w), height: 8 }) : null),
  t(n0(v), 15, "semibold", { width: 32, frameAlign: "trailing", monospacedDigit: true }));
const chart = (rows, key, W, h) => Chart({ type: "bar", data: rows.map(r => ({ x: r.label, y: Math.round(r[key]) })), color: YEL, axisColor: "#FFFFFFB3", yAxis: false, barRadius: 3, barWidth: 0.5, height: h, width: W });

widget = {
  layout: 2,
  initialState: { w: null },
  refreshMinutes: 30,
  async load(ctx) {
    const unit = ctx.units.system === "metric" ? "kmh" : "mph";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + HOME.lat.toFixed(2) + "&longitude=" + HOME.lon.toFixed(2) + "&current=wind_speed_10m,wind_gusts_10m,wind_direction_10m&hourly=wind_speed_10m,wind_gusts_10m,wind_speed_120m&wind_speed_unit=" + unit + "&timezone=auto&timeformat=unixtime&forecast_days=2");
    if (!r.ok) throw new Error("HTTP " + r.status + " for wind forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), H = d.hourly;
    if (!d.current || !H || !H.time) throw new Error("Bad wind reply");
    ctx.state.w = { unit: unit === "kmh" ? "km/h" : "mph", wind: d.current.wind_speed_10m, gust: d.current.wind_gusts_10m, dir: d.current.wind_direction_10m,
      hours: H.time.slice(0, 48).map((at, i) => ({ at: at * 1000, w: H.wind_speed_10m[i], g: H.wind_gusts_10m[i], a: H.wind_speed_120m[i] })) };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const W = ctx.width, f = ctx.family, w = ctx.state.w, root = { ...S.root, align: "leading" };
    if (!w) return VStack({ ...root, spacing: 4 }, second("Wind", 15, LEFT), t("--", 48, "bold", LEFT), t(ctx.loadError ? "No data" : "Loading", 17, "semibold", LEFT));
    let i = 0; w.hours.forEach((h, k) => { if (h.at <= ctx.now) i = k; });
    const aloft = w.hours[i]?.a, from = "Wind from " + dirOf(w.dir), u = w.unit;
    const nextHours = w.hours.slice(i + 1, i + 13).filter((h, k) => k % 2 === 1).map(h => ({ ...h, label: hourLabel(h.at, ctx) }));
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: f === "medium" ? "bottomTrailing" : "trailing" });
    const hero = HStack({ align: "bottom", spacing: 4, ...LEFT }, t(n0(w.wind), 48, "bold", { accentable: true, contentTransition: "numericText" }), second(u, 15, { fixedSize: true }));
    if (f === "small") return VStack({ ...root, spacing: 0 }, second(from, 15, LEFT), hero, t("Gusts " + n0(w.gust), 17, "semibold", { color: YEL, ...LEFT }), second("400 ft " + n0(aloft), 15, { ...LEFT, padding: { top: 6 } }));
    const colW = (W - 40 - 12) / 2, mmax = Math.max(30, Math.ceil(Math.max(w.wind || 0, w.gust || 0, aloft || 0) / 10) * 10);
    if (f === "medium") { const rd = 100, ring = ZStack({ width: rd, height: rd, label: "Gust ring" }, Circle({ stroke: TRACK, lineWidth: 10, width: rd - 10, height: rd - 10 }),
        Circle({ stroke: YEL, lineWidth: 10, trim: [0, Math.min(1, (w.gust || 0) / mmax)], rotation: -90, lineCap: "round", width: rd - 10, height: rd - 10 }),
        VStack({ spacing: 0 }, t(n0(w.wind), 34, "bold", { accentable: true }), second(u, 15)));
      return HStack({ ...root, spacing: 16, align: "top" }, ring, VStack({ spacing: 6, align: "leading", ...LEFT, height: 122 }, second(from, 15, LEFT), t("Gusts " + n0(w.gust), 17, "semibold", { color: YEL, ...LEFT }), second("400 ft " + n0(aloft), 15, LEFT), Spacer({ minLength: 0 }), HStack({ ...LEFT, height: 32 }, Spacer(), again))); }
    const big = f === "extraLarge", max = Math.max(30, Math.ceil(Math.max(w.wind || 0, w.gust || 0, aloft || 0, ...nextHours.map(h => h.g || 0)) / 10) * 10), bw = W - 40 - 64 - 32 - 16, gap = Spacer({ minLength: big ? 12 : 6 });
    const hd = HStack({ ...LEFT, spacing: 8 }, t(HOME.name, 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }), second(from, 15), again);
    const block = (title, key, h) => VStack({ spacing: 4, ...LEFT }, second(title, 15, LEFT), chart(nextHours, key, W - 40, h));
    return VStack({ ...root, spacing: 0 }, hd, gap, HStack({ align: "bottom", spacing: 8, ...LEFT }, hero, Spacer(), t("Gusts " + n0(w.gust), 17, "semibold", { color: YEL })), gap,
      bar("Wind", w.wind, max, bw, "#FFFFFF"), bar("Gusts", w.gust, max, bw, YEL), bar("400 ft", aloft, max, bw, "#FFFFFF"), gap,
      block("Gusts next 12 hours, " + u, "g", big ? 96 : 80), big ? [gap, block("400 ft next 12 hours, " + u, "a", 96)] : null);
  },
};
