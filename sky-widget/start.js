// ICONS. `Icon(name, {style, fill})` draws Phosphor Icons by their names ("arrow-up-right"), in a square of 1.2 x the font. No SF Symbols, no logos. The drawing is smaller than its square: font 17 beside words and in buttons, 20 in a tile. Find a name: `check.mjs --icons coffee rain`.
// STYLES. No `style`: lines, for controls and beside words; bold at weight semibold or more, also an inherited one ("bold" and "regular" force it). "fill": solid, for the on state, tiny sizes and busy ground. "duotone": thin lines over a pale shape, for things (sun, cup, pet) from font 17 on: take it where icons tell rows or cells apart, and for an empty state. The prop `fill` gives that shape a second color: the thing's own or the accent. Keep it far from the lines' color in both modes, as in `Icon("sun", {font: 28, style: "duotone", color: "#3A2A00", fill: "#FFC53D"})`; under white lines take a middle or deep tone. A tinted or clear Home Screen drops that color: never show a state by it. 1 style for the things of a widget, plus "fill" for on. plus, minus, x, check, checks and dots-three keep lines: fill and duotone put them in a box. fill does so with waves, chart-line and list-checks too, and puts snowflake on a disc.
// AN IDEA that you may use, not a rule: if the widget is about 1 thing that an icon shows well (a cat, a plant, a coffee, a race, a target), 1 duotone icon of it in 2 colors, font 40 to 56, can name the subject in the FIRST picture. Pick its place by the direction: beside the title, beside the number, in a corner, in a ring, on a badge or a stamp. Look the thing up with `--icons`. Leave it out where you draw the thing, or where the number or the manner needs the room.
// Actions: plus minus x check checks plus-circle x-circle check-circle circle play pause stop shuffle arrow-clockwise (refresh) arrow-counter-clockwise (reset) arrow-bend-up-left (undo) arrows-clockwise pencil-simple trash copy export (share) magnifying-glass gear-six dots-three
// Arrows: arrow-up arrow-down arrow-left arrow-right arrow-up-right arrow-square-out caret-up caret-down caret-left caret-right trend-up trend-down
// State: warning warning-circle info question prohibit seal-check lock lock-open eye eye-slash bell bell-slash cloud-slash (offline) star heart flag push-pin thumbs-up smiley crown target trophy lightning lightbulb fire sparkle
// Time, sky, place: clock timer alarm hourglass calendar sun sun-horizon moon moon-stars cloud cloud-sun cloud-rain cloud-snow cloud-fog cloud-lightning drop wind snowflake umbrella thermometer globe map-pin house buildings tree leaf mountains waves
// Things: envelope chat phone user users book-open note file folder list-checks gift ticket key coffee fork-knife pill barbell bed bicycle car train airplane person-simple-run paw-print plant credit-card wallet coins chart-bar chart-line gauge camera music-note headphones game-controller dice-five cake wrench broom brain
// 4 names draw another thing than in Phosphor: memory a brain, notification a bell, share an arrow out of a box, book an open book. Names in older widgets (add, starFilled) still work. Weather in 2 or 3 colors: `skyGlyph` of parts.js, not mixed with the cloud icons. If no icon shows the thing: draw it, say it in a word, or leave it out: no icon of another meaning, no emoji in its place. A thin icon over 40 pt is no hero: take duotone or fill, or draw it.

// 1. FUNCTIONS. Copy into widget.js only those that you use, as they are, with those that they call. x, y, w, h, d, r are points from the top left. A part with x and y goes into pin(...).
// PARTS. Copy the ones that you need, as they are. x, y, w, h, d are points from the top left of the widget. A part with x and y goes into pin(...).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);   // a part with its own 0...1 room for Paths
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;                                       // the same chance at each render
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
// system(): the parts of TYPE AND GRID in 1 palette, each color a {light, dark} pair or 1 value. With no argument: the white card. root: the props of the root. t: a text in the ink, second: in gray. hero: a value under its label. pair: a title over its gray line. chip: a value on a flat sign. tile: an icon on a plate. box: a group on the well color. main and quiet take o.icon and o.font. round: a button with only an icon. Its code is in the example.
// WEATHER in 2 or 3 colors, as large as an Icon of that font size. A plain node for a stack.
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);   // a line on a grid of 20 x 20
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));   // the weather. kind: clear, partly, cloud, fog, drizzle, rain, snow, storm. cloud, sun, wet: colors
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };
// DATES AND COUNTS. Do not work out a date, a count of days, a streak or the moon anew: copy these, as they are. The first 5 (DAY, dayAt, FORMATS and formatOf, dayOf, partsOf) go with each of the others.
// A day is a whole number here: the count of calendar days since Jan 1 1970. Days add and subtract as numbers, with no hours, no zone and no change of the clocks between them. dayAt, dayOf, nextOccurrence and nextWeekday give such a day.
// now is ctx.now and zone is ctx.timeZone, each time. when: ms, seconds (as many APIs send them), a Date, a day, or a text of an API ("2026-11-30", "2026-11-30T18:00": the day as it stands there. With "Z" or "+01:00" at its end: that moment, in the zone).
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);                                       // "1 day", "2 days", "0 days"
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };   // a birthday, a holiday: today counts. Feb 29 waits for a leap year. Feb 30: undefined
const nextWeekday = (weekday, now, zone) => { const today = dayOf(now, zone); return today + (weekday - partsOf(today).weekday + 7) % 7; };   // today counts
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);                                      // a forecast: daysFrom(dayOf(now, zone), 5)
// For `timeline`: 1 picture ahead at the start of each of the next n days, by the iPhone's own clock and zone. No code runs by itself at midnight. With `refreshMinutes: 720` the list is made anew long before it ends, and each entry costs memory and time, so 3 are enough: timeline(ctx) { return midnights(ctx.now); }
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);         // the 7 days of the week that holds the day. firstWeekday: 0 Sunday, 1 Monday
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };   // ISO 8601
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };   // rows of 7 cells. Leave a cell empty, or faint, when inMonth is false
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));   // the head of the grid, in the same order
// markOf(day): true (or 1, or a time) when the day is done, false when it has failed, undefined when it has no mark. Today with no mark is still open and does not end the streak. Today failed gives 0. The count stops at the first day that is not done, and after 10 years.
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));   // the % for the words, rounded. 100 only when all is done, 0 only when nothing is. The bar takes part / whole

// 2. THE EXAMPLE for your build. Take its build and its finish (type, gaps, parts, calm), not its colors. For the very same subject keep its motif too.
// EXAMPLE, level 2. Build: weather where the person is: now, hours, days. The request: "widget idea: weather where i am: now, high low, next 6 hours, use open-meteo"
// 1 flat ground in the color of the sky, by weather code and hour. Motif: the sun or moon rides the day's dome, over a hill that follows the next hours' temperature. Hours and days stand on it. Learn: `system` with 6 grounds from 1 table, location and load() with their failures, `timeline` moves the hours on.
// widget.json: "updates": [{"kind": "clock", "origin": "inferred", "every": 60},{"kind": "poll", "origin": "inferred", "minutes": 30}]
// look: {"idea":"How warm it is here now, and what the next hours bring","hero":"The temperature under the place","verdict":"Partly cloudy / Rain / Clear","archetype":"number","palette":"meaning: 1 flat sky color by weather and hour, a deeper hill, white ink, a yellow sun","type":"default"}
// from parts.js, as they are
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
// The ground for each kind of weather. White ink passes on each. In dark mode the day skies are deeper.
const LOOKS = { clearDay: P("#1769D2", "#0E3566"), cloudyDay: P("#376CB4", "#1C3760"), rain: P("#2C4A8C", "#18284F"), snow: P("#4A6FB0", "#273C63"), clearNight: "#1D2870", cloudyNight: "#2B3554" };
const INK = "#FFFFFF", SOFT = "#FFFFFFD0", TRACK = "#FFFFFF2E", SUN = "#FFD15C";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kind = (c, day) => (white(c) ? "snow" : wet(c) ? "rain" : c >= 3 ? (day ? "cloudyDay" : "cloudyNight") : day ? "clearDay" : "clearNight");
const word = c => (c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");
const skyOf = (c, day, size = 17) => skyGlyph(c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain", size, INK, SUN, "#9AD8FF", !day);
const deg = v => Math.round(v) + "°";

const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);   // a line on a grid of 20 x 20
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));   // the weather. kind: clear, partly, cloud, fog, drizzle, rain, snow, storm. cloud, sun, wet: colors
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };

widget = {
  layout: 2,
  initialState: { w: null, place: "", err: "" },
  refreshMinutes: 30,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 600, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; ctx.state.err = "location"; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset"
      + "&forecast_days=7&timezone=auto&timeformat=unixtime&temperature_unit=" + ctx.units.temperature);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const d = await r.json();
    ctx.state.w = { zone: d.timezone, temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, rise: d.daily.sunrise[0] * 1000, set: d.daily.sunset[0] * 1000,
      hours: d.hourly.time.map((t, i) => ({ at: t * 1000, temp: d.hourly.temperature_2m[i], code: d.hourly.weather_code[i], day: d.hourly.is_day[i] === 1 })),
      days: d.daily.time.map((t, i) => ({ at: t * 1000, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], code: d.daily.weather_code[i] })) };
    ctx.state.place = here.place?.city ?? here.place?.name ?? ""; ctx.state.err = "";
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000; return Array.from({ length: 6 }, (_, i) => ({ at: next + i * 3600000, state: {} })); },   // the strip of hours moves on between 2 loads
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, w = ctx.state.w, xl = f === "extraLarge", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    // Between 2 loads the hour that has begun stands for "now".
    const at = w ? w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0] : null, code = w ? (ctx.now - at.at < 3600000 && w.hours.indexOf(at) >= 0 ? at.code : w.code) : 2, day = w ? ctx.now >= w.rise && ctx.now < w.set : true;
    const { t, second, hero, pair, round, root: base } = system({ ground: LOOKS[kind(code, day)], well: TRACK, ink: INK, gray: SOFT, accent: SUN }), digits = { monospacedDigit: true };
    // The motif: a dome of radius r, cx from the right, on a hill at y that follows the next 6 hours.
    const D = 864e5, k = !w ? 0.08 : day ? (ctx.now - w.rise) / (w.set - w.rise) : ((ctx.now - w.set) % D + D) % D / (D - w.set + w.rise), next = w ? w.hours.filter(h => h.at > ctx.now).slice(0, 6) : [];
    const scene = (y, r, cx, a, ...kids) => { const v = next.map(h => h.temp), lo = Math.min(...v), e = i => (y + a - a * ((v[i] - lo) / Math.max(3, Math.max(...v) - lo) || 0)) / H, s = r * 0.56, x = i => (37 + i * (W - 74) / 5) / W, b = y + a - r, m = W - cx;
      return ZStack({ ...base, fullBleed: true, padding: 0 }, ZStack({ align: "topLeading", label: w ? (day ? "Day" : "Night") : "Sky", ...FULL }, draw([["A", 0.5, 1, 1, 180, 360], ["Z"]], r * 2, r, { fill: "#FFFFFF1F", offset: { x: m - r, y: b } }),
        ZStack({ width: s, height: s, offset: { x: m - r * Math.cos(Math.PI * k) - s / 2, y: y + a - r * Math.sin(Math.PI * k) - s / 2 } }, day ? Circle({ fill: SUN }) : draw([["M", 0.4, 0], ["C", 0.15, 0.08, 0, 0.3, 0, 0.52], ["C", 0, 0.8, 0.22, 1, 0.5, 1], ["C", 0.72, 1, 0.92, 0.86, 1, 0.62], ["C", 0.6, 0.76, 0.26, 0.42, 0.4, 0], ["Z"]], s, s, { fill: SUN })),
        code > 1 && w ? ZStack({ width: r * 2, height: r, offset: { x: m - r, y: b + 6 - a } }, skyOf(Math.max(3, code), day, r / 2)) : null,
        [base.containerBackground, "#00083048"].map(fill => draw([["M", 0, e(0)], ...v.map((_, i) => ["Q", x(i), e(i), x(i + 0.5), (e(i) + e(Math.min(5, i + 1))) / 2]), ["L", 1, e(5)], ["L", 1, 1], ["L", 0, 1], ["Z"]], W, H, { fill }))),
        VStack({ spacing: 0, align: "leading", padding: 20, ...FULL }, kids)); };
    if (!w) return scene(H - 62, Math.min(W / 2.7, H - 90), W / 2, 0, Spacer(), t(ctx.loadError || ctx.state.err ? "No sky yet" : "Finding you", 17, "semibold", LEFT));
    const today = w.days.filter(d => d.at <= ctx.now).pop() ?? w.days[0], temp = ctx.now - at.at < 3600000 ? at.temp : w.temp;
    const now = hero(ctx.state.place || "Here", deg(temp), f === "medium" ? 28 : 34), span = "H:" + deg(today.hi) + " L:" + deg(today.lo), size = xl ? 15 : 13;
    const sky = t(word(code), 15, "semibold", LEFT), range = second(span, 15, digits), again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "topTrailing" });   // frameAlign puts the icon at the margin
    const is12 = ctx.units.hours === 12, hour = ms => new Intl.DateTimeFormat(is12 ? ctx.locale : "en-GB", { ...(is12 ? { hour: "numeric", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: w.zone ?? ctx.timeZone }).format(new Date(ms)).replace(" ", "");
    const strip = HStack({ spacing: 0, maxWidth: "infinity" }, next.map((h, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: xl ? 8 : 2, width: xl ? 40 : 34 },
      second(hour(h.at), size, { fixedSize: true }), ZStack({ height: 21 }, skyOf(h.code, h.day)), t(deg(h.temp), size, "semibold", { ...digits, fixedSize: true }))]));
    if (f === "small") return scene(88, 34, 42, 6, now, Spacer({ minLength: 0 }), VStack({ align: "leading", spacing: 4, ...LEFT }, sky, range));
    if (f === "medium") return scene(72, 34, 72, 7, HStack({ align: "top", spacing: 12, ...LEFT }, HStack({ width: 104, frameAlign: "leading" }, now), pair(word(code), span, 15, digits), again), Spacer({ minLength: 0 }), strip);
    // Large adds the days, also if the request names only hours: each with its span on the scale of the week. Their height fills the room.
    const days = w.days.filter(d => d.at >= today.at), n = Math.min(days.length, xl ? 7 : 4), gap = xl ? 16 : 8, top = xl ? 104 : 98, rowH = Math.min(56, Math.floor((H - 32 - top - (xl ? 73 : 57) - 4 * gap - 2) / n));
    const low = Math.min(...w.days.map(d => d.lo)), high = Math.max(...w.days.map(d => d.hi)), bar = W - 40 - 48 - 26 - 36 - 36 - 32, x = v => bar * (v - low) / Math.max(1, high - low), right = { ...digits, width: 36, frameAlign: "trailing" };
    const row = (d, i) => HStack({ spacing: 8, height: rowH, maxWidth: "infinity" }, t(i === 0 ? "Today" : new Intl.DateTimeFormat(ctx.locale, { weekday: "short", timeZone: w.zone ?? ctx.timeZone }).format(new Date(d.at + 43200000)), 15, "semibold", { width: 48, frameAlign: "leading" }),
      ZStack({ width: 26 }, skyOf(d.code, true)), second(deg(d.lo), 15, right),
      ZStack({ align: "leading", width: bar, height: 8 }, Capsule({ fill: TRACK, width: bar, height: 8 }), Capsule({ fill: SUN, width: Math.max(8, x(d.hi) - x(d.lo)), height: 8, offset: { x: x(d.lo) } })), t(deg(d.hi), 15, "semibold", right));
    const rule = Rectangle({ fill: "#FFFFFF1A", height: 1, margin: { vertical: gap } });
    return scene(88, xl ? 56 : 48, xl ? 92 : 84, gap, VStack({ spacing: 0, height: top + gap - 4 }, HStack({ align: "top", ...LEFT }, now, Spacer({ minLength: 0 }), again), Spacer({ minLength: 0 }), HStack(sky, range)), Spacer({ height: gap + 5 }),
      strip, rule, List({ id: "days", spacing: 0, margin: { bottom: -8 } }, days.slice(0, n).map(row)));
  },
};
