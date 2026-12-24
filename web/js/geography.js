"use strict";
globalThis.LWMGeography = (() => {
  function simplify(points, tolerance) {
    if (points.length <= 5) return points;
    const limit = tolerance * tolerance,
      last = points.length - 1,
      keep = new Uint8Array(points.length),
      work = [[0, last]];
    keep[0] = keep[last] = 1;
    while (work.length) {
      const [i, j] = work.pop(),
        a = points[i],
        b = points[j],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = dx * dx + dy * dy;
      let best = limit,
        at = -1;
      for (let k = i + 1; k < j; k++) {
        const p = points[k],
          px = p[0] - a[0],
          py = p[1] - a[1],
          t = len ? Math.max(0, Math.min(1, (px * dx + py * dy) / len)) : 0;
        const ux = px - dx * t,
          uy = py - dy * t,
          d = ux * ux + uy * uy;
        if (d > best) {
          best = d;
          at = k;
        }
      }
      if (at >= 0) {
        keep[at] = 1;
        work.push([i, at], [at, j]);
      }
    }
    const reduced = points.filter((_, i) => keep[i]);
    return reduced.length >= 4 ? reduced : points;
  }
  class Geometry {
    constructor(rings, project) {
      this.bounds = [Infinity, Infinity, -Infinity, -Infinity];
      this.rings = rings.map((r) => {
        const points = r.map((p) => project(p[0], p[1])),
          b = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y] of points) {
          b[0] = Math.min(b[0], x);
          b[1] = Math.min(b[1], y);
          b[2] = Math.max(b[2], x);
          b[3] = Math.max(b[3], y);
        }
        this.bounds[0] = Math.min(this.bounds[0], b[0]);
        this.bounds[1] = Math.min(this.bounds[1], b[1]);
        this.bounds[2] = Math.max(this.bounds[2], b[2]);
        this.bounds[3] = Math.max(this.bounds[3], b[3]);
        return { points, b, cache: new Map() };
      });
    }
    path(toXY, scale, clip = null) {
      const path = new Path2D(),
        tolerance = 2 ** Math.floor(Math.log2(0.5 / Math.max(scale, 1)));
      for (const r of this.rings) {
        const b = r.b;
        if (
          clip &&
          (b[2] < clip[0] - tolerance ||
            b[3] < clip[1] - tolerance ||
            b[0] > clip[2] + tolerance ||
            b[1] > clip[3] + tolerance)
        )
          continue;
        if (Math.max(b[2] - b[0], b[3] - b[1]) * scale < 0.6) continue;
        if (!r.cache.has(tolerance)) {
          if (r.cache.size >= 8) r.cache.delete(r.cache.keys().next().value);
          r.cache.set(tolerance, simplify(r.points, tolerance));
        }
        const poly = r.cache.get(tolerance);
        for (let i = 0; i < poly.length; i++) {
          const p = toXY(poly[i][0], poly[i][1]);
          i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]);
        }
        path.closePath();
      }
      return path;
    }
  }
  return { Geometry };
})();
