"use strict";
(() => {
  const $a = (id) => document.getElementById(id),
    mk = (tag, text, cls) => {
      const e = document.createElement(tag);
      if (text !== undefined) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    };
  const dateNow = () => utcDay(new Date(modelNow())),
    dateAgo = (n) => utcDay(new Date(modelNow() - n * 86400000));
  const value = (v, d = 1) => (v == null ? "—" : fmt(v, d) + " " + unit()[1]);
  const keysig = () =>
    liveIndex
      .slice(-48)
      .map((e) => e.join(":"))
      .join(",");
  const hasWind = (w) =>
    Array.isArray(w) && Number.isFinite(w[0]) && Number.isFinite(w[1]);
  const speed = (w) => (hasWind(w) ? Math.hypot(w[0], w[1]) : null);
  const percentage = (n, d) => (d ? (100 * n) / d : 0);
  const pct = (n, d) => percentage(n, d).toFixed(1) + "%";
  const formatKey = (k) =>
    k
      ? stamp(k).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
        })
      : "—";
  const formatBytes = (n) =>
    n >= 1073741824
      ? (n / 1073741824).toFixed(2) + " GB"
      : (n / 1048576).toFixed(1) + " MB";
  const validDate = (d) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= "2014-07-30" && d <= dateNow();
  const validRange = (a, b) => validDate(a) && validDate(b) && a <= b;
  const exportCSV = (filename, rows) => {
    const cell = (v) => '"' + String(v ?? "").replaceAll('"', '""') + '"';
    const a = mk("a");
    a.href = URL.createObjectURL(
      new Blob([rows.map((r) => r.map(cell).join(",")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const csvName = (s) => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s);
  async function post(path, body = {}) {
    const r = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-LibreWindmaps": "1" },
      body: JSON.stringify(body),
    });
    const json = await r.json();
    if (!r.ok) throw Error(json.error || "Request failed");
    return json;
  }
  function metric(label, number, sub) {
    const e = mk("div", undefined, "metricbox");
    e.append(mk("span", label), mk("strong", number));
    if (sub) e.append(mk("small", sub));
    return e;
  }
  function td(row, text, cls) {
    const node = mk("td", text, cls);
    row.append(node);
    return node;
  }
  function opts(id, options, selected) {
    const e = $a(id);
    e.replaceChildren(...options.map(([v, t]) => new Option(t, v)));
    if (options.some((x) => x[0] === selected)) e.value = selected;
  }
  let displayExtra = null;
  if (
    query.has("lat") &&
    query.has("lon") &&
    query.get("display") === "dashboard"
  ) {
    const a = Number(query.get("lat")),
      b = Number(query.get("lon"));
    if (
      Number.isFinite(a) &&
      Number.isFinite(b) &&
      a >= 24 &&
      a <= 50 &&
      b >= -125 &&
      b <= -66
    )
      displayExtra = [
        (query.get("label") || "Selected location").slice(0, 60),
        a,
        b,
      ];
  }
  function places() {
    const list = catalog();
    if (displayExtra && !list.some((p) => placeId(p) === placeId(displayExtra)))
      list.unshift(displayExtra);
    return list;
  }
  function fillPlaces(id, selected) {
    const list = places(),
      e = $a(id),
      requested = selected || e.value,
      cur = list.some((p) => placeId(p) === requested)
        ? requested
        : placeId(getHome() || list.find((p) => p[0] === "Chicago") || list[0]);
    opts(
      id,
      list
        .slice()
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map((p) => [placeId(p), p[0]]),
      cur,
    );
  }
  function chosen(id) {
    return places().find((p) => placeId(p) === $a(id).value);
  }
  function jumpHour(key, place = null) {
    if (!allIndex.some((e) => e[0] === key)) {
      setPage("history");
      chooseDay(utcDay(stamp(key)));
      $a("requestHour").value = key.slice(8);
      historyControls();
      timeline(true);
      return;
    }
    stopPlayback();
    follow = false;
    activeDay = utcDay(stamp(key));
    filterIndex();
    setPage("live");
    if (place && bounds) {
      const pt = project(place[2], place[1]);
      view = { k: 8, x: pt[0], y: pt[1] };
      layout();
    }
    timeline(true);
    const i = index.findIndex((e) => e[0] === key);
    if (i >= 0) show(i);
  }
  function setDates() {
    for (const id of [
      "climateStart",
      "climateEnd",
      "dateA",
      "dateB",
      "scheduleStart",
      "scheduleEnd",
      "deleteStart",
      "deleteEnd",
    ])
      $a(id).max = dateNow();
    $a("climateStart").value = dateAgo(29);
    $a("climateEnd").value = dateNow();
    $a("dateA").value = dateAgo(1);
    $a("dateB").value = dateNow();
    $a("deleteStart").value = dateAgo(29);
    $a("deleteEnd").value = dateNow();
  }
  setDates();
  const COLORS = ["#52baaa", "#8fcf76", "#ebcb65", "#ee9b61", "#d96782"];
  function chartCanvas(id) {
    const c = $a(id),
      w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return null;
    const d = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
    const x = c.getContext("2d");
    x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    return { c, x, w, h };
  }
  function noteChart(id, msg) {
    const z = chartCanvas(id);
    if (!z) return;
    z.x.fillStyle = css("--dim");
    z.x.font = "13px " + css("--din");
    z.x.fillText(msg, 12, 28);
  }
  function drawLine(id, labels, series, suffix = "", ceiling = null) {
    const z = chartCanvas(id);
    if (!z) return;
    const { x, w, h } = z;
    const values = series.flatMap((s) => s.values).filter(Number.isFinite);
    if (!values.length) {
      x.fillStyle = css("--dim");
      x.font = "13px " + css("--din");
      x.fillText("No values in selected range", 8, 25);
      return;
    }
    const min = 0,
      max = ceiling || Math.max(5, Math.ceil(Math.max(...values) / 5) * 5),
      L = 42,
      R = w - 20,
      T = 18,
      B = h - 36,
      X = (i) => L + ((R - L) * i) / Math.max(1, labels.length - 1),
      Y = (v) => B - ((B - T) * (v - min)) / (max - min);
    x.strokeStyle = css("--border");
    x.fillStyle = css("--dim");
    x.font = "13px " + css("--din");
    x.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const n = (max * i) / 4,
        y = Y(n);
      x.beginPath();
      x.moveTo(L, y);
      x.lineTo(R, y);
      x.stroke();
      x.fillText(Number(n.toFixed(1)) + suffix, L - 5, y + 3);
    }
    const labelWidth = Math.max(
        90,
        ...labels.map((v) => x.measureText(v).width + 14),
      ),
      labelCount = Math.max(1, Math.floor((R - L) / labelWidth)),
      stride = Math.max(1, Math.ceil((labels.length - 1) / labelCount));
    const indexes = [
      ...new Set([
        ...Array.from(
          { length: Math.ceil(labels.length / stride) },
          (_, i) => i * stride,
        ),
        labels.length - 1,
      ]),
    ].filter((i) => i < labels.length);
    let lastRight = -Infinity;
    const finalIndex = labels.length - 1,
      finalLeft = X(finalIndex) - x.measureText(labels[finalIndex]).width;
    for (const i of indexes) {
      const width = x.measureText(labels[i]).width,
        anchor = X(i),
        left =
          i === 0
            ? anchor
            : i === finalIndex
              ? anchor - width
              : anchor - width / 2,
        right = left + width;
      if (
        i !== finalIndex &&
        (left < lastRight + 8 || (i !== 0 && right > finalLeft - 8))
      )
        continue;
      if (i === finalIndex && left < lastRight + 8) continue;
      x.textAlign = i === 0 ? "left" : i === finalIndex ? "right" : "center";
      x.fillText(labels[i], anchor, h - 9);
      lastRight = right;
    }
    for (const line of series) {
      x.strokeStyle = x.fillStyle = line.color;
      x.lineWidth = 2.4;
      let previous = null;
      line.values.forEach((v, i) => {
        if (!Number.isFinite(v)) {
          previous = null;
          return;
        }
        if (previous !== null) {
          x.beginPath();
          x.moveTo(X(previous), Y(line.values[previous]));
          x.lineTo(X(i), Y(v));
          x.stroke();
        }
        x.beginPath();
        x.arc(
          X(i),
          Y(v),
          Math.min(3, Math.max(1.25, (R - L) / Math.max(1, labels.length) / 4)),
          0,
          Math.PI * 2,
        );
        x.fill();
        previous = i;
      });
    }
  }
  function legendList(id, items) {
    $a(id).replaceChildren(
      ...items.map(([color, label]) => {
        const e = mk("span"),
          i = mk("i");
        i.style.background = color;
        e.append(i, document.createTextNode(label));
        return e;
      }),
    );
  }

  let climateData = null,
    climateJob = null,
    climatePlaceName = "",
    climateTimer = null,
    climateTab = "climate";
  function showClimateTab(tab) {
    climateTab = tab;
    $a("climateView").hidden = tab !== "climate";
    $a("datesView").hidden = tab !== "dates";
    $a("climateTab").setAttribute("aria-pressed", String(tab === "climate"));
    $a("datesTab").setAttribute("aria-pressed", String(tab === "dates"));
    if (tab === "climate") renderClimate();
    else renderDates();
  }
  $a("climateTab").onclick = () => showClimateTab("climate");
  $a("datesTab").onclick = () => showClimateTab("dates");
  $a("climate30").onclick = () => {
    $a("climateStart").value = dateAgo(29);
    $a("climateEnd").value = dateNow();
    $a("climateGroup").value = "month";
  };
  $a("climate365").onclick = () => {
    $a("climateStart").value = dateAgo(364);
    $a("climateEnd").value = dateNow();
    $a("climateGroup").value = "month";
  };
  $a("climateAll").onclick = () => {
    const past = allIndex.filter((e) => stamp(e[0]) <= modelNow());
    if (past.length) {
      $a("climateStart").value = utcDay(stamp(past[0][0]));
      $a("climateEnd").value = utcDay(stamp(past.at(-1)[0]));
      $a("climateGroup").value = "year";
    } else $a("climateStatus").textContent = "No past snapshots stored.";
  };
  $a("climateHistory").onclick = () => {
    setPage("history");
    chooseDay($a("climateStart").value || dateNow());
    timeline(true);
  };
  $a("climateCollection").onclick = () =>
    setPage("settings", { setting: "collectSettings" });
  async function resumeClimate() {
    if (climateData || climateJob || $a("climateRun").disabled) return;
    try {
      const j = await get("/api/analysis/status");
      if (
        climateData ||
        climateJob ||
        $a("climateRun").disabled ||
        !["running", "done"].includes(j.state)
      )
        return;
      const p = places().find(
        (p) =>
          Math.abs(p[1] - j.lat) < 0.00001 && Math.abs(p[2] - j.lon) < 0.00001,
      );
      climatePlaceName = p ? p[0] : j.lat.toFixed(4) + ", " + j.lon.toFixed(4);
      if (j.state === "done") {
        climateData = j.result;
        renderClimate();
      } else {
        climateJob = j.id;
        climateBusy(true);
        pollClimate();
      }
    } catch {
      $a("climateStatus").textContent =
        "Unable to retrieve analysis status. Check your connection.";
    }
  }
  function climateBusy(on) {
    $a("climateRun").disabled = on;
    $a("climateCancel").hidden = !on;
    $a("climateProgress").hidden = !on;
  }
  async function pollClimate() {
    if (!climateJob) return;
    try {
      const d = await get("/api/analysis/status");
      if (d.id !== climateJob) {
        climateJob = null;
        climateBusy(false);
        $a("climateStatus").textContent =
          "Analysis was replaced or the server restarted.";
        return;
      }
      if (d.state === "running") {
        $a("climateProgress").max = Math.max(1, d.total);
        $a("climateProgress").value = d.done;
        $a("climateStatus").textContent =
          "Processing " +
          d.done.toLocaleString() +
          " / " +
          d.total.toLocaleString() +
          " stored model hours. You can use other workspaces.";
        climateTimer = setTimeout(pollClimate, 1500);
        return;
      }
      climateJob = null;
      climateBusy(false);
      if (d.state === "done") {
        climateData = d.result;
        renderClimate();
      } else
        $a("climateStatus").textContent =
          d.state === "cancelled"
            ? "Analysis canceled. Cached point samples were retained."
            : d.error || "Analysis failed.";
    } catch {
      $a("climateStatus").textContent =
        "Connection interrupted. Waiting for analysis status…";
      climateTimer = setTimeout(pollClimate, 3000);
    }
  }
  $a("climateRun").onclick = async () => {
    const p = chosen("climatePlace"),
      a = $a("climateStart").value,
      b = $a("climateEnd").value;
    if (!p || !validRange(a, b)) {
      $a("climateStatus").textContent =
        "Choose a location and valid UTC dates.";
      return;
    }
    climateData = null;
    $a("climateResults").hidden = true;
    $a("climateExport").disabled = $a("roseExport").disabled = true;
    climateBusy(true);
    $a("climateStatus").textContent = "Preparing analysis…";
    $a("climateProgress").value = 0;
    climatePlaceName = p[0];
    try {
      const r = await post("/api/analysis/start", {
        lat: p[1],
        lon: p[2],
        start: a,
        end: b,
        group: $a("climateGroup").value,
      });
      climateJob = r.id;
      clearTimeout(climateTimer);
      pollClimate();
    } catch (e) {
      climateBusy(false);
      $a("climateStatus").textContent = e.message;
    }
  };
  $a("climateCancel").onclick = async () => {
    if (climateJob)
      try {
        await post("/api/analysis/cancel", { id: climateJob });
        $a("climateStatus").textContent = "Canceling after the current sample…";
      } catch (e) {
        $a("climateStatus").textContent = e.message;
      }
  };
  function renderClimate() {
    if (!climateData) return;
    const d = climateData,
      t = d.totals;
    $a("climateResults").hidden = false;
    $a("climateExport").disabled = $a("roseExport").disabled = false;
    $a("climateStatus").textContent =
      climatePlaceName +
      " · " +
      d.first +
      " to " +
      d.last +
      " UTC · " +
      t.stored.toLocaleString() +
      " stored / " +
      t.expected.toLocaleString() +
      " possible hours. Incomplete coverage is not a climate normal.";
    $a("climateMetrics").replaceChildren(
      metric(
        "Valid-hour coverage",
        pct(t.valid, t.expected),
        t.valid.toLocaleString() + " valid samples",
      ),
      metric("Average sustained wind", value(t.mean)),
      metric("Peak sustained wind", value(t.peak)),
      metric("Peak gust", value(t.gust_peak), t.gust_count + " gust samples"),
      metric(
        "Calm samples",
        pct(t.calm, t.valid),
        t.calm + " of " + t.valid + " valid hours",
      ),
    );
    $a("climateTable").replaceChildren(
      ...d.groups.map((g) => {
        const tr = mk("tr");
        [
          g.period,
          g.valid + " / " + g.expected,
          pct(g.valid, g.expected),
          value(g.mean),
          value(g.peak),
          value(g.gust_mean),
          value(g.gust_peak),
          String(g.gust_count),
        ].forEach((v) => td(tr, v));
        return tr;
      }),
    );
    drawClimateTrend();
    drawRose();
  }
  function drawClimateTrend() {
    if (!climateData) return;
    const measure = $a("climateMeasure").value,
      coverage = measure === "coverage",
      groups = climateData.groups;
    const values = groups.map((g) =>
      coverage
        ? percentage(g.valid, g.expected)
        : g[measure] == null
          ? null
          : g[measure] * unit()[0],
    );
    drawLine(
      "climateChart",
      groups.map((g) => g.period),
      [{ values, color: css("--accent") }],
      coverage ? "%" : "",
      coverage ? 100 : null,
    );
  }
  $a("climateMeasure").onchange = drawClimateTrend;
  $a("climateChart").onpointermove = (e) => {
    if (!climateData) return;
    const rect = $a("climateChart").getBoundingClientRect(),
      i = Math.max(
        0,
        Math.min(
          climateData.groups.length - 1,
          Math.round(
            ((e.clientX - rect.left - 42) / Math.max(1, rect.width - 62)) *
              (climateData.groups.length - 1),
          ),
        ),
      ),
      g = climateData.groups[i];
    if (g)
      $a("climateChartTip").textContent =
        g.period +
        " · avg " +
        value(g.mean) +
        ", peak " +
        value(g.peak) +
        ", coverage " +
        pct(g.valid, g.expected);
  };
  function drawRose() {
    if (!climateData) return;
    const d = climateData,
      t = d.totals,
      rose = d.rose,
      z = chartCanvas("climateRose");
    if (!z) return;
    const { x, w, h } = z,
      cx = w / 2,
      cy = h / 2,
      r = Math.max(8, Math.min(w, h) / 2 - 32),
      counts = rose.map((s) => s.reduce((a, b) => a + b, 0)),
      greatest = Math.max(0, ...counts);
    const step = Math.max(5, Math.ceil(percentage(greatest, t.valid) / 5) * 5),
      scale = (t.valid * step) / 100 || 1;
    x.save();
    x.translate(cx, cy);
    x.strokeStyle = css("--border");
    x.fillStyle = css("--dim");
    x.font = "13px " + css("--din");
    for (let i = 1; i <= 4; i++) {
      const radius = (r * i) / 4;
      x.beginPath();
      x.arc(0, 0, radius, 0, Math.PI * 2);
      x.stroke();
    }
    rose.forEach((bins, i) => {
      const angle = (i * Math.PI) / 8 - Math.PI / 2,
        span = Math.PI / 18;
      let sum = 0;
      bins.forEach((n, j) => {
        if (!n) return;
        const inner = (r * sum) / scale,
          outer = (r * (sum + n)) / scale;
        x.fillStyle = COLORS[j];
        x.beginPath();
        x.arc(0, 0, outer, angle - span, angle + span);
        if (inner) x.arc(0, 0, inner, angle + span, angle - span, true);
        else x.lineTo(0, 0);
        x.closePath();
        x.fill();
        sum += n;
      });
    });
    x.fillStyle = css("--dim");
    x.strokeStyle = css("--surface");
    x.lineWidth = 3;
    x.textAlign = "left";
    for (let i = 1; i <= 4; i++) {
      const distance = (r * i) / 4,
        a = -Math.PI / 3,
        l = ((step * i) / 4).toFixed(1) + "%";
      x.strokeText(l, Math.cos(a) * distance + 3, Math.sin(a) * distance);
      x.fillText(l, Math.cos(a) * distance + 3, Math.sin(a) * distance);
    }
    x.fillStyle = css("--ink");
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let i = 0; i < 16; i += 2) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      x.fillText(COMPASS[i], Math.cos(a) * (r + 19), Math.sin(a) * (r + 19));
    }
    x.restore();
    const bins = [0.5, 2, 5, 10, 15].map((v) => fmt(v, 1));
    legendList(
      "roseLegend",
      COLORS.map((c, i) => [
        c,
        i === 4
          ? bins[i] + "+ " + unit()[1]
          : bins[i] + "–" + bins[i + 1] + " " + unit()[1],
      ]),
    );
    const dominant = greatest
      ? counts
          .map((n, i) => (n === greatest ? COMPASS[i] : null))
          .filter(Boolean)
          .join(" / ")
      : "—";
    $a("roseInfo").textContent = t.valid
      ? "Most frequent non-calm direction: " +
        dominant +
        " · Calm (< " +
        fmt(0.5, 1) +
        " " +
        unit()[1] +
        "): " +
        pct(t.calm, t.valid)
      : "No valid samples for this period.";
  }
  $a("climateExport").onclick = () => {
    if (!climateData) return;
    const d = climateData;
    exportCSV("librewindmaps-climate.csv", [
      [
        "location",
        "latitude",
        "longitude",
        "period",
        "expected_hours",
        "stored_hours",
        "valid_hours",
        "coverage_percent",
        "mean_" + prefs.units,
        "peak_" + prefs.units,
        "gust_mean_" + prefs.units,
        "gust_peak_" + prefs.units,
        "gust_hours",
        "calm_hours",
      ],
      ...d.groups.map((g) => [
        csvName(climatePlaceName),
        d.lat,
        d.lon,
        g.period,
        g.expected,
        g.stored,
        g.valid,
        percentage(g.valid, g.expected).toFixed(2),
        ...[g.mean, g.peak, g.gust_mean, g.gust_peak].map((v) =>
          v == null ? "" : fmt(v, 3),
        ),
        g.gust_count,
        g.calm,
      ]),
    ]);
  };
  $a("roseExport").onclick = () => {
    if (!climateData) return;
    const d = climateData;
    exportCSV("librewindmaps-wind-rose.csv", [
      [
        "direction_from",
        "0.5_to_2_mps",
        "2_to_5_mps",
        "5_to_10_mps",
        "10_to_15_mps",
        "15_plus_mps",
      ],
      ...d.rose.map((r, i) => [COMPASS[i], ...r]),
      ["calm", d.totals.calm],
      ["valid_hours", d.totals.valid],
    ]);
  };

  let datesData = null,
    datesToken = 0;
  async function daySeries(p, day) {
    return get(
      "/api/series?" +
        new URLSearchParams({
          places: JSON.stringify([[p[1], p[2]]]),
          range: "day",
          day,
        }),
    );
  }
  function rowMetric(row, measure) {
    const w = row?.values?.[0];
    return row?.future || !hasWind(w)
      ? null
      : measure === "gust"
        ? w[2]
        : speed(w);
  }
  $a("datesRun").onclick = async () => {
    const p = chosen("datesPlace"),
      a = $a("dateA").value,
      b = $a("dateB").value;
    if (!p || !validDate(a) || !validDate(b)) {
      $a("datesStatus").textContent =
        "Choose a location and two valid UTC dates.";
      return;
    }
    const token = ++datesToken;
    $a("datesRun").disabled = true;
    $a("datesStatus").textContent = "Loading stored hours…";
    $a("datesExport").disabled = true;
    datesData = null;
    try {
      const [x, y] = await Promise.all([daySeries(p, a), daySeries(p, b)]);
      if (token !== datesToken) return;
      datesData = { p, a, b, x: x.rows, y: y.rows };
      renderDates();
    } catch {
      if (token === datesToken)
        $a("datesStatus").textContent = "Unable to load these dates.";
    } finally {
      if (token === datesToken) $a("datesRun").disabled = false;
    }
  };
  function renderDates() {
    if (!datesData) {
      noteChart("datesChart", "Choose two dates to compare.");
      return;
    }
    const d = datesData,
      m = $a("dateMeasure").value,
      a = d.x.map((r) => rowMetric(r, m)),
      b = d.y.map((r) => rowMetric(r, m)),
      av = a.filter(Number.isFinite),
      bv = b.filter(Number.isFinite),
      common = a
        .map((v, i) => (v != null && b[i] != null ? b[i] - v : null))
        .filter(Number.isFinite),
      average = (arr) =>
        arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;
    $a("datesStatus").textContent =
      d.p[0] +
      " · " +
      d.a +
      " vs " +
      d.b +
      " UTC · past and current stored hours only.";
    $a("datesMetrics").replaceChildren(
      metric(d.a, value(average(av)), av.length + "/24 hours"),
      metric(d.b, value(average(bv)), bv.length + "/24 hours"),
      metric(
        "Mean difference (matched hours)",
        value(average(common)),
        common.length + " paired hours",
      ),
    );
    legendList("datesLegend", [
      [seriesColor(0), d.a],
      [seriesColor(1), d.b],
    ]);
    drawLine(
      "datesChart",
      Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0") + ":00"),
      [
        {
          values: a.map((v) => (v == null ? null : v * unit()[0])),
          color: seriesColor(0),
        },
        {
          values: b.map((v) => (v == null ? null : v * unit()[0])),
          color: seriesColor(1),
        },
      ],
    );
    $a("datesTable").replaceChildren(
      ...a.map((v, i) => {
        const tr = mk("tr");
        td(tr, String(i).padStart(2, "0") + ":00");
        td(tr, value(v));
        td(tr, value(b[i]));
        td(tr, v == null || b[i] == null ? "—" : value(b[i] - v));
        for (const r of [d.x[i], d.y[i]]) {
          const cell = td(tr, ""),
            button = mk(
              "button",
              r.future
                ? "Future"
                : allIndex.some((e) => e[0] === r.key)
                  ? "View"
                  : "Get hour",
            );
          button.disabled = r.future;
          button.onclick = () => jumpHour(r.key);
          cell.append(button);
        }
        return tr;
      }),
    );
    $a("datesExport").disabled = false;
  }
  $a("dateMeasure").onchange = renderDates;
  $a("datesExport").onclick = () => {
    if (!datesData) return;
    const d = datesData,
      m = $a("dateMeasure").value;
    exportCSV("librewindmaps-date-comparison.csv", [
      [
        "location",
        "hour_utc",
        d.a + "_" + m + "_" + prefs.units,
        d.b + "_" + m + "_" + prefs.units,
        "difference_" + prefs.units,
      ],
      ...d.x.map((r, i) => {
        const a = rowMetric(r, m),
          b = rowMetric(d.y[i], m);
        return [
          csvName(d.p[0]),
          String(i).padStart(2, "0") + ":00",
          a == null ? "" : fmt(a, 3),
          b == null ? "" : fmt(b, 3),
          a == null || b == null ? "" : fmt(b - a, 3),
        ];
      }),
    ]);
  };

  const presets = { cycle: [12, 20], run: [15, 25], outside: [18, 28] };
  const presetHelp = {
    cycle:
      "Cycling starts with lighter wind preferences. Adjust the limits to your comfort.",
    run: "Running starts with a moderate wind filter. Adjust it to suit your plans.",
    outside: "An editable general outdoor wind filter.",
    custom: "Choose your own wind and gust limits.",
  };
  let plannerData = null,
    plannerKey = "",
    plannerToken = 0,
    plannerUnits = prefs.units,
    plannerLoading = false;
  function plannerLabels() {
    for (const [id, label] of [
      ["plannerWindLabel", "Maximum wind"],
      ["plannerGustLabel", "Maximum gust"],
      ["plannerHeadLabel", "Max headwind"],
      ["plannerCrossLabel", "Max crosswind"],
    ])
      $a(id).textContent = label + " (" + unit()[1] + ")";
  }
  function applyPreset() {
    const thresholds = presets[$a("plannerPreset").value];
    if (thresholds) {
      $a("plannerWind").value = fmt(thresholds[0] / MPH, 1);
      $a("plannerGust").value = fmt(thresholds[1] / MPH, 1);
    }
    $a("plannerPresetHelp").textContent = presetHelp[$a("plannerPreset").value];
  }
  function syncCompass() {
    const v = $a("plannerHeading").value,
      compass = $a("plannerCompass");
    compass.value = [...compass.options].some((o) => o.value === v)
      ? v
      : "custom";
    $a("plannerHeadingField").hidden = compass.value !== "custom";
  }
  plannerLabels();
  applyPreset();
  const storedPlanner = prefs.planner;
  if (storedPlanner && typeof storedPlanner === "object") {
    if (["cycle", "run", "outside", "custom"].includes(storedPlanner.preset))
      $a("plannerPreset").value = storedPlanner.preset;
    applyPreset();
    for (const [id, k] of [
      ["plannerWind", "wind"],
      ["plannerGust", "gust"],
      ["plannerHeadLimit", "head"],
      ["plannerCrossLimit", "cross"],
    ])
      if (Number.isFinite(storedPlanner[k]) && storedPlanner[k] >= 0)
        $a(id).value = fmt(storedPlanner[k], 1);
    if (
      Number.isFinite(storedPlanner.heading) &&
      storedPlanner.heading >= 0 &&
      storedPlanner.heading < 360
    )
      $a("plannerHeading").value = String(storedPlanner.heading);
    if ([1, 2, 3, 4].includes(storedPlanner.duration))
      $a("plannerDuration").value = String(storedPlanner.duration);
    if (
      $a("plannerHeading").value !== "" ||
      $a("plannerHeadLimit").value !== "" ||
      $a("plannerCrossLimit").value !== ""
    )
      $a("plannerAdvanced").open = true;
  }
  syncCompass();
  function persistPlanner() {
    const field = (id) =>
      $a(id).value.trim() === "" ? null : Number($a(id).value) / unit()[0];
    prefs.planner = {
      place: $a("plannerPlace").value,
      preset: $a("plannerPreset").value,
      wind: field("plannerWind"),
      gust: field("plannerGust"),
      head: field("plannerHeadLimit"),
      cross: field("plannerCrossLimit"),
      heading:
        $a("plannerHeading").value === ""
          ? null
          : Number($a("plannerHeading").value),
      duration: Number($a("plannerDuration").value),
    };
    keep();
  }
  function plannerChanged() {
    persistPlanner();
    renderPlanner();
  }
  $a("plannerPreset").onchange = () => {
    applyPreset();
    plannerChanged();
  };
  for (const id of ["plannerWind", "plannerGust"])
    $a(id).onchange = () => {
      $a("plannerPreset").value = "custom";
      $a("plannerPresetHelp").textContent = presetHelp.custom;
      plannerChanged();
    };
  for (const id of [
    "plannerDuration",
    "plannerHeading",
    "plannerHeadLimit",
    "plannerCrossLimit",
  ])
    $a(id).onchange = plannerChanged;
  $a("plannerCompass").onchange = () => {
    const v = $a("plannerCompass").value;
    $a("plannerHeadingField").hidden = v !== "custom";
    if (v === "custom") {
      $a("plannerHeading").value = "";
      $a("plannerHeading").focus();
    } else {
      $a("plannerHeading").value = v;
      if (v === "") {
        $a("plannerHeadLimit").value = "";
        $a("plannerCrossLimit").value = "";
      }
    }
    plannerChanged();
  };
  $a("plannerPlace").onchange = () => {
    persistPlanner();
    loadPlanner(true);
  };
  $a("plannerHome").onclick = () => {
    const h = getHome();
    if (h) {
      $a("plannerPlace").value = placeId(h);
      persistPlanner();
      loadPlanner(true);
    } else setPage("locations", { home: true });
  };
  $a("plannerRun").onclick = () => {
    persistPlanner();
    loadPlanner(true);
  };
  $a("plannerDownload").onclick = async () => {
    const b = $a("plannerDownload"),
      notice = $a("plannerForecastNotice");
    b.disabled = true;
    notice.hidden = false;
    notice.textContent = "Requesting forecast…";
    try {
      await post("/api/forecast");
      notice.textContent =
        "Forecast requested. New hours will appear as downloads finish.";
    } catch (e) {
      notice.textContent = e.message;
    } finally {
      b.disabled = false;
    }
  };
  async function liveSeries(p) {
    return get(
      "/api/series?" +
        new URLSearchParams({
          places: JSON.stringify([[p[1], p[2]]]),
          range: "live",
        }),
    );
  }
  function clearPlanner() {
    $a("plannerLead").replaceChildren();
    $a("plannerMetrics").replaceChildren();
    $a("plannerWindows").replaceChildren();
    $a("plannerTable").replaceChildren();
    $a("plannerWindowCard").hidden = true;
  }
  function plannerMessage(title, body, kind = "neutral") {
    const lead = $a("plannerLead");
    lead.dataset.state = kind;
    lead.replaceChildren(
      mk("strong", title, "plannerLeadTitle"),
      mk("p", body),
    );
  }
  async function loadPlanner(force = false) {
    const p = chosen("plannerPlace");
    if (!p) return;
    const key = placeId(p) + ":" + keysig();
    if (!force && key === plannerKey) return;
    const same = plannerData && placeId(plannerData.p) === placeId(p);
    if (!same) {
      plannerData = null;
      clearPlanner();
    }
    plannerKey = key;
    const token = ++plannerToken;
    plannerLoading = true;
    $a("plannerStatus").textContent = "Loading forecast for " + p[0] + "…";
    if (!same)
      plannerMessage(
        "Loading forecast",
        "Checking locally available model hours.",
      );
    try {
      const d = await liveSeries(p);
      if (token !== plannerToken) return;
      if (
        plannerData &&
        d.rows.filter((r) => r.future && hasWind(r.values[0])).length >
          plannerData.rows.filter((r) => r.future && hasWind(r.values[0]))
            .length
      )
        $a("plannerForecastNotice").hidden = true;
      plannerData = { p, rows: d.rows };
      plannerLoading = false;
      renderPlanner();
    } catch {
      if (token === plannerToken) {
        plannerKey = "";
        plannerLoading = false;
        plannerData = null;
        clearPlanner();
        $a("plannerStatus").textContent =
          "Unable to load forecast for " + p[0] + ".";
        plannerMessage(
          "Forecast unavailable",
          "Select Find wind windows to try again.",
        );
      }
    }
  }
  function windowTime(run) {
    const a = run[0].r.key,
      b = run.at(-1).r.key;
    return formatKey(a) + (a === b ? "" : " – " + formatKey(b));
  }
  function windowButton(run) {
    const b = mk("button", "View on map");
    b.onclick = () => jumpHour(run[0].r.key, plannerData.p);
    return b;
  }
  function renderPlanner() {
    if (!plannerData || plannerLoading) return;
    const maxW = Number($a("plannerWind").value) / unit()[0],
      maxG = Number($a("plannerGust").value) / unit()[0],
      duration = Number($a("plannerDuration").value),
      headingText = $a("plannerHeading").value,
      heading = headingText === "" ? null : Number(headingText);
    const invalid = (title, body) => {
      clearPlanner();
      $a("plannerStatus").textContent = "Check your wind preferences.";
      plannerMessage(title, body, "warning");
    };
    if (
      [
        "plannerWind",
        "plannerGust",
        "plannerHeading",
        "plannerHeadLimit",
        "plannerCrossLimit",
      ].some((id) => $a(id).validity.badInput)
    )
      return invalid(
        "Check the numbers",
        "Enter a number in each wind limit or remove the optional filter.",
      );
    if (
      $a("plannerWind").value === "" ||
      $a("plannerGust").value === "" ||
      !Number.isFinite(maxW) ||
      !Number.isFinite(maxG) ||
      maxW < 0 ||
      maxG < 0
    )
      return invalid(
        "Enter valid wind limits",
        "Both sustained wind and gust limits must be zero or greater.",
      );
    if (
      (heading !== null &&
        (!Number.isFinite(heading) || heading < 0 || heading >= 360)) ||
      ($a("plannerCompass").value === "custom" && heading === null)
    )
      return invalid(
        "Enter a travel direction",
        "Use an angle from 0 to 359 degrees, or leave direction unspecified.",
      );
    const optionalLimit = (id) =>
        $a(id).value.trim() === "" ? null : Number($a(id).value) / unit()[0],
      headLimit = optionalLimit("plannerHeadLimit"),
      crossLimit = optionalLimit("plannerCrossLimit");
    if (
      [headLimit, crossLimit].some(
        (v) => v !== null && (!Number.isFinite(v) || v < 0),
      ) ||
      ((headLimit !== null || crossLimit !== null) && heading === null)
    )
      return invalid(
        "Check directional preferences",
        "Headwind and crosswind filters need a travel direction and nonnegative limits.",
      );
    const rows = plannerData.rows
      .filter((r) => r.future && stamp(r.key) > modelNow())
      .sort((a, b) => stamp(a.key) - stamp(b.key));
    const evaluated = rows.map((r) => {
      const w = r.values[0],
        s = speed(w),
        g = hasWind(w) && Number.isFinite(w[2]) ? w[2] : null;
      const head =
          heading === null || s == null
            ? null
            : -(
                w[0] * Math.sin(heading * RAD) +
                w[1] * Math.cos(heading * RAD)
              ),
        cross =
          heading === null || s == null
            ? null
            : Math.abs(
                w[0] * Math.cos(heading * RAD) - w[1] * Math.sin(heading * RAD),
              );
      const reasons = [];
      if (s == null || g == null) reasons.push("Missing data");
      else {
        if (s > maxW) reasons.push("Wind too high");
        if (g > maxG) reasons.push("Gusts too high");
        if (headLimit !== null && head > headLimit)
          reasons.push("Headwind too high");
        if (crossLimit !== null && cross > crossLimit)
          reasons.push("Crosswind too high");
      }
      return { r, w, s, g, match: !reasons.length, head, cross, reasons };
    });
    const loaded = evaluated.filter((v) => v.s != null && v.g != null),
      matches = evaluated.filter((v) => v.match),
      windows = [];
    let run = [];
    const flush = () => {
      if (run.length >= duration) windows.push(run);
      run = [];
    };
    for (const v of evaluated) {
      if (!v.match) {
        flush();
        continue;
      }
      if (run.length && stamp(v.r.key) - stamp(run.at(-1).r.key) !== 3600000)
        flush();
      run.push(v);
    }
    flush();
    const zone = prefs.timezone === "UTC" ? "UTC" : "local time";
    if (!loaded.length && liveMeta.status?.startsWith("Forecast needs")) {
      $a("plannerForecastNotice").textContent = liveMeta.status;
      $a("plannerForecastNotice").hidden = false;
    }
    $a("plannerStatus").textContent =
      plannerData.p[0] +
      " · " +
      loaded.length +
      " available future hours · " +
      zone;
    const lead = $a("plannerLead");
    if (windows.length) {
      const first = windows[0];
      lead.dataset.state = "match";
      lead.replaceChildren(
        mk("span", "NEXT MATCHING WINDOW", "plannerKicker"),
        mk("strong", windowTime(first), "plannerLeadTitle"),
        mk(
          "p",
          first.length +
            " matching hourly estimate" +
            (first.length === 1 ? "" : "s"),
        ),
      );
      const values = mk("div", undefined, "plannerLeadValues");
      values.append(
        metric("Peak wind", value(Math.max(...first.map((v) => v.s)))),
        metric("Peak gust", value(Math.max(...first.map((v) => v.g)))),
      );
      lead.append(values, windowButton(first));
    } else if (!loaded.length)
      plannerMessage(
        "No complete forecast yet",
        "Select Get forecast to download future wind estimates. The planner will update as hours arrive.",
      );
    else if (matches.length)
      plannerMessage(
        "No window long enough",
        "Some hours match individually. Try fewer consecutive hours or adjust your preferences.",
        "warning",
      );
    else
      plannerMessage(
        "No matching hours",
        "The available forecast exceeds one or more of your limits. Check the hourly results below or adjust your preferences.",
        "warning",
      );
    $a("plannerMetrics").replaceChildren(
      metric("Matching hours", String(matches.length)),
      metric("Matching windows", String(windows.length)),
      metric(
        "Lowest available wind",
        loaded.length ? value(Math.min(...loaded.map((v) => v.s))) : "—",
      ),
    );
    $a("plannerWindowCard").hidden = windows.length < 2;
    $a("plannerWindows").replaceChildren(
      ...windows.slice(1).map((run) => {
        const box = mk("div", undefined, "windowcard");
        box.append(
          mk("strong", windowTime(run)),
          mk(
            "span",
            run.length +
              " estimates · peak wind " +
              value(Math.max(...run.map((v) => v.s))) +
              " · peak gust " +
              value(Math.max(...run.map((v) => v.g))),
          ),
          windowButton(run),
        );
        return box;
      }),
    );
    for (const th of document.querySelectorAll("th.plannerDirectional"))
      th.hidden = heading === null;
    $a("plannerTable").replaceChildren(
      ...evaluated.map((v) => {
        const tr = mk("tr", undefined, v.match ? "match" : "");
        td(tr, formatKey(v.r.key));
        td(tr, value(v.s));
        td(tr, value(v.g));
        td(tr, hasWind(v.w) ? direction(v.w) : "—");
        if (heading !== null) {
          td(
            tr,
            v.head == null
              ? "—"
              : value(Math.abs(v.head)) + (v.head < 0 ? " tail" : " head"),
          );
          td(tr, value(v.cross));
        }
        td(
          tr,
          v.match ? "Matches" : v.reasons.join(" · "),
          v.match ? "matchtext" : "missingtext",
        );
        const c = td(tr, ""),
          b = mk("button", "View");
        b.disabled = v.s == null;
        b.onclick = () => jumpHour(v.r.key, plannerData.p);
        c.append(b);
        return tr;
      }),
    );
    if (!evaluated.length) {
      const tr = mk("tr");
      const cell = td(tr, "Future forecast hours will appear here.");
      cell.colSpan = heading === null ? 6 : 8;
      $a("plannerTable").append(tr);
    }
  }

  let boardData = null,
    boardKey = "",
    boardToken = 0;
  let displayInitialized = false,
    previewTimer = 0;
  const displayIds = [
    "displayKind",
    "displayPlace",
    "displayMode",
    "displayTheme",
    "displayRegion",
    "displayZoom",
    "displayLat",
    "displayLon",
    "displayLabels",
    "displayQuality",
    "displayMotion",
    "displayMarker",
    "displayLegend",
    "displayAspect",
    "displayServer",
  ];
  function useDisplayPlace() {
    const p = chosen("displayPlace");
    if (p) {
      $a("displayLat").value = p[1].toFixed(5);
      $a("displayLon").value = p[2].toFixed(5);
      $a("displayRegion").value = "regional";
    }
  }
  function displayURL(local = false) {
    const p = chosen("displayPlace"),
      kind = $a("displayKind").value;
    const params = new URLSearchParams({
      theme: $a("displayTheme").value || prefs.theme,
      mode: $a("displayMode").value || "flow",
      units: prefs.units,
      timezone: prefs.timezone,
      cityDetail: $a("displayLabels").value,
      quality: $a("displayQuality").value,
      motion: $a("displayMotion").checked ? "1" : "0",
      legend: $a("displayLegend").checked ? "1" : "0",
    });
    if (kind === "dashboard" && p) {
      params.set("lat", p[1]);
      params.set("lon", p[2]);
      params.set("label", p[0]);
    } else if ($a("displayRegion").value === "regional") {
      const lat = $a("displayLat").valueAsNumber,
        lon = $a("displayLon").valueAsNumber;
      if (!(lat >= 24 && lat <= 50 && lon >= -125 && lon <= -66))
        throw new Error("Enter a center within the contiguous US map.");
      params.set("lat", lat);
      params.set("lon", lon);
      params.set("zoom", $a("displayZoom").value);
    }
    if (kind === "map" && p && $a("displayMarker").checked) {
      params.set("pin", "1");
      params.set("pinLat", p[1]);
      params.set("pinLon", p[2]);
      params.set("pinLabel", p[0]);
      params.set("pinIcon", markerIcon(p));
      params.set("pinColor", validMarkerColor(p[4]));
    }
    const origin = new URL(
      local ? location.origin : $a("displayServer").value.trim(),
    );
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    )
      throw new Error(
        "Enter the Windmaps server origin, including http:// and port.",
      );
    return new URL("/display/" + kind + "?" + params, origin.origin).href;
  }
  function updateDisplayURL() {
    if (presentation || page !== "display") return;
    const isMap = $a("displayKind").value === "map";
    $a("displayRegionControls").hidden = !isMap;
    $a("displayPreviewCard").hidden = !isMap;
    $a("displayBoard").hidden = isMap;
    for (const id of ["displayLat", "displayLon", "displayZoom"])
      $a(id).disabled = $a("displayRegion").value === "country";
    $a("displayZoomValue").textContent =
      Number($a("displayZoom").value).toFixed(1) + "×";
    $a("displayPreview").style.aspectRatio = $a("displayAspect").value;
    $a("displayPreview").style.maxWidth =
      $a("displayAspect").value === "3 / 4"
        ? "450px"
        : $a("displayAspect").value === "1 / 1"
          ? "600px"
          : "100%";
    try {
      $a("displayURL").value = displayURL();
      $a("displayStatus").textContent = "";
      $a("displayOpen").disabled = $a("displayCopy").disabled = false;
    } catch (e) {
      $a("displayURL").value = "";
      $a("displayStatus").textContent = e.message;
      $a("displayOpen").disabled = $a("displayCopy").disabled = true;
    }
    clearTimeout(previewTimer);
    if (isMap) {
      previewTimer = setTimeout(() => {
        if (page !== "display") return;
        try {
          const url = displayURL(true);
          if ($a("displayPreview").getAttribute("src") !== url)
            $a("displayPreview").src = url;
        } catch {
          $a("displayPreview").removeAttribute("src");
        }
      }, 250);
    } else $a("displayPreview").removeAttribute("src");
    prefs.displayConfig = Object.fromEntries(
      displayIds.map((id) => [
        id,
        $a(id).type === "checkbox" ? $a(id).checked : $a(id).value,
      ]),
    );
    keep();
  }
  function captureDisplayArea() {
    if (!bounds || presentation) return;
    $a("displayKind").value = "map";
    if (view.k <= 1.001) $a("displayRegion").value = "country";
    else {
      const [lon, lat] = unproject(view.x, view.y);
      $a("displayRegion").value = "regional";
      $a("displayLat").value = Math.max(24, Math.min(50, lat)).toFixed(5);
      $a("displayLon").value = Math.max(-125, Math.min(-66, lon)).toFixed(5);
      $a("displayZoom").value = view.k.toFixed(1);
    }
    updateDisplayURL();
  }
  $a("captureDisplayArea").onclick = captureDisplayArea;
  for (const id of displayIds) {
    $a(id).onchange = () => {
      if (id === "displayPlace") useDisplayPlace();
      updateDisplayURL();
      if ($a("displayKind").value === "dashboard") {
        boardData = null;
        boardKey = "";
        loadBoard(true);
        renderBoard();
      }
    };
  }
  $a("displayZoom").oninput = () => {
    $a("displayZoomValue").textContent = $a("displayZoom").value + "×";
  };
  $a("displayOpen").onclick = () => {
    if ($a("displayURL").value)
      window.open($a("displayURL").value, "_blank", "noopener,noreferrer");
  };
  async function loadDisplayAccess() {
    try {
      const data = await get("/api/collection");
      $a("displayOrigins").value = (
        data.display_origins ||
        data.settings?.display_origins ||
        []
      ).join("\n");
    } catch (e) {
      $a("displayAccessStatus").textContent = e.message;
    }
  }
  $a("saveDisplayOrigins").onclick = async () => {
    try {
      await post("/api/collection", {
        display_origins: $a("displayOrigins")
          .value.split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await loadDisplayAccess();
      $a("displayAccessStatus").textContent = "Trusted origins saved.";
    } catch (e) {
      $a("displayAccessStatus").textContent = e.message;
    }
  };
  $a("displayForecast").onclick = async () => {
    try {
      await post("/api/forecast");
      $a("displayStatus").textContent = "Forecast requested.";
    } catch (e) {
      $a("displayStatus").textContent = e.message;
    }
  };
  $a("displayCopy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(displayURL());
      $a("displayStatus").textContent = "Display URL copied.";
    } catch {
      $a("displayURL").select();
      $a("displayStatus").textContent =
        "Select and copy the URL from the field.";
    }
  };
  function boardTime() {
    $a("boardClock").textContent = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      ...(prefs.timezone === "UTC" ? { timeZone: "UTC" } : {}),
    });
  }
  async function loadBoard(force = false) {
    const p = chosen("displayPlace");
    if (!p) return;
    const key = placeId(p) + ":" + keysig();
    if (!force && key === boardKey) return;
    boardKey = key;
    const token = ++boardToken;
    try {
      const d = await liveSeries(p);
      if (token === boardToken) {
        boardData = { p, rows: d.rows };
        renderBoard();
      }
    } catch {
      if (token === boardToken) {
        boardKey = "";
        $a("boardForecastStatus").textContent = "Unable to load forecast.";
      }
    }
  }
  function renderBoard() {
    if (page !== "display") return;
    const p = chosen("displayPlace");
    if (!p) return;
    boardTime();
    const w = wind && sample(wind, p[2], p[1]),
      s = speed(w),
      fresh = wind && (modelNow() - new Date(wind.valid).getTime()) / 3600000;
    $a("boardLocation").textContent = p[0];
    $a("boardWind").textContent = value(s);
    $a("boardGust").textContent = value(hasWind(w) ? w[2] : null);
    $a("boardDirection").textContent = hasWind(w)
      ? "From " + direction(w)
      : "No wind data at this location";
    $a("boardModel").textContent = wind
      ? (wind.source || "NOAA HRRR") +
        (fresh > 2 ? " · STALE DATA" : " · Latest available")
      : "Waiting for model data";
    $a("boardValid").textContent = wind
      ? "Valid " + formatKey(current)
      : "No snapshot";
    const national = wind && stats(wind);
    $a("boardMetrics").replaceChildren(
      metric("National average", value(national ? national.avg : null)),
      metric("National maximum", value(national ? national.top : null)),
      metric("National peak gust", value(national ? national.gust : null)),
    );
    const rows =
      boardData && placeId(boardData.p) === placeId(p)
        ? boardData.rows
            .filter(
              (r) =>
                r.future && stamp(r.key) > modelNow() && hasWind(r.values[0]),
            )
            .slice(0, 8)
        : [];
    $a("boardForecast").replaceChildren(
      ...rows.map((r) => {
        const w = r.values[0];
        return metric(
          formatKey(r.key),
          value(speed(w)),
          "Gust " + value(w[2]) + " · " + direction(w),
        );
      }),
    );
    $a("boardForecastStatus").textContent = rows.length
      ? "Forecast estimates from stored HRRR hours."
      : "No future hours in the local cache. Enable automatic forecast collection or request a forecast.";
    const cities = CITIES.map((p) => ({
      p,
      w: wind && sample(wind, p[2], p[1]),
    }))
      .filter((v) => hasWind(v.w))
      .sort((a, b) => speed(b.w) - speed(a.w))
      .slice(0, 6);
    $a("boardCities").replaceChildren(
      ...cities.map((v) =>
        metric(
          v.p[0],
          value(speed(v.w)),
          "Gust " + value(v.w[2]) + " · " + direction(v.w),
        ),
      ),
    );
  }
  setInterval(() => {
    if (page === "display") boardTime();
  }, 15000);

  let collectionData = null,
    collectionDirty = false,
    preview = null;
  const collectFields = [
    "collectAuto",
    "collectKeep",
    "collectBackfill",
    "collectPreserve",
    "collectForecast",
    "collectAhead",
    "scheduleEnable",
    "scheduleStart",
    "scheduleEnd",
    "scheduleTime",
    "scheduleBatch",
  ];
  for (const id of collectFields)
    $a(id).onchange = $a(id).oninput = () => {
      collectionDirty = true;
    };
  function showSchedule(d) {
    const msg = d.enabled
      ? d.cursor && d.end && utcDay(stamp(d.cursor)) > d.end
        ? "Range complete."
        : "Next UTC hour: " +
          (d.cursor
            ? d.cursor.slice(0, 4) +
              "-" +
              d.cursor.slice(4, 6) +
              "-" +
              d.cursor.slice(6, 8) +
              " " +
              d.cursor.slice(8) +
              ":00"
            : "—")
      : "Schedule paused / disabled.";
    $a("scheduleProgress").textContent =
      msg +
      " · " +
      d.completed +
      " available, " +
      d.failed +
      " unavailable · " +
      (d.day === dateNow() ? d.used : 0) +
      "/" +
      d.batch +
      " processed today." +
      (d.last_error ? " Last failure: " + d.last_error : "");
  }
  function populateCollection(d) {
    collectionData = d;
    collectionDirty = false;
    $a("collectAuto").checked = d.auto_refresh;
    $a("collectKeep").value = Math.ceil(d.keep_hours / 24);
    $a("collectBackfill").value = d.backfill_hours;
    $a("collectPreserve").checked = d.preserve_expired;
    $a("collectForecast").checked = d.auto_forecast;
    $a("collectAhead").value = d.forecast_hours;
    $a("scheduleEnable").checked = d.enabled;
    $a("scheduleStart").value = d.start || dateAgo(29);
    $a("scheduleEnd").value = d.end || dateAgo(1);
    $a("scheduleTime").value = d.utc_hour;
    $a("scheduleBatch").value = d.batch;
    showSchedule(d);
    if (d.warning) $a("collectionStatus").textContent = d.warning;
  }
  async function loadCollection(force = false) {
    try {
      const d = await get("/api/collection");
      if (force || !collectionDirty) populateCollection(d);
      else {
        collectionData = d;
        showSchedule(d);
      }
    } catch {
      $a("collectionStatus").textContent =
        "Unable to load collection settings.";
    }
  }
  function collectValues() {
    const fields = {
      keep_hours: Number($a("collectKeep").value) * 24,
      backfill_hours: Number($a("collectBackfill").value),
      forecast_hours: Number($a("collectAhead").value),
      auto_refresh: $a("collectAuto").checked,
      preserve_expired: $a("collectPreserve").checked,
      auto_forecast: $a("collectForecast").checked,
      enabled: $a("scheduleEnable").checked,
      start: $a("scheduleStart").value,
      end: $a("scheduleEnd").value,
      utc_hour: Number($a("scheduleTime").value),
      batch: Number($a("scheduleBatch").value),
    };
    if (!validRange(fields.start, fields.end))
      throw Error("Select a valid UTC archive date range.");
    for (const [k, low, high] of [
      ["keep_hours", 24, 87600],
      ["backfill_hours", 0, 168],
      ["forecast_hours", 1, 18],
      ["utc_hour", 0, 23],
      ["batch", 1, 168],
    ])
      if (!Number.isInteger(fields[k]) || fields[k] < low || fields[k] > high)
        throw Error("Check the numeric settings.");
    return fields;
  }
  async function saveCollection(restart = false) {
    try {
      const d = collectValues();
      if (
        collectionData &&
        d.keep_hours < collectionData.keep_hours &&
        !d.preserve_expired &&
        !confirm(
          "Reducing retention may delete expired rolling snapshots. Continue?",
        )
      )
        return;
      if (
        restart &&
        !confirm(
          "Restart archive range from the first hour? Stored hours will be reused; failed hours will be retried.",
        )
      )
        return;
      $a("collectionSave").disabled = true;
      const updated = await post("/api/collection", { ...d, restart });
      populateCollection(updated);
      $a("collectionStatus").textContent = "Settings saved.";
    } catch (e) {
      $a("collectionStatus").textContent = e.message;
    } finally {
      $a("collectionSave").disabled = false;
    }
  }
  $a("collectionSave").onclick = () => saveCollection(false);
  $a("scheduleReset").onclick = () => saveCollection(true);
  $a("scheduleRun").onclick = async () => {
    if (collectionDirty) {
      $a("collectionStatus").textContent = "Save your changes first.";
      return;
    }
    try {
      await post("/api/collection/run");
      $a("collectionStatus").textContent =
        "Today's remaining scheduled hours are eligible now.";
      loadCollection();
    } catch (e) {
      $a("collectionStatus").textContent = e.message;
    }
  };
  function showStorage(d) {
    $a("storageInventory").replaceChildren(
      ...[
        ["Rolling", d.rolling],
        ["Archive", d.archive],
      ].map(([name, v]) => {
        const b = mk("div", undefined, "summaryrow");
        b.append(
          mk(
            "strong",
            name +
              " · " +
              v.count.toLocaleString() +
              " files · " +
              formatBytes(v.bytes),
          ),
          mk(
            "small",
            v.first
              ? formatKey(v.first) + " → " + formatKey(v.last)
              : "No snapshots",
          ),
        );
        return b;
      }),
      mk("p", "Free space: " + formatBytes(d.free_bytes)),
    );
  }
  async function loadStorage() {
    try {
      showStorage(await get("/api/storage"));
    } catch {
      $a("storageStatus").textContent = "Unable to load storage information.";
    }
  }
  $a("storageRefresh").onclick = loadStorage;
  $a("storagePrune").onclick = async () => {
    if (
      !confirm(
        "Apply the saved rolling retention now? Expired rolling files may be moved to the archive or deleted depending on the preservation setting.",
      )
    )
      return;
    try {
      showStorage(await post("/api/storage/prune"));
      $a("storageStatus").textContent = "Rolling retention applied.";
    } catch (e) {
      $a("storageStatus").textContent = e.message;
    }
  };
  $a("storageCache").onclick = async () => {
    if (
      !confirm(
        "Clear the derived point-analysis cache? Raw wind snapshots will not be removed.",
      )
    )
      return;
    try {
      await post("/api/storage/clear-point-cache");
      $a("storageStatus").textContent = "Derived cache cleared.";
    } catch (e) {
      $a("storageStatus").textContent = e.message;
    }
  };
  function clearPreview() {
    preview = null;
    $a("deleteArchive").disabled = true;
    $a("deleteResult").textContent = "";
  }
  $a("deleteStart").onchange = $a("deleteEnd").onchange = clearPreview;
  $a("deletePreview").onclick = async () => {
    clearPreview();
    const start = $a("deleteStart").value,
      end = $a("deleteEnd").value;
    if (!validRange(start, end)) {
      $a("deleteResult").textContent = "Choose valid UTC dates.";
      return;
    }
    try {
      const d = await get(
        "/api/storage/preview?" + new URLSearchParams({ start, end }),
      );
      preview = { ...d, start, end };
      $a("deleteResult").textContent =
        d.count.toLocaleString() +
        " archive files selected (" +
        formatBytes(d.bytes) +
        ").";
      $a("deleteArchive").disabled = !d.count;
    } catch {
      $a("deleteResult").textContent = "Could not preview archive deletion.";
    }
  };
  $a("deleteArchive").onclick = async () => {
    if (
      !preview ||
      !confirm(
        "Permanently delete archive files in " +
          preview.start +
          " through " +
          preview.end +
          "? Rolling copies, if any, will remain.",
      )
    )
      return;
    const p = preview;
    clearPreview();
    try {
      const r = await post("/api/storage/delete", {
        start: p.start,
        end: p.end,
        confirm: "DELETE",
        token: p.token,
      });
      $a("deleteResult").textContent =
        "Deleted " +
        r.deleted +
        " of " +
        r.matched +
        " matching archive files.";
      loadStorage();
    } catch (e) {
      $a("deleteResult").textContent = e.message;
    }
  };

  function open(which) {
    if (which === "climate") {
      fillPlaces("climatePlace");
      fillPlaces("datesPlace");
      showClimateTab(climateTab);
      resumeClimate();
    }
    if (which === "planner") {
      fillPlaces("plannerPlace", prefs.planner?.place);
      $a("plannerHome").textContent = getHome() ? "Use my home" : "Set up home";
      syncPlannerUnits();
      loadPlanner(true);
    }
    if (which === "display") {
      const config = presentation ? {} : prefs.displayConfig || {};
      fillPlaces(
        "displayPlace",
        displayExtra ? placeId(displayExtra) : config.displayPlace,
      );
      opts("displayMode", MODES, config.displayMode || prefs.mode);
      opts(
        "displayTheme",
        THEMES.map((t) => [t[0], t[3]]),
        config.displayTheme || prefs.theme,
      );
      if (!displayInitialized && !presentation) {
        useDisplayPlace();
        $a("displayServer").value = location.origin;
        for (const id of displayIds)
          if (id !== "displayPlace" && config[id] != null) {
            if ($a(id).type === "checkbox")
              $a(id).checked = config[id] === true;
            else if (typeof config[id] === "string") $a(id).value = config[id];
          }
        displayInitialized = true;
      }
      if (presentation || query.get("display") === "dashboard")
        $a("displayKind").value = "dashboard";
      else loadDisplayAccess();
      updateDisplayURL();
      follow = true;
      activeDay = "";
      filterIndex();
      followLatest();
      if ($a("displayKind").value === "dashboard") {
        loadBoard(true);
        renderBoard();
      }
    }
  }
  function setting(which) {
    if (which === "collectSettings") loadCollection(true);
    if (which === "storageSettings") loadStorage();
  }
  function syncPlannerUnits() {
    if (plannerUnits !== prefs.units) {
      const f = UNITS[prefs.units][0] / UNITS[plannerUnits][0];
      for (const id of [
        "plannerWind",
        "plannerGust",
        "plannerHeadLimit",
        "plannerCrossLimit",
      ])
        if ($a(id).value !== "")
          $a(id).value = (Number($a(id).value) * f).toFixed(1);
      plannerUnits = prefs.units;
      plannerLabels();
    }
  }
  let lastDate = dateNow();
  function refresh() {
    const today = dateNow();
    if (today !== lastDate) {
      lastDate = today;
      for (const id of [
        "climateStart",
        "climateEnd",
        "dateA",
        "dateB",
        "scheduleStart",
        "scheduleEnd",
        "deleteStart",
        "deleteEnd",
      ])
        $a(id).max = today;
    }
    if (page === "planner") {
      syncPlannerUnits();
      loadPlanner();
      renderPlanner();
    }
    if (page === "display" && $a("displayKind").value === "dashboard") {
      loadBoard();
      renderBoard();
    }
    if (page === "climate") {
      if (climateTab === "climate") renderClimate();
      else renderDates();
    }
    if (page === "settings" && !$a("collectSettings").hidden) loadCollection();
  }
  function resize() {
    if (page === "climate") {
      if (climateTab === "climate") {
        drawClimateTrend();
        drawRose();
      } else renderDates();
    }
  }
  let didInitial = false;
  function initial() {
    if (didInitial) return;
    didInitial = true;
    if (query.get("display") === "dashboard") {
      document.body.classList.add("dashboard-display");
      setPage("display");
    } else if (query.get("display") === "map") {
      document.body.classList.add("clean");
      setPage("live");
      timeline(false);
    }
  }
  function connectionLost() {
    if (page === "display")
      $a("boardModel").textContent =
        "Connection lost · showing last loaded snapshot";
    if (page === "planner")
      $a("plannerStatus").textContent =
        "Connection lost. Displayed forecast values may be outdated.";
  }
  globalThis.LWMAdvanced = {
    selectClimateTab: showClimateTab,
    open,
    setting,
    refresh,
    resize,
    initial,
    connectionLost,
    captureDisplayArea,
    leaveDisplay: () => {
      clearTimeout(previewTimer);
      $a("displayPreview").removeAttribute("src");
    },
  };
  addEventListener("resize", resize);
  if (bounds) initial();
})();
