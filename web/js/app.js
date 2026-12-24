"use strict";
const $ = (id) => document.getElementById(id),
  RAD = Math.PI / 180,
  MPH = 2.23694;
const UNITS = { mph: [MPH, "mph"], kmh: [3.6, "km/h"], kt: [1.94384, "knots"] };
const MODES = [
  ["flow", "Flow"],
  ["classic", "Classic B&W"],
  ["speed", "Speed"],
  ["gust", "Gusts"],
  ["arrows", "Arrows"],
  ["barbs", "Barbs"],
  ["lines", "Streamlines"],
  ["spread", "Gust spread"],
];
const CITIES = [
  ["Seattle", 47.61, -122.33],
  ["San Jose", 37.34, -121.89],
  ["Los Angeles", 34.05, -118.24],
  ["San Diego", 32.72, -117.16],
  ["Phoenix", 33.45, -112.07],
  ["Denver", 39.74, -104.99],
  ["Dallas", 32.78, -96.8],
  ["Houston", 29.76, -95.37],
  ["Chicago", 41.88, -87.63],
  ["Columbus", 39.96, -83],
  ["Nashville", 36.16, -86.78],
  ["Miami", 25.76, -80.19],
  ["New York", 40.71, -74.01],
  ["Boston", 42.36, -71.06],
  ["Philadelphia", 39.95, -75.16],
  ["Washington, DC", 38.91, -77.04],
  ["Baltimore", 39.29, -76.61],
  ["Atlanta", 33.75, -84.39],
  ["Detroit", 42.33, -83.05],
  ["Minneapolis", 44.98, -93.27],
  ["St. Louis", 38.63, -90.2],
  ["Kansas City", 39.1, -94.58],
  ["Oklahoma City", 35.47, -97.52],
  ["Austin", 30.27, -97.74],
  ["San Antonio", 29.42, -98.49],
  ["El Paso", 31.76, -106.49],
  ["Las Vegas", 36.17, -115.14],
  ["Salt Lake City", 40.76, -111.89],
  ["Portland, OR", 45.52, -122.68],
  ["San Francisco", 37.77, -122.42],
  ["Sacramento", 38.58, -121.49],
  ["Albuquerque", 35.08, -106.65],
  ["Indianapolis", 39.77, -86.16],
  ["Cleveland", 41.5, -81.69],
  ["Pittsburgh", 40.44, -80.0],
  ["Cincinnati", 39.1, -84.51],
  ["Louisville", 38.25, -85.76],
  ["Milwaukee", 43.04, -87.91],
  ["Charlotte", 35.23, -80.84],
  ["Raleigh", 35.78, -78.64],
  ["Richmond", 37.54, -77.44],
  ["Virginia Beach", 36.85, -75.98],
  ["Jacksonville", 30.33, -81.66],
  ["Orlando", 28.54, -81.38],
  ["Tampa", 27.95, -82.46],
  ["New Orleans", 29.95, -90.07],
  ["Memphis", 35.15, -90.05],
  ["Birmingham", 33.52, -86.81],
  ["Little Rock", 34.75, -92.29],
  ["Jackson, MS", 32.3, -90.18],
  ["Baton Rouge", 30.45, -91.19],
  ["Omaha", 41.26, -95.94],
  ["Des Moines", 41.59, -93.62],
  ["Wichita", 37.69, -97.34],
  ["Tulsa", 36.15, -95.99],
  ["Fargo", 46.88, -96.79],
  ["Sioux Falls", 43.55, -96.73],
  ["Billings", 45.78, -108.5],
  ["Boise", 43.62, -116.2],
  ["Spokane", 47.66, -117.43],
  ["Reno", 39.53, -119.81],
  ["Tucson", 32.22, -110.97],
  ["Buffalo", 42.89, -78.88],
  ["Albany", 42.65, -73.76],
  ["Portland, ME", 43.66, -70.26],
  ["Burlington", 44.48, -73.21],
  ["Charleston, SC", 32.78, -79.93],
  ["Savannah", 32.08, -81.1],
  ["Knoxville", 35.96, -83.92],
  ["Colorado Springs", 38.83, -104.82],
  ["Rapid City", 44.08, -103.23],
  ["Cheyenne", 41.14, -104.82],
  ["Bismarck", 46.81, -100.78],
  ["Montgomery", 32.38, -86.3],
  ["Fort Worth", 32.75, -97.33],
  ["Providence", 41.82, -71.41],
  ["Hartford", 41.76, -72.67],
  ["Syracuse", 43.05, -76.15],
];
CITIES.push(
  ["Fresno", 36.74, -119.79],
  ["Bakersfield", 35.37, -119.02],
  ["Stockton", 37.96, -121.29],
  ["Santa Barbara", 34.42, -119.7],
  ["Santa Rosa", 38.44, -122.71],
  ["Modesto", 37.64, -120.99],
  ["Eugene", 44.05, -123.09],
  ["Salem, OR", 44.94, -123.04],
  ["Bend", 44.06, -121.32],
  ["Medford", 42.33, -122.88],
  ["Yakima", 46.6, -120.51],
  ["Tacoma", 47.25, -122.44],
  ["Olympia", 47.04, -122.9],
  ["Missoula", 46.87, -114.0],
  ["Great Falls", 47.51, -111.3],
  ["Helena", 46.59, -112.04],
  ["Pocatello", 42.87, -112.45],
  ["Twin Falls", 42.56, -114.46],
  ["Flagstaff", 35.2, -111.65],
  ["Yuma", 32.69, -114.62],
  ["Santa Fe", 35.69, -105.94],
  ["Las Cruces", 32.32, -106.76],
  ["Grand Junction", 39.06, -108.55],
  ["Pueblo", 38.25, -104.61],
  ["Casper", 42.85, -106.31],
  ["Lincoln", 40.81, -96.68],
  ["Grand Island", 40.93, -98.34],
  ["Duluth", 46.79, -92.1],
  ["Rochester, MN", 44.01, -92.48],
  ["Green Bay", 44.51, -88.02],
  ["Madison", 43.07, -89.4],
  ["Rockford", 42.27, -89.09],
  ["Peoria", 40.69, -89.59],
  ["Springfield, IL", 39.8, -89.65],
  ["Fort Wayne", 41.08, -85.14],
  ["South Bend", 41.68, -86.25],
  ["Grand Rapids", 42.96, -85.67],
  ["Lansing", 42.73, -84.56],
  ["Toledo", 41.65, -83.54],
  ["Dayton", 39.76, -84.19],
  ["Akron", 41.08, -81.52],
  ["Erie", 42.13, -80.09],
  ["Rochester, NY", 43.16, -77.61],
  ["Binghamton", 42.1, -75.91],
  ["Scranton", 41.41, -75.66],
  ["Harrisburg", 40.27, -76.88],
  ["Allentown", 40.6, -75.49],
  ["Newark", 40.74, -74.17],
  ["Trenton", 40.22, -74.76],
  ["New Haven", 41.31, -72.92],
  ["Worcester", 42.26, -71.8],
  ["Manchester, NH", 42.99, -71.46],
  ["Concord", 43.21, -71.54],
  ["Bangor", 44.8, -68.77],
  ["Charleston, WV", 38.35, -81.63],
  ["Roanoke", 37.27, -79.94],
  ["Greensboro", 36.07, -79.79],
  ["Wilmington, NC", 34.21, -77.89],
  ["Asheville", 35.6, -82.55],
  ["Columbia, SC", 34.0, -81.03],
  ["Augusta", 33.47, -81.97],
  ["Macon", 32.84, -83.63],
  ["Chattanooga", 35.05, -85.31],
  ["Huntsville", 34.73, -86.59],
  ["Mobile", 30.69, -88.04],
  ["Tallahassee", 30.44, -84.28],
  ["Pensacola", 30.42, -87.22],
  ["Fort Myers", 26.64, -81.87],
  ["Key West", 24.56, -81.78],
  ["West Palm Beach", 26.71, -80.05],
  ["Gainesville", 29.65, -82.32],
  ["Lexington", 38.04, -84.5],
  ["Evansville", 37.97, -87.57],
  ["Springfield, MO", 37.21, -93.29],
  ["Columbia, MO", 38.95, -92.33],
  ["Cedar Rapids", 41.98, -91.67],
  ["Davenport", 41.52, -90.58],
  ["Fayetteville, AR", 36.06, -94.16],
  ["Shreveport", 32.53, -93.75],
  ["Lafayette, LA", 30.22, -92.02],
  ["Lake Charles", 30.23, -93.22],
  ["Amarillo", 35.22, -101.83],
  ["Lubbock", 33.58, -101.85],
  ["Midland", 31.99, -102.08],
  ["Abilene", 32.45, -99.73],
  ["Waco", 31.55, -97.15],
  ["Corpus Christi", 27.8, -97.4],
  ["Brownsville", 25.9, -97.5],
  ["Laredo", 27.51, -99.51],
  ["Lawton", 34.6, -98.4],
);
const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];

const RAMP = [
  [0, [36, 63, 91]],
  [5, [49, 106, 164]],
  [10, [61, 145, 193]],
  [15, [75, 181, 170]],
  [20, [149, 205, 118]],
  [28, [244, 213, 107]],
  [36, [239, 133, 75]],
  [50, [204, 62, 85]],
];
const GUST_RAMP = [
  [0, [44, 35, 65]],
  [5, [75, 43, 102]],
  [10, [123, 57, 130]],
  [15, [178, 67, 118]],
  [20, [220, 91, 78]],
  [28, [248, 145, 57]],
  [36, [255, 200, 84]],
  [50, [255, 242, 186]],
];
function color(mph, ramp = RAMP) {
  let i = 1;
  while (i < ramp.length - 1 && mph > ramp[i][0]) i++;
  const [a, x] = ramp[i - 1],
    [b, y] = ramp[i],
    t = Math.max(0, Math.min(1, (mph - a) / (b - a)));
  return x.map((c, k) => Math.round(c + (y[k] - c) * t));
}

const prefs = Object.assign(
  {
    mode: "flow",
    units: "mph",
    theme: "graphite",
    flowColors: "spectrum",
    palette: "weather",
    home: null,
    comparePlaces: [],
    density: 1,
    pace: 1,
    trail: 1,
    calmZoom: true,
    cities: true,
    citywind: false,
    cityDetail: "auto",
    showSaved: true,
    performance: "auto",
    places: [],
    autoUpdate: true,
    timezone: "local",
    animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  },
  (() => {
    try {
      return JSON.parse(localStorage.getItem("lwm")) || {};
    } catch {
      return {};
    }
  })(),
);
const MARKERS = [
  ["auto", "Automatic (home or pin)"],
  ["house", "House"],
  ["pin", "Map pin"],
  ["cross", "X"],
  ["star", "Star"],
  ["circle", "Circle"],
  ["diamond", "Diamond"],
  ["flag", "Flag"],
  ["heart", "Heart"],
  ["triangle", "Triangle"],
  ["square", "Square"],
  ["tree", "Tree"],
];
const placeId = (p) => p[1].toFixed(5) + "," + p[2].toFixed(5);
const validIcon = (icon) =>
  MARKERS.some((m) => m[0] === icon) ? icon : "auto";
const validMarkerColor = (c) =>
  typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : "auto";
const normalizePlace = (p) => [
  p[0],
  p[1],
  p[2],
  validIcon(p[3]),
  validMarkerColor(p[4]),
];
const normalizePlaces = (places) =>
  Array.from(
    new Map(places.map((p) => [placeId(p), normalizePlace(p)])).values(),
  );
const markerIcon = (p) =>
  validIcon(p[3]) === "auto"
    ? prefs.home === placeId(p)
      ? "house"
      : "pin"
    : p[3];
const THEMES = [
  ["atlas", "#19211e", "#b7e3a0", "Atlas", "#edf4ed"],
  ["ocean", "#192439", "#89d7ff", "Deep Ocean", "#e8f1ff"],
  ["paper", "#fdfcf8", "#176f6b", "Daybreak", "#163635"],
  ["forest", "#242e21", "#d1df9b", "Evergreen", "#f1f5e7"],
  ["contrast", "#111111", "#ffdc56", "High contrast", "#ffffff"],
  ["midnight", "#202034", "#c1b3ff", "Midnight", "#f2edff"],
  ["ember", "#2d231e", "#ffc080", "Ember", "#fff1e3"],
  ["glacier", "#f2f8fc", "#1b6197", "Glacier", "#12334c"],
  ["sandstone", "#fffaf0", "#955b18", "Sandstone", "#3e2e1b"],
  ["graphite", "#25282c", "#9cd3e8", "Graphite", "#f0f3f6"],
];
const lightTheme = () =>
  ["paper", "glacier", "sandstone"].includes(prefs.theme);
function applyTheme() {
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.dataset.tone = lightTheme() ? "light" : "dark";
}
const query = new URLSearchParams(location.search);
const presentation = ["/display/map", "/display/dashboard"].includes(
  location.pathname,
);
if (presentation) query.set("display", location.pathname.split("/").pop());
if (presentation) {
  Object.assign(prefs, {
    places: [],
    home: null,
    autoUpdate: false,
    animate: query.get("motion") !== "0",
    performance: ["economy", "auto", "quality"].includes(query.get("quality"))
      ? query.get("quality")
      : "economy",
    theme: "graphite",
    units: "mph",
    timezone: "local",
    cities: true,
    citywind: false,
    cityDetail: "auto",
    showSaved: true,
    density: 1,
    pace: 1,
    trail: 1,
    calmZoom: true,
    flowColors: "spectrum",
    palette: "weather",
  });
  const lat = Number(query.get("pinLat")),
    lon = Number(query.get("pinLon"));
  if (
    query.get("pin") === "1" &&
    lat >= 24 &&
    lat <= 50 &&
    lon >= -125 &&
    lon <= -66
  )
    prefs.places = [
      [
        (query.get("pinLabel") || "Selected location").slice(0, 60),
        lat,
        lon,
        validIcon(query.get("pinIcon")),
        validMarkerColor(query.get("pinColor")),
      ],
    ];
  document.body.classList.add("presentation");
  document.body.classList.add(
    query.get("display") === "map" ? "clean" : "dashboard-display",
  );
  if (query.get("legend") === "0")
    document.body.classList.add("presentation-no-legend");
}
prefs.mode = "flow";
for (const k of ["mode", "units", "theme", "timezone", "cityDetail"])
  if (query.get(k)) prefs[k] = query.get(k);
if (!MODES.some((m) => m[0] === prefs.mode)) prefs.mode = "flow";
if (!Object.prototype.hasOwnProperty.call(UNITS, prefs.units))
  prefs.units = "mph";
if (!["local", "UTC"].includes(prefs.timezone)) prefs.timezone = "local";
if (!["auto", "sparse", "detailed", "off"].includes(prefs.cityDetail))
  prefs.cityDetail = "auto";
if (!["auto", "quality", "economy"].includes(prefs.performance))
  prefs.performance = "auto";
for (const key of ["density", "pace", "trail"])
  if (!Number.isFinite(prefs[key])) prefs[key] = 1;
if (!Array.isArray(prefs.places)) prefs.places = [];
prefs.places = prefs.places.filter(
  (p) =>
    Array.isArray(p) &&
    typeof p[0] === "string" &&
    Number.isFinite(p[1]) &&
    Number.isFinite(p[2]) &&
    p[1] >= 24 &&
    p[1] <= 50 &&
    p[2] >= -125 &&
    p[2] <= -66,
);
if (prefs.theme === "chart") prefs.theme = "graphite";
if (!THEMES.some((t) => t[0] === prefs.theme)) prefs.theme = "graphite";
if (!["spectrum", "classic"].includes(prefs.flowColors))
  prefs.flowColors = "spectrum";
if (!["weather", "ocean", "accessible"].includes(prefs.palette))
  prefs.palette = "weather";
if (!Array.isArray(prefs.comparePlaces)) prefs.comparePlaces = [];
if (
  typeof prefs.home !== "string" ||
  !prefs.places.some(
    (p) => p[1].toFixed(5) + "," + p[2].toFixed(5) === prefs.home,
  )
)
  prefs.home = null;
prefs.places = normalizePlaces(prefs.places).slice(0, 100);
if (typeof prefs.calmZoom !== "boolean") prefs.calmZoom = true;
const OCEAN_RAMP = [
  [0, [32, 58, 89]],
  [10, [39, 114, 158]],
  [20, [53, 181, 184]],
  [30, [137, 225, 199]],
  [50, [255, 242, 179]],
];
const ACCESS_RAMP = [
  [0, [32, 59, 102]],
  [10, [54, 127, 191]],
  [20, [143, 206, 228]],
  [30, [250, 214, 136]],
  [40, [237, 143, 55]],
  [50, [172, 64, 19]],
];
const SPREAD_RAMP = [
  [0, [33, 47, 58]],
  [5, [71, 105, 132]],
  [10, [137, 128, 174]],
  [15, [201, 123, 176]],
  [20, [240, 158, 123]],
  [30, [255, 226, 155]],
];
const rampFor = () =>
  prefs.mode === "gust"
    ? GUST_RAMP
    : prefs.mode === "spread"
      ? SPREAD_RAMP
      : prefs.palette === "ocean"
        ? OCEAN_RAMP
        : prefs.palette === "accessible"
          ? ACCESS_RAMP
          : RAMP;
let warnedStorage = false;
const keep = () => {
  if (query.has("display")) return;
  try {
    localStorage.setItem("lwm", JSON.stringify(prefs));
  } catch {
    if (!warnedStorage) {
      warnedStorage = true;
      alert(
        "Browser storage is unavailable. Places and preferences will only last until this page closes.",
      );
    }
  }
};
const unit = () => UNITS[prefs.units];
const fmt = (ms, d = 0) => (ms * unit()[0]).toFixed(d);

const map = $("map"),
  base = $("base"),
  flow = $("flow"),
  marks = $("marks");
const bc = base.getContext("2d"),
  fc = flow.getContext("2d"),
  mc = marks.getContext("2d");

const N = Math.sin(38.5 * RAD),
  T = (p) => Math.tan(Math.PI / 4 + p / 2),
  F = (Math.cos(38.5 * RAD) * Math.pow(T(38.5 * RAD), N)) / N,
  LON0 = -96,
  RHO0 = F / Math.pow(T(38.5 * RAD), N);
function project(lon, lat) {
  const r = F / Math.pow(T(lat * RAD), N),
    a = N * (lon - LON0) * RAD;
  return [r * Math.sin(a), r * Math.cos(a) - RHO0];
}
function unproject(x, y) {
  const yy = y + RHO0,
    r = Math.hypot(x, yy),
    a = Math.atan2(x, yy);
  return [
    LON0 + a / N / RAD,
    (2 * Math.atan(Math.pow(F / r, 1 / N)) - Math.PI / 2) / RAD,
    a,
  ];
}

let rings = [],
  geometry,
  bounds,
  land,
  wind = null,
  W = 0,
  H = 0,
  dpr = 1,
  fit = 1,
  mapOrigin = [0, 0],
  view = { k: 1, x: 0, y: 0 },
  geo,
  field,
  parts = [];
let allIndex = [],
  liveIndex = [],
  activeDay = "",
  page = "live",
  picking = false,
  archiveCount = 0,
  archiveBusy = false,
  selectedRequest = null,
  timelineOpen = false,
  appClosed = false,
  editPlace = null,
  index = [],
  data = new Map(),
  current = null,
  follow = true,
  playing = null,
  pinned = null,
  series = [];
let clockOffset = 0,
  liveMeta = {},
  liveToken = 0;
const modelNow = () => Date.now() + clockOffset;
let CELL = 5,
  renderedCamera = null,
  cameraPending = false,
  cameraTimer = 0,
  fieldGeo = null,
  fieldWind = null,
  particleBudget = 0,
  adaptive = 1,
  slowFrames = 0,
  fastFrames = 0;
const PROFILE = {
  auto: { cell: 5, zoomCell: 7, dpr: 1, fps: 30, cap: 6500, area: 185 },
  quality: { cell: 4, zoomCell: 5, dpr: 1.5, fps: 45, cap: 10500, area: 165 },
  economy: { cell: 8, zoomCell: 10, dpr: 0.75, fps: 20, cap: 2800, area: 420 },
};
const profile = () => PROFILE[prefs.performance];
const maskCanvas = document.createElement("canvas");
const mapScreen = (lon, lat) => {
  const p = project(lon, lat);
  return [
    (p[0] - view.x) * fit * view.k + mapOrigin[0],
    (p[1] - view.y) * fit * view.k + mapOrigin[1],
  ];
};
const lonlat = (x, y) =>
  unproject(
    (x - mapOrigin[0]) / (fit * view.k) + view.x,
    (y - mapOrigin[1]) / (fit * view.k) + view.y,
  );
const MAX_ZOOM = 32;
let labelIndex = new globalThis.LWMLabels.Index([], CITIES, project),
  visibleLabels = [],
  pinnedName = null;
const home = () => {
  view = {
    k: 1,
    x: (bounds[0] + bounds[2]) / 2,
    y: (bounds[1] + bounds[3]) / 2,
  };
};

function sample(d, lon, lat) {
  const x = (lon - d.west) / d.step,
    y = (lat - d.south) / d.step;
  if (
    x < -0.000001 ||
    y < -0.000001 ||
    x > d.nx - 1 + 0.000001 ||
    y > d.ny - 1 + 0.000001
  )
    return null;
  const i = Math.min(d.nx - 2, Math.max(0, Math.floor(x))),
    j = Math.min(d.ny - 2, Math.max(0, Math.floor(y))),
    a = Math.max(0, Math.min(1, x - i)),
    b = Math.max(0, Math.min(1, y - j)),
    k = j * d.nx + i,
    n = d.nx;
  const u = mixGrid(d.u, k, n, a, b),
    vv = mixGrid(d.v, k, n, a, b);
  return u == null || vv == null
    ? null
    : [u, vv, d.g ? mixGrid(d.g, k, n, a, b) : null];
}
function mixGrid(v, k, n, a, b) {
  const q = v[k],
    r = v[k + 1],
    t = v[k + n],
    z = v[k + n + 1];
  return q === -32768 || r === -32768 || t === -32768 || z === -32768
    ? null
    : ((q + (r - q) * a) * (1 - b) + (t + (z - t) * a) * b) / 100;
}
const styleCache = new Map(),
  labelWidths = new Map();
const css = (n) => {
  if (!styleCache.has(n))
    styleCache.set(
      n,
      getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
    );
  return styleCache.get(n);
};
function invalidateStyle() {
  styleCache.clear();
  labelWidths.clear();
}
const mapInk = () => (prefs.mode === "classic" ? "#f5f5f5" : css("--ink"));
const mapPin = () => (prefs.mode === "classic" ? "#fff" : css("--sock"));

function zoomReadout() {
  $("zoomLevel").textContent = Number(view.k.toFixed(1)) + "×";
  $("zoomOut").disabled = view.k <= 1.001;
  $("zoomIn").disabled = view.k >= MAX_ZOOM - 0.001;
}
function clearPreview() {
  clearTimeout(cameraTimer);
  cameraTimer = 0;
  cameraPending = false;
  for (const c of [base, flow, marks]) {
    c.style.transform = "";
    c.style.willChange = "";
  }
}
function layout() {
  if (!rings.length || !W || !H) return;
  clearPreview();
  if (view.k === 1) home();
  CELL = view.k >= 4 ? profile().zoomCell : profile().cell;
  const scale = fit * view.k;
  for (const c of [base, flow, marks]) {
    const pixel = c === flow ? Math.min(dpr, profile().dpr) : dpr,
      ww = Math.max(1, Math.round(W * pixel)),
      hh = Math.max(1, Math.round(H * pixel));
    c.style.width = W + "px";
    c.style.height = H + "px";
    if (c.width !== ww) c.width = ww;
    if (c.height !== hh) c.height = hh;
    c.getContext("2d").setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  }
  land = geometry.path(
    (x, y) => [
      (x - view.x) * scale + mapOrigin[0],
      (y - view.y) * scale + mapOrigin[1],
    ],
    scale,
    [
      view.x - mapOrigin[0] / scale,
      view.y - mapOrigin[1] / scale,
      view.x + (W - mapOrigin[0]) / scale,
      view.y + (H - mapOrigin[1]) / scale,
    ],
  );
  const cols = Math.ceil(W / CELL),
    rows = Math.ceil(H / CELL),
    m = maskCanvas;
  if (m.width !== cols) m.width = cols;
  if (m.height !== rows) m.height = rows;
  const x = m.getContext("2d", { willReadFrequently: true });
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, cols, rows);
  x.setTransform(1 / CELL, 0, 0, 1 / CELL, 0, 0);
  x.fill(land);
  const px = x.getImageData(0, 0, cols, rows).data,
    cells = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const at = j * cols + i;
      if (px[at * 4 + 3] < 100) continue;
      const g = lonlat((i + 0.5) * CELL, (j + 0.5) * CELL);
      cells.push([at, g[0], g[1], Math.cos(g[2]), Math.sin(g[2])]);
    }
  geo = { cols, rows, cells };
  parts = [];
  fc.clearRect(0, 0, W, H);
  renderedCamera = { ...view, fit, mapOrigin: [...mapOrigin] };
  blow();
  updateViewportReadout();
  zoomReadout();
}
function closeupFactor() {
  return prefs.calmZoom
    ? Math.max(0, Math.min(1, (Math.log2(view.k) - 1) / 4))
    : 0;
}
function movingWind() {
  return prefs.animate && ["flow", "classic", "speed"].includes(prefs.mode);
}
function adjustParticles() {
  const p = profile();
  particleBudget =
    wind && movingWind() && field?.valid.length
      ? Math.min(
          p.cap,
          ((geo.cells.length * CELL * CELL) / p.area) *
            prefs.density *
            (1 - 0.48 * closeupFactor()),
        ) | 0
      : 0;
  const want = Math.floor(
    particleBudget * (prefs.performance === "auto" ? adaptive : 1),
  );
  parts.length = Math.min(parts.length, want);
  while (parts.length < want) parts.push(spawn({}));
}
function blow() {
  if (cameraPending) {
    settleCamera();
    return;
  }
  if (!geo) return;
  if (fieldGeo !== geo || fieldWind !== wind) {
    const n = geo.cols * geo.rows;
    field = {
      u: new Float32Array(n),
      v: new Float32Array(n),
      g: new Float32Array(n),
      speed: new Float32Array(n),
      level: new Uint8Array(n),
      ok: new Uint8Array(n),
      valid: [],
    };
    if (wind)
      for (const [at, lon, lat, c, s] of geo.cells) {
        const w = sample(wind, lon, lat);
        if (!w) continue;
        field.u[at] = w[0] * c - w[1] * s;
        field.v[at] = -(w[0] * s + w[1] * c);
        field.g[at] = w[2] ?? -1;
        field.ok[at] = 1;
        field.valid.push(at);
        const speed = (field.speed[at] = Math.hypot(w[0], w[1]));
        let i = 0;
        while (speed > LEVELS[i][0]) i++;
        field.level[at] = i;
      }
    fieldGeo = geo;
    fieldWind = wind;
  }
  adjustParticles();
  if (!movingWind()) {
    fc.clearRect(0, 0, W, H);
    paintWindSymbols();
  }
  paintBase();
  paintMarks();
}
function paintWindSymbols() {
  if (!wind) return;
  if (
    (!prefs.animate && ["flow", "classic", "speed"].includes(prefs.mode)) ||
    prefs.mode === "lines"
  )
    streamlines();
  else if (prefs.mode === "arrows") grid(34, arrow);
  else if (prefs.mode === "barbs") grid(48, barb);
}
function paintBase() {
  bc.clearRect(0, 0, W, H);
  bc.fillStyle = css("--land");
  bc.fill(land);
  if (
    wind &&
    ["speed", "gust", "spread"].includes(prefs.mode) &&
    (prefs.mode === "speed" || wind.g)
  ) {
    const m = document.createElement("canvas");
    m.width = geo.cols;
    m.height = geo.rows;
    const x = m.getContext("2d"),
      img = x.createImageData(geo.cols, geo.rows);

    for (const [at] of geo.cells) {
      if (!field.ok[at]) continue;
      if (prefs.mode !== "speed" && field.g[at] < 0) continue;
      const speed = Math.hypot(field.u[at], field.v[at]),
        c = color(
          MPH *
            (prefs.mode === "gust"
              ? field.g[at]
              : prefs.mode === "spread"
                ? Math.max(0, field.g[at] - speed)
                : speed),
          rampFor(),
        );
      for (const q of [at - geo.cols, at - 1, at + 1, at + geo.cols, at])
        if (
          q >= 0 &&
          q < geo.cols * geo.rows &&
          (q === at || !img.data[q * 4 + 3])
        )
          img.data.set([...c, 255], q * 4);
    }
    x.putImageData(img, 0, 0);
    bc.save();
    bc.clip(land);
    bc.drawImage(m, 0, 0, geo.cols * CELL, geo.rows * CELL);
    bc.restore();
  }
  bc.strokeStyle = css("--line");
  bc.lineWidth = 0.8;
  bc.stroke(land);
}
function halo(text, x, y) {
  mc.lineWidth = 3;
  mc.strokeStyle = css("--sea");
  mc.strokeText(text, x, y);
  mc.fillStyle = mapInk();
  mc.fillText(text, x, y);
}
function grid(step, draw) {
  for (let y = step / 2; y < H; y += step)
    for (let x = step / 2; x < W; x += step) {
      const at = ((y / CELL) | 0) * geo.cols + ((x / CELL) | 0);
      if (field.ok[at])
        draw(
          x,
          y,
          field.u[at],
          field.v[at],
          Math.hypot(field.u[at], field.v[at]),
        );
    }
}
function arrow(x, y, u, v, s) {
  const len = Math.min(30, 7 + s * 2.2),
    c = color(s * MPH, rampFor()),
    paper = lightTheme();
  fc.save();
  fc.translate(x, y);
  fc.rotate(Math.atan2(v, u));
  fc.strokeStyle =
    fc.fillStyle = `rgb(${c.map((k) => (paper ? k * 0.85 : (k + (255 - k) * 0.35) | 0))})`;
  fc.lineWidth = 1.8;
  fc.beginPath();
  fc.moveTo(-len / 2, 0);
  fc.lineTo(len / 2 - 4, 0);
  fc.stroke();
  fc.beginPath();
  fc.moveTo(len / 2, 0);
  fc.lineTo(len / 2 - 7, -4);
  fc.lineTo(len / 2 - 7, 4);
  fc.fill();
  fc.restore();
}
function barb(x, y, u, v, s) {
  let kt = Math.round((s * 1.94384) / 5) * 5;
  fc.strokeStyle = fc.fillStyle = css("--ink");
  fc.lineWidth = 1.3;
  if (kt < 5) {
    fc.beginPath();
    fc.arc(x, y, 3, 0, 7);
    fc.stroke();
    return;
  }
  fc.save();
  fc.translate(x, y);
  fc.rotate(Math.atan2(-v, -u));
  fc.beginPath();
  fc.arc(0, 0, 1.8, 0, 7);
  fc.fill();
  fc.beginPath();
  fc.moveTo(0, 0);
  fc.lineTo(26, 0);
  fc.stroke();
  let at = 26;
  for (; kt >= 50; kt -= 50) {
    fc.beginPath();
    fc.moveTo(at, 0);
    fc.lineTo(at - 2, -11);
    fc.lineTo(at - 7, 0);
    fc.fill();
    at -= 9;
  }
  for (; kt >= 10; kt -= 10) {
    fc.beginPath();
    fc.moveTo(at, 0);
    fc.lineTo(at + 4, -11);
    fc.stroke();
    at -= 4.5;
  }
  if (kt) {
    if (at === 26) at -= 4.5;
    fc.beginPath();
    fc.moveTo(at, 0);
    fc.lineTo(at + 2, -5.5);
    fc.stroke();
  }
  fc.restore();
}
function streamlines() {
  const calm = closeupFactor(),
    gap = 9 + 6 * calm,
    step = 3,
    spacing = gap * 0.77;
  const cols = Math.ceil(W / gap),
    bins = new Array(cols * Math.ceil(H / gap));
  const ink = mapInk(),
    colored = prefs.mode === "flow" && prefs.flowColors === "spectrum";
  const paths = LEVELS.map(() => new Path2D());
  const cell = (x, y) => Math.floor(y / gap) * cols + Math.floor(x / gap);
  function occupied(x, y) {
    const col = Math.floor(x / gap),
      row = Math.floor(y / gap);
    for (let j = Math.max(0, row - 1); j <= row + 1; j++) {
      for (
        let i = Math.max(0, col - 1);
        i <= Math.min(cols - 1, col + 1);
        i++
      ) {
        const bin = bins[j * cols + i];
        if (bin)
          for (const p of bin)
            if ((p.x - x) ** 2 + (p.y - y) ** 2 < spacing ** 2) return true;
      }
    }
    return false;
  }
  function vector(x, y) {
    if (x < 0 || x >= W || y < 0 || y >= H) return null;
    const at = Math.floor(y / CELL) * geo.cols + Math.floor(x / CELL);
    if (!field.ok[at] || field.speed[at] < 0.3) return null;
    return {
      x,
      y,
      u: field.u[at] / field.speed[at],
      v: field.v[at] / field.speed[at],
      level: field.level[at],
    };
  }
  function traceFrom(seed, dir) {
    const points = [],
      visited = new Set();
    let p = seed,
      prev = -1;
    for (let i = 0; i < Math.ceil((W + H) / step); i++) {
      const mid = vector(
        p.x + dir * step * 0.5 * p.u,
        p.y + dir * step * 0.5 * p.v,
      );
      if (!mid) break;
      p = vector(p.x + dir * step * mid.u, p.y + dir * step * mid.v);
      if (!p || occupied(p.x, p.y)) break;
      const k = cell(p.x, p.y);
      if (k !== prev && visited.has(k)) break;
      visited.add(k);
      prev = k;
      points.push(p);
    }
    return points;
  }
  function seedAt(x, y) {
    const seed = vector(x, y);
    if (!seed || occupied(x, y)) return;
    const back = traceFrom(seed, -1),
      front = traceFrom(seed, 1);
    const pts = back.reverse().concat(seed, front);
    if (pts.length < 4) return;
    let lastLevel = -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        k = cell(p.x, p.y);
      (bins[k] ??= []).push(p);
      if (!i) continue;
      const line = paths[p.level];
      if (lastLevel !== p.level) line.moveTo(pts[i - 1].x, pts[i - 1].y);
      line.lineTo(p.x, p.y);
      lastLevel = p.level;
    }
  }
  for (const stride of [gap * 3, gap * 0.65]) {
    for (let y = stride / 2; y < H; y += stride)
      for (let x = stride / 2; x < W; x += stride) seedAt(x, y);
  }
  fc.save();
  fc.clip(land);
  fc.lineCap = "round";
  fc.lineJoin = "round";
  paths.forEach((path, i) => {
    const intensity = LEVELS[i][1];
    fc.strokeStyle = colored
      ? flowStroke([1, 3.5, 7.5, 12.5, 17.5, 24, 32, 43, 50][i] / MPH)
      : ink;
    fc.globalAlpha = intensity * (1 - 0.18 * calm);
    fc.lineWidth = (0.55 + 1.45 * intensity) * (1 - 0.15 * calm);
    fc.stroke(path);
  });
  fc.restore();
}
function markerColor(isHome, color = "auto") {
  return validMarkerColor(color) === "auto"
    ? prefs.mode === "classic"
      ? "#ffffff"
      : isHome
        ? "#ffcf74"
        : mapPin()
    : validMarkerColor(color);
}
function drawMarker(ctx, x, y, r, icon, isHome = false, color = "auto") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 12, r / 12);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.fillStyle = markerColor(isHome, color);
  const rgb = ctx.fillStyle.match(/^#([0-9a-f]{6})$/i)?.[1],
    brightness = rgb
      ? parseInt(rgb.slice(0, 2), 16) * 0.299 +
        parseInt(rgb.slice(2, 4), 16) * 0.587 +
        parseInt(rgb.slice(4), 16) * 0.114
      : 255;
  ctx.strokeStyle = brightness < 115 ? "#f2f5f8" : "#10151b";
  ctx.lineWidth = 2.8;
  const poly = (pts) => {
    ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
  };
  ctx.beginPath();
  switch (icon) {
    case "house":
      poly([
        [-11, -1],
        [0, -11],
        [11, -1],
        [8, -1],
        [8, 10],
        [2, 10],
        [2, 3],
        [-2, 3],
        [-2, 10],
        [-8, 10],
        [-8, -1],
      ]);
      break;
    case "pin":
      ctx.moveTo(0, 12);
      ctx.bezierCurveTo(-2, 7, -10, 0, -10, -3);
      ctx.arc(0, -3, 10, Math.PI, 0);
      ctx.bezierCurveTo(10, 2, 3, 8, 0, 12);
      ctx.closePath();
      break;
    case "cross":
      poly([
        [-9, -6],
        [-6, -9],
        [0, -3],
        [6, -9],
        [9, -6],
        [3, 0],
        [9, 6],
        [6, 9],
        [0, 3],
        [-6, 9],
        [-9, 6],
        [-3, 0],
      ]);
      break;
    case "star": {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          r = i % 2 ? 5 : 11;
        return [r * Math.cos(a), r * Math.sin(a)];
      });
      poly(pts);
      break;
    }
    case "diamond":
      poly([
        [0, -11],
        [10, 0],
        [0, 11],
        [-10, 0],
      ]);
      break;
    case "flag":
      poly([
        [-8, 11],
        [-8, -11],
        [10, -11],
        [6, -4],
        [10, 2],
        [-5, 2],
        [-5, 11],
      ]);
      break;
    case "heart":
      ctx.moveTo(0, 11);
      ctx.bezierCurveTo(-22, -4, -9, -18, 0, -5);
      ctx.bezierCurveTo(9, -18, 22, -4, 0, 11);
      ctx.closePath();
      break;
    case "triangle":
      poly([
        [0, -11],
        [11, 10],
        [-11, 10],
      ]);
      break;
    case "square":
      ctx.rect(-9, -9, 18, 18);
      break;
    case "tree":
      poly([
        [0, -12],
        [7, -3],
        [4, -3],
        [10, 5],
        [3, 5],
        [3, 11],
        [-3, 11],
        [-3, 5],
        [-10, 5],
        [-4, -3],
        [-7, -3],
      ]);
      break;
    default:
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.fill();
  if (icon === "pin") {
    ctx.beginPath();
    ctx.arc(0, -3, 3, 0, 7);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
  }
  ctx.restore();
}
function labelName(p) {
  return p.saved ? p.name : p.name + (p.state ? ", " + p.state : "");
}
function mapLabelAt(x, y) {
  return globalThis.LWMLabels.hit(visibleLabels, x, y);
}
function paintMarks() {
  if (cameraPending) return;
  mc.clearRect(0, 0, W, H);
  visibleLabels = [];
  if (!geo) return;
  mc.textAlign = "center";
  mc.textBaseline = "alphabetic";
  mc.lineJoin = "round";
  const saved = prefs.places
    .filter((p) => prefs.showSaved || prefs.home === placeId(p))
    .map((p) => {
      const [name, lat, lon] = p,
        [x, y] = project(lon, lat);
      return {
        name,
        lat,
        lon,
        x,
        y,
        saved: true,
        home: prefs.home === placeId(p),
        icon: markerIcon(p),
        color: p[4],
      };
    });
  visibleLabels = globalThis.LWMLabels.arrange({
    index: labelIndex,
    width: W,
    height: H,
    scale: fit * view.k,
    cx: view.x,
    cy: view.y,
    zoom: view.k,
    detail: prefs.cityDetail,
    saved,
    showNames: prefs.cities,
    showSpeeds: prefs.citywind,
    speed: (p) => {
      const w = wind && sample(wind, p.lon, p.lat);
      return w ? fmt(Math.hypot(w[0], w[1])) : "";
    },
    measure: (label, font, saved) => {
      const key = font + ":" + saved + ":" + label;
      if (labelWidths.has(key)) return labelWidths.get(key);
      mc.font = (saved ? "700 " : "600 ") + font + "px " + css("--din");
      const w = mc.measureText(label).width;
      if (labelWidths.size > 5000) labelWidths.clear();
      labelWidths.set(key, w);
      return w;
    },
  });

  for (const item of visibleLabels.slice().reverse()) {
    const { p, x, y, radius, font, label, tx, ty, saved } = item;
    if (saved) drawMarker(mc, x, y, radius, p.icon, p.home, p.color);
    else {
      mc.beginPath();
      mc.arc(x, y, radius, 0, 7);
      mc.fillStyle = mapInk();
      mc.strokeStyle = css("--sea");
      mc.lineWidth = 1.5;
      mc.stroke();
      mc.fill();
    }
    if (label) {
      mc.font = (saved ? "700 " : "600 ") + font + "px " + css("--din");
      halo(label, tx, ty);
    }
  }
  if (pinned) {
    const [x, y] = mapScreen(...pinned);
    if (
      !visibleLabels.some(
        (item) =>
          item.saved && Math.hypot(item.x - x, item.y - y) <= item.radius + 10,
      )
    ) {
      mc.strokeStyle = mapPin();
      mc.lineWidth = 2.5;
      mc.beginPath();
      mc.arc(x, y, 9, 0, 7);
      mc.stroke();
    }
  }
}
function spawn(p) {
  const c = field.valid[(Math.random() * field.valid.length) | 0];
  p.x = ((c % geo.cols) + Math.random()) * CELL;
  p.y = (((c / geo.cols) | 0) + Math.random()) * CELL;
  p.age = (Math.random() * 90) | 0;
  return p;
}
const LEVELS = [
  [2 / MPH, 0.28],
  [5 / MPH, 0.42],
  [10 / MPH, 0.58],
  [15 / MPH, 0.74],
  [20 / MPH, 0.84],
  [28 / MPH, 0.92],
  [36 / MPH, 0.96],
  [50 / MPH, 1],
  [Infinity, 1],
];
const FLOW_LEVELS = [
  [0, [101, 155, 169]],
  [5, [111, 198, 192]],
  [10, [169, 225, 177]],
  [15, [242, 231, 148]],
  [22, [249, 181, 112]],
  [35, [244, 116, 103]],
  [50, [255, 206, 220]],
];
const FLOW_LIGHT = [
  [0, [49, 100, 120]],
  [5, [25, 111, 108]],
  [10, [25, 113, 69]],
  [15, [135, 121, 23]],
  [22, [164, 84, 16]],
  [35, [164, 41, 47]],
  [50, [133, 33, 85]],
];
const flowRamp = () => (lightTheme() ? FLOW_LIGHT : FLOW_LEVELS);
const flowStroke = (s) => "rgb(" + color(s * MPH, flowRamp()) + ")";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (
    appClosed ||
    !field ||
    !parts.length ||
    cameraPending ||
    drag?.moved ||
    document.hidden ||
    $("mapworkspace").hidden
  ) {
    last = 0;
    return;
  }
  if (last && now - last < 1000 / profile().fps - 1) return;
  const started = performance.now(),
    dt = last ? Math.min(2.5, (now - last) / 16.7) : 1,
    calm = closeupFactor();
  last = now;
  fc.globalCompositeOperation = "destination-out";
  fc.fillStyle = `rgba(0,0,0,${1 - Math.pow(1 - Math.min(0.45, 0.065 / (prefs.trail * (1 - 0.6 * calm))), dt)})`;
  fc.fillRect(0, 0, W, H);
  fc.globalCompositeOperation = "source-over";
  const paths = LEVELS.map(() => new Path2D()),
    gain = 0.17 * (1 - 0.33 * calm) * prefs.pace * dt * (still ? 0.35 : 1);
  for (const p of parts) {
    const at = ((p.y / CELL) | 0) * geo.cols + ((p.x / CELL) | 0);
    if (
      (p.age -= dt) < 0 ||
      p.x < 0 ||
      p.x >= W ||
      p.y < 0 ||
      p.y >= H ||
      !field.ok[at]
    ) {
      spawn(p);
      p.age = (40 + Math.random() * 60) * (1 - 0.35 * calm);
      continue;
    }
    const u = field.u[at],
      v = field.v[at],
      nx = p.x + u * gain,
      ny = p.y + v * gain;
    const q = paths[field.level[at]];
    q.moveTo(p.x, p.y);
    q.lineTo(nx, ny);
    p.x = nx;
    p.y = ny;
  }
  const colored = !["flow", "classic"].includes(prefs.mode),
    rgb = colored ? "235,247,255" : css("--flowRgb");
  fc.lineWidth = 1.1 - 0.2 * calm;
  fc.lineCap = "round";
  paths.forEach((q, i) => {
    fc.strokeStyle =
      prefs.mode === "flow" && prefs.flowColors === "spectrum"
        ? `rgba(${color([1, 3.5, 7.5, 12.5, 17.5, 24, 32, 43, 50][i], flowRamp())},${LEVELS[i][1] * (1 - 0.28 * calm)})`
        : `rgba(${rgb},${LEVELS[i][1] * (colored ? 0.7 : 1) * (1 - 0.28 * calm)})`;
    fc.stroke(q);
  });
  if (prefs.performance === "auto") {
    const cost = performance.now() - started;
    slowFrames = cost > 19 ? slowFrames + 1 : 0;
    fastFrames = cost < 8 ? fastFrames + 1 : 0;
    if (slowFrames >= 5 && adaptive > 0.35) {
      adaptive = Math.max(0.35, adaptive * 0.78);
      slowFrames = 0;
      adjustParticles();
    } else if (fastFrames >= 90 && adaptive < 1) {
      adaptive = Math.min(1, adaptive + 0.08);
      fastFrames = 0;
      adjustParticles();
    }
  }
}

let mask = [],
  maskKey = "",
  viewStatsCache,
  maskBuckets = new Map();
const MASK_TILE = 0.035;
function gridMask(d) {
  const key = [d.west, d.south, d.step, d.nx, d.ny].join(":");
  if (maskKey === key) return mask;
  const S = 900,
    k = (S - 2) / Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]),
    c = document.createElement("canvas");
  c.width = c.height = S;
  const atProjected = (x, y) => [
    1 + (x - bounds[0]) * k,
    1 + (y - bounds[1]) * k,
  ];
  const at = (lon, lat) => atProjected(...project(lon, lat));
  const x = c.getContext("2d", { willReadFrequently: true });
  x.fill(geometry.path(atProjected, k));
  const px = x.getImageData(0, 0, S, S).data;
  mask = [];
  for (let j = 0; j < d.ny; j++)
    for (let i = 0; i < d.nx; i++) {
      const lon = d.west + i * d.step,
        lat = d.south + j * d.step,
        [a, b] = at(lon, lat);
      if (
        a >= 0 &&
        b >= 0 &&
        a < S &&
        b < S &&
        px[(Math.floor(b) * S + Math.floor(a)) * 4 + 3] > 127
      ) {
        const [x, y] = project(lon, lat);
        mask.push([j * d.nx + i, x, y, Math.cos(lat * RAD)]);
      }
    }
  maskBuckets = new Map();
  for (const p of mask) {
    const k = Math.floor(p[1] / MASK_TILE) + ":" + Math.floor(p[2] / MASK_TILE);
    if (!maskBuckets.has(k)) maskBuckets.set(k, []);
    maskBuckets.get(k).push(p);
  }
  maskKey = key;
  return mask;
}
function aggregate(d, visible = false) {
  let top = null,
    sum = 0,
    weight = 0,
    gust = null,
    spread = null,
    count = 0;
  const scale = fit * view.k,
    xmin = view.x - mapOrigin[0] / scale,
    xmax = view.x + (W - mapOrigin[0]) / scale,
    ymin = view.y - mapOrigin[1] / scale,
    ymax = view.y + (H - mapOrigin[1]) / scale;
  let candidates = gridMask(d);
  if (visible && view.k > 1) {
    candidates = [];
    for (
      let j = Math.max(-18, Math.floor(ymin / MASK_TILE));
      j <= Math.min(18, Math.floor(ymax / MASK_TILE));
      j++
    )
      for (
        let i = Math.max(-25, Math.floor(xmin / MASK_TILE));
        i <= Math.min(25, Math.floor(xmax / MASK_TILE));
        i++
      ) {
        const bucket = maskBuckets.get(i + ":" + j);
        if (bucket) candidates.push(...bucket);
      }
  }
  for (const [q, x, y, w] of candidates) {
    if (visible && (x < xmin || x > xmax || y < ymin || y > ymax)) continue;
    if (d.u[q] === -32768 || d.v[q] === -32768) continue;
    const speed = Math.hypot(d.u[q], d.v[q]) / 100;
    top = Math.max(top ?? 0, speed);
    sum += speed * w;
    weight += w;
    count++;
    if (d.g && d.g[q] !== -32768) {
      gust = Math.max(gust ?? 0, d.g[q] / 100);
      spread = Math.max(spread ?? 0, d.g[q] / 100 - speed, 0);
    }
  }
  return { top, avg: weight ? sum / weight : null, gust, spread, count };
}
function stats(d) {
  return d.stats || (d.stats = aggregate(d));
}
function viewportStats(d) {
  const key = [W, H, fit, view.k, view.x, view.y].join(":");
  if (viewStatsCache?.d !== d || viewStatsCache.key !== key)
    viewStatsCache = { d, key, result: aggregate(d, true) };
  return viewStatsCache.result;
}
function updateViewportReadout() {
  if (cameraPending) {
    $("statsScope").textContent = "Updating visible area…";
    return;
  }
  if (!wind || !bounds) {
    $("top").textContent = $("avg").textContent = "–";
    $("statsScope").textContent = "Visible area";
    return;
  }
  const s = viewportStats(wind),
    gust = prefs.mode === "gust",
    spread = prefs.mode === "spread",
    top = gust ? s.gust : spread ? s.spread : s.top;
  $("topl").textContent =
    "Top " + (gust ? "gust" : spread ? "spread" : "wind") + ", " + unit()[1];
  $("avgl").textContent = "Avg wind, " + unit()[1];
  $("top").textContent = top == null ? "–" : fmt(top);
  $("avg").textContent = s.avg == null ? "–" : fmt(s.avg);
  $("statsScope").textContent =
    (view.k === 1 ? "CONUS" : "Visible area") +
    " · " +
    s.count.toLocaleString() +
    " points";
  $("statsScope").title =
    "Area-weighted average of valid land grid points inside the map viewport. No-data points excluded.";
}
function legend() {
  $("ramp").style.height = "10px";
  $("barbKey").hidden = prefs.mode !== "barbs";
  const ramp =
      prefs.mode === "flow" && prefs.flowColors === "spectrum"
        ? flowRamp()
        : rampFor(),
    max = ramp.at(-1)[0];
  $("ltitle").textContent =
    (prefs.mode === "gust" ? "Gusts" : "Wind speed") + ", " + unit()[1];
  const colored =
    ["speed", "gust", "arrows", "spread"].includes(prefs.mode) ||
    (prefs.mode === "flow" && prefs.flowColors === "spectrum");
  const ink = css("--flowRgb");
  $("ramp").style.background = colored
    ? `linear-gradient(90deg,${ramp.map(([m]) => `rgb(${color(m, ramp)}) ${(m / max) * 100}%`)})`
    : `linear-gradient(90deg,rgba(${ink},.1),rgb(${ink}))`;
  $("ticks").replaceChildren(
    ...(max === 30 ? [0, 5, 10, 15, 20, 30] : [0, 10, 20, 30, 40, 50]).map(
      (m) =>
        Object.assign(document.createElement("span"), {
          textContent:
            Math.round((m / MPH) * unit()[0]) + (m === max ? "+" : ""),
        }),
    ),
  );
  if (prefs.mode === "barbs") {
    $("ltitle").textContent = "Wind barbs · knots";
    $("ramp").style.background = "none";
    $("ramp").style.height = "4px";
    $("ticks").innerHTML =
      "<span>Combine marks; stem points toward wind source.</span>";
  }
  if (prefs.mode === "classic")
    $("ltitle").textContent = "Classic flow · brightness · " + unit()[1];
  if (prefs.mode === "flow")
    $("ltitle").textContent =
      (prefs.flowColors === "spectrum"
        ? "Flow · speed colors"
        : prefs.animate
          ? "Flow · brightness"
          : "Flow · streamlines") +
      " · " +
      unit()[1];
  if (prefs.mode === "gust")
    $("ltitle").textContent = "Peak gust speed · " + unit()[1];
  if (prefs.mode === "spread")
    $("ltitle").textContent = "Gust minus sustained wind · " + unit()[1];
  if (prefs.mode === "arrows")
    $("ltitle").textContent = "Arrows · wind speed · " + unit()[1];
  if (prefs.mode === "lines")
    $("ltitle").textContent = "Streamlines · brightness · " + unit()[1];
}
const stamp = (k) =>
  new Date(
    Date.UTC(
      +k.slice(0, 4),
      +k.slice(4, 6) - 1,
      +k.slice(6, 8),
      +k.slice(8, 10),
    ),
  );
const nowIndex = () => {
  for (let i = index.length - 1; i >= 0; i--)
    if (stamp(index[i][0]) <= modelNow()) return i;
  return -1;
};
const utcDay = (d) => d.toISOString().slice(0, 10);
const hourLabel = (d) =>
  d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
  });
function dateKey(day) {
  return day.replaceAll("-", "");
}
function filterIndex() {
  const k = dateKey(activeDay);
  if (activeDay) {
    index = allIndex.filter((e) => e[0].startsWith(k));
    return;
  }
  let last = liveIndex.length - 1;
  while (last >= 0 && stamp(liveIndex[last][0]) > modelNow()) last--;
  index = liveIndex.slice(Math.max(0, last - 35), last < 0 ? 18 : last + 19);
}
function updateContext() {
  const visible = [
      "history",
      "locations",
      "settings",
      "inspect",
      "overview",
      "compare",
    ].some((id) => !$(id).hidden),
    context = $("context"),
    changed = context.hidden === visible;
  context.hidden = !visible;
  $("content").classList.toggle("panel-open", visible);
  if (changed) {
    cancelMapGesture();
    size();
    scheduleSize();
  }
}
function timeline(on) {
  timelineOpen = !!on;
  $("timeline").hidden = !timelineOpen;
  $("toggleTimeline").setAttribute("aria-expanded", String(timelineOpen));
  $("toggleTimeline").lastElementChild.textContent = timelineOpen ? "▴" : "▾";
  if (timelineOpen) {
    trace();
    fillTrace();
  } else stopPlayback();
  scheduleSize();
}
function historyControls() {
  const day = $("historyDate").value,
    k = dateKey(day),
    month = $("historyMonth").value.replace("-", "");
  const days = [
    ...new Set(
      allIndex
        .filter((e) => e[0].startsWith(month))
        .map((e) => utcDay(stamp(e[0]))),
    ),
  ];
  const dates = days.join(",");
  if ($("storedDay").dataset.days !== dates) {
    $("storedDay").dataset.days = dates;
    $("storedDay").replaceChildren(
      new Option(days.length ? "Choose a stored date" : "No stored days", ""),
      ...days.map((d) => new Option(d, d)),
    );
  }
  $("storedDay").value = days.includes(day) ? day : "";
  const available = new Set(
    allIndex.filter((e) => e[0].startsWith(k)).map((e) => e[0]),
  );
  const old = $("requestHour").value || "12",
    sig = k + ":" + Array.from(available).join(",");
  if ($("requestHour").dataset.day !== sig) {
    $("requestHour").dataset.day = sig;
    $("requestHour").replaceChildren(
      ...Array.from({ length: 24 }, (_, h) => {
        const v = String(h).padStart(2, "0"),
          key = k + v,
          option = new Option(
            v + ":00 UTC" + (available.has(key) ? " · stored" : ""),
            v,
          );
        option.disabled = stamp(key) > new Date() && !available.has(key);
        return option;
      }),
    );
    $("requestHour").value = old;
  }
  $("archiveRange").textContent =
    available.size +
    " stored hour" +
    (available.size === 1 ? "" : "s") +
    " for this date · " +
    archiveCount +
    " archived on device";
  const isStored = available.has(k + $("requestHour").value);
  $("requestHistory").disabled = !!(
    !day ||
    (archiveBusy && !isStored) ||
    !$("requestHour").value ||
    $("requestHour").selectedOptions[0]?.disabled
  );
  $("requestHistory").textContent = isStored
    ? "View stored hour"
    : archiveBusy
      ? "Archive download in progress"
      : "Fetch historical hour";
  $("fetchDay").disabled = archiveBusy || !day;
  $("cancelArchive").hidden = !archiveBusy;
  renderCalendar();
}
function emptyMap(title, reason) {
  wanted = null;
  current = null;
  wind = null;
  series = [];
  updateHomeReadout();
  fc.clearRect(0, 0, W, H);
  blow();
  $("time").textContent = "--:--";
  $("date").textContent = activeDay || "Waiting for data";
  $("run").textContent = "NOAA HRRR";
  $("stale").textContent = reason;
  $("freshness").textContent = "";
  $("statsScope").textContent = "Visible area";
  $("top").textContent = $("avg").textContent = "–";
  paintStatus(
    follow ? "Waiting for data" : "No saved hour",
    reason || "Checking local data",
    "warning",
  );
  $("empty").hidden = false;
  $("emptyTitle").textContent = title;
  trace();
  refreshInsights();
}
function liveView() {
  stopPlayback();
  selectedRequest = null;
  activeDay = "";
  follow = true;
  filterIndex();
  setPage("live");
  timeline(false);
  followLatest();
}
function chooseDay(day) {
  if (!day || day < "2014-07-30" || day > utcDay(new Date())) return;
  stopPlayback();
  selectedRequest = null;
  activeDay = day;
  follow = false;
  $("historyDate").value = day;
  $("historyMonth").value = day.slice(0, 7);
  filterIndex();
  historyControls();
  const wantedHour =
    day === utcDay(new Date())
      ? String(new Date().getUTCHours()).padStart(2, "0")
      : $("requestHour").value || "12";
  $("requestHour").value = wantedHour;
  const matching = index.findIndex((e) => e[0] === dateKey(day) + wantedHour);
  if (matching >= 0) show(matching);
  else if (index.length) {
    const i = index.findIndex((e) => e[0] === current);
    show(i < 0 ? index.length - 1 : i);
  } else
    emptyMap(
      "No stored winds for this date",
      "Select an hour to fetch from the archive",
    );
  historyControls();
  if (timelineOpen) fillTrace();
}
function updateClock() {
  $("nowClock").textContent =
    "Now " + hourLabel(new Date()) + (prefs.timezone === "UTC" ? " UTC" : "");
  $("nowClock").title =
    "Current clock · " + (prefs.timezone === "UTC" ? "UTC" : "local time");
}
function paintStatus(title, detail, tone = "neutral") {
  $("liveState").textContent =
    title === "Live map" && ["climate", "planner", "display"].includes(page)
      ? "Latest data"
      : title;
  $("headerStatusDetail").textContent = detail;
  $("headerStatus").dataset.state = tone;
  $("latestHeader").hidden = follow;
}
setInterval(updateClock, 1000);
function header() {
  updateClock();
  updateHomeReadout();
  $("latestHeader").hidden = follow;
  if (!wind) return;
  const v = new Date(wind.valid),
    ahead = (v - modelNow()) / 36e5,
    s = cameraPending ? viewStatsCache?.result || {} : viewportStats(wind),
    gust = prefs.mode === "gust";
  const zone =
    new Intl.DateTimeFormat("en-US", {
      timeZoneName: "short",
      ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
    })
      .formatToParts(v)
      .find((p) => p.type === "timeZoneName")?.value || prefs.timezone;
  $("time").textContent = hourLabel(v) + " " + zone;
  $("readTitle").textContent = "Model valid hour";
  const target = liveMeta.liveTarget,
    live = follow && ahead <= 0 && (!target ? ahead > -1 : current === target),
    age = Math.max(0, Math.floor(-ahead * 60)),
    ageText =
      age < 60 ? age + " min" : Math.floor(age / 60) + "h " + (age % 60) + "m";
  paintStatus(
    live
      ? "Live map"
      : ahead > 0
        ? "Forecast"
        : follow
          ? "Data delayed"
          : "History",
    live
      ? "Latest available snapshot"
      : ahead > 0
        ? "Future model hour"
        : follow
          ? "Awaiting newer model data"
          : "Viewing a saved model hour",
    live ? "live" : follow ? "warning" : "neutral",
  );
  $("date").textContent = v.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
  });
  const runDate = new Date(wind.run);
  $("run").textContent =
    `NOAA HRRR · Run ${runDate.toISOString().slice(5, 13).replace("T", " ")}:00 UTC +${wind.forecastHour}h`;
  $("run").title = wind.source || "NOAA HRRR";
  $("freshness").textContent =
    (ahead > 0 ? "Forecast" : ageText + " since valid hour") +
    (liveMeta.lastCheck
      ? " · Checked " + hourLabel(new Date(liveMeta.lastCheck))
      : "");
  $("stale").textContent = [
    follow && !live
      ? liveMeta.autoRefresh === false
        ? "Auto collection paused"
        : liveMeta.liveStatus || "Waiting for newer model data"
      : "",
    (gust || prefs.mode === "spread") && s.gust == null
      ? "No gust data in visible area"
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  updateViewportReadout();
}

const ints = (s) =>
  new Int16Array(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);
async function get(url, opt) {
  const r = await fetch(url, opt);
  if (!r.ok) throw Error(r.status);
  return r.json();
}
function load(entry) {
  const id = entry.join(":");
  if (!data.has(id)) {
    data.set(
      id,
      get("/api/wind?key=" + entry[0])
        .then((d) => {
          if (
            Date.parse(d.valid) !== +stamp(entry[0]) ||
            Date.parse(d.run) + d.forecastHour * 36e5 !== Date.parse(d.valid)
          )
            throw Error("Invalid model time");
          d.u = ints(d.u);
          d.v = ints(d.v);
          if (d.g) d.g = ints(d.g);
          if (
            d.u.length !== d.nx * d.ny ||
            d.v.length !== d.u.length ||
            (d.g && d.g.length !== d.u.length)
          )
            throw Error("Invalid wind grid");
          return d;
        })
        .catch((e) => {
          data.delete(id);
          throw e;
        }),
    );
    if (data.size > 12) data.delete(data.keys().next().value);
  }
  return data.get(id);
}
let wanted;
async function show(i, syncHour = true, quiet = false) {
  const entry = index[i];
  if (!entry) return false;
  wanted = entry.join(":");
  let d;
  try {
    d = await load(entry);
  } catch {
    if (wanted === entry.join(":") && !quiet)
      emptyMap("Unable to load selected hour", "Snapshot unavailable");
    return false;
  }
  if (wanted !== entry.join(":") || (quiet && !follow)) return false;
  const prior = current;
  current = entry[0];
  if (d !== wind) {
    wind = d;
    $("empty").hidden = true;
    fc.clearRect(0, 0, W, H);
    blow();
  }
  if (pinned && (!prior || prior.slice(0, 8) !== current.slice(0, 8)))
    inspectLoad();
  speeds.set(entry.join(":"), stats(d).avg);
  if (speeds.size > 256) speeds.delete(speeds.keys().next().value);
  header();
  trace();
  if (page === "history") {
    if (syncHour) $("requestHour").value = current.slice(8);
    historyControls();
  }
  if (pinned) inspectDraw();
  refreshInsights();
  return true;
}
async function followLatest() {
  const token = ++liveToken;
  for (let i = nowIndex(); i >= 0 && i >= nowIndex() - 5; i--) {
    if (!follow || token !== liveToken) return;
    if (await show(i, true, true)) return;
  }
  if (
    follow &&
    token === liveToken &&
    (!wind ||
      !liveIndex.some((e) => e[0] === current) ||
      stamp(current) > modelNow())
  )
    emptyMap(
      "Waiting for the latest wind data",
      "No readable current or recent model hour",
    );
}
const speeds = new Map();
let tracing = false,
  tracePending = false;
async function fillTrace() {
  if (!timelineOpen || !wind) return;
  if (tracing) {
    tracePending = true;
    return;
  }
  tracing = true;
  for (const e of [...index].reverse()) {
    if (!timelineOpen || !index.some((a) => a[0] === e[0])) break;
    const id = e.join(":");
    if (speeds.has(id)) continue;
    try {
      const d = await load(e);
      speeds.set(id, stats(d).avg);
      if (speeds.size > 256) speeds.delete(speeds.keys().next().value);
      trace();
      if (d !== wind) data.delete(id);
    } catch {
      continue;
    }
  }
  tracing = false;
  if (tracePending) {
    tracePending = false;
    fillTrace();
  }
}
function sized(c) {
  const w = c.clientWidth,
    h = c.clientHeight,
    x = c.getContext("2d");
  c.width = w * dpr;
  c.height = h * dpr;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [x, w, h];
}
function trace() {
  if (!timelineOpen || $("timeline").hidden) return;
  const select = $("hourJump"),
    signature = index.map((e) => e[0]).join(",") + prefs.timezone;
  if (select.dataset.signature !== signature) {
    select.dataset.signature = signature;
    select.replaceChildren(
      ...index.map((e) => {
        const d = stamp(e[0]);
        return new Option(
          d.toLocaleDateString("en-US", {
            month: "numeric",
            day: "numeric",
            ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
          }) +
            " · " +
            hourLabel(d) +
            (d > modelNow() ? " · Forecast" : ""),
          e[0],
        );
      }),
    );
    select.disabled = !index.length;
  }
  select.value = current || "";
  $("timelineTitle").textContent = activeDay
    ? "Historical hours"
    : "Recent & forecast hours";
  const c = $("trace");
  const [x, w, h] = sized(c);
  if (!w || !h) return;
  if (!index.length) {
    $("track").setAttribute("aria-valuetext", "No available hours");
    return;
  }
  const n = index.length,
    slot = w / n,
    max = Math.max(3, ...index.map((e) => speeds.get(e.join(":")) || 0)),
    cur = index.findIndex((e) => e[0] === current),
    live = nowIndex();
  index.forEach((e, i) => {
    const s = speeds.get(e.join(":")),
      tall = s == null ? 3 : 6 + ((h - 24) * s) / max;
    x.fillStyle =
      i === cur
        ? css("--sock")
        : s == null
          ? css("--line")
          : `rgb(${color(s * MPH)})`;
    x.globalAlpha = i > live && i !== cur ? 0.5 : 1;
    x.fillRect(i * slot + 1, h - 15 - tall, Math.max(1, slot - 2), tall);
  });
  x.globalAlpha = 1;
  x.fillStyle = css("--dim");
  x.font = "12px " + css("--din");
  x.textAlign = "center";
  const every = Math.max(1, Math.ceil(124 / slot));
  for (let i = (n - 1) % every; i < n; i += every) {
    const t = stamp(index[i][0]);
    x.fillText(
      (i === 0 || stamp(index[i - 1][0]).getDate() !== t.getDate()
        ? t.toLocaleDateString("en-US", { month: "numeric", day: "numeric" }) +
          " "
        : "") + hourLabel(t),
      Math.min(w - 30, Math.max(30, (i + 0.5) * slot)),
      h - 2,
    );
  }
  x.fillStyle = css("--ink");
  if (live < n - 1) x.fillRect((live + 1) * slot - 1, 0, 1, h - 15);
  $("track").setAttribute("aria-valuemin", "0");
  $("track").setAttribute("aria-valuemax", String(Math.max(0, n - 1)));
  $("track").setAttribute("aria-valuenow", String(Math.max(0, cur)));
  $("track").setAttribute(
    "aria-valuetext",
    current ? stamp(current).toLocaleString() : "",
  );
}
async function poll() {
  if (appClosed) return;
  let wait = 3000;
  try {
    const d = await get("/api/index");
    if (appClosed) return;
    liveMeta = d;
    if (Number.isFinite(Date.parse(d.serverTime)))
      clockOffset = Date.parse(d.serverTime) - Date.now();
    const today = utcDay(new Date());
    $("historyDate").max = today;
    $("historyMonth").max = today.slice(0, 7);
    $("compareDate").max = today;
    $("status").textContent = d.status;
    $("cacheStats").textContent =
      d.liveKeys.length +
      " rolling snapshots · " +
      d.archiveCount +
      " archive snapshots · " +
      Math.round(d.keep / 24) +
      " day rolling retention";
    if (follow) $("estatus").textContent = d.status;
    const busy = /Loading|Checking|Starting/.test(d.status);
    $("forecast").disabled = d.status.startsWith("Loading forecast");
    const changed = JSON.stringify(d.keys) !== JSON.stringify(allIndex),
      liveChanged = JSON.stringify(d.liveKeys) !== JSON.stringify(liveIndex);
    allIndex = d.keys;
    liveIndex = d.liveKeys;
    archiveCount = d.archiveCount;
    archiveBusy = d.historyBusy;
    filterIndex();
    if (page === "history") {
      $("historyStatus").textContent = d.historyStatus || "";
      historyControls();
    }
    if (selectedRequest && d.historyKey === selectedRequest && !d.historyBusy) {
      const exact = index.findIndex((e) => e[0] === selectedRequest);
      selectedRequest = null;
      if (page === "history" && exact >= 0) {
        await show(exact);
        fillTrace();
      }
    }
    if (follow) {
      await followLatest();
    } else if (changed && current) {
      const i = index.findIndex((e) => e[0] === current);
      if (i >= 0) await show(i, false);
    } else if (
      changed &&
      page === "history" &&
      index.length &&
      !selectedRequest
    ) {
      await show(0);
    }
    if (changed || liveChanged) {
      if (pinned && current) inspectLoad();
      fillTrace();
      if (page === "compare" && compareResult) loadComparison(false);
      if (page === "overview" && getHome()) loadOutlook(getHome());
    }
    if (wind) header();
    if (!wind || page === "settings" || (!follow && page === "planner"))
      globalThis.LWMAdvanced?.refresh();
    wait = archiveBusy || selectedRequest || busy || !wind ? 1800 : 10000;
  } catch {
    if (!appClosed) {
      $("status").textContent =
        "Cannot reach LibreWindmaps. Is the script still running?";
      $("estatus").textContent = $("status").textContent;
      paintStatus("Disconnected", "Local server unavailable", "warning");
      $("stale").textContent = "Connection lost · last available data";
      globalThis.LWMAdvanced?.connectionLost();
    }
  }
  if (!appClosed) setTimeout(poll, wait);
}
function stopPlayback() {
  clearTimeout(playing);
  playing = null;
  $("play").textContent = "Play";
}
function go(i) {
  if (!index.length) return;
  stopPlayback();
  i = Math.max(0, Math.min(index.length - 1, i));
  follow = false;
  header();
  show(i);
}
function play() {
  if (playing) {
    stopPlayback();
    return;
  }
  if (index.length < 2) return;
  follow = false;
  $("play").textContent = "Pause";
  let i = index.findIndex((e) => e[0] === current);
  if (i >= index.length - 1) i = -1;
  const next = async () => {
    const mine = playing;
    try {
      await show(++i);
    } catch {
      stopPlayback();
      $("stale").textContent = "Playback interrupted. Select another hour.";
      return;
    }
    if (playing !== mine) return;
    if (i >= index.length - 1) {
      stopPlayback();
      return;
    }
    playing = setTimeout(next, 900);
  };
  playing = setTimeout(next, 0);
}

let inspectToken = 0;
async function inspectLoad() {
  const token = ++inspectToken;
  const at = pinned,
    day = current ? current.slice(0, 8) : "";
  if (!at || !day) return;
  try {
    const s = await get(
      `/api/point?lat=${at[1].toFixed(5)}&lon=${at[0].toFixed(5)}&day=${current ? current.slice(0, 8) : ""}`,
    );
    if (
      token === inspectToken &&
      pinned === at &&
      current?.slice(0, 8) === day
    ) {
      series = s;
      inspectDraw();
    }
  } catch {
    if (token === inspectToken && pinned === at) {
      series = [];
      inspectDraw();
      $("pointChartStatus").textContent =
        "Hourly chart unavailable. Select the location again to retry.";
    }
  }
}
function nearest() {
  if (pinnedName) return pinnedName;
  const [lon, lat] = pinned,
    local = labelIndex.nearest(lat, lon);
  let best = local ? labelName(local.p) : "Selected location",
    distance = local?.distance ?? Infinity;
  for (const p of prefs.places) {
    const d = globalThis.LWMLabels.miles([lat, lon], [p[1], p[2]]);
    if (d < distance) {
      best = p[0];
      distance = d;
    }
  }
  if (!Number.isFinite(distance)) return best;
  return distance < 0.7 ? best : Math.round(distance) + " miles from " + best;
}
function inspectDraw() {
  if (!pinned) return;
  if (!["live", "history"].includes(page)) return;
  $("inspect").hidden = false;
  updateContext();
  $("pointCoords").textContent =
    pinned[1].toFixed(4) + "°, " + pinned[0].toFixed(4) + "°";
  $("where").textContent = nearest();
  $("savePoint").textContent = prefs.places.some(
    (p) => placeId(p) === placeId(["", pinned[1], pinned[0]]),
  )
    ? "Edit saved place"
    : "Save place";
  const w = wind && sample(wind, ...pinned);
  if (!w) {
    $("pointChartStatus").textContent = "";
    $("pointChartLegend").hidden = true;
    $("spd").textContent = "No data at this location";
    $("sub").textContent = "";
    for (const id of ["rose", "chart"]) {
      const c = $(id);
      c.getContext("2d").clearRect(0, 0, c.width, c.height);
    }
    return;
  }
  const s = Math.hypot(w[0], w[1]),
    from = (Math.atan2(-w[0], -w[1]) / RAD + 360) % 360;
  $("spd").textContent =
    `${fmt(s, 1)} ${unit()[1]} from ${COMPASS[Math.round(from / 22.5) % 16]}`;
  $("sub").textContent =
    (w[2] != null ? `Gust ${fmt(w[2])} ${unit()[1]}. ` : "") +
    `Beaufort ${beaufort(s)}.`;

  const r = $("rose");
  r.style.width = r.style.height = "190px";
  const [x] = sized(r),
    ink = css("--ink"),
    dim = css("--dim");
  x.translate(95, 95);
  x.strokeStyle = css("--line");
  x.beginPath();
  x.arc(0, 0, 74, 0, 7);
  x.stroke();
  for (let a = 0; a < 360; a += 10) {
    x.save();
    x.rotate(a * RAD);
    x.beginPath();
    x.moveTo(0, -74);
    x.lineTo(0, a % 90 ? -70 : -64);
    x.stroke();
    x.restore();
  }
  x.fillStyle = dim;
  x.font = "13px " + css("--din");
  x.textAlign = "center";
  x.textBaseline = "middle";
  [
    ["N", 0, -86],
    ["E", 86, 0],
    ["S", 0, 86],
    ["W", -86, 0],
  ].forEach(([t, a, b]) => x.fillText(t, a, b));
  x.rotate((from + 180) * RAD);
  x.fillStyle = css("--sock");
  x.beginPath();
  x.moveTo(0, -62);
  x.lineTo(15, -30);
  x.lineTo(5, -34);
  x.lineTo(5, 52);
  x.lineTo(-5, 52);
  x.lineTo(-5, -34);
  x.lineTo(-15, -30);
  x.fill();

  const c = $("chart"),
    [g, cw, ch] = sized(c);
  if (series.length < 2) {
    $("pointChartStatus").textContent =
      "A chart appears once two hours of data are available.";
    $("pointChartLegend").hidden = true;
    return;
  }
  $("pointChartStatus").textContent = "";
  $("pointChartLegend").hidden = false;
  const max =
    Math.max(
      5,
      ...series.map((p) => Math.max(Math.hypot(p[1], p[2]), p[3] || 0)),
    ) * unit()[0];
  const start = stamp(series[0][0]).getTime(),
    end = stamp(series.at(-1)[0]).getTime(),
    X = (i) =>
      32 +
      ((stamp(series[i][0]).getTime() - start) * (cw - 40)) /
        Math.max(1, end - start),
    Y = (v) => ch - 18 - (v * (ch - 30)) / max;
  g.font = "13px " + css("--din");
  g.fillStyle = dim;
  g.strokeStyle = css("--line");
  g.lineWidth = 0.5;
  for (const v of [0, max / 2, max]) {
    g.beginPath();
    g.moveTo(32, Y(v));
    g.lineTo(cw, Y(v));
    g.stroke();
    g.fillText(Math.round(v), 0, Y(v) + 4);
  }
  const line = (f, col, dash) => {
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.setLineDash(dash);
    g.beginPath();
    let pen = false;
    series.forEach((p, i) => {
      const v = f(p);
      if (v == null) {
        pen = false;
        return;
      }
      if (i && stamp(p[0]) - stamp(series[i - 1][0]) > 3600000) pen = false;
      pen ? g.lineTo(X(i), Y(v * unit()[0])) : g.moveTo(X(i), Y(v * unit()[0]));
      pen = true;
    });
    g.stroke();
    g.setLineDash([]);
  };
  line((p) => p[3], dim, [4, 3]);
  line((p) => Math.hypot(p[1], p[2]), ink, []);
  const i = series.findIndex((p) => p[0] === current);
  if (i >= 0) {
    g.fillStyle = css("--sock");
    g.fillRect(X(i) - 1, 8, 2, ch - 26);
  }
  g.fillStyle = dim;
  g.textAlign = "left";
  g.fillText(hourLabel(stamp(series[0][0])), 32, ch - 3);
  g.textAlign = "right";
  g.fillText(hourLabel(stamp(series.at(-1)[0])), cw - 4, ch - 3);
}
const beaufort = (ms) =>
  [0.5, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7].filter(
    (t) => ms >= t,
  ).length;
function unpin() {
  draftPin = false;
  const hadPin = !!pinned;
  pinned = null;
  pinnedName = null;
  series = [];
  $("inspect").hidden = true;
  if (hadPin) paintMarks();
  updateContext();
}

const points = new Map();
let drag = null,
  pinch = 0;
function previewCamera() {
  if (!renderedCamera) return;
  const old = renderedCamera,
    k = (fit * view.k) / (old.fit * old.k),
    dx = mapOrigin[0] + (old.x - view.x) * fit * view.k - old.mapOrigin[0] * k,
    dy = mapOrigin[1] + (old.y - view.y) * fit * view.k - old.mapOrigin[1] * k;
  cameraPending = true;
  for (const c of [base, flow, marks]) {
    c.style.transformOrigin = "0 0";
    c.style.willChange = "transform";
    c.style.transform = `translate(${dx}px,${dy}px) scale(${k})`;
  }
  $("tip").style.display = "none";
  $("statsScope").textContent = "Updating visible area…";
  zoomReadout();
}
function settleCamera() {
  if (cameraPending) layout();
}
function queueCamera() {
  previewCamera();
  clearTimeout(cameraTimer);
  cameraTimer = setTimeout(() => {
    if (!points.size) settleCamera();
  }, 130);
}
function zoom(sx, sy, factor) {
  if (!bounds || !Number.isFinite(factor) || factor <= 0) return;
  const k = Math.max(1, Math.min(MAX_ZOOM, view.k * factor)),
    x = (sx - mapOrigin[0]) / (fit * view.k) + view.x,
    y = (sy - mapOrigin[1]) / (fit * view.k) + view.y;
  if (k === view.k) return;
  view = {
    k,
    x: x - (sx - mapOrigin[0]) / (fit * k),
    y: y - (sy - mapOrigin[1]) / (fit * k),
  };
  if (k === 1) home();
  queueCamera();
}
function cancelMapGesture() {
  for (const id of points.keys()) {
    try {
      if (map.hasPointerCapture(id)) map.releasePointerCapture(id);
    } catch {
      continue;
    }
  }
  points.clear();
  drag = null;
  pinch = 0;
  settleCamera();
  $("tip").style.display = "none";
}
const localX = (e) => e.clientX - map.getBoundingClientRect().left,
  localY = (e) => e.clientY - map.getBoundingClientRect().top;
map.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    zoom(
      localX(e),
      localY(e),
      Math.exp(
        -Math.max(
          -100,
          Math.min(
            100,
            e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1),
          ),
        ) * 0.0017,
      ),
    );
  },
  { passive: false },
);
map.onpointerdown = (e) => {
  if (e.target?.closest?.("button")) return;
  map.setPointerCapture(e.pointerId);
  points.set(e.pointerId, [localX(e), localY(e)]);
  if (points.size === 1) {
    settleCamera();
    drag = { x: localX(e), y: localY(e), vx: view.x, vy: view.y, moved: false };
  } else {
    const [a, b] = [...points.values()];
    pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (drag) drag.pinched = true;
  }
};
map.onpointermove = (e) => {
  if (points.has(e.pointerId)) points.set(e.pointerId, [localX(e), localY(e)]);
  if (points.size === 2) {
    const [a, b] = [...points.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) {
      zoom((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
    }
    pinch = d;
    return;
  }
  if (drag && !drag.pinched) {
    const dx = localX(e) - drag.x,
      dy = localY(e) - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (drag.moved) {
      if (view.k > 1) {
        view.x = drag.vx - dx / (fit * view.k);
        view.y = drag.vy - dy / (fit * view.k);
        previewCamera();
      }
      $("tip").style.display = "none";
      return;
    }
  }
  if (cameraPending) return;
  const tip = $("tip"),
    hit = mapLabelAt(localX(e), localY(e)),
    g = hit ? [hit.lon, hit.lat] : lonlat(localX(e), localY(e)),
    w =
      wind &&
      (hit ||
        (land &&
          bc.isPointInPath(
            land,
            (localX(e) * base.width) / W,
            (localY(e) * base.height) / H,
          )))
        ? sample(wind, g[0], g[1])
        : null;
  if (!w || e.pointerType === "touch") {
    tip.style.display = "none";
    return;
  }
  const from = (Math.atan2(-w[0], -w[1]) / RAD + 360) % 360,
    gust = prefs.mode === "gust" && w[2] != null;
  tip.textContent =
    prefs.mode === "spread"
      ? w[2] == null
        ? "Gust data unavailable"
        : `Gust spread ${fmt(Math.max(0, w[2] - Math.hypot(w[0], w[1])), 1)} ${unit()[1]}`
      : prefs.mode === "gust" && w[2] == null
        ? "Gust data unavailable"
        : gust
          ? `Gust ${fmt(w[2], 1)} ${unit()[1]}`
          : `${fmt(Math.hypot(w[0], w[1]), 1)} ${unit()[1]} from ${COMPASS[Math.round(from / 22.5) % 16]}`;
  if (hit) tip.textContent = labelName(hit) + " · " + tip.textContent;
  tip.style.display = "block";
  tip.style.left =
    Math.max(0, Math.min(localX(e) + 14, W - tip.offsetWidth - 4)) + "px";
  tip.style.top =
    Math.max(0, Math.min(localY(e) + 14, H - tip.offsetHeight - 4)) + "px";
};
map.onpointerup = map.onpointercancel = (e) => {
  points.delete(e.pointerId);
  pinch = 0;
  if (points.size || !drag) return;
  const d = drag;
  drag = null;
  if (d.pinched || e.type === "pointercancel" || d.moved) {
    settleCamera();
    return;
  }
  if (e.type === "pointerup" && picking) {
    const g = lonlat(localX(e), localY(e));
    if (g[0] >= -125 && g[0] <= -66 && g[1] >= 24 && g[1] <= 50) {
      restoreFinderAfterPick();
      previewPlace({
        name: homeIntent ? "Home" : "Map location",
        lat: g[1],
        lon: g[0],
        detail: "Selected on map",
      });
    }
    return;
  }
  if (e.type === "pointerup" && ["live", "history"].includes(page)) {
    const hit = mapLabelAt(localX(e), localY(e));
    if (
      hit ||
      (wind &&
        land &&
        bc.isPointInPath(
          land,
          (localX(e) * base.width) / W,
          (localY(e) * base.height) / H,
        ))
    ) {
      const g = hit ? [hit.lon, hit.lat] : lonlat(localX(e), localY(e));
      pinned = [g[0], g[1]];
      pinnedName = hit ? labelName(hit) : null;
      series = [];
      paintMarks();
      inspectDraw();
      inspectLoad();
    }
  }
};
map.onpointerleave = () => {
  $("tip").style.display = "none";
};
map.ondblclick = (e) => zoom(localX(e), localY(e), 2);
let scrubbing = false;
const scrub = (e) => {
  const r = $("track").getBoundingClientRect();
  go(Math.floor(((e.clientX - r.left) / r.width) * index.length));
};
$("track").onpointerdown = (e) => {
  scrubbing = true;
  $("track").setPointerCapture(e.pointerId);
  scrub(e);
};
$("track").onpointermove = (e) => {
  if (scrubbing) {
    scrub(e);
    return;
  }
  const r = $("track").getBoundingClientRect(),
    i = Math.max(
      0,
      Math.min(
        index.length - 1,
        Math.floor(((e.clientX - r.left) / r.width) * index.length),
      ),
    ),
    entry = index[i];
  if (!entry) return;
  const speed = speeds.get(entry.join(":"));
  $("track").title =
    stamp(entry[0]).toLocaleString("en-US") +
    (speed == null ? "" : " · average " + fmt(speed, 1) + " " + unit()[1]);
};
$("track").onpointerup = $("track").onpointercancel = () => {
  scrubbing = false;
};

for (const [id, name] of MODES) {
  const b = document.createElement("button");
  b.textContent = name;
  b.dataset.mode = id;
  b.onclick = () => setMode(id);
  $("modes").append(b);
}
function setMode(m) {
  settleCamera();
  prefs.mode = m;
  invalidateStyle();
  document.documentElement.dataset.mapStyle =
    m === "classic" ? "classic" : "normal";
  $("classicCredit").hidden = m !== "classic";
  keep();
  for (const b of $("modes").children)
    b.setAttribute("aria-pressed", b.dataset.mode === m);
  fc.clearRect(0, 0, W, H);
  parts = [];
  blow();
  legend();
  header();
}
function restyle() {
  settleCamera();
  applyTheme();
  invalidateStyle();
  legend();
  fc.clearRect(0, 0, W, H);
  blow();
  trace();
  if (pinned) inspectDraw();
  renderThemeSwatches();
  if (page === "locations" && !picking) renderSaved();
  if (page === "settings" && !$("placesSettings").hidden) renderHomeSettings();
  if (finderActive() && !$("placeEditor").hidden) $("placeIcon").onchange();
  refreshInsights();
}
for (const k of ["units", "palette", "flowColors"]) {
  $(k).value = prefs[k];
  $(k).onchange = (e) => {
    prefs[k] = e.target.value;
    keep();
    restyle();
    header();
  };
}
for (const k of ["density", "pace", "trail"]) {
  $(k).value = prefs[k];
  prefs[k] = +$(k).value;
  $(k + "Value").textContent = Number(prefs[k]).toFixed(1) + "×";
  $(k).oninput = (e) => {
    prefs[k] = +e.target.value;
    $(k + "Value").textContent = Number(prefs[k]).toFixed(1) + "×";
    keep();
    if (k === "density") adjustParticles();
  };
}
$("performance").value = prefs.performance;
$("performance").onchange = (e) => {
  prefs.performance = e.target.value;
  adaptive = 1;
  slowFrames = fastFrames = 0;
  keep();
  if (geo) layout();
};
$("calmZoom").checked = prefs.calmZoom;
$("calmZoom").onchange = (e) => {
  prefs.calmZoom = e.target.checked;
  keep();
  if (geo) {
    fc.clearRect(0, 0, W, H);
    blow();
  }
};
$("animate").checked = prefs.animate;
$("animate").onchange = (e) => {
  prefs.animate = e.target.checked;
  keep();
  restyle();
};
$("resetPrefs").onclick = () => {
  Object.assign(prefs, {
    theme: "graphite",
    palette: "weather",
    flowColors: "spectrum",
    units: "mph",
    timezone: "local",
    density: 1,
    pace: 1,
    trail: 1,
    calmZoom: true,
    cities: true,
    citywind: false,
    cityDetail: "auto",
    showSaved: true,
    performance: "auto",
    animate: !still,
  });
  keep();
  for (const k of [
    "palette",
    "flowColors",
    "units",
    "timezone",
    "density",
    "pace",
    "trail",
  ])
    $(k).value = prefs[k];
  for (const k of ["density", "pace", "trail"])
    $(k + "Value").textContent = "1.0×";
  for (const k of ["cities", "citywind", "showSaved", "animate", "calmZoom"])
    $(k).checked = prefs[k];
  syncLabelDetail();
  $("performance").value = prefs.performance;
  adaptive = 1;
  restyle();
  if (geo) layout();
  header();
};
function syncLabelDetail() {
  for (const id of ["cityDetail", "mapLabelDetail"])
    $(id).value = prefs.cityDetail;
}
syncLabelDetail();
for (const id of ["cityDetail", "mapLabelDetail"])
  $(id).onchange = (e) => {
    prefs.cityDetail = e.target.value;
    if (prefs.cityDetail !== "off" && !prefs.cities && !prefs.citywind) {
      prefs.cities = true;
      $("cities").checked = true;
    }
    syncLabelDetail();
    keep();
    paintMarks();
  };
for (const k of ["cities", "citywind", "showSaved"]) {
  $(k).checked = prefs[k];
  $(k).onchange = (e) => {
    prefs[k] = e.target.checked;
    if (
      (k === "cities" || k === "citywind") &&
      e.target.checked &&
      prefs.cityDetail === "off"
    ) {
      prefs.cityDetail = "auto";
      syncLabelDetail();
    }
    keep();
    paintMarks();
  };
}
function selectSetting(id, preserve = false) {
  $("settingsCategory").value = id;
  if (!preserve) $("context").scrollTop = 0;
  for (const b of document.querySelectorAll("[data-setting]"))
    b.setAttribute("aria-pressed", String(b.dataset.setting === id));
  for (const id2 of [
    "appearance",
    "placesSettings",
    "dataSettings",
    "collectSettings",
    "storageSettings",
    "updates",
    "about",
  ])
    $(id2).hidden = id !== id2;
  if (id === "placesSettings") {
    mountFinder("settingsFinderHost", true, preserve);
    renderHomeSettings();
  } else {
    invalidateSearch();
    if (draftPin) unpin();
  }
  globalThis.LWMAdvanced?.setting(id);
}
$("displayThisArea").onclick = () => {
  settleCamera();
  setPage("display");
  globalThis.LWMAdvanced?.captureDisplayArea();
};
function setPage(next, opts = {}) {
  cancelMapGesture();
  const previous = page;
  if (previous === "display" && next !== "display")
    globalThis.LWMAdvanced?.leaveDisplay();
  if (next !== previous) invalidateSearch();
  page = next;
  const full = ["climate", "planner", "display"].includes(next);
  $("advancedWorkspace").hidden = !full;
  if (full && next !== previous) $("advancedWorkspace").scrollTop = 0;
  if (full && $("liveState").textContent === "Live map")
    $("liveState").textContent = "Latest data";
  else if (!full && $("liveState").textContent === "Latest data")
    $("liveState").textContent = "Live map";
  $("mapworkspace").hidden = full;
  $("content").classList.toggle("full-workspace", full);
  for (const x of ["climate", "planner", "display"])
    $(x + "Page").hidden = next !== x;
  if (next !== "display") document.body.classList.remove("dashboard-display");
  for (const b of $("rail").querySelectorAll("[data-page]"))
    b.setAttribute(
      "aria-pressed",
      String(
        b.dataset.page ===
          (["compare", "climate"].includes(next) ? "history" : next),
      ),
    );
  $("exploreTabs").hidden = !["history", "compare", "climate"].includes(next);
  for (const b of $("exploreTabs").querySelectorAll("[data-explore]"))
    b.setAttribute(
      "aria-pressed",
      String(
        b.dataset.explore ===
          (next === "climate" ? opts.climateTab || "climate" : next),
      ),
    );
  for (const id of ["history", "locations", "settings", "overview", "compare"])
    $(id).hidden = id !== next;
  if (full) stopPlayback();
  if (!opts.keepPin) unpin();
  if (picking) {
    picking = false;
    $("pickHint").hidden = true;
  }
  if (next === "locations") {
    mountFinder("placesFinderHost", !!opts.home, !!opts.preserveFinder);
    renderSaved();
  }
  if (next === "settings")
    selectSetting(opts.setting || "appearance", !!opts.preserveFinder);
  if (next === "overview") renderOverview();
  if (next === "compare") {
    renderCompareSelectors();
    renderCompareCurrent();
    loadComparison();
  }
  updateContext();
  size(true);
  scheduleSize();
  if (full) {
    globalThis.LWMAdvanced?.open(next);
    if (next === "climate")
      globalThis.LWMAdvanced?.selectClimateTab(opts.climateTab || "climate");
  }
}
for (const b of $("rail").querySelectorAll("[data-page]"))
  b.onclick = () => {
    const next = b.dataset.page;
    if (next === "live") {
      liveView();
      return;
    }
    if (page === next) return;
    setPage(next);
    if (next === "history") {
      chooseDay(
        current && stamp(current) <= Date.now()
          ? utcDay(stamp(current))
          : utcDay(new Date()),
      );
      timeline(true);
    }
  };
for (const b of $("exploreTabs").querySelectorAll("[data-explore]"))
  b.onclick = () => {
    const v = b.dataset.explore;
    if (v === "dates" || v === "climate") setPage("climate", { climateTab: v });
    else {
      setPage(v);
      if (v === "history") {
        chooseDay(activeDay || utcDay(new Date(modelNow())));
        timeline(true);
      }
    }
  };
for (const b of document.querySelectorAll("[data-dismiss]"))
  b.onclick = () => {
    if (page === "history") liveView();
    else {
      setPage("live");
      if (!follow) timeline(true);
    }
  };
for (const b of document.querySelectorAll("[data-setting]"))
  b.onclick = () => selectSetting(b.dataset.setting);
$("settingsCategory").onchange = (e) => selectSetting(e.target.value);
$("historyDate").value = utcDay(new Date());
$("historyDate").max = utcDay(new Date());
$("historyMonth").value = utcDay(new Date()).slice(0, 7);
$("historyMonth").max = $("historyMonth").value;
$("historyMonth").onchange = () => historyControls();
$("storedDay").onchange = (e) => {
  if (e.target.value) chooseDay(e.target.value);
};
$("historyDate").onchange = (e) => chooseDay(e.target.value);
for (const [id, delta] of [
  ["prevDay", -1],
  ["nextDay", 1],
])
  $(id).onclick = () => {
    const d = new Date($("historyDate").value + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + delta);
    if (d <= new Date() && utcDay(d) >= "2014-07-30") chooseDay(utcDay(d));
  };
$("requestHour").onchange = historyControls;
$("requestHistory").onclick = async () => {
  const day = $("historyDate").value,
    key = dateKey(day) + $("requestHour").value;
  if (!day || !$("requestHour").value) return;
  if (activeDay !== day) {
    activeDay = day;
    follow = false;
    filterIndex();
  }
  const exact = index.findIndex((e) => e[0] === key);
  if (exact >= 0) {
    await show(exact);
    return;
  }
  if (stamp(key) > Date.now()) {
    $("historyStatus").textContent = "Choose a past hour.";
    return;
  }
  try {
    archiveBusy = true;
    selectedRequest = key;
    historyControls();
    $("historyStatus").textContent = "Requesting historical data…";
    await get("/api/history?key=" + key, {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
  } catch {
    archiveBusy = false;
    selectedRequest = null;
    historyControls();
    $("historyStatus").textContent =
      "Could not queue this hour. Check the selected date or wait for an existing download.";
  }
};
$("fetchDay").onclick = async () => {
  const day = $("historyDate").value;
  if (!day || archiveBusy) return;
  try {
    archiveBusy = true;
    historyControls();
    $("historyStatus").textContent = "Queueing missing hours…";
    await get("/api/history/day?date=" + encodeURIComponent(day), {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
  } catch {
    archiveBusy = false;
    historyControls();
    $("historyStatus").textContent = "Could not queue this date.";
  }
};
$("cancelArchive").onclick = async () => {
  try {
    await get("/api/history/cancel", {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
    selectedRequest = null;
    $("historyStatus").textContent = "Canceling after current hour…";
  } catch {
    $("historyStatus").textContent = "Could not cancel the current request.";
  }
};
$("returnLive").onclick = liveView;
$("refresh").onclick = async () => {
  try {
    await get("/api/refresh", {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
    paintStatus("Checking data", "Request sent to NOAA", "neutral");
  } catch {
    paintStatus("Refresh failed", "Try again", "warning");
  }
};
$("hourJump").onchange = () =>
  go(index.findIndex((e) => e[0] === $("hourJump").value));
$("backHour").onclick = () => go(index.findIndex((e) => e[0] === current) - 1);
$("forwardHour").onclick = () =>
  go(index.findIndex((e) => e[0] === current) + 1);
function focusPlace(p) {
  setPage("live");
  if (!bounds) return;
  const pt = project(p[2], p[1]);
  view = { k: 8, x: pt[0], y: pt[1] };
  pinned = [p[2], p[1]];
  pinnedName = p[0];
  series = [];
  $("inspect").hidden = false;
  updateContext();
  layout();
  inspectDraw();
  inspectLoad();
}
function rowFor(p, i) {
  const row = document.createElement("div");
  row.className = "locationrow";
  const b = document.createElement("button");
  b.textContent = p[0];
  b.onclick = () => focusPlace(p);
  if (i != null) {
    const c = el("canvas", "rowMarker");
    c.width = c.height = 26;
    drawMarker(
      c.getContext("2d"),
      13,
      13,
      10,
      markerIcon(p),
      prefs.home === placeId(p),
      p[4],
    );
    b.prepend(c);
  }
  row.append(b);
  if (i == null) {
    const saved = prefs.places.some((q) => placeId(q) === placeId(p)),
      star = document.createElement("button");
    star.className = "citymark";
    star.textContent = saved ? "★" : "☆";
    star.title = saved ? "Already saved" : "Save city";
    star.setAttribute("aria-label", (saved ? "Saved " : "Save ") + p[0]);
    star.disabled = saved;
    star.onclick = () => {
      savePlace(p);
      renderSaved();
    };
    row.append(star);
  } else {
    const homeButton = document.createElement("button");
    homeButton.textContent = prefs.home === placeId(p) ? "Home ✓" : "Set home";
    homeButton.disabled = prefs.home === placeId(p);
    homeButton.className = "minor";
    homeButton.dataset.home = String(prefs.home === placeId(p));
    homeButton.title = homeButton.disabled
      ? "This is your current home"
      : "Set as home location";
    homeButton.onclick = () => {
      prefs.home = placeId(p);
      keep();
      renderSaved();
      updateHomeButton();
      paintMarks();
      $("placeStatus").textContent = "Home set to " + p[0] + ".";
    };
    row.append(homeButton);
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.className = "minor";
    edit.onclick = () => editLocation(i);
    row.append(edit);
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.title = "Remove " + p[0];
    remove.setAttribute("aria-label", remove.title);
    remove.onclick = () => {
      if (prefs.home === placeId(p)) prefs.home = null;
      prefs.places.splice(i, 1);
      resetLocation(homeIntent);
      keep();
      renderSaved();
      paintMarks();
      updateHomeButton();
    };
    row.append(remove);
  }
  return row;
}
let searchTimer,
  searchToken = 0,
  homeIntent = false,
  pickReturnPage = "locations",
  draftPin = false;
function finderActive() {
  return (
    !picking &&
    (page === "locations" ||
      (page === "settings" && !$("placesSettings").hidden))
  );
}
function invalidateSearch() {
  clearTimeout(searchTimer);
  ++searchToken;
  $("searchPlace").disabled = false;
  $("deviceLocation").disabled = false;
}
function renderSaved() {
  $("savedPlaceCount").textContent = prefs.places.length + " / 100";
  $("savedList").replaceChildren(...prefs.places.map((p, i) => rowFor(p, i)));
  if (!prefs.places.length)
    $("savedList").append(el("div", "locationempty", "No saved places yet."));
}
function setIntent(asHome) {
  homeIntent = !!asHome;
  $("intentPlace").setAttribute("aria-pressed", String(!homeIntent));
  $("intentHome").setAttribute("aria-pressed", String(homeIntent));
  $("finderTitle").textContent = homeIntent ? "Find your home" : "Find a place";
  $("locationsTitle").textContent = homeIntent ? "Home location" : "Places";
  $("locationsSubtitle").textContent = homeIntent
    ? "Search your address or ZIP code, then save."
    : "Find and save the locations you care about.";
  $("addPlace").textContent = homeIntent ? "Save home" : "Save place";
  $("setHomePlace").hidden = homeIntent;
}
function resetLocation(asHome = homeIntent) {
  if (draftPin) {
    draftPin = false;
    unpin();
  }
  editPlace = null;
  setIntent(asHome);
  $("locationForm").reset();
  $("placeIcon").value = "auto";
  setMarkerColor("auto");
  $("placeName").value = homeIntent ? "Home" : "";
  $("placeFormTitle").textContent = homeIntent
    ? "Confirm home"
    : "Confirm place";
  $("placeEditor").hidden = true;
  document.querySelector("#placeFlow .finderBlock").hidden = false;
  $("coordinateDetails").open = false;
  $("customizePlace").open = false;
  $("preserveHomeLabel").hidden = true;
  $("selectedPlace").hidden = true;
  $("cancelEdit").hidden = true;
  previewMarker("placeIcon", "placeMarkerPreview", homeIntent);
}
function clearFinder() {
  invalidateSearch();
  $("citySearch").value = "";
  $("cityList").hidden = true;
  $("cityList").replaceChildren();
  $("searchStatus").textContent = "Search by address, ZIP code or city.";
  $("placeStatus").textContent = "";
}
function mountFinder(host, asHome, preserve = false) {
  const dest = $(host);
  if ($("placeFlow").parentElement !== dest) dest.append($("placeFlow"));
  $("intentTabs").hidden = host === "settingsFinderHost";
  if (!preserve) {
    resetLocation(asHome);
    clearFinder();
  }
}
function updatePreserveHome() {
  const h = getHome(),
    lat = +$("placeLat").value,
    lon = +$("placeLon").value;
  $("preserveHomeLabel").hidden = !(
    homeIntent &&
    h &&
    $("placeLat").value &&
    $("placeLon").value &&
    placeId(h) !== placeId(["", lat, lon]) &&
    editPlace == null
  );
}
function revealEditor() {
  document.querySelector("#placeFlow .finderBlock").hidden = true;
  $("placeEditor").hidden = false;
  $("cancelEdit").hidden = !$("selectedPlace").hidden;
  updatePreserveHome();
  const panel = $("context"),
    r = $("placeEditor").getBoundingClientRect(),
    a = panel.getBoundingClientRect();
  if (r.bottom > a.bottom - 14) panel.scrollTop += r.top - a.top - 12;
}
function showLocationCandidates(results) {
  const list = $("cityList");
  list.replaceChildren();
  list.hidden = false;
  for (const result of results) {
    const b = el("button", "placeResult"),
      name = el("strong", "", result.name),
      detail = el("small", "", result.detail);
    b.type = "button";
    b.append(name, detail);
    b.onclick = () => previewPlace(result);
    list.append(b);
  }
  if (!results.length)
    list.append(
      el(
        "div",
        "locationempty",
        "No matching locations. Try another ZIP, city, full address or pick on the map.",
      ),
    );
}
function previewPlace(result) {
  if (!finderActive()) return;
  invalidateSearch();
  series = [];
  resetLocation(homeIntent);
  const existing = prefs.places.findIndex(
    (p) => placeId(p) === placeId([result.name, result.lat, result.lon]),
  );
  $("placeName").value =
    existing >= 0
      ? prefs.places[existing][0]
      : homeIntent
        ? "Home"
        : String(result.name).slice(0, 60);
  $("placeLat").value = result.lat.toFixed(5);
  $("placeLon").value = result.lon.toFixed(5);
  if (existing >= 0) {
    $("placeIcon").value = validIcon(prefs.places[existing][3]);
    setMarkerColor(prefs.places[existing][4]);
    if (!homeIntent) editPlace = existing;
  }
  previewMarker(
    "placeIcon",
    "placeMarkerPreview",
    homeIntent ||
      (existing >= 0 && prefs.home === placeId(prefs.places[existing])),
  );
  $("selectedPlaceName").textContent = result.name;
  $("selectedPlaceDetail").textContent = result.detail || "Selected location";
  $("selectedPlace").hidden = false;
  $("cityList").hidden = true;
  $("searchStatus").textContent = "Location selected. Confirm and save below.";
  $("placeStatus").textContent = "";
  if (editPlace != null) $("addPlace").textContent = "Save changes";
  if (bounds) {
    const pt = project(result.lon, result.lat);
    view = { k: 8, x: pt[0], y: pt[1] };
    pinned = [result.lon, result.lat];
    pinnedName = result.name;
    draftPin = true;
    layout();
  }
  revealEditor();
  $("addPlace").focus({ preventScroll: true });
}
function addressQuery(q) {
  return (
    /^\s*\d{1,7}[A-Za-z]?\s+[^\d]/.test(q) ||
    (/\b(?:street|avenue|boulevard|drive|road|lane|court|way|place|highway|st|ave|blvd|dr|rd|ln|ct)\b/i.test(
      q,
    ) &&
      /\d/.test(q))
  );
}
async function performSearch(explicit = false) {
  invalidateSearch();
  const q = $("citySearch").value.trim(),
    token = searchToken;
  $("cityList").hidden = true;
  if (q.length < 2) {
    $("searchStatus").textContent = "Enter an address, ZIP code or city.";
    return;
  }
  const address = addressQuery(q);
  if (address && !explicit) {
    $("searchStatus").textContent =
      "Press Search to look up this street address.";
    return;
  }
  if (address && q.length < 8) {
    $("searchStatus").textContent =
      "Enter the full street address, including city and state or ZIP.";
    return;
  }
  if (!address && q.length > 120) {
    $("searchStatus").textContent = "Enter a shorter city or ZIP search.";
    return;
  }
  const run = async () => {
    if (token !== searchToken || !finderActive()) return;
    $("searchPlace").disabled = true;
    $("searchStatus").textContent = address
      ? "Looking up address with the US Census…"
      : "Searching local places…";
    try {
      let rows;
      if (address) {
        const r = await fetch("/api/geocode", {
          method: "POST",
          headers: {
            "X-LibreWindmaps": "1",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ address: q }),
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error || "Address lookup unavailable");
        rows = d;
      } else rows = await get("/api/places?q=" + encodeURIComponent(q));
      if (token !== searchToken || !finderActive()) return;
      if (!Array.isArray(rows)) throw Error("Invalid search response");
      showLocationCandidates(rows);
      $("searchStatus").textContent = rows.length
        ? rows.length === 1
          ? "One match · select to confirm"
          : rows.length + " matches · select one"
        : "No matches. Try another ZIP, city or full address.";
    } catch (e) {
      if (token === searchToken && finderActive()) {
        $("searchStatus").textContent = address
          ? (e.message || "Address lookup unavailable") +
            ". Try a ZIP or pick on the map."
          : "Local search unavailable. Try coordinates or pick on the map.";
      }
    } finally {
      if (token === searchToken) $("searchPlace").disabled = false;
    }
  };
  if (explicit) await run();
  else searchTimer = setTimeout(run, 220);
}
$("locationSearchForm").onsubmit = (e) => {
  e.preventDefault();
  performSearch(true);
};
$("citySearch").oninput = () => {
  if (!$("placeEditor").hidden) resetLocation(homeIntent);
  $("placeStatus").textContent = "";
  performSearch(false);
};
$("changeSelection").onclick = () => {
  resetLocation(homeIntent);
  $("citySearch").focus();
  performSearch(false);
};
for (const id of ["placeLat", "placeLon"])
  $(id).addEventListener("input", updatePreserveHome);
function openHomeFinder() {
  setPage("locations", { home: true });
  $("citySearch").focus();
}
$("findMap").onclick = () => {
  setPage("locations");
  $("citySearch").focus();
};
for (const [id, asHome] of [
  ["intentPlace", false],
  ["intentHome", true],
])
  $(id).onclick = () => {
    invalidateSearch();
    const visible = !$("placeEditor").hidden;
    if (visible) {
      setIntent(asHome);
      if (asHome && editPlace == null) $("placeName").value = "Home";
      else if (
        !asHome &&
        $("placeName").value === "Home" &&
        !$("selectedPlace").hidden
      )
        $("placeName").value = $("selectedPlaceName").textContent.slice(0, 60);
      $("placeFormTitle").textContent = asHome
        ? "Confirm home"
        : "Confirm place";
      previewMarker("placeIcon", "placeMarkerPreview", asHome);
    } else {
      resetLocation(asHome);
      if ($("citySearch").value) performSearch(false);
    }
  };
$("deviceLocation").onclick = () => {
  invalidateSearch();
  const token = searchToken;
  if (!navigator.geolocation) {
    $("searchStatus").textContent =
      "Device location is unavailable. Search an address or ZIP, or pick on the map.";
    return;
  }
  $("deviceLocation").disabled = true;
  $("searchStatus").textContent = "Waiting for browser location permission…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (token !== searchToken || !finderActive()) return;
      $("deviceLocation").disabled = false;
      const { latitude: lat, longitude: lon, accuracy } = pos.coords;
      if (!(lat >= 24 && lat <= 50 && lon >= -125 && lon <= -66)) {
        $("searchStatus").textContent =
          "Your device location is outside the supported contiguous US region.";
        return;
      }
      previewPlace({
        name: homeIntent ? "Home" : "My location",
        lat,
        lon,
        detail:
          "Device position · estimated accuracy " + Math.round(accuracy) + " m",
      });
    },
    () => {
      if (token === searchToken && finderActive()) {
        $("deviceLocation").disabled = false;
        $("searchStatus").textContent =
          "Location permission declined or unavailable. Try an address, ZIP or map selection.";
      }
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
  );
};
const MARKER_COLORS = [
  ["auto", "Theme default"],
  ["#ffffff", "White"],
  ["#ffd166", "Gold"],
  ["#5ad9e5", "Cyan"],
  ["#60a5fa", "Blue"],
  ["#72df91", "Green"],
  ["#ff7777", "Red"],
  ["#f59ad4", "Pink"],
  ["#b5a3ff", "Purple"],
  ["#22252a", "Charcoal"],
];
let selectedMarkerColor = "auto";
function setMarkerColor(c) {
  selectedMarkerColor = validMarkerColor(c);
  for (const b of $("markerColors").children)
    b.setAttribute(
      "aria-pressed",
      String(b.dataset.color === selectedMarkerColor),
    );
  $("customMarkerColor").value =
    selectedMarkerColor === "auto" ? "#ffcf74" : selectedMarkerColor;
  $("markerColorName").textContent =
    MARKER_COLORS.find((p) => p[0] === selectedMarkerColor)?.[1] ||
    selectedMarkerColor.toUpperCase();
}
for (const [c, name] of MARKER_COLORS) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.color = c;
  b.title = name;
  b.setAttribute("aria-label", name);
  b.className = "markerSwatch";
  if (c === "auto") b.textContent = "Auto";
  else b.style.setProperty("--swatch", c);
  b.onclick = () => {
    setMarkerColor(c);
    $("placeIcon").onchange();
  };
  $("markerColors").append(b);
}
$("customMarkerColor").oninput = (e) => {
  setMarkerColor(e.target.value);
  $("placeIcon").onchange();
};
function previewMarker(select, canvas, home) {
  const ctx = $(canvas).getContext("2d"),
    icon = $(select).value;
  ctx.clearRect(0, 0, 44, 44);
  drawMarker(
    ctx,
    22,
    22,
    15,
    icon === "auto" ? (home ? "house" : "pin") : icon,
    home,
    selectedMarkerColor,
  );
}
$("placeIcon").replaceChildren(
  ...MARKERS.map(([value, name]) => new Option(name, value)),
);
$("placeIcon").onchange = () =>
  previewMarker(
    "placeIcon",
    "placeMarkerPreview",
    homeIntent ||
      (editPlace != null && prefs.home === placeId(prefs.places[editPlace])),
  );
$("randomPlaceIcon").onclick = () => {
  $("placeIcon").value =
    MARKERS[1 + Math.floor(Math.random() * (MARKERS.length - 1))][0];
  $("placeIcon").onchange();
};
$("manualLocation").onclick = () => {
  invalidateSearch();
  resetLocation(homeIntent);
  $("cityList").hidden = true;
  $("searchStatus").textContent = "Enter latitude and longitude below.";
  $("coordinateDetails").open = true;
  $("customizePlace").open = !homeIntent;
  revealEditor();
  $("placeLat").focus();
};
function editLocation(i, asHome = false) {
  const p = prefs.places[i];
  if (!p) return;
  resetLocation(asHome || prefs.home === placeId(p));
  editPlace = i;
  $("placeName").value = p[0];
  $("placeLat").value = p[1];
  $("placeLon").value = p[2];
  $("placeIcon").value = validIcon(p[3]);
  setMarkerColor(p[4]);
  $("selectedPlaceName").textContent = p[0];
  $("selectedPlaceDetail").textContent =
    p[1].toFixed(5) + ", " + p[2].toFixed(5);
  $("selectedPlace").hidden = false;
  $("placeFormTitle").textContent = homeIntent
    ? "Edit home"
    : "Edit saved place";
  $("customizePlace").open = true;
  $("addPlace").textContent = "Save changes";
  $("cityList").hidden = true;
  previewMarker("placeIcon", "placeMarkerPreview", homeIntent);
  revealEditor();
  $("placeName").focus();
}
function renderHomeSettings() {
  const h = getHome();
  $("homeSettingsStatus").textContent = h
    ? "Current home: " + h[0]
    : "No home selected. Search below to set one.";
  $("editCurrentHome").hidden = !h;
  $("clearHome").hidden = !h;
  $("placeCount").textContent =
    prefs.places.length + " of 100 personal places saved.";
}
$("editCurrentHome").onclick = () => {
  const h = getHome();
  if (h) editLocation(prefs.places.indexOf(h), true);
};
$("managePersonalPlaces").onclick = () => setPage("locations");
$("clearHome").onclick = () => {
  prefs.home = null;
  keep();
  updateHomeButton();
  paintMarks();
  renderHomeSettings();
  resetLocation(true);
  $("placeStatus").textContent =
    "Home designation removed. The personal place is still saved.";
};
$("cancelEdit").onclick = () => {
  resetLocation(homeIntent);
  $("searchStatus").textContent = "Search for another location.";
};
$("savePoint").onclick = () => {
  if (!pinned) return;
  const pos = pinned.slice(),
    name = pinnedName || "Map location",
    existing = prefs.places.findIndex(
      (p) => placeId(p) === placeId(["", pos[1], pos[0]]),
    );
  setPage("locations");
  if (existing >= 0) editLocation(existing);
  else
    previewPlace({ name, lat: pos[1], lon: pos[0], detail: "Selected on map" });
};
$("locationForm").onsubmit = (e) => {
  e.preventDefault();
  const asHome = homeIntent || e.submitter?.id === "setHomePlace",
    name = $("placeName").value.trim(),
    lat = +$("placeLat").value,
    lon = +$("placeLon").value;
  if (
    !name ||
    !$("placeLat").value ||
    !$("placeLon").value ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < 24 ||
    lat > 50 ||
    lon < -125 ||
    lon > -66
  ) {
    $("coordinateDetails").open = true;
    $("placeStatus").textContent =
      "Enter a name and valid coordinates in the contiguous US.";
    return;
  }
  const replacement = [
      name,
      lat,
      lon,
      validIcon($("placeIcon").value),
      selectedMarkerColor,
    ],
    existing = prefs.places.findIndex(
      (p) => placeId(p) === placeId(replacement),
    ),
    oldHome = asHome ? getHome() : null;
  const replaceOld =
    oldHome &&
    placeId(oldHome) !== placeId(replacement) &&
    editPlace == null &&
    !$("preserveHomeLabel").hidden &&
    !$("preserveHome").checked;
  if (replaceOld && existing < 0) {
    prefs.places[prefs.places.indexOf(oldHome)] = replacement;
    editPlace = prefs.places.indexOf(replacement);
  }
  if (editPlace == null) {
    if (existing >= 0) {
      if (!asHome) {
        $("placeStatus").textContent =
          "This location is already saved. Edit it in Saved places.";
        return;
      }
      prefs.places[existing] = replacement;
    } else if (!savePlace(replacement)) {
      $("placeStatus").textContent =
        "Maximum 100 saved places. Remove one before adding another.";
      return;
    }
  } else {
    if (existing >= 0 && existing !== editPlace) {
      $("placeStatus").textContent =
        "A different saved place already has these coordinates.";
      return;
    }
    const old = prefs.places[editPlace];
    if (prefs.home === placeId(old)) prefs.home = placeId(replacement);
    prefs.places[editPlace] = replacement;
  }
  if (asHome) {
    if (replaceOld && existing >= 0) {
      const oldIndex = prefs.places.indexOf(oldHome);
      if (oldIndex >= 0) prefs.places.splice(oldIndex, 1);
    } else if (
      oldHome &&
      prefs.places.includes(oldHome) &&
      placeId(oldHome) !== placeId(replacement) &&
      oldHome[0] === "Home" &&
      replacement[0] === "Home"
    )
      oldHome[0] = "Previous home";
    prefs.home = placeId(replacement);
  }
  resetLocation(homeIntent);
  keep();
  updateHomeButton();
  renderSaved();
  renderHomeSettings();
  paintMarks();
  clearFinder();
  $("placeStatus").textContent =
    (asHome ? "Home saved: " : "Place saved: ") + name + ".";
};
$("pickPlace").onclick = () => {
  invalidateSearch();
  pickReturnPage = page;
  picking = true;
  $(page === "settings" ? "settings" : "locations").hidden = true;
  $("pickHint").hidden = false;
  updateContext();
};
function restoreFinderAfterPick() {
  picking = false;
  $("pickHint").hidden = true;
  setPage(pickReturnPage, {
    setting: "placesSettings",
    keepPin: true,
    preserveFinder: true,
  });
}
$("cancelPick").onclick = restoreFinderAfterPick;
$("timezone").value = prefs.timezone;
$("timezone").onchange = (e) => {
  prefs.timezone = e.target.value;
  keep();
  header();
  trace();
  refreshInsights();
};
$("autoUpdate").checked = prefs.autoUpdate;
$("autoUpdate").onchange = (e) => {
  prefs.autoUpdate = e.target.checked;
  keep();
  if (prefs.autoUpdate) checkUpdate();
};
let checkingUpdate = false;
async function checkUpdate() {
  if (checkingUpdate) return;
  checkingUpdate = true;
  $("checkUpdate").disabled = true;
  $("updateStatus").textContent = "Checking GitHub…";
  try {
    const d = await get("/api/update");
    $("updateStatus").textContent =
      d.error ||
      (d.available
        ? "Version " + d.latest + " is ready to download."
        : "You are running the latest release.");
    $("updateNotice").hidden = !d.available;
    if (d.available) {
      $("updateNotice").textContent = "Update " + d.latest + " available";
      $("releaseLink").href = d.url;
    }
    $("downloadRelease").hidden = !d.download;
    if (d.download) $("downloadRelease").href = d.download;
  } catch {
    $("updateStatus").textContent = "Could not check for updates.";
  } finally {
    checkingUpdate = false;
    $("checkUpdate").disabled = false;
  }
}
$("checkUpdate").onclick = checkUpdate;
$("updateNotice").onclick = () => setPage("settings", { setting: "updates" });
if (prefs.autoUpdate) checkUpdate();
setInterval(() => {
  if (prefs.autoUpdate && !appClosed) checkUpdate();
}, 6 * 3600000);
$("close").onclick = unpin;
$("unzoom").onclick = $("resetMap").onclick = () => {
  if (bounds) {
    home();
    layout();
  }
};
$("zoomIn").onclick = () => {
  if (bounds) zoom(W / 2, H / 2, 1.5);
};
$("zoomOut").onclick = () => {
  if (bounds) zoom(W / 2, H / 2, 1 / 1.5);
};
$("toggleTimeline").onclick = () => timeline(!timelineOpen);
$("hideTimeline").onclick = () => timeline(false);
$("exit").onclick = () => {
  $("exitStatus").textContent = "";
  $("exitDialog").showModal();
};
$("cancelExit").onclick = () => $("exitDialog").close();
$("confirmExit").onclick = async () => {
  try {
    await get("/api/close", {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
    appClosed = true;
    stopPlayback();
    $("exitDialog").close();
    $("closedScreen").hidden = false;
  } catch {
    $("exitStatus").textContent =
      "The server can only be closed from the host computer.";
  }
};

$("play").onclick = play;
$("now").onclick = liveView;
$("forecast").onclick = async () => {
  $("forecast").disabled = true;
  try {
    await get("/api/forecast", {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
    $("status").textContent = "Loading forecast";
    if (follow) timeline(true);
  } catch {
    $("forecast").disabled = false;
    $("status").textContent =
      "Unable to request forecast. Select Refresh and try again.";
  }
};
$("save").onclick = () => {
  settleCamera();
  const c = document.createElement("canvas");
  c.width = base.width;
  c.height = base.height;
  const x = c.getContext("2d");
  x.fillStyle = css("--sea");
  x.fillRect(0, 0, c.width, c.height);
  for (const l of [base, flow, marks]) x.drawImage(l, 0, 0, c.width, c.height);
  x.scale(dpr, dpr);
  x.fillStyle = mapInk();
  x.font = "600 20px " + css("--din");
  x.fillText(
    `LibreWindmaps, ${wind ? new Date(wind.valid).toLocaleString("en-US", { timeZoneName: "short", ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}) }) : ""}`,
    20,
    H - 20,
  );
  c.toBlob((b) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = `windmap-${current}-${prefs.mode}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $("status").textContent = "Full screen is not supported by this browser.";
  }
};
function clean(on) {
  document.body.classList.toggle("clean", on);
  scheduleSize();
}
$("hide").onclick = () => {
  setPage("live");
  clean(true);
};
addEventListener("keydown", (e) => {
  if (presentation) return;
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    /SELECT|INPUT|TEXTAREA/.test(e.target.tagName) ||
    $("exitDialog").open
  )
    return;
  if ($("mapworkspace").hidden && !["Escape", "f", "F"].includes(e.key)) return;
  const i = index.findIndex((x) => x[0] === current);
  if (e.key === " " && !["BUTTON", "SUMMARY", "A"].includes(e.target.tagName)) {
    e.preventDefault();
    if (!timelineOpen) timeline(true);
    play();
  } else if (e.key === "ArrowLeft" && timelineOpen) {
    e.preventDefault();
    go(i - 1);
  } else if (e.key === "ArrowRight" && timelineOpen) {
    e.preventDefault();
    go(i + 1);
  } else if (e.key === "h" || e.key === "H")
    clean(!document.body.classList.contains("clean"));
  else if (e.key === "f" || e.key === "F") $("full").click();
  else if ((e.key === "+" || e.key === "=") && bounds) {
    e.preventDefault();
    zoom(W / 2, H / 2, 1.5);
  } else if (e.key === "-" && bounds) {
    e.preventDefault();
    zoom(W / 2, H / 2, 1 / 1.5);
  } else if (e.key === "0" && bounds) {
    home();
    layout();
  } else if (e.key === "Escape") {
    if (picking) {
      restoreFinderAfterPick();
      return;
    }
    clean(false);
    unpin();
    setPage("live");
  } else if (MODES[+e.key - 1]) setMode(MODES[+e.key - 1][0]);
});
function size(force = false) {
  const rect = map.getBoundingClientRect(),
    w = Math.max(0, Math.floor(rect.width)),
    h = Math.max(0, Math.floor(rect.height)),
    pixel = Math.min(2, devicePixelRatio || 1);
  if (!bounds || !w || !h) return;
  if (W === w && H === h && dpr === pixel && geo) {
    settleCamera();
    if (force) trace();
    return;
  }
  cancelMapGesture();
  W = w;
  H = h;
  dpr = pixel;
  const pad = Math.max(1, Math.min(48, W * 0.055, H * 0.055));
  fit = Math.max(
    0.01,
    Math.min(
      (W - 2 * pad) / (bounds[2] - bounds[0]),
      (H - 2 * pad) / (bounds[3] - bounds[1]),
    ),
  );
  if (view.k === 1) home();
  mapOrigin = [W / 2, H / 2];
  layout();
  trace();
  if (page === "compare") drawComparison();
}
let resizeFrame = 0;
function scheduleSize() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => size());
}
function catalog() {
  const seen = new Set();
  return [...prefs.places, ...CITIES].filter((p) => {
    const id = placeId(p);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
function getHome() {
  return prefs.places.find((p) => placeId(p) === prefs.home) || null;
}
function updateHomeReadout() {
  const h = getHome();
  $("homeReadout").hidden = !h;
  if (!h) return;
  const w = wind && sample(wind, h[2], h[1]);
  $("homeReadoutName").textContent =
    h[0].toLowerCase() === "home" ? "Home" : "Home · " + h[0];
  $("homeReadoutWind").textContent = w
    ? fmt(Math.hypot(w[0], w[1]), 1) + " " + unit()[1]
    : "No data";
  $("homeReadoutDetail").textContent = w
    ? direction(w) +
      (w[2] != null ? " · Gust " + fmt(w[2]) + " " + unit()[1] : "")
    : "";
}
function updateHomeButton() {
  const h = getHome();
  $("homeMap").title = h ? "Go to " + h[0] : "Choose a home location";
  $("homeMap").textContent = h ? "Home" : "Set home";
  updateHomeReadout();
}
function savePlace(p) {
  if (prefs.places.some((q) => placeId(q) === placeId(p))) return false;
  if (prefs.places.length >= 100) {
    $("placeStatus").textContent = "Maximum 100 saved places.";
    return false;
  }
  prefs.places.push(normalizePlace(p));
  keep();
  updateHomeButton();
  paintMarks();
  return true;
}
function direction(w) {
  return !w
    ? ""
    : Math.hypot(w[0], w[1]) < 0.2
      ? "Calm"
      : COMPASS[
          Math.round(((Math.atan2(-w[0], -w[1]) / RAD + 360) % 360) / 22.5) % 16
        ];
}
const el = (tag, cls, txt) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (txt !== undefined) node.textContent = txt;
  return node;
};
function cityCard(p) {
  const w = wind && sample(wind, p[2], p[1]),
    card = el("div", "citycard"),
    name = el("button", "", p[0]),
    value = el(
      "div",
      "windvalue",
      w ? fmt(Math.hypot(w[0], w[1]), 1) + " " : "– ",
    );
  name.onclick = () => focusPlace(p);
  value.append(el("small", "", unit()[1]));
  card.append(
    name,
    value,
    el(
      "small",
      "",
      w
        ? direction(w) === "Calm"
          ? "Calm"
          : "From " + direction(w)
        : "No data",
    ),
    el(
      "span",
      "gustvalue",
      w && w[2] != null ? "Gust " + fmt(w[2], 1) : "Gust —",
    ),
  );
  return card;
}
let rankExpanded = false;
function renderOverview() {
  if (page !== "overview") return;
  $("overviewTime").textContent = wind
    ? stamp(current).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
      }) +
      " · " +
      hourLabel(stamp(current)) +
      (follow ? " · Following latest" : " · Selected hour")
    : "Waiting for a model hour";
  const h = getHome(),
    hc = $("homeCard");
  hc.replaceChildren(el("h3", "", "Home"));
  if (h) {
    hc.append(cityCard(h));
    const change = el("button", "full", "Change home");
    change.onclick = openHomeFinder;
    hc.append(change);
  }
  $("outlookBlock").hidden = !h;
  if (h) loadOutlook(h);
  if (!h) {
    hc.append(el("p", "", "Save your home or pick it on the map."));
    const b = el("button", "primary full", "Choose home");
    b.onclick = openHomeFinder;
    hc.append(b);
  }
  $("favoriteCards").replaceChildren(...prefs.places.map(cityCard));
  if (!prefs.places.length)
    $("favoriteCards").append(
      el("p", "", "Your saved cities and custom places will appear here."),
    );
  const by = $("rankBy").value,
    rows = CITIES.map((p) => ({
      p,
      w: wind && sample(wind, p[2], p[1]),
    })).filter((x) => x.w && (by !== "gust" || x.w[2] != null));
  const score = (x) => (by === "gust" ? x.w[2] : Math.hypot(x.w[0], x.w[1]));
  rows.sort((a, b) => (by === "calm" ? 1 : -1) * (score(a) - score(b)));
  $("rankCards").replaceChildren(
    ...rows.slice(0, rankExpanded ? rows.length : 7).map((x) => cityCard(x.p)),
  );
  if (!rows.length)
    $("rankCards").append(el("p", "", "No available data for this measure."));
  $("rankAll").textContent = rankExpanded ? "Show top 7" : "Browse all";
}
$("managePlaces").onclick = () => setPage("locations");
$("rankBy").onchange = renderOverview;
$("rankAll").onclick = () => {
  rankExpanded = !rankExpanded;
  renderOverview();
};
$("homeMap").onclick = () => {
  const h = getHome();
  h ? focusPlace(h) : openHomeFinder();
};
$("homeReadoutButton").onclick = () => {
  const h = getHome();
  if (h) focusPlace(h);
};
$("latestHeader").onclick = liveView;
updateHomeButton();
function renderCalendar() {
  const month = $("historyMonth").value,
    cal = $("calendar");
  if (!month) return;
  const today = utcDay(new Date()),
    selected = $("historyDate").value,
    counts = new Map();
  for (const e of allIndex) {
    if (!e[0].startsWith(month.replace("-", ""))) continue;
    const day = +e[0].slice(6, 8);
    counts.set(day, (counts.get(day) || 0) + 1);
  }
  const signature =
    month + "|" + selected + "|" + today + "|" + JSON.stringify([...counts]);
  if (cal.dataset.signature === signature) return;
  cal.dataset.signature = signature;
  const [y, m] = month.split("-").map(Number),
    first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(),
    n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  cal.replaceChildren(
    ...["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) =>
      el("span", "weekday", x),
    ),
  );
  for (let i = 0; i < first; i++) cal.append(el("span"));
  for (let i = 1; i <= n; i++) {
    const date = month + "-" + String(i).padStart(2, "0"),
      count = counts.get(i) || 0,
      b = el("button", count ? "stored" : "", String(i));
    b.append(el("small", "", count ? count + "/24" : "—"));
    b.disabled = date > today || date < "2014-07-30";
    b.title = date + " · " + count + " stored hours";
    b.setAttribute("aria-label", b.title);
    b.setAttribute("aria-pressed", String(date === selected));
    b.onclick = () => chooseDay(date);
    cal.append(b);
  }
}
function shiftMonth(delta) {
  const d = new Date($("historyMonth").value + "-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + delta);
  const month = utcDay(d).slice(0, 7);
  if (month >= $("historyMonth").min && month <= $("historyMonth").max) {
    $("historyMonth").value = month;
    historyControls();
  }
}
$("previousMonth").onclick = () => shiftMonth(-1);
$("followingMonth").onclick = () => shiftMonth(1);
$("today").onclick = () => chooseDay(utcDay(new Date()));
$("yesterday").onclick = () =>
  chooseDay(utcDay(new Date(Date.now() - 86400000)));
function renderThemeSwatches() {
  $("activeThemeName").textContent =
    THEMES.find((t) => t[0] === prefs.theme)?.[3] || "Graphite";
  $("themeSwatches").replaceChildren(
    ...THEMES.map(([k, bg, accent, name, ink]) => {
      const b = el("button", "themeChoice"),
        sample = el("span", "themeSample"),
        stripe = el("i"),
        text = el("span", "themeName", name);
      sample.style.background = bg;
      sample.style.color = ink;
      stripe.style.background = accent;
      sample.append(stripe, el("span", "", "Aa"));
      b.append(sample, text);
      b.type = "button";
      b.setAttribute("aria-label", name + " theme");
      b.setAttribute("aria-pressed", String(k === prefs.theme));
      b.onclick = () => {
        if (prefs.theme === k) return;
        prefs.theme = k;
        keep();
        restyle();
        header();
        $("themeSwatches").querySelector('[aria-pressed="true"]')?.focus();
      };
      return b;
    }),
  );
}
renderThemeSwatches();
const SERIES_COLORS = ["#50cbb4", "#f6ab62", "#b9a4ff"];
const SERIES_LIGHT = ["#087a70", "#ab5618", "#6a4ab2"];
const seriesColor = (i) => (lightTheme() ? SERIES_LIGHT : SERIES_COLORS)[i];
let compareResult = null,
  compareToken = 0,
  comparePending = false,
  compareHoverIndex = -1,
  compareSignature = "";
$("compareDate").value = utcDay(new Date());
$("compareDate").max = utcDay(new Date());
function renderCompareSelectors() {
  const all = catalog();
  const defaults = [
    getHome() || all.find((p) => p[0] === "Chicago"),
    all.find((p) => p[0] === "Nashville"),
  ];
  if (!prefs.comparePlaces.length)
    prefs.comparePlaces = defaults.filter(Boolean).map(placeId);
  const root = $("compareSelectors");
  root.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const label = el("label", "", "Place " + (i + 1)),
      select = el("select");
    select.id = "comparePlace" + i;
    select.append(
      new Option("None", ""),
      ...all
        .slice()
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map((p) => new Option(p[0], placeId(p))),
    );
    select.value = prefs.comparePlaces[i] || "";
    select.onchange = () => {
      compareToken++;
      comparePending = false;
      $("compareRun").disabled = false;
      prefs.comparePlaces[i] = select.value;
      keep();
      compareResult = null;
      compareSignature = "";
      renderCompareCurrent();
      drawComparison();
      $("compareStatus").textContent = "Select Compare to load the new places.";
    };
    label.append(select);
    root.append(label);
  }
}
function comparePlaces() {
  const all = catalog();
  return [
    ...new Set(
      [0, 1, 2].map((i) => $("comparePlace" + i)?.value || "").filter(Boolean),
    ),
  ]
    .map((id) => all.find((p) => placeId(p) === id))
    .filter(Boolean);
}
function renderCompareCurrent() {
  if (page !== "compare") return;
  const places = comparePlaces();
  $("compareCurrent").replaceChildren(...places.map(cityCard));
  if (!places.length)
    $("compareCurrent").append(el("p", "", "Select at least one place."));
}
function comparisonValue(w) {
  return !w || w[0] == null || w[1] == null
    ? null
    : $("compareMetric").value === "gust"
      ? w[2]
      : Math.hypot(w[0], w[1]);
}
async function loadComparison(manual = true) {
  if (page !== "compare") return;
  const places = comparePlaces(),
    scope = $("compareRange").value,
    day = $("compareDate").value;
  if (
    !places.length ||
    (scope === "day" &&
      (!day || day < "2014-07-30" || day > utcDay(new Date())))
  ) {
    $("compareStatus").textContent = "Choose a place and valid date.";
    return;
  }
  if (comparePending && !manual) return;
  const signature = JSON.stringify([
    places.map(placeId),
    scope,
    day,
    scope === "day"
      ? allIndex.filter((e) => e[0].startsWith(dateKey(day)))
      : liveIndex.slice(-48),
  ]);
  if (!manual && signature === compareSignature) return;
  if (manual) {
    compareResult = null;
    drawComparison();
  }
  compareSignature = signature;
  const token = ++compareToken;
  comparePending = true;
  $("compareRun").disabled = true;
  $("compareStatus").textContent = "Loading stored hours…";
  try {
    const q = new URLSearchParams({
      places: JSON.stringify(places.map((p) => [p[1], p[2]])),
      range: scope,
      day,
    });
    const result = await get("/api/series?" + q);
    if (token !== compareToken) return;
    compareResult = { places, rows: result.rows };
    compareHoverIndex = -1;
    drawComparison();
    $("compareStatus").textContent = result.rows.some((r) =>
      r.values.some((w) => w && w[0] != null),
    )
      ? ""
      : "No stored data for these locations and dates. Use History to fetch missing hours.";
  } catch {
    if (token === compareToken) {
      compareSignature = "";
      $("compareStatus").textContent = "Unable to load comparison. Try again.";
    }
  } finally {
    if (token === compareToken) {
      comparePending = false;
      $("compareRun").disabled = false;
    }
  }
}
function drawComparison() {
  if (page !== "compare") return;
  const c = $("compareChart"),
    [x, w, h] = sized(c),
    lg = $("compareLegend"),
    summary = $("compareSummary");
  lg.replaceChildren();
  summary.replaceChildren();
  $("compareExport").disabled = true;
  $("compareHover").textContent = "";
  if (!compareResult || !w || !h) return;
  const { places, rows } = compareResult;
  if (!rows.length) return;
  places.forEach((p, i) => {
    const l = el("span"),
      dot = el("i");
    dot.style.background = seriesColor(i);
    l.append(dot, document.createTextNode(p[0]));
    lg.append(l);
  });
  const samples = rows.flatMap((r) =>
    r.values.map(comparisonValue).filter((v) => v != null),
  );
  if (!samples.length) return;
  const max = Math.max(
      5,
      Math.ceil((Math.max(...samples) * unit()[0]) / 5) * 5,
    ),
    left = 37,
    right = w - 8,
    top = 12,
    bottom = h - 28;
  const X = (i) => left + ((right - left) * i) / Math.max(1, rows.length - 1),
    Y = (v) => bottom - ((bottom - top) * v * unit()[0]) / max;
  x.font = "12px " + css("--din");
  x.fillStyle = css("--dim");
  x.strokeStyle = css("--line");
  x.lineWidth = 0.6;
  for (let i = 0; i <= 4; i++) {
    const val = (max * i) / 4,
      y = bottom - ((bottom - top) * i) / 4;
    x.beginPath();
    x.moveTo(left, y);
    x.lineTo(right, y);
    x.stroke();
    x.fillText(String(Math.round(val)), 0, y + 3);
  }
  const labelTime = (k) => {
    const d = stamp(k);
    return (
      d.toLocaleDateString("en-US", {
        month: "numeric",
        day: "numeric",
        ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
      }) +
      " " +
      hourLabel(d)
    );
  };
  for (const i of [
    ...new Set(
      w >= 340
        ? [0, Math.floor((rows.length - 1) / 2), rows.length - 1]
        : [0, rows.length - 1],
    ),
  ]) {
    x.textAlign = i === 0 ? "left" : i === rows.length - 1 ? "right" : "center";
    x.fillText(labelTime(rows[i].key), X(i), h - 5);
  }
  for (let j = 0; j < places.length; j++) {
    const values = rows.map((r) => comparisonValue(r.values[j]));
    x.strokeStyle = x.fillStyle = seriesColor(j);
    x.lineWidth = 2.3;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (v == null) continue;
      if (i && values[i - 1] != null) {
        x.setLineDash(rows[i].future || rows[i - 1].future ? [4, 4] : []);
        x.beginPath();
        x.moveTo(X(i - 1), Y(values[i - 1]));
        x.lineTo(X(i), Y(v));
        x.stroke();
      }
      x.setLineDash([]);
      x.beginPath();
      x.arc(X(i), Y(v), 2.1, 0, 7);
      x.fill();
    }
    const observed = values.filter((v) => v != null),
      r = el("div", "summaryrow");
    r.append(
      el("strong", "", places[j][0]),
      el(
        "small",
        "",
        observed.length
          ? `Average ${fmt(observed.reduce((a, b) => a + b, 0) / observed.length, 1)} · Peak ${fmt(Math.max(...observed), 1)} ${unit()[1]} · ${observed.length}/${rows.length} hours`
          : "No values available",
      ),
    );
    summary.append(r);
  }
  const i =
    compareHoverIndex >= 0
      ? Math.min(compareHoverIndex, rows.length - 1)
      : rows.findIndex((r) => r.key === current);
  if (i >= 0) {
    x.strokeStyle = css("--ink");
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(X(i), top);
    x.lineTo(X(i), bottom);
    x.stroke();
    $("compareHover").textContent =
      labelTime(rows[i].key) +
      (rows[i].future ? " · Forecast" : "") +
      " · " +
      places
        .map((p, j) => {
          const v = comparisonValue(rows[i].values[j]);
          return p[0] + ": " + (v == null ? "—" : fmt(v, 1) + " " + unit()[1]);
        })
        .join("  |  ");
  }
  $("compareExport").disabled = false;
}
$("compareChart").onpointermove = (e) => {
  if (!compareResult) return;
  const rect = $("compareChart").getBoundingClientRect();
  compareHoverIndex = Math.max(
    0,
    Math.min(
      compareResult.rows.length - 1,
      Math.round(
        ((e.clientX - rect.left - 31) / Math.max(1, rect.width - 39)) *
          (compareResult.rows.length - 1),
      ),
    ),
  );
  drawComparison();
};
$("compareChart").onpointerleave = () => {
  compareHoverIndex = -1;
  drawComparison();
};
$("compareChart").onclick = (e) => {
  if (!compareResult || compareHoverIndex < 0) return;
  const key = compareResult.rows[compareHoverIndex]?.key;
  if (!key || !allIndex.some((r) => r[0] === key)) return;
  stopPlayback();
  follow = false;
  activeDay = utcDay(stamp(key));
  filterIndex();
  const i = index.findIndex((e) => e[0] === key);
  if (i >= 0) {
    show(i);
    timeline(true);
  }
};
$("compareRun").onclick = () => loadComparison();
$("compareRange").onchange = () => {
  $("compareDateLabel").hidden = $("compareRange").value !== "day";
  compareResult = null;
  drawComparison();
  loadComparison();
};
$("compareDate").onchange = () => loadComparison();
$("compareMetric").onchange = drawComparison;
$("compareHistory").onclick = () => {
  setPage("history");
  chooseDay(
    $("compareRange").value === "day"
      ? $("compareDate").value
      : utcDay(new Date()),
  );
  timeline(true);
};
$("pointCompare").onclick = () => {
  if (!pinned) return;
  const p = catalog().find(
    (p) => Math.hypot(p[1] - pinned[1], p[2] - pinned[0]) < 0.02,
  );
  if (!p) {
    $("savePoint").click();
    $("placeStatus").textContent = "Save the location first to compare it.";
    return;
  }
  prefs.comparePlaces = [
    placeId(p),
    ...prefs.comparePlaces.filter((x) => x !== placeId(p)),
  ].slice(0, 3);
  keep();
  setPage("compare");
};
$("compareExport").onclick = () => {
  if (!compareResult) return;
  const escape = (x) => '"' + String(x ?? "").replaceAll('"', '""') + '"',
    rows = [
      [
        "valid_time_utc",
        "place",
        "latitude",
        "longitude",
        "wind_" + prefs.units,
        "gust_" + prefs.units,
        "wind_from_degrees",
        "forecast_valid_time",
        "model_lead_hours",
      ],
    ];
  compareResult.rows.forEach((r) =>
    compareResult.places.forEach((p, i) => {
      const v = r.values[i];
      rows.push([
        stamp(r.key).toISOString(),
        /^[=+\-@\t\r]/.test(p[0]) ? "'" + p[0] : p[0],
        p[1],
        p[2],
        v && v[0] != null ? fmt(Math.hypot(v[0], v[1]), 2) : "",
        v && v[2] != null ? fmt(v[2], 2) : "",
        v && v[0] != null && Math.hypot(v[0], v[1]) >= 0.2
          ? ((Math.atan2(-v[0], -v[1]) / RAD + 360) % 360).toFixed(1)
          : "",
        r.future,
        r.lead ?? "",
      ]);
    }),
  );
  const a = el("a");
  a.href = URL.createObjectURL(
    new Blob([rows.map((r) => r.map(escape).join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = "librewindmaps-comparison.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
let outlookToken = 0,
  outlookKey = "",
  outlookData = null;
function drawOutlook() {
  const root = $("outlookRows");
  root.replaceChildren();
  if (!outlookData) return;
  const next = outlookData.rows
    .filter(
      (r) =>
        r.future &&
        r.values[0] &&
        r.values[0][0] != null &&
        r.values[0][1] != null,
    )
    .slice(0, 6);
  for (const r of next) {
    const w = r.values[0],
      card = el("div", "citycard"),
      b = el("button", "", hourLabel(stamp(r.key)));
    b.onclick = () => {
      stopPlayback();
      follow = false;
      activeDay = "";
      filterIndex();
      const i = index.findIndex((e) => e[0] === r.key);
      if (i >= 0) {
        show(i);
        timeline(true);
      }
    };
    card.append(
      b,
      el("div", "windvalue", fmt(Math.hypot(w[0], w[1]), 1) + " " + unit()[1]),
      el("small", "", "From " + direction(w)),
      el("span", "gustvalue", w[2] == null ? "Gust —" : "Gust " + fmt(w[2], 1)),
    );
    root.append(card);
  }
  $("outlookStatus").textContent = next.length
    ? "Model forecast · select an hour to view it on the map."
    : "No future hours stored yet. Select Load to request a forecast.";
}
async function loadOutlook(p) {
  const key = placeId(p) + ":" + JSON.stringify(liveIndex.slice(-48));
  if (outlookKey === key) {
    drawOutlook();
    return;
  }
  outlookKey = key;
  outlookData = null;
  const token = ++outlookToken;
  $("outlookStatus").textContent = "Loading forecast availability…";
  $("outlookRows").replaceChildren();
  try {
    const q = new URLSearchParams({
        places: JSON.stringify([[p[1], p[2]]]),
        range: "live",
      }),
      result = await get("/api/series?" + q);
    if (token === outlookToken) {
      outlookData = result;
      drawOutlook();
    }
  } catch {
    if (token === outlookToken) {
      outlookKey = "";
      $("outlookStatus").textContent = "Unable to load forecast.";
    }
  }
}
$("outlookRefresh").onclick = async () => {
  try {
    await get("/api/forecast", {
      method: "POST",
      headers: { "X-LibreWindmaps": "1" },
    });
    $("outlookStatus").textContent =
      "Forecast requested. New hours appear when downloaded.";
  } catch {
    $("outlookStatus").textContent = "Unable to request forecast.";
  }
};
$("exportPrefs").onclick = () => {
  const a = el("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          {
            format: "LibreWindmaps preferences",
            version: 1,
            preferences: prefs,
          },
          null,
          2,
        ),
      ],
      {
        type: "application/json",
      },
    ),
  );
  a.download = "LibreWindmaps-preferences.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("prefStatus").textContent = "Preferences exported.";
};
$("importPrefs").onclick = () => $("prefFile").click();
$("prefFile").onchange = async () => {
  const f = $("prefFile").files?.[0];
  if (!f) return;
  try {
    if (f.size > 1000000) throw Error("File too large");
    const obj = JSON.parse(await f.text()),
      p = obj.preferences;
    if (
      obj.format !== "LibreWindmaps preferences" ||
      obj.version !== 1 ||
      !p ||
      !Array.isArray(p.places) ||
      p.places.length > 100 ||
      !p.places.every(
        (q) =>
          Array.isArray(q) &&
          typeof q[0] === "string" &&
          q[0].length <= 60 &&
          Number.isFinite(q[1]) &&
          Number.isFinite(q[2]) &&
          q[1] >= 24 &&
          q[1] <= 50 &&
          q[2] >= -125 &&
          q[2] <= -66,
      )
    )
      throw Error("Invalid preferences file");
    if (
      !confirm(
        "Replace your saved places and display preferences with this backup?",
      )
    )
      return;
    const next = {
      ...prefs,
      places: normalizePlaces(p.places),
      home: typeof p.home === "string" ? p.home : null,
      comparePlaces: Array.isArray(p.comparePlaces)
        ? p.comparePlaces.filter((x) => typeof x === "string").slice(0, 3)
        : [],
    };
    for (const [k, valid] of Object.entries({
      theme: THEMES.map((x) => x[0]),
      units: Object.keys(UNITS),
      timezone: ["local", "UTC"],
      palette: ["weather", "ocean", "accessible"],
      flowColors: ["classic", "spectrum"],
      cityDetail: ["auto", "sparse", "detailed", "off"],
      performance: ["auto", "quality", "economy"],
    }))
      if (valid.includes(p[k])) next[k] = p[k];
    for (const k of ["density", "pace", "trail"])
      if (Number.isFinite(p[k]) && p[k] >= 0.3 && p[k] <= 2.5) next[k] = p[k];
    for (const k of [
      "cities",
      "citywind",
      "animate",
      "showSaved",
      "autoUpdate",
      "calmZoom",
    ])
      if (typeof p[k] === "boolean") next[k] = p[k];
    if (p.planner && typeof p.planner === "object") {
      const q = p.planner,
        d = {};
      if (typeof q.place === "string") d.place = q.place;
      if (["cycle", "run", "outside", "custom"].includes(q.preset))
        d.preset = q.preset;
      for (const k of ["wind", "gust", "head", "cross"])
        if (
          q[k] === null ||
          (Number.isFinite(q[k]) && q[k] >= 0 && q[k] <= 200)
        )
          d[k] = q[k];
      if (
        q.heading === null ||
        (Number.isFinite(q.heading) && q.heading >= 0 && q.heading < 360)
      )
        d.heading = q.heading;
      if ([1, 2, 3, 4].includes(q.duration)) d.duration = q.duration;
      next.planner = d;
    }
    Object.assign(prefs, next);
    keep();
    location.reload();
  } catch {
    $("prefStatus").textContent = "Invalid or unreadable preferences backup.";
  } finally {
    $("prefFile").value = "";
  }
};
function refreshInsights() {
  if (page === "overview") renderOverview();
  if (page === "compare") {
    renderCompareCurrent();
    drawComparison();
  }
  globalThis.LWMAdvanced?.refresh();
}

(async () => {
  applyTheme();
  if (query.has("clean")) document.body.classList.add("clean");
  const outlineData = await get("/api/outlines"),
    outlineRings = Array.isArray(outlineData) ? outlineData : outlineData.rings,
    outlineScale = Array.isArray(outlineData) ? 100 : outlineData.scale;
  rings = outlineRings.map((r) => {
    let x = 0,
      y = 0;
    const out = [];
    for (let i = 0; i < r.length; i += 2) {
      x += r[i];
      y += r[i + 1];
      out.push([x / outlineScale, y / outlineScale]);
    }
    return out;
  });
  geometry = new globalThis.LWMGeography.Geometry(rings, project);
  bounds = geometry.bounds;
  resetLocation();
  updateHomeButton();
  updateClock();
  home();
  if (presentation && query.get("display") === "map") {
    document.body.classList.add("clean");
    const lat = Number(query.get("lat")),
      lon = Number(query.get("lon")),
      k = Number(query.get("zoom"));
    if (
      lat >= 24 &&
      lat <= 50 &&
      lon >= -125 &&
      lon <= -66 &&
      k > 1 &&
      k <= MAX_ZOOM
    ) {
      const [x, y] = project(lon, lat);
      view = { k, x, y };
    }
    $("map").tabIndex = -1;
    $("map").setAttribute("aria-label", "Live regional wind map");
  }
  size(true);
  setMode(prefs.mode);
  new ResizeObserver(scheduleSize).observe(map);
  addEventListener("resize", scheduleSize);
  globalThis.LWMAdvanced?.initial();
  poll();
  requestAnimationFrame(frame);
  get("/api/city-labels")
    .then((rows) => {
      if (Array.isArray(rows) && rows.length) {
        labelIndex = new globalThis.LWMLabels.Index(rows, CITIES, project);
        paintMarks();
      }
    })
    .catch(() => {
      $("mapLabelDetail").title =
        "Local city details unavailable; showing the built-in cities.";
    });
})().catch((e) => {
  $("emptyTitle").textContent = "Unable to load map";
  $("estatus").textContent = "Restart LibreWindmaps and try again.";
});
