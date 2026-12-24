"use strict";
globalThis.LWMLabels = (() => {
  const RAD = Math.PI / 180,
    CELL = 0.035;
  const norm = (name) =>
    name
      .toLowerCase()
      .split(",")[0]
      .replace(/[^\p{L}\p{N}]/gu, "");
  const miles = (a, b) => {
    const p = a[0] * RAD,
      q = b[0] * RAD,
      dx = (b[1] - a[1]) * RAD,
      dy = q - p;
    const v = Math.sin(dy / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin(dx / 2) ** 2;
    return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1, v)));
  };
  class Index {
    constructor(records, major, project) {
      this.project = project;
      this.buckets = new Map();
      this.names = new Map();
      this.rows = [];
      const keyOf = (x, y) => Math.floor(x / CELL) + ":" + Math.floor(y / CELL);
      this.keyOf = keyOf;
      const named = new Map();
      for (const r of records) {
        if (!Array.isArray(r) || r.length < 6 || !Number.isFinite(r[2]) || !Number.isFinite(r[3])) continue;
        const [raw, state, lat, lon, pop, town] = r,
          [x, y] = project(lon, lat),
          name = raw === "Boise City" && state === "ID" ? "Boise" : raw;
        const p = {
          name,
          state,
          lat,
          lon,
          pop: pop ?? 0,
          town: !!town,
          x,
          y,
          major: false,
          score: (pop ?? 0) * (town ? 0.8 : 1),
        };
        this.rows.push(p);
        const key = norm(name);
        if (!named.has(key)) named.set(key, []);
        named.get(key).push(p);
      }
      for (const [raw, lat, lon] of major) {
        const key = norm(raw),
          p = (named.get(key) || [])
            .filter((p) => miles([lat, lon], [p.lat, p.lon]) < 45)
            .sort((a, b) => miles([lat, lon], [a.lat, a.lon]) - miles([lat, lon], [b.lat, b.lon]))[0];
        if (p) {
          p.major = true;
          p.score = Math.max(p.score, 90000);
        } else {
          const [name, state = ""] = raw.split(", "),
            [x, y] = project(lon, lat);
          const entry = { name, state, lat, lon, pop: 0, town: false, x, y, major: true, score: 90000 };
          this.rows.push(entry);
        }
      }
      for (const p of this.rows) {
        const key = keyOf(p.x, p.y);
        if (!this.buckets.has(key)) this.buckets.set(key, []);
        this.buckets.get(key).push(p);
        if (p.score >= 30000 && p.state) {
          const key = norm(p.name);
          if (!this.names.has(key)) this.names.set(key, new Set());
          this.names.get(key).add(p.state);
        }
      }
      for (const bucket of this.buckets.values())
        bucket.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.state.localeCompare(b.state));
    }
    within(x0, y0, x1, y1) {
      const out = [];

      const minX = Math.max(-25, Math.floor(x0 / CELL)),
        maxX = Math.min(25, Math.floor(x1 / CELL));
      const minY = Math.max(-18, Math.floor(y0 / CELL)),
        maxY = Math.min(18, Math.floor(y1 / CELL));
      for (let j = minY; j <= maxY; j++)
        for (let i = minX; i <= maxX; i++) {
          const bucket = this.buckets.get(i + ":" + j);
          if (!bucket) continue;
          for (const p of bucket) if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) out.push(p);
        }
      return out;
    }
    nearest(lat, lon) {
      const [x, y] = this.project(lon, lat),
        near = this.within(x - 0.12, y - 0.12, x + 0.12, y + 0.12);
      let best = null,
        distance = Infinity;
      for (const p of near) {
        const d = miles([lat, lon], [p.lat, p.lon]);
        if (d < distance) {
          distance = d;
          best = p;
        }
      }
      return best ? { p: best, distance } : null;
    }
    candidates({ width, height, scale, cx, cy, zoom, detail }) {
      if (detail === "off" || !scale) return [];
      const factor = detail === "sparse" ? 0.65 : detail === "detailed" ? 1.45 : 1;
      const threshold = Math.max(0, 85000 / Math.pow(zoom * factor, 2.8) - 5);
      return this.within(
        cx - width / (2 * scale),
        cy - height / (2 * scale),
        cx + width / (2 * scale),
        cy + height / (2 * scale),
      )
        .filter((p) => p.score >= threshold)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.state.localeCompare(b.state));
    }
    displayName(p, zoom) {
      return p.state && zoom < 2.3 && (this.names.get(norm(p.name))?.size || 0) > 1
        ? p.name + ", " + p.state
        : p.name;
    }
  }
  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function arrange({
    index,
    width,
    height,
    scale,
    cx,
    cy,
    zoom,
    detail,
    saved = [],
    showNames = true,
    showSpeeds = false,
    speed,
    measure,
  }) {
    const result = [],
      occupied = [],
      padding = detail === "sparse" ? 8 : detail === "detailed" ? 3 : 7;
    const regional = Math.min(1, Math.log2(Math.max(1, zoom)) / 3);
    const budget =
      detail === "sparse"
        ? 24000 - 4500 * regional
        : detail === "detailed"
          ? 11000 - 3400 * regional
          : 17500 + 3000 * regional;
    const target = Math.max(8, Math.min(320, Math.floor((width * height) / budget)));
    let count = 0;
    const screen = (p) => [(p.x - cx) * scale + width / 2, (p.y - cy) * scale + height / 2];
    const put = (p, isSaved) => {
      const [x, y] = screen(p),
        radius = isSaved ? (p.home ? 11 : 9) : p.major || p.pop >= 100000 ? 3 : 2;
      if (x < radius + 1 || y < radius + 1 || x > width - radius - 1 || y > height - radius - 1) return;
      const font = isSaved || p.major || p.pop >= 100000 ? 14 : p.pop >= 10000 ? 13 : 12;
      let label = showNames || isSaved ? (isSaved ? p.name : index.displayName(p, zoom)) : "";
      const v = showSpeeds ? speed(p) : "";
      if (v) label += (label ? "  " : "") + v;
      if (!label && !isSaved) return;
      const maxWidth = Math.max(55, Math.min(200, width * 0.6));
      while (label.length > 2 && measure(label, font, isSaved) > maxWidth)
        label = label.endsWith("…") ? label.slice(0, -2) + "…" : label.slice(0, -1) + "…";
      const w = measure(label, font, isSaved),
        h = font + 3,
        r = radius + padding;
      const positions = [
        [x, y + radius + h + 3],
        [x, y - radius - 4],
        [x + radius + w / 2 + 6, y + h / 3],
        [x - radius - w / 2 - 6, y + h / 3],
      ];
      let chosen = null;
      for (const [tx, ty] of positions) {
        const box = [
          Math.min(x - r, tx - w / 2 - padding),
          Math.min(y - r, ty - h - padding),
          Math.max(x + r, tx + w / 2 + padding),
          Math.max(y + r, ty + padding),
        ];
        if (
          box[0] < 0 ||
          box[1] < 0 ||
          box[2] > width ||
          box[3] > height ||
          occupied.some((b) => overlaps(box, b))
        )
          continue;
        chosen = {
          p,
          x,
          y,
          radius,
          font,
          label,
          tx,
          ty,
          box,
          textBox: [tx - w / 2 - 3, ty - h - 3, tx + w / 2 + 3, ty + 3],
          saved: isSaved,
        };
        break;
      }
      if (!chosen && isSaved) {
        const box = [x - r, y - r, x + r, y + r];
        chosen = { p, x, y, radius, font, label: "", tx: x, ty: y, box, saved: true };
      }
      if (chosen) {
        occupied.push(chosen.box);
        result.push(chosen);
        if (!isSaved) count++;
      }
    };
    const favorites = saved.slice().sort((a, b) => Number(b.home) - Number(a.home));
    for (const p of favorites) put(p, true);
    if (detail !== "off" && (showNames || showSpeeds)) {
      for (const p of index.candidates({ width, height, scale, cx, cy, zoom, detail })) {
        if (count >= target) break;
        put(p, false);
      }
    }
    return result;
  }
  function hit(labels, x, y) {
    for (const item of labels) {
      if (Math.hypot(item.x - x, item.y - y) <= item.radius + 5) return item.p;
      if (
        item.label &&
        x >= item.textBox[0] &&
        x <= item.textBox[2] &&
        y >= item.textBox[1] &&
        y <= item.textBox[3]
      )
        return item.p;
    }
    return null;
  }
  return { Index, arrange, hit, miles, overlaps };
})();
