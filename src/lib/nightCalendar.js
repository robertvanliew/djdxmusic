//#region src/lib/dateWords.ts
var iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
var plus = (day, n) => {
	const d = /* @__PURE__ */ new Date(`${day}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + n);
	return d.toISOString().slice(0, 10);
};
var weekday = (day) => (/* @__PURE__ */ new Date(`${day}T00:00:00Z`)).getUTCDay();
var lengthOf = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** The nth given weekday of a month; n = -1 is the last. */
var nth = (y, m, wd, n) => {
	if (n < 0) {
		const end = iso(y, m, lengthOf(y, m));
		return plus(end, -((weekday(end) - wd + 7) % 7));
	}
	const day = 1 + (wd - weekday(iso(y, m, 1)) + 7) % 7 + (n - 1) * 7;
	return day <= lengthOf(y, m) ? iso(y, m, day) : null;
};
var HOLIDAYS = [
	[
		"New Year’s Day",
		/^new years?( day)?$/,
		(y) => iso(y, 1, 1)
	],
	[
		"Valentine’s Day",
		/^valentines?( day)?$/,
		(y) => iso(y, 2, 14)
	],
	[
		"Memorial Day",
		/^memorial( day)?$/,
		(y) => nth(y, 5, 1, -1)
	],
	[
		"Juneteenth",
		/^juneteenth$/,
		(y) => iso(y, 6, 19)
	],
	[
		"Independence Day",
		/^(independence day|fourth of july|4th of july)$/,
		(y) => iso(y, 7, 4)
	],
	[
		"Labor Day",
		/^labor( day)?$/,
		(y) => nth(y, 9, 1, 1)
	],
	[
		"Halloween",
		/^halloween$/,
		(y) => iso(y, 10, 31)
	],
	[
		"Thanksgiving",
		/^thanksgiving$/,
		(y) => nth(y, 11, 4, 4)
	],
	[
		"Christmas Eve",
		/^(christmas|xmas) eve$/,
		(y) => iso(y, 12, 24)
	],
	[
		"Christmas Day",
		/^(christmas|xmas)( day)?$/,
		(y) => iso(y, 12, 25)
	],
	[
		"New Year’s Eve",
		/^(new years? eve|nye)$/,
		(y) => iso(y, 12, 31)
	]
];
function holidayOn(day) {
	const y = +day.slice(0, 4), hit = HOLIDAYS.find((h) => h[2](y) === day);
	if (hit) return hit[0];
	for (const [name, , on] of HOLIDAYS.filter((h) => /^(Memorial|Labor)/.test(h[0]))) {
		const monday = on(y);
		if (day === plus(monday, -1) || day === plus(monday, -2)) return `${name} weekend`;
	}
	return null;
}
var MONTHS = [
	"january",
	"february",
	"march",
	"april",
	"may",
	"june",
	"july",
	"august",
	"september",
	"october",
	"november",
	"december"
];
var DAYS$1 = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday"
];
var among = (list, w = "") => w.length < 3 ? -1 : list.findIndex((x) => x.startsWith(w) || w === "sept" && x === "september" || w.endsWith("s") && x === w.slice(0, -1));
var ORDER = {
	first: 1,
	"1st": 1,
	second: 2,
	"2nd": 2,
	third: 3,
	"3rd": 3,
	fourth: 4,
	"4th": 4,
	last: -1
};
/** The day meant, or null. `day` is false when only a month or year was named. */
function readDate(text, today) {
	let t = text.toLowerCase().replace(/[’'.]/g, "").replace(/[,]/g, " ").replace(/\s+/g, " ").trim();
	if (!t) return null;
	const thisYear = +today.slice(0, 4);
	const full = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
	const real = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= lengthOf(y, m) ? iso(y, m, d) : null;
	const say = (d, day = true) => d ? {
		iso: d,
		day
	} : null;
	if (full) return say(real(+full[1], +full[2], +full[3]));
	const slash = /^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2}|\d{4}))?$/.exec(t);
	/** With no year said, the next time it comes round. */
	const coming = (on, y) => {
		if (y) return on(y);
		for (let k = 0; k < 9; k++) {
			const d = on(thisYear + k);
			if (d && d >= today) return d;
		}
		return null;
	};
	if (slash) return say(coming((y) => real(y, +slash[1], +slash[2]), slash[3] ? +slash[3] % 100 + 2e3 : void 0));
	if (t === "today" || t === "tonight") return say(today);
	if (t === "tomorrow") return say(plus(today, 1));
	const away = /^(?:in )?(\d{1,3}|a|one|two|three|six) (day|week|month|year)s?(?: from now)?$/.exec(t);
	if (away) {
		const n = {
			a: 1,
			one: 1,
			two: 2,
			three: 3,
			six: 6
		}[away[1]] ?? +away[1];
		if (away[2] === "day") return say(plus(today, n));
		if (away[2] === "week") return say(plus(today, n * 7));
		const [y, m, d] = today.split("-").map(Number), k = m - 1 + n * (away[2] === "year" ? 12 : 1), yy = y + Math.floor(k / 12), mm = k % 12 + 1;
		return say(iso(yy, mm, Math.min(d, lengthOf(yy, mm))));
	}
	let year;
	t = t.replace(/ ?\b(20\d\d)$/, (_, y) => {
		year = +y;
		return "";
	}).trim();
	if (!t) return say(year === thisYear ? today : iso(year, 1, 1), false);
	const holiday = HOLIDAYS.find((h) => h[1].test(t));
	if (holiday) return say(coming(holiday[2], year));
	const w = t.split(" ").filter((x) => ![
		"of",
		"in",
		"the",
		"on",
		"this",
		"coming"
	].includes(x));
	if (w[0] in ORDER && w.length === 3) {
		const wd = among(DAYS$1, w[1]), m = among(MONTHS, w[2]);
		if (wd >= 0 && m >= 0) return say(coming((y) => nth(y, m + 1, wd, ORDER[w[0]]), year));
	}
	if (w[0] === "next" && w[1] === "month") return say(iso(thisYear, +today.slice(5, 7) + 1, 1), false);
	if (w[0] === "next" && w[1] === "year") return say(iso(thisYear + 1, 1, 1), false);
	const wd = among(DAYS$1, w[0] === "next" ? w[1] : w[0]);
	if (wd >= 0 && w.length === (w[0] === "next" ? 2 : 1)) return say(plus(today, (wd - weekday(today) + 7) % 7 || 7));
	const rest = wd >= 0 ? w.slice(1) : w;
	const m = Math.max(among(MONTHS, rest[0]), among(MONTHS, rest[1]));
	if (m < 0 || rest.length > 2) return null;
	if (rest.length === 1) return say(coming((y) => iso(y, m + 1, lengthOf(y, m + 1)) >= today ? iso(y, m + 1, 1) < today ? today : iso(y, m + 1, 1) : null, year), false);
	const d = /^(\d{1,2})(st|nd|rd|th)?$/.exec(among(MONTHS, rest[0]) >= 0 ? rest[1] : rest[0]);
	return d ? say(coming((y) => real(y, m + 1, +d[1]), year)) : null;
}
//#endregion
//#region src/lib/newYorkSky.ts
var LAT = 40.7128 * Math.PI / 180;
var LON = -74.006;
var ny = (d, o) => new Intl.DateTimeFormat("en-US", {
	timeZone: "America/New_York",
	...o
}).format(d);
/** Sunrise and sunset for the New York date of `now` (NOAA's short formula, good to a minute or two). */
function sunTimes(now) {
	const [mo, da, ye] = ny(now, {
		year: "numeric",
		month: "numeric",
		day: "numeric"
	}).split("/").map(Number);
	const midnight = Date.UTC(ye, mo - 1, da);
	const g = 2 * Math.PI / 365 * ((midnight - Date.UTC(ye, 0, 1)) / 864e5 + .2);
	const eq = 229.18 * (75e-6 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
	const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + 907e-6 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
	const ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(LAT) * Math.cos(dec)) - Math.tan(LAT) * Math.tan(dec)) * 180 / Math.PI;
	const at = (deg) => new Date(midnight + (720 - 4 * (LON + deg) - eq) * 6e4);
	return {
		rise: at(ha),
		set: at(-ha)
	};
}
/** The moon's age as a share of its cycle: 0 new, 0.5 full. Counted from the new moon of January 6, 2000. */
var moonAt = (now) => ((now.getTime() - Date.UTC(2e3, 0, 6, 18, 14)) / 864e5 / 29.530588853 % 1 + 1) % 1;
//#endregion
//#region .held/night-calendar/night-calendar.ts
var utc = (iso) => /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
var isoOf = (d) => d.toISOString().slice(0, 10);
var addDays = (iso, n) => {
	const d = utc(iso);
	d.setUTCDate(d.getUTCDate() + n);
	return isoOf(d);
};
var addMonths = (iso, n) => {
	const [y, m, d] = iso.split("-").map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
	return isoOf(new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))));
};
var say = (iso, o) => utc(iso).toLocaleDateString("en-US", {
	timeZone: "UTC",
	...o
});
var today = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
var esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
var DAYS = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
var touch = () => matchMedia("(hover: none), (pointer: coarse)").matches;
function sunset(iso) {
	const { set } = sunTimes(/* @__PURE__ */ new Date(`${iso}T17:00:00Z`));
	const [h, m] = set.toLocaleTimeString("en-GB", {
		timeZone: "America/New_York",
		hour: "2-digit",
		minute: "2-digit"
	}).split(":").map(Number);
	return {
		at: h * 60 + m,
		text: set.toLocaleTimeString("en-US", {
			timeZone: "America/New_York",
			hour: "numeric",
			minute: "2-digit"
		})
	};
}
function away(from, to) {
	const d = Math.round((utc(to).getTime() - utc(from).getTime()) / 864e5);
	return d < 0 ? d === -1 ? "Yesterday" : `${-d} days ago` : d < 1 ? "Today" : d === 1 ? "Tomorrow" : d < 14 ? `In ${d} days` : d < 120 ? `In ${Math.round(d / 7)} weeks` : `In ${Math.round(d / 30.44)} months`;
}
var CSS = `
.nc{--bg:#1a120b;--ink:#f4f1ec;--soft:rgba(244,241,236,.74);--line:rgba(244,241,236,.18);--mark:#E2C8AA;--fill:#C6A07A;--on:#171513;--r:2px;--font:inherit;
 box-sizing:border-box;padding:14px;border:1px solid var(--line);border-radius:var(--r);background:var(--bg);color:var(--ink);font:500 16px/1.3 var(--font);text-align:left;text-transform:none;letter-spacing:normal;user-select:none;-webkit-user-select:none}
.nc *{box-sizing:border-box}.nc:focus{outline:none}.nc:focus-visible{border-color:var(--mark)}.nc-compact{padding:12px}.nc-compact .nc-say{min-height:42px;margin-bottom:10px}.nc-compact .nc-wave{height:28px}.nc-compact .nc-years{margin-bottom:0}.nc-compact .nc-day{height:36px!important}.nc-compact .nc-hours,.nc-compact .nc-sky{display:none!important}.nc-compact .nc-eve{margin-top:4px;padding-top:10px}.nc-compact .nc-note{min-height:21px!important;margin-top:2px!important}
.nc[popover]{position:fixed;inset:auto;margin:0;z-index:2147483000;width:364px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;box-shadow:0 18px 44px rgba(10,8,5,.42);animation:ncIn .16s cubic-bezier(.23,1,.32,1)}
.nc p{margin:0;font:inherit;color:inherit}
.nc button{appearance:none;width:auto;min-width:0;min-height:0;height:auto;margin:0;padding:0;border:0;border-radius:var(--r);background:none;box-shadow:none;color:inherit;font:inherit;letter-spacing:inherit;text-transform:none;cursor:pointer;transform:none}
.nc button:disabled{opacity:.3;cursor:default}
.nc .nc-say{display:flex;align-items:center;gap:10px;min-height:48px;margin-bottom:14px;padding:0 12px;border:1px solid var(--line);border-radius:var(--r);background:color-mix(in srgb,var(--ink) 5%,transparent);cursor:text;font-size:15px;color:var(--soft)}
.nc-say svg{flex:none;width:18px;height:18px;color:var(--mark)}
.nc-say strong{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:17px;font-weight:600;color:var(--ink)}
.nc-say u{flex:none;width:2px;height:20px;margin:0 -8px 0 -2px;background:var(--mark);animation:ncBlink 1.1s steps(1) infinite}
.nc-say[data-on] u{margin:0 0 0 -8px}.nc-say em{flex:none;margin-left:auto;font-style:normal;font-weight:600;color:var(--mark)}
.nc:not(:focus):not([popover]) .nc-say u{animation:none;opacity:0}
.nc-wave{display:flex;align-items:flex-end;height:44px;cursor:ew-resize;touch-action:none}
.nc-wave i{flex:1;border:solid transparent;border-width:0 1.5px;background:var(--ink) padding-box;opacity:.26;transition:opacity .15s}.nc-wave:hover i{opacity:.4}.nc-wave i[data-on]{background-color:var(--mark);opacity:1}
.nc .nc-years{position:relative;height:20px;margin:5px 0 6px;font-size:14px;line-height:20px;color:var(--soft)}.nc-years span{position:absolute}
.nc-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.nc .nc-turn{display:grid;place-items:center;width:44px;height:44px}.nc-turn svg{width:24px;height:24px}
.nc .nc-title{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px;font-size:18px;font-weight:650}.nc-title svg{width:11px;height:7px}
.nc-week{display:grid;grid-template-columns:repeat(7,1fr)}.nc-dow{padding:4px 0 6px;text-align:center;font-size:14px;color:var(--soft)}
.nc-day{position:relative;display:grid;place-items:center;height:42px;border-radius:var(--r);cursor:pointer}
.nc-day.at{box-shadow:inset 0 0 0 1.5px var(--mark)}.nc-day.off{opacity:.36;cursor:default}
.nc-day.booked{color:var(--soft);text-decoration:line-through}.nc-day.held{color:var(--mark)}
.nc-day.on{background:var(--fill);color:var(--on);font-weight:650}
.nc-day[data-dot]::after{content:'';position:absolute;left:50%;bottom:5px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--mark)}.nc-day.on::after{background:var(--on)}
.nc-grid[data-dir=on]{--s:18px;animation:ncSlide .2s cubic-bezier(.23,1,.32,1)}.nc-grid[data-dir=back]{--s:-18px;animation:ncSlide .2s cubic-bezier(.23,1,.32,1)}
.nc-y{display:flex;gap:6px;margin:4px 0 10px}.nc .nc-y button{flex:1;min-height:44px;border:1px solid var(--line);font-size:16px}.nc .nc-y button[aria-pressed=true]{border-color:var(--mark);color:var(--mark);font-weight:650}
.nc-m{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.nc .nc-m button{height:56px}
.nc-eve{margin-top:8px;padding-top:14px;border-top:1px solid var(--line)}.nc .nc-eve p:first-child{display:flex;justify-content:space-between;gap:12px;font-size:15px;color:var(--soft)}.nc-eve strong{font-weight:650;color:var(--ink)}
.nc-sky{position:relative;height:24px;margin-top:10px;background:linear-gradient(to right,#F0D3A2,#E3A861 calc(var(--set) - 9%),#B9653A var(--set),#4a3140 calc(var(--set) + 8%),#15131c calc(var(--set) + 20%))}
.nc-sky i{position:absolute;top:-4px;bottom:-4px;left:var(--set);width:2px;background:var(--ink)}
.nc .nc-hours{display:flex;justify-content:space-between;margin-top:6px;font-size:14px;color:var(--soft)}
.nc .nc-note{min-height:42px;margin-top:8px;font-size:15px;line-height:1.4}.nc-note b{font-weight:650;color:var(--mark)}
.nc .nc-done{width:100%;min-height:50px;margin-top:8px;background:var(--fill);color:var(--on);font-weight:650}
@media (hover:hover) and (pointer:fine){.nc-day:not(.off):not(.on):hover,.nc .nc-m button:not(:disabled):hover{box-shadow:inset 0 0 0 1.5px var(--fill);background:color-mix(in srgb,var(--fill) 22%,transparent)}.nc .nc-turn:hover,.nc .nc-title:hover{color:var(--mark)}}
@media (hover:none),(pointer:coarse){.nc .nc-say{display:none}}
@media (max-height:780px){.nc[popover] .nc-day{height:34px}.nc[popover] .nc-wave{height:32px}.nc[popover] .nc-hours{display:none}.nc .nc-say{min-height:42px;margin-bottom:10px}}
@media (max-height:620px){.nc[popover] .nc-day{height:31px}.nc .nc-note{min-height:21px}}
@keyframes ncIn{from{opacity:0;transform:translateY(-5px)}}@keyframes ncSlide{from{opacity:0;transform:translateX(var(--s))}}@keyframes ncBlink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.nc,.nc *{animation:none!important;transition:none!important}}`;
function styles() {
	if (document.getElementById("night-calendar-css")) return;
	const s = document.createElement("style");
	s.id = "night-calendar-css";
	s.textContent = CSS;
	document.head.append(s);
}
var ARROW = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`;
function build(root, o, done) {
	const now = today(), floor = o.past ? addMonths(now, -3) : now, min = o.min && o.min > floor ? o.min : floor, max = o.max || addMonths(now, 36);
	let value = o.value || "", at = value >= min && value <= max ? value : min > now ? min : now, months = false, words = "", shown = "";
	const chosen = () => value;
	root.classList.add("nc");
	root.classList.toggle("nc-compact", !!o.compact);
	Object.entries(o.theme ?? {}).forEach(([k, v]) => root.style.setProperty(`--${k}`, v));
	const all = [];
	for (let m = `${min.slice(0, 7)}-15`; m.slice(0, 7) <= max.slice(0, 7); m = addMonths(m, 1)) all.push(m.slice(0, 7));
	root.innerHTML = `<p class="nc-say" role="status"></p><div class="nc-wave" aria-hidden="true">${all.map((m) => `<i style="height:${22 + (sunset(`${m}-15`).at - 990) / 241 * 78}%"></i>`).join("")}</div>
    <p class="nc-years" aria-hidden="true">${all.map((m, i) => i / all.length > .9 ? "" : m.endsWith("-01") || i === 0 && all.findIndex((x) => x.endsWith("-01")) > 3 ? `<span style="left:${i / all.length * 100}%">${m.slice(0, 4)}</span>` : "").join("")}</p>
    <div class="nc-head"></div><div class="nc-body"></div><div class="nc-eve"></div>`;
	const $ = (q) => root.querySelector(q);
	const [line, wave, head, body, eve] = [
		".nc-say",
		".nc-wave",
		".nc-head",
		".nc-body",
		".nc-eve"
	].map($);
	const heard = () => {
		const r = words ? readDate(words, /^\s*(today|tonight|tomorrow|this|next|in|sun|mon|tue|wed|thu|fri|sat)/i.test(words) ? min > now ? min : now : min) : null;
		return {
			r,
			out: !!r && (r.iso > max || r.day && r.iso < min)
		};
	};
	function evening(iso) {
		const s = sunset(iso), day = holidayOn(iso), mark = o.status?.(iso), full = Math.abs(moonAt(/* @__PURE__ */ new Date(`${addDays(iso, 1)}T02:00:00Z`)) - .5) < .018;
		eve.hidden = months;
		eve.innerHTML = `<p><strong>${say(iso, {
			weekday: "long",
			month: "long",
			day: "numeric"
		})}</strong><span>${away(now, iso)}</span></p><div class="nc-sky" style="--set:${(s.at - 960) / 480 * 100}%" aria-hidden="true"><i></i></div>
      <p class="nc-hours" aria-hidden="true"><span>4 PM</span><span>6</span><span>8</span><span>10</span><span>12</span></p>
      <p class="nc-note">New York sunset ${s.text}${full ? ", under a full moon" : ""}${day ? `. <b>${day}</b>` : ""}${mark ? `. <b>${esc(mark.text)}</b>` : o.free ? `. ${esc(o.free)}` : ""}</p>
      ${root.hasAttribute("popover") && touch() ? `<button type="button" class="nc-done" data-do="done"${chosen() ? "" : " disabled"}>${chosen() ? `Use ${say(chosen(), {
			weekday: "short",
			month: "short",
			day: "numeric"
		})}` : "Tap a day"}</button>` : ""}`;
	}
	function draw() {
		const month = at.slice(0, 7), year = at.slice(0, 4), h = heard();
		line.toggleAttribute("data-on", !!words);
		line.innerHTML = words ? `<strong>${esc(words).replace(/ $/, "&nbsp;")}</strong><u></u>${h.out ? `<em>${h.r.iso > max ? "Too far ahead" : "Already passed"}</em>` : h.r?.day ? "<em>Press Enter</em>" : ""}` : `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 5.500h15v9h-15zM5.5 8.500h.01M8.5 8.500h.01M11.5 8.500h.01M14.5 8.500h.01M6.5 11.700h7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><u></u><span>Type it: “second Saturday in June”</span>`;
		[...wave.children].forEach((b, i) => b.toggleAttribute("data-on", all[i] === month));
		const stuck = (n) => months ? n < 0 ? year <= min.slice(0, 4) : year >= max.slice(0, 4) : n < 0 ? month <= min.slice(0, 7) : month >= max.slice(0, 7);
		const turn = (n) => `<button type="button" tabindex="-1" class="nc-turn" data-turn="${n}"${stuck(n) ? " disabled" : ""} aria-label="${n < 0 ? "Previous" : "Next"} ${months ? "year" : "month"}">${ARROW(n < 0 ? "M14.5 6l-6 6 6 6" : "M9.5 6l6 6-6 6")}</button>`;
		head.innerHTML = `${turn(-1)}<button type="button" tabindex="-1" class="nc-title" data-do="months" aria-label="${months ? "Back to the days" : "Choose a month and year"}">${months ? year : say(`${month}-01`, {
			month: "long",
			year: "numeric"
		})}<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>${turn(1)}`;
		if (months) {
			const ys = Array.from({ length: +max.slice(0, 4) - +min.slice(0, 4) + 1 }, (_, i) => +min.slice(0, 4) + i);
			body.innerHTML = `<div class="nc-y" role="group" aria-label="Year">${ys.map((y) => `<button type="button" tabindex="-1" data-year="${y}" aria-pressed="${String(y) === year}">${y}</button>`).join("")}</div><div class="nc-m">${Array.from({ length: 12 }, (_, i) => {
				const m = `${year}-${String(i + 1).padStart(2, "0")}`;
				return `<button type="button" tabindex="-1" data-month="${i + 1}"${m < min.slice(0, 7) || m > max.slice(0, 7) ? " disabled" : ""}>${say(`${m}-01`, { month: "short" })}</button>`;
			}).join("")}</div>`;
		} else {
			const start = addDays(`${month}-01`, -utc(`${month}-01`).getUTCDay());
			body.innerHTML = `<div class="nc-grid" role="grid" aria-label="${say(`${month}-01`, {
				month: "long",
				year: "numeric"
			})}"${shown && shown !== month ? ` data-dir="${shown < month ? "on" : "back"}"` : ""}><div class="nc-week" role="row">${DAYS.map((d) => `<span class="nc-dow" role="columnheader" aria-label="${d}">${d.slice(0, 2)}</span>`).join("")}</div>${Array.from({ length: o.compact ? Math.ceil((utc(`${month}-01`).getUTCDay() + +addDays(`${addMonths(`${month}-01`, 1)}`, -1).slice(8)) / 7) : 6 }, (_, w) => `<div class="nc-week" role="row">${DAYS.map((_, i) => {
				const d = addDays(start, w * 7 + i);
				if (d.slice(0, 7) !== month) return "<span class=\"nc-day\" role=\"gridcell\" style=\"visibility:hidden\"></span>";
				const off = d < min || d > max, mark = off ? null : o.status?.(d), day = holidayOn(d);
				return `<span class="nc-day${d === at ? " at" : ""}${d === value ? " on" : ""}${off ? " off" : ""}${mark ? ` ${mark.kind}` : ""}" role="gridcell" data-day="${d}"${(day && !o.compact || mark?.kind === "held") && !off ? " data-dot" : ""} aria-selected="${d === value}"${off ? " aria-disabled=\"true\"" : ""} aria-label="${say(d, {
					weekday: "long",
					month: "long",
					day: "numeric",
					year: "numeric"
				})}${mark ? `, ${esc(mark.text)}` : ""}${day ? `, ${day}` : ""}">${+d.slice(8)}</span>`;
			}).join("")}</div>`).join("")}</div>`;
		}
		shown = month;
		evening(at);
	}
	const go = (iso) => {
		at = iso < min ? min : iso > max ? max : iso;
		draw();
	};
	const pick = (iso) => {
		if (iso < min || iso > max) return;
		value = iso;
		words = "";
		go(iso);
		done(iso);
	};
	const write = (t) => {
		words = t.slice(0, 40);
		const { r } = heard();
		if (r && r.iso <= max) {
			months = false;
			go(r.iso);
		} else draw();
	};
	root.addEventListener("mousedown", (e) => {
		if (root.hasAttribute("popover")) e.preventDefault();
	});
	root.addEventListener("click", (e) => {
		const b = e.target.closest("[data-turn],[data-do],[data-year],[data-month],[data-day]");
		if (!b) return;
		const d = b.dataset;
		if (d.day) {
			pick(d.day);
			return;
		}
		if (d.do === "done") {
			root.dispatchEvent(new Event("nc-close"));
			return;
		}
		words = "";
		if (d.do === "months") {
			months = !months;
			draw();
		} else if (d.turn) go(addMonths(at, +d.turn * (months ? 12 : 1)));
		else if (d.year) go(addMonths(at, (+d.year - +at.slice(0, 4)) * 12));
		else if (d.month) {
			months = false;
			go(addMonths(at, +d.month - +at.slice(5, 7)));
		}
	});
	body.addEventListener("pointermove", (e) => {
		const d = e.target.dataset.day;
		if (e.pointerType === "mouse" && d && d >= min && d <= max && eve.dataset.d !== d) {
			eve.dataset.d = d;
			evening(d);
		}
	});
	body.addEventListener("pointerleave", () => {
		if (eve.dataset.d) {
			delete eve.dataset.d;
			evening(at);
		}
	});
	const slide = (e) => {
		const r = wave.getBoundingClientRect(), m = all[Math.min(all.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * all.length)))];
		if (m !== at.slice(0, 7) || months) {
			months = false;
			words = "";
			go(addMonths(at, (+m.slice(0, 4) - +at.slice(0, 4)) * 12 + +m.slice(5) - +at.slice(5, 7)));
		}
	};
	wave.addEventListener("pointerdown", (e) => {
		wave.setPointerCapture(e.pointerId);
		slide(e);
	});
	wave.addEventListener("pointermove", (e) => {
		if (wave.hasPointerCapture(e.pointerId)) slide(e);
	});
	/** True when the key was used. */
	function key(e) {
		if (e.metaKey || e.ctrlKey || e.altKey) return false;
		if (e.key.length === 1 && (e.key !== " " || words)) {
			write(words + e.key);
			return true;
		}
		if (e.key === "Backspace" && words) {
			write(words.slice(0, -1));
			return true;
		}
		const wd = utc(at).getUTCDay();
		const to = {
			ArrowLeft: () => addDays(at, -1),
			ArrowRight: () => addDays(at, 1),
			ArrowUp: () => addDays(at, -7),
			ArrowDown: () => addDays(at, 7),
			Home: () => addDays(at, -wd),
			End: () => addDays(at, 6 - wd),
			PageUp: () => addMonths(at, e.shiftKey ? -12 : -1),
			PageDown: () => addMonths(at, e.shiftKey ? 12 : 1)
		}[e.key];
		if (to) {
			months = false;
			words = "";
			go(to());
			return true;
		}
		if (e.key === "Enter" || e.key === " ") {
			const h = heard();
			if (!words || h.r?.day && !h.out) pick(at);
			return true;
		}
		return false;
	}
	draw();
	return {
		key,
		redraw: draw,
		set(iso) {
			value = iso;
			if (iso) at = iso;
			draw();
		}
	};
}
function mount(el, o = {}) {
	styles();
	el.tabIndex = 0;
	el.setAttribute("role", "group");
	el.setAttribute("aria-label", "Calendar. Type a date in words, or use the arrow keys and Enter.");
	const c = build(el, o, (iso) => o.onPick?.(iso));
	const down = (e) => {
		if (e.target === el && c.key(e)) e.preventDefault();
	};
	el.addEventListener("keydown", down);
	return {
		...c,
		destroy() {
			el.removeEventListener("keydown", down);
			el.replaceChildren();
		}
	};
}
var seen = /* @__PURE__ */ new WeakSet();
function enhance(input, o = {}) {
	if (seen.has(input) || !("showPopover" in HTMLElement.prototype)) return null;
	seen.add(input);
	input.dataset.nc = "";
	styles();
	let panel = null, cal = null;
	const place = () => {
		if (!panel) return;
		const f = input.getBoundingClientRect(), h = panel.offsetHeight, below = innerHeight - f.bottom - 14, above = f.top - 14;
		panel.style.top = `${Math.max(8, Math.min(below >= h || below >= above ? f.bottom + 6 : f.top - h - 6, innerHeight - h - 8))}px`;
		panel.style.left = `${Math.max(8, Math.min(f.left, innerWidth - panel.offsetWidth - 8))}px`;
	};
	const out = (e) => {
		const t = e.target;
		if (!panel?.contains(t) && t !== input) close();
	};
	const scroll = (e) => {
		if (!panel?.contains(e.target)) place();
	};
	const stop = (e) => {
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			close();
		}
	};
	function close() {
		panel?.remove();
		panel = cal = null;
		removeEventListener("pointerdown", out, true);
		removeEventListener("scroll", scroll, true);
		removeEventListener("resize", place);
		removeEventListener("keydown", stop, true);
	}
	function open() {
		if (panel || input.disabled || input.readOnly) return;
		const p = panel = document.createElement("div");
		p.setAttribute("popover", "manual");
		(input.closest("dialog,[role=dialog],[aria-modal=true]") ?? document.body).append(p);
		cal = build(p, {
			...o,
			value: input.value,
			min: input.min || o.min,
			max: input.max || o.max,
			past: "past" in input.dataset
		}, (iso) => {
			Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, iso);
			input.dispatchEvent(new Event("input", { bubbles: true }));
			input.dispatchEvent(new Event("change", { bubbles: true }));
			if (!touch()) close();
		});
		p.addEventListener("nc-close", close);
		p.showPopover();
		place();
		addEventListener("pointerdown", out, true);
		addEventListener("scroll", scroll, true);
		addEventListener("resize", place);
		addEventListener("keydown", stop, true);
	}
	const toggle = () => {
		if (panel) close();
		else open();
	};
	const eat = (e) => {
		if (e.target !== input) {
			e.preventDefault();
			e.stopPropagation();
		}
	};
	const press = () => {
		addEventListener("click", eat, true);
		addEventListener("mouseup", () => setTimeout(() => removeEventListener("click", eat, true)), {
			once: true,
			capture: true
		});
	};
	input.addEventListener("mousedown", (e) => {
		e.preventDefault();
		press();
		input.focus({ preventScroll: true });
		toggle();
	});
	input.addEventListener("click", (e) => e.preventDefault());
	let moved = false;
	input.addEventListener("touchstart", () => {
		moved = false;
	}, { passive: true });
	input.addEventListener("touchmove", () => {
		moved = true;
	}, { passive: true });
	input.addEventListener("touchend", (e) => {
		if (moved) return;
		e.preventDefault();
		document.activeElement?.blur();
		toggle();
	});
	input.addEventListener("blur", () => {
		if (!touch()) close();
	});
	input.addEventListener("keydown", (e) => {
		if (cal) {
			if (cal.key(e)) e.preventDefault();
		} else if (e.key === "Enter" && e.altKey || e.key === " " || e.key === "ArrowDown" && e.altKey) {
			e.preventDefault();
			open();
		}
	});
	return {
		open,
		close,
		redraw: () => cal?.redraw()
	};
}
//#endregion
export { enhance, mount };
