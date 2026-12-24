import datetime as dt
import hashlib
import json
import math
import os
import re
import shutil
import sqlite3
from contextlib import closing
import threading
import uuid
from pathlib import Path
from urllib.parse import urlsplit

UTC = dt.timezone.utc
START = dt.datetime(2014, 7, 30, tzinfo=UTC)
HOUR = dt.timedelta(hours=1)


def hour_now():
    return dt.datetime.now(UTC).replace(minute=0, second=0, microsecond=0)


def hour_key(value):
    return value.strftime("%Y%m%d%H")


def parse_hour(key):
    if not isinstance(key, str) or not re.fullmatch(r"\d{10}", key):
        raise ValueError("Invalid hour")
    return dt.datetime.strptime(key, "%Y%m%d%H").replace(tzinfo=UTC)


def parse_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise ValueError("Invalid date")
    return dt.datetime.strptime(value, "%Y-%m-%d").replace(tzinfo=UTC)


def date_range(first, last):
    a, b = parse_date(first), parse_date(last)
    if not START <= a <= b <= hour_now():
        raise ValueError("Choose dates from July 30, 2014 through today (UTC)")
    return a, min(b + 23 * HOUR, hour_now())


def integer(value, low, high):
    if type(value) is not int or not low <= value <= high:
        raise ValueError("Invalid settings value")
    return value


class Collection:
    def __init__(self, folder, keep, backfill, forecast):
        self.folder = Path(folder)
        self.path = self.folder / "collection.json"
        self.lock = threading.RLock()
        self.defaults = {
            "keep_hours": min(87600, max(1, keep)),
            "backfill_hours": min(168, max(0, backfill)),
            "forecast_hours": min(18, max(1, forecast)),
            "auto_forecast": False,
            "preserve_expired": False,
            "enabled": False,
            "start": "",
            "end": "",
            "utc_hour": 3,
            "batch": 6,
            "cursor": "",
            "day": "",
            "used": 0,
            "completed": 0,
            "failed": 0,
            "force_day": "",
            "generation": "",
            "last_error": "",
            "auto_refresh": True,
            "display_origins": [],
        }
        self.data = self.defaults.copy()
        self.warning = ""
        if self.path.exists():
            try:
                saved = json.loads(self.path.read_text(encoding="utf-8"))
                validated = self.validate(saved, base=self.defaults)
                for key in ("cursor", "day", "force_day", "generation", "last_error"):
                    if isinstance(saved.get(key), str):
                        validated[key] = saved[key]
                for key in ("used", "completed", "failed"):
                    if type(saved.get(key)) is int and saved[key] >= 0:
                        validated[key] = saved[key]
                if validated["cursor"]:
                    parse_hour(validated["cursor"])
                self.data = validated
            except (OSError, ValueError, TypeError, KeyError):
                self.warning = (
                    "Collection settings could not be loaded; defaults are in use."
                )

    def validate(self, values, base=None):
        if not isinstance(values, dict):
            raise ValueError("Invalid collection settings")
        result = dict(base if base is not None else self.data)
        for key, low, high in (
            ("keep_hours", 1, 87600),
            ("backfill_hours", 0, 168),
            ("forecast_hours", 1, 18),
            ("utc_hour", 0, 23),
            ("batch", 1, 168),
        ):
            if key in values:
                result[key] = integer(values[key], low, high)
        for key in ("auto_forecast", "preserve_expired", "enabled", "auto_refresh"):
            if key in values:
                if type(values[key]) is not bool:
                    raise ValueError("Invalid toggle")
                result[key] = values[key]
        for key in ("start", "end"):
            if key in values:
                if not isinstance(values[key], str):
                    raise ValueError("Invalid date")
                result[key] = values[key]
        if "display_origins" in values:
            origins = values["display_origins"]
            if not isinstance(origins, list) or len(origins) > 12:
                raise ValueError("Enter up to 12 trusted display origins")
            normalized = []
            for origin in origins:
                if not isinstance(origin, str) or len(origin) > 250:
                    raise ValueError("Invalid display origin")
                try:
                    parsed = urlsplit(origin.strip())
                    host = parsed.hostname or ""
                    port = parsed.port
                    if (
                        parsed.scheme not in ("http", "https")
                        or not re.fullmatch(
                            r"[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?", host
                        )
                        or parsed.username is not None
                        or parsed.password is not None
                        or parsed.path not in ("", "/")
                        or parsed.query
                        or parsed.fragment
                        or port == 0
                        or not re.fullmatch(
                            r"[a-zA-Z0-9.-]+(?::[0-9]+)?", parsed.netloc
                        )
                    ):
                        raise ValueError
                    entry = f"{parsed.scheme}://{host}"
                    if port is not None and port != (
                        80 if parsed.scheme == "http" else 443
                    ):
                        entry += f":{port}"
                except ValueError as exc:
                    raise ValueError(
                        "Use an exact HTTP or HTTPS origin, including its port if needed"
                    ) from exc
                if entry not in normalized:
                    normalized.append(entry)
            result["display_origins"] = normalized
        if result["enabled"] or result["start"] or result["end"]:
            date_range(result["start"], result["end"])
        return result

    def persist(self):
        stage = self.path.with_suffix(".tmp")
        stage.write_text(json.dumps(self.data, indent=2), encoding="utf-8")
        os.replace(stage, self.path)

    def snapshot(self):
        with self.lock:
            result = self.data.copy()
            result["warning"] = self.warning
            return result

    def update(self, values):
        with self.lock:
            current = self.data
            next_data = self.validate(values)
            if (current["start"], current["end"]) != (
                next_data["start"],
                next_data["end"],
            ) or values.get("restart") is True:
                next_data.update(
                    cursor=hour_key(parse_date(next_data["start"]))
                    if next_data["start"]
                    else "",
                    day="",
                    used=0,
                    completed=0,
                    failed=0,
                    generation=uuid.uuid4().hex,
                    force_day="",
                    last_error="",
                )
            if next_data["start"] and not next_data["cursor"]:
                next_data["cursor"] = hour_key(parse_date(next_data["start"]))
                next_data["generation"] = uuid.uuid4().hex
            self.data = next_data
            try:
                self.persist()
                self.warning = ""
            except OSError:
                self.data = current
                raise
            return self.snapshot()

    def run_now(self):
        with self.lock:
            if not self.data["enabled"]:
                raise ValueError("Enable a schedule first")
            self.data["force_day"] = hour_now().date().isoformat()
            self.persist()

    def scheduled(self, now=None):
        with self.lock:
            now = now or hour_now()
            d = self.data
            if not d["enabled"] or not d["cursor"]:
                return None
            today = now.date().isoformat()
            if now.hour < d["utc_hour"] and d["force_day"] != today:
                return None
            if d["day"] != today:
                d.update(day=today, used=0)
                self.persist()
            if d["used"] >= d["batch"]:
                return None
            target = parse_hour(d["cursor"])
            end = parse_date(d["end"]) + 23 * HOUR
            if target > min(end, now):
                return None
            return target, d["generation"]

    def finish(self, target, generation, success, message):
        with self.lock:
            d = self.data
            if generation != d["generation"] or d["cursor"] != hour_key(target):
                return
            d["cursor"] = hour_key(target + HOUR)
            d["used"] += 1
            d["completed" if success else "failed"] += 1
            if not success:
                d["last_error"] = message[:250]
            self.persist()


def snapshot_files(folder):
    root = Path(folder)
    for p in root.glob("wind-??????????.json.gz"):
        if (
            re.fullmatch(r"wind-\d{10}\.json\.gz", p.name)
            and p.is_file()
            and not p.is_symlink()
        ):
            yield p


def inventory(store):
    def describe(folder):
        items = []
        for p in snapshot_files(folder):
            try:
                items.append((p.name[5:15], p.stat().st_size))
            except OSError:
                continue
        keys = [p[0] for p in items]
        return {
            "count": len(items),
            "bytes": sum(p[1] for p in items),
            "first": min(keys, default=None),
            "last": max(keys, default=None),
        }

    return {
        "rolling": describe(store.folder),
        "archive": describe(store.archive_folder),
        "free_bytes": shutil.disk_usage(store.folder).free,
    }


def archive_selection(store, first, last):
    a, b = date_range(first, last)
    low, high = hour_key(a), hour_key(b)
    files = []
    for p in snapshot_files(store.archive_folder):
        if low <= p.name[5:15] <= high:
            try:
                files.append((p, p.stat().st_size))
            except OSError:
                pass
    return files


def selection_token(files):
    digest = hashlib.sha256()
    for p, size in sorted(files, key=lambda item: item[0].name):
        try:
            digest.update(f"{p.name}:{size}:{p.stat().st_mtime_ns}\n".encode())
        except OSError:
            digest.update(f"{p.name}:missing\n".encode())
    return digest.hexdigest()


def period_name(moment, grouping):
    if grouping == "month":
        return moment.strftime("%Y-%m")
    if grouping == "year":
        return str(moment.year)
    m = moment.month
    return (
        str(moment.year + (m == 12))
        + " "
        + (
            "DJF"
            if m in (12, 1, 2)
            else "MAM"
            if m <= 5
            else "JJA"
            if m <= 8
            else "SON"
        )
    )


def empty_totals():
    return {
        "expected": 0,
        "stored": 0,
        "valid": 0,
        "gust_count": 0,
        "sum": 0.0,
        "gust_sum": 0.0,
        "peak": None,
        "gust_peak": None,
        "calm": 0,
    }


def aggregate(group, u, v, g):
    if u is None or v is None:
        return
    speed = math.hypot(u, v)
    group["valid"] += 1
    group["sum"] += speed
    group["peak"] = max(group["peak"] or 0, speed)
    if speed < 0.5:
        group["calm"] += 1
    if g is not None:
        group["gust_count"] += 1
        group["gust_sum"] += g
        group["gust_peak"] = max(group["gust_peak"] or 0, g)


def summarize(group):
    group = group.copy()
    n, g = group["valid"], group["gust_count"]
    group["mean"] = group.pop("sum") / n if n else None
    group["gust_mean"] = group.pop("gust_sum") / g if g else None
    return group


class ClimateAnalysis:
    def __init__(self, store, sampler):
        self.store, self.sampler = store, sampler
        self.lock = threading.Lock()
        self.job = None
        self.cancelled = threading.Event()
        self.db = store.folder / "point-cache.sqlite3"

    def start(self, lat, lon, first, last, grouping):
        lat, lon = round(float(lat), 5), round(float(lon), 5)
        if not (
            math.isfinite(lat)
            and math.isfinite(lon)
            and 24 <= lat <= 50
            and -125 <= lon <= -66
        ):
            raise ValueError("Location outside the display grid")
        a, b = date_range(first, last)
        if grouping not in ("month", "season", "year"):
            raise ValueError("Invalid grouping")
        with self.lock:
            if self.job and self.job["state"] == "running":
                raise RuntimeError("An analysis is already running")
            ident = uuid.uuid4().hex
            self.cancelled = threading.Event()
            self.job = {
                "id": ident,
                "state": "running",
                "done": 0,
                "total": 0,
                "lat": lat,
                "lon": lon,
                "first": first,
                "last": last,
                "group": grouping,
            }
            threading.Thread(
                target=self.run, args=(lat, lon, a, b, grouping), daemon=True
            ).start()
            return ident

    def status(self):
        with self.lock:
            return self.job.copy() if self.job else {"state": "idle"}

    def cancel(self, ident):
        with self.lock:
            if self.job and self.job["id"] == ident and self.job["state"] == "running":
                self.cancelled.set()

    def run(self, lat, lon, first, last, grouping):
        try:
            key1, key2 = hour_key(first), hour_key(last)
            items = [(k, s) for k, s in self.store.listing() if key1 <= k <= key2]
            with self.lock:
                self.job["total"] = len(items)
            groups, totals = {}, empty_totals()
            rose = [[0] * 5 for _ in range(16)]
            t = first
            while t <= last:
                g = groups.setdefault(period_name(t, grouping), empty_totals())
                g["expected"] += 1
                totals["expected"] += 1
                t += HOUR
            loc = f"{lat:.5f},{lon:.5f}"
            with closing(sqlite3.connect(self.db, timeout=30)) as db, db:
                db.execute(
                    "CREATE TABLE IF NOT EXISTS samples (loc TEXT, hour TEXT, stamp INTEGER, u REAL, v REAL, g REAL, PRIMARY KEY (loc,hour))"
                )
                cached = {
                    r[0]: r[1:]
                    for r in db.execute(
                        "SELECT hour,stamp,u,v,g FROM samples WHERE loc=? AND hour BETWEEN ? AND ?",
                        (loc, key1, key2),
                    )
                }
                for i, (key, stamp) in enumerate(items):
                    if self.cancelled.is_set():
                        with self.lock:
                            self.job["state"] = "cancelled"
                        return
                    row = cached.get(key)
                    if row and row[0] == stamp:
                        u, v, gust = row[1:]
                    else:
                        try:
                            u, v, gust = self.sampler(key, stamp, lat, lon)
                        except (
                            OSError,
                            ValueError,
                            KeyError,
                            EOFError,
                            TypeError,
                            IndexError,
                        ):
                            u = v = gust = None
                        else:
                            db.execute(
                                "INSERT OR REPLACE INTO samples VALUES (?,?,?,?,?,?)",
                                (loc, key, stamp, u, v, gust),
                            )
                    g = groups[period_name(parse_hour(key), grouping)]
                    for total in (g, totals):
                        total["stored"] += 1
                        aggregate(total, u, v, gust)
                    if u is not None and v is not None:
                        speed = math.hypot(u, v)
                        if speed >= 0.5:
                            angle = math.degrees(math.atan2(-u, -v)) % 360
                            sector = int((angle + 11.25) // 22.5) % 16
                            rose[sector][sum(speed >= x for x in (2, 5, 10, 15))] += 1
                    if i % 32 == 0:
                        db.commit()
                        with self.lock:
                            self.job["done"] = i + 1
                db.commit()
            result = {
                "groups": [{"period": k, **summarize(v)} for k, v in groups.items()],
                "totals": summarize(totals),
                "rose": rose,
                "lat": lat,
                "lon": lon,
                "first": first.date().isoformat(),
                "last": last.date().isoformat(),
                "grouping": grouping,
            }
            with self.lock:
                self.job.update(state="done", done=len(items), result=result)
        except Exception:
            with self.lock:
                self.job.update(
                    state="error",
                    error="Unable to process the selected data. Check storage and try again.",
                )
