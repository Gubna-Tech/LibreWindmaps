#!/usr/bin/env python3
import argparse
import array
import base64
import datetime as dt
import gzip
import zlib
import ipaddress
import json
import math
import re
import shutil
import socket
import struct
import sys
import threading
import time
import webbrowser
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlparse
from urllib.request import Request, urlopen
from .geosearch import search as search_places, address_lookup
from .windtools import (
    Collection,
    ClimateAnalysis,
    archive_selection,
    inventory,
    selection_token,
)

from .paths import ROOT, WEB, GEOGRAPHY

VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
if not re.fullmatch(r"\d+\.\d+\.\d+", VERSION):
    raise ValueError("Invalid VERSION file")
ARCHIVE = "https://noaa-hrrr-bdp-pds.s3.amazonaws.com"
ARCHIVE_START = dt.datetime(2014, 7, 30, tzinfo=dt.timezone.utc)
MISSING = -32768

REPOSITORY = "https://github.com/Gubna-Tech/LibreWindmaps"
RELEASE_API = "https://api.github.com/repos/Gubna-Tech/LibreWindmaps/releases/latest"
NOMADS = "https://nomads.ncep.noaa.gov/cgi-bin/filter_hrrr_2d.pl"
UTC = dt.timezone.utc

WEST, SOUTH, STEP, NX, NY = -125.0, 24.0, 0.1, 591, 261


def _u(b):
    return int.from_bytes(b, "big")


def _s(b):
    n, top = _u(b), 1 << (len(b) * 8 - 1)
    return -(n - top) if n & top else n


class BitReader:
    def __init__(self, data, offset=0):
        self.data, self.pos = data, offset * 8

    def read(self, width):
        if not 0 <= width <= 32 or self.pos + width > len(self.data) * 8:
            raise ValueError("Invalid GRIB2 bit field")
        if not width:
            return 0
        start, end = self.pos, self.pos + width
        self.pos = end
        return (_u(self.data[start // 8 : (end + 7) // 8]) >> ((-end) % 8)) & (
            (1 << width) - 1
        )

    def align(self):
        self.pos = (self.pos + 7) // 8 * 8


def decode_complex(m, payload):
    s = m["representation"]
    groups = _u(s[31:35])
    count = _u(s[5:9])
    if not 0 < groups <= count <= 10000000 or s[21] != 1 or s[22] not in (0, 1, 2):
        raise ValueError("Unsupported GRIB2 complex packing")
    order = s[47] if m["packing"] == 3 else 0
    nbytes = s[48] if order else 0
    if order not in (0, 1, 2) or (
        m["packing"] == 3 and not (order and 1 <= nbytes <= 4)
    ):
        raise ValueError("Unsupported GRIB2 spatial differencing")
    first = [_s(payload[i * nbytes : (i + 1) * nbytes]) for i in range(order)]
    minimum = _s(payload[order * nbytes : (order + 1) * nbytes]) if order else 0
    reader = BitReader(payload, (order + 1) * nbytes if order else 0)
    refs = [reader.read(m["bits"]) for _ in range(groups)]
    reader.align()
    widths = [s[35] + reader.read(s[36]) for _ in range(groups)]
    reader.align()
    lengths = [_u(s[37:41]) + s[41] * reader.read(s[46]) for _ in range(groups)]
    reader.align()
    lengths[-1] = _u(s[42:46])
    if sum(lengths) != count or count != m["nx"] * m["ny"]:
        raise ValueError("GRIB2 group count does not match grid")
    out = array.array("f")
    previous = []
    missing_mode = s[22]
    factor, divisor = 2.0 ** m["e"], 10.0 ** m["d"]
    for ref, width, length in zip(refs, widths, lengths):
        if width > 32:
            raise ValueError("Invalid GRIB2 group width")
        for _ in range(length):
            packed = reader.read(width)
            reserved = (1 << width) - 1 if width else (1 << m["bits"]) - 1
            code = packed if width else ref
            if (
                missing_mode
                and (width or m["bits"])
                and code >= reserved - (missing_mode - 1)
            ):
                out.append(float("nan"))
                continue
            x = ref + packed
            if order:
                if len(previous) < order:
                    x = first[len(previous)]
                elif order == 1:
                    x += minimum + previous[-1]
                else:
                    x += minimum + 2 * previous[-1] - previous[-2]
                previous.append(x)
                if len(previous) > order:
                    previous.pop(0)
            out.append((m["r"] + x * factor) / divisor)
    return out


def read_grib(blob):
    try:
        return parse_grib(blob)
    except (
        KeyError,
        IndexError,
        OverflowError,
        ZeroDivisionError,
        struct.error,
    ) as exc:
        raise ValueError("Incomplete or invalid GRIB2 field") from exc


def parse_grib(blob):
    fields, pos = {}, 0
    while pos + 16 <= len(blob):
        if blob[pos : pos + 4] != b"GRIB" or blob[pos + 7] != 2:
            raise ValueError("not a GRIB2 file")
        end = pos + _u(blob[pos + 8 : pos + 16])
        if end < pos + 20 or end > len(blob) or blob[end - 4 : end] != b"7777":
            raise ValueError("truncated GRIB2 file")
        p, m = pos + 16, {}
        while p < end - 4:
            length, number = _u(blob[p : p + 4]), blob[p + 4]
            if length < 5 or p + length > end - 4:
                raise ValueError("bad GRIB2 section")
            s = blob[p : p + length]
            if number == 1:
                m["ref"] = dt.datetime(_u(s[12:14]), s[14], s[15], s[16], tzinfo=UTC)
            elif number == 3:
                if _u(s[12:14]) != 30 or s[64] != 64:
                    raise ValueError(
                        "expected a Lambert grid scanning west-east, south-north"
                    )
                m.update(
                    nx=_u(s[30:34]),
                    ny=_u(s[34:38]),
                    lat1=_s(s[38:42]) / 1e6,
                    lon1=_s(s[42:46]) / 1e6,
                    grid_relative=bool(s[46] & 8),
                    lov=_s(s[51:55]) / 1e6,
                    dx=_u(s[55:59]) / 1e3,
                    dy=_u(s[59:63]) / 1e3,
                    latin1=_s(s[65:69]) / 1e6,
                    latin2=_s(s[69:73]) / 1e6,
                )
            elif number == 4:
                if s[17] != 1:
                    raise ValueError("Expected hourly GRIB2 forecast units")
                m.update(
                    category=s[9],
                    param=s[10],
                    hour=_u(s[18:22]),
                    surface=s[22],
                    level=_u(s[24:28]),
                )
            elif number == 5:
                packing = _u(s[9:11])
                if packing not in (0, 2, 3):
                    raise ValueError("Unsupported GRIB2 packing %d" % packing)
                m.update(
                    r=struct.unpack(">f", s[11:15])[0],
                    e=_s(s[15:17]),
                    d=_s(s[17:19]),
                    bits=s[19],
                    packing=packing,
                    representation=s,
                )
            elif number == 6 and s[5] != 255:
                raise ValueError("unexpected GRIB2 bitmap")
            elif number == 7:
                if not 0 < m["nx"] * m["ny"] <= 10000000 or m["bits"] > 32:
                    raise ValueError("Invalid GRIB2 field dimensions")
                if m["packing"]:
                    m["decoded"] = decode_complex(m, s[5:])
                else:
                    if m["bits"] > 25 or len(s[5:]) * 8 < m["nx"] * m["ny"] * m["bits"]:
                        raise ValueError("Invalid GRIB2 simple packing")
                    m["data"] = s[5:] + b"\0\0\0\0"
            p += length
        if not ("data" in m or "decoded" in m):
            raise ValueError("Missing GRIB2 payload")
        if m.get("category") == 2 and m.get("surface") == 103 and m.get("level") == 10:
            if m["param"] in (2, 3):
                fields["u" if m["param"] == 2 else "v"] = m
        elif m.get("category") == 2 and m.get("surface") == 1 and m.get("param") == 22:
            fields["g"] = m
        pos = end
    if pos != len(blob):
        raise ValueError("Unexpected trailing bytes in GRIB2 response")
    if not {"u", "v"} <= set(fields):
        raise ValueError("10 m wind fields missing from download")
    u, v, g = fields["u"], fields["v"], fields.get("g")
    geometry = (
        "nx",
        "ny",
        "lat1",
        "lon1",
        "lov",
        "dx",
        "dy",
        "latin1",
        "latin2",
        "ref",
        "hour",
        "grid_relative",
    )
    for field in (v, g):
        if field and any(
            field[key] != u[key]
            for key in geometry
            if key != "grid_relative" or field is v
        ):
            raise ValueError("Wind fields have inconsistent grid or valid time")
    return u, v, g


def value(m, index):
    if "decoded" in m:
        return m["decoded"][index]
    bits = m["bits"]
    packed = 0
    if bits:
        start = index * bits
        byte = start >> 3
        word = int.from_bytes(m["data"][byte : byte + 4], "big")
        packed = (word >> (32 - (start & 7) - bits)) & ((1 << bits) - 1)
    return (m["r"] + packed * 2.0 ** m["e"]) / 10.0 ** m["d"]


def regrid(u, v, g=None):
    radius = 6371229.0
    p1, p2 = math.radians(u["latin1"]), math.radians(u["latin2"])
    t = lambda p: math.tan(math.pi / 4 + p / 2)
    if abs(p1 - p2) < 1e-9:
        n = math.sin(p1)
    else:
        n = math.log(math.cos(p1) / math.cos(p2)) / math.log(t(p2) / t(p1))
    f = math.cos(p1) * t(p1) ** n / n
    lov = u["lov"]

    def project(lat, lon):
        rho = radius * f / t(math.radians(lat)) ** n
        angle = n * math.radians((lon - lov + 180) % 360 - 180)
        return rho * math.sin(angle), -rho * math.cos(angle), angle

    x0, y0, _ = project(u["lat1"], u["lon1"])
    nx, ny = u["nx"], u["ny"]
    out_u = array.array("h", [MISSING]) * (NX * NY)
    out_v = array.array("h", [MISSING]) * (NX * NY)
    out_g = array.array("h", [MISSING]) * (NX * NY) if g else None
    for row in range(NY):
        lat = SOUTH + row * STEP
        for col in range(NX):
            x, y, angle = project(lat, WEST + col * STEP)
            gi, gj = (x - x0) / u["dx"], (y - y0) / u["dy"]
            if not (0 <= gi <= nx - 1 and 0 <= gj <= ny - 1):
                continue
            i, j = min(int(gi), nx - 2), min(int(gj), ny - 2)
            a, b = gi - i, gj - j
            k = j * nx + i
            corners = (
                (k, (1 - a) * (1 - b)),
                (k + 1, a * (1 - b)),
                (k + nx, (1 - a) * b),
                (k + nx + 1, a * b),
            )
            gu = sum(value(u, c) * w for c, w in corners)
            gv = sum(value(v, c) * w for c, w in corners)
            if not (math.isfinite(gu) and math.isfinite(gv)):
                continue
            if u["grid_relative"]:
                c, s = math.cos(angle), math.sin(angle)
                gu, gv = c * gu + s * gv, -s * gu + c * gv
            at = row * NX + col
            out_u[at] = max(-32767, min(32767, round(gu * 100)))
            out_v[at] = max(-32767, min(32767, round(gv * 100)))
            if g:
                gust = sum(value(g, c) * w for c, w in corners)
                out_g[at] = (
                    max(0, min(32767, round(gust * 100)))
                    if math.isfinite(gust)
                    else MISSING
                )
    return out_u, out_v, out_g


def pack(values):
    if sys.byteorder == "big":
        values.byteswap()
    return base64.b64encode(values.tobytes()).decode()


def unpack(text):
    values = array.array("h", base64.b64decode(text))
    if sys.byteorder == "big":
        values.byteswap()
    return values


def this_hour():
    now = dt.datetime.now(UTC)
    return now.replace(minute=0, second=0, microsecond=0)


def key_of(moment):
    return moment.strftime("%Y%m%d%H")


def archive_url(run, hour=0):
    return ARCHIVE + "/hrrr.%s/conus/hrrr.t%02dz.wrfsfcf%02d.grib2" % (
        run.strftime("%Y%m%d"),
        run.hour,
        hour,
    )


def archive_ranges(index):
    rows = []
    for line in index.splitlines():
        cols = line.split(":")
        if len(cols) < 6:
            continue
        try:
            offset = int(cols[1])
        except ValueError:
            continue
        if offset < 0 or (rows and offset < rows[-1][0]):
            raise ValueError("Invalid archive index offsets")
        rows.append((offset, cols[3], cols[4]))
    want = {
        ("UGRD", "10 m above ground"),
        ("VGRD", "10 m above ground"),
        ("GUST", "surface"),
    }
    ranges = {}
    for i, (start, var, level) in enumerate(rows):
        if (var, level) not in want or (var, level) in ranges:
            continue
        end = next((r[0] - 1 for r in rows[i + 1 :] if r[0] > start), None)
        if end is None or not 16 <= end - start + 1 <= 16 * 1024 * 1024:
            raise ValueError("Unsupported archive field length")
        ranges[(var, level)] = (start, end)
    if (
        not {("UGRD", "10 m above ground"), ("VGRD", "10 m above ground")}
        <= ranges.keys()
    ):
        raise ValueError("Archive index is missing 10 m wind")
    return list(ranges.values())


def download_archive(run, hour=0):
    url = archive_url(run, hour)
    headers = {"User-Agent": "LibreWindmaps/" + VERSION, "Accept-Encoding": "identity"}
    with urlopen(Request(url + ".idx", headers=headers), timeout=25) as response:
        raw = response.read(1024 * 1024 + 1)
    if len(raw) > 1024 * 1024:
        raise ValueError("Archive index too large")
    chunks = []
    for start, end in archive_ranges(raw.decode("ascii")):
        request = Request(
            url, headers={**headers, "Range": "bytes=%d-%d" % (start, end)}
        )
        with urlopen(request, timeout=45) as response:
            expected = "bytes %d-%d/" % (start, end)
            if response.status != 206 or not response.headers.get(
                "Content-Range", ""
            ).startswith(expected):
                raise ValueError(
                    "Archive server did not return the requested byte range"
                )
            chunk = response.read(end - start + 2)
        if len(chunk) != end - start + 1:
            raise ValueError("Archive field download incomplete")
        chunks.append(chunk)
    return b"".join(chunks)


class Store:
    def __init__(self, folder, keep_hours, backfill=0, forecast=12):
        self.folder, self.keep = Path(folder), keep_hours
        self.folder.mkdir(parents=True, exist_ok=True)
        self.archive_folder = self.folder / "archive"
        self.archive_folder.mkdir(exist_ok=True)
        self.history_lock = threading.Lock()
        self.history_active = None
        self.history_key = None
        self.history_jobs = []
        self.history_mode = "hour"
        self.history_total = self.history_done = self.history_errors = 0
        self.history_cancelled = False
        self.status = "Starting"
        self.live_status = "Waiting for first check"
        self.last_check = self.last_success = self.next_check = self.live_target = None
        self.wake = threading.Event()
        self.backfill_hours = min(backfill, keep_hours)
        self.forecast_hours = forecast
        self.want_forecast = False
        self.want_refresh = False
        self.history_target = None
        self.history_status = ""
        self.data_lock = threading.RLock()
        self.index_lock = threading.RLock()
        self.index_cache = {}
        self.collection = Collection(self.folder, keep_hours, backfill, forecast)
        self.apply_collection()

    def apply_collection(self):
        d = self.collection.snapshot()
        self.keep = d["keep_hours"]
        self.backfill_hours = min(self.keep - 1, d["backfill_hours"])
        self.forecast_hours = d["forecast_hours"]

    def invalidate_index(self):
        with self.index_lock:
            self.index_cache.clear()

    def prune(self):
        cutoff = key_of(this_hour() - dt.timedelta(hours=self.keep - 1))
        preserve = self.collection.snapshot()["preserve_expired"]
        with self.data_lock:
            for old in self.folder.glob("wind-??????????.json.gz"):
                if (
                    not re.fullmatch(r"wind-\d{10}\.json\.gz", old.name)
                    or old.name[5:15] >= cutoff
                ):
                    continue
                try:
                    dest = self.archive_folder / old.name
                    if preserve:
                        self.read_doc(old)
                        if dest.exists():
                            try:
                                self.read_doc(dest)
                            except (OSError, ValueError, EOFError):
                                old.replace(dest)
                            else:
                                old.unlink()
                        else:
                            old.replace(dest)
                    else:
                        old.unlink()
                except (OSError, ValueError, EOFError):
                    continue

        self.invalidate_index()

    def archive_hour(self, target):
        key = key_of(target)
        with self.data_lock:
            dest = self.archive_folder / ("wind-%s.json.gz" % key)
            rolling = self.folder / dest.name
            if dest.is_file():
                try:
                    self.read_doc(dest)
                    return
                except (OSError, ValueError, EOFError):
                    pass
            if rolling.is_file() and self.existing(key, live_only=True):
                temp = dest.with_suffix(".copy.tmp")
                shutil.copy2(rolling, temp)
                temp.replace(dest)
                self.invalidate_index()
                return
        self.save(download_archive(target), target, archived=True)

    def path(self, key):
        if not re.fullmatch(r"[0-9]{10}", key):
            raise ValueError("Invalid snapshot key")
        p = self.folder / ("wind-%s.json.gz" % key)
        return p if p.is_file() else self.archive_folder / p.name

    def keys(self):
        return sorted(
            {
                p.name[5:15]
                for folder in (self.folder, self.archive_folder)
                for p in folder.glob("wind-??????????.json.gz")
                if re.fullmatch(r"wind-[0-9]{10}\.json\.gz", p.name)
            }
        )

    def archive_count(self):
        return sum(1 for _ in self.archive_folder.glob("wind-??????????.json.gz"))

    def queue_history(self, target):
        if target < ARCHIVE_START or target > this_hour():
            raise ValueError("Date outside HRRR archive")
        with self.history_lock:
            if self.history_target or self.history_active or self.history_jobs:
                return False
            self.history_mode = "hour"
            self.history_cancelled = False
            self.history_target = target
            self.history_key = key_of(target)
            self.history_status = "Queued archive hour"
        self.wake.set()
        return True

    def queue_day(self, day):
        start = dt.datetime.strptime(day, "%Y-%m-%d").replace(tzinfo=UTC)
        if start.date() < ARCHIVE_START.date() or start.date() > this_hour().date():
            raise ValueError("Date outside HRRR archive")
        jobs = [
            start + dt.timedelta(hours=h)
            for h in range(24)
            if ARCHIVE_START <= start + dt.timedelta(hours=h) <= this_hour()
            and not self.existing(key_of(start + dt.timedelta(hours=h)))
        ]
        with self.history_lock:
            if self.history_target or self.history_active or self.history_jobs:
                return False
            self.history_mode = "day"
            self.history_jobs = jobs
            self.history_key = None
            self.history_total, self.history_done, self.history_errors = len(jobs), 0, 0
            self.history_cancelled = False
            self.history_status = (
                "Queued %d missing hours" % len(jobs)
                if jobs
                else "All available day hours are already stored"
            )
        return True

    def cancel_archive(self):
        with self.history_lock:
            if not (self.history_target or self.history_active or self.history_jobs):
                return
            self.history_cancelled = True
            if self.history_mode == "schedule":
                try:
                    self.collection.update({"enabled": False})
                except OSError:
                    self.history_status = "Could not pause schedule"
                    return
            self.history_target = None
            self.history_jobs.clear()
            self.history_status = (
                "Finishing current hour…"
                if self.history_active
                else "Archive request canceled"
            )

    def listing(self, live_only=False):
        with self.index_lock:
            cached = self.index_cache.get(live_only)
            if cached and time.monotonic() - cached[0] < 4:
                return cached[1]
            out = []
            keys = (
                sorted(
                    p.name[5:15]
                    for p in self.folder.glob("wind-??????????.json.gz")
                    if re.fullmatch(r"wind-[0-9]{10}\.json\.gz", p.name)
                )
                if live_only
                else self.keys()
            )
            for key in keys:
                try:
                    out.append([key, self.path(key).stat().st_mtime_ns // 1000000])
                except OSError:
                    pass
            self.index_cache[live_only] = (time.monotonic(), out)
            return out

    def load(self, key):
        path = self.path(key)
        try:
            return self.read_doc(path)
        except (OSError, ValueError, EOFError):
            archived = self.archive_folder / path.name
            if archived == path or not archived.is_file():
                raise
            return self.read_doc(archived)

    def read_doc(self, path):
        try:
            with gzip.open(path, "rb") as fh:
                raw = fh.read(2_000_001)
            if len(raw) > 2_000_000:
                raise ValueError("Oversized snapshot")
            doc = json.loads(raw)
        except (zlib.error, RecursionError) as exc:
            raise ValueError("Corrupt wind snapshot") from exc
        if not isinstance(doc, dict) or doc.get("nx") != NX or doc.get("ny") != NY:
            raise ValueError("Invalid snapshot grid")
        if any(not isinstance(doc.get(k), str) for k in ("u", "v", "run", "valid")):
            raise ValueError("Invalid snapshot fields")
        if (doc.get("west"), doc.get("south"), doc.get("step")) != (WEST, SOUTH, STEP):
            raise ValueError("Invalid snapshot coordinates")
        for k in ("u", "v", "g"):
            if k == "g" and k not in doc:
                continue
            if (
                not isinstance(doc[k], str)
                or len(base64.b64decode(doc[k], validate=True)) != NX * NY * 2
            ):
                raise ValueError("Invalid snapshot values")
        run, valid = (dt.datetime.fromisoformat(doc[k]) for k in ("run", "valid"))
        lead = doc.get("forecastHour")
        if (
            run.tzinfo is None
            or valid.tzinfo is None
            or type(lead) is not int
            or not 0 <= lead <= 48
            or run + dt.timedelta(hours=lead) != valid
            or key_of(valid.astimezone(UTC)) != path.name[5:15]
            or valid.minute
            or valid.second
            or valid.microsecond
            or valid.utcoffset() != dt.timedelta(0)
        ):
            raise ValueError("Snapshot valid time does not match its model hour")
        return doc

    def existing(self, key, live_only=False):
        try:
            if live_only and not (self.folder / ("wind-%s.json.gz" % key)).is_file():
                return None
            doc = self.read_doc(self.path(key)) if live_only else self.load(key)
            return dt.datetime.fromisoformat(doc["run"]), "g" in doc
        except (OSError, ValueError, KeyError, EOFError):
            return None

    def save(self, blob, target=None, archived=False, source=None):
        u, v, g = read_grib(blob)
        valid = u["ref"] + dt.timedelta(hours=u["hour"])
        if target is not None and valid != target:
            raise ValueError("Model valid time does not match requested hour")
        out_u, out_v, out_g = regrid(u, v, g)
        doc = {
            "run": u["ref"].isoformat(),
            "valid": valid.isoformat(),
            "forecastHour": u["hour"],
            "west": WEST,
            "south": SOUTH,
            "step": STEP,
            "nx": NX,
            "ny": NY,
            "u": pack(out_u),
            "v": pack(out_v),
            "source": source or ("NOAA HRRR archive" if archived else "NOAA NOMADS"),
        }
        if out_g is not None:
            doc["g"] = pack(out_g)
        key = key_of(valid)
        folder = self.archive_folder if archived else self.folder
        final = folder / ("wind-%s.json.gz" % key)
        temp = folder / (key + ".tmp")
        with self.data_lock:
            with gzip.open(temp, "wt", encoding="utf-8") as fh:
                json.dump(doc, fh)
            for attempt in range(5):
                try:
                    temp.replace(final)
                    break
                except PermissionError:
                    if attempt == 4:
                        raise
                    time.sleep(0.2)
            if not archived:
                self.prune()
        self.invalidate_index()
        return key

    def download(self, run, hour):
        query = urlencode(
            {
                "dir": "/hrrr.%s/conus" % run.strftime("%Y%m%d"),
                "file": "hrrr.t%02dz.wrfsfcf%02d.grib2" % (run.hour, hour),
                "var_UGRD": "on",
                "var_VGRD": "on",
                "var_GUST": "on",
                "lev_10_m_above_ground": "on",
                "lev_surface": "on",
            }
        )
        request = Request(
            NOMADS + "?" + query, headers={"User-Agent": "LibreWindmaps/" + VERSION}
        )
        with urlopen(request, timeout=35) as response:
            blob = response.read(64 * 1024 * 1024 + 1)
        if len(blob) > 64 * 1024 * 1024:
            raise ValueError("NOMADS download too large")
        return blob

    def fetch_run(self, run, hour, target):
        try:
            return self.save(self.download(run, hour), target)
        except (OSError, ValueError):
            return self.save(
                download_archive(run, hour), target, source="NOAA HRRR Open Data"
            )

    def fetch_hour(self, target, ages):
        have = self.existing(key_of(target), live_only=True)
        error = "no run published yet"
        for age in ages:
            run = target - dt.timedelta(hours=age)
            if have and have[1] and run <= have[0]:
                return True
            try:
                self.fetch_run(run, age, target)
                return True
            except HTTPError as exc:
                error = str(exc)
                time.sleep(1)
            except URLError as exc:
                raise OSError("NOAA data services unavailable") from exc
            except Exception as exc:
                error = str(exc)
                time.sleep(1)
        if have:
            return True
        raise OSError(error)

    def update(self):
        now = this_hour()
        self.last_check = dt.datetime.now(UTC).isoformat()
        self.live_target = key_of(now)
        self.status = self.live_status = "Checking current model hour"
        try:
            self.fetch_hour(now, range(0, 6))
            self.last_success = dt.datetime.now(UTC).isoformat()
            self.status = self.live_status = "Current model hour available"
            return True
        except Exception as exc:
            self.live_status = "Current hour unavailable; retrying"
            print("Live update:", exc)

            if not any(
                self.existing(key_of(now - dt.timedelta(hours=h)), live_only=True)
                for h in range(1, 4)
            ):
                try:
                    self.fetch_hour(now - dt.timedelta(hours=1), (0, 1, 2, 3))
                    self.last_success = dt.datetime.now(UTC).isoformat()
                except Exception:
                    pass
            self.status = self.live_status
            return False

    def backfill(self):
        now = this_hour()
        for back in range(1, self.backfill_hours + 1):
            target = now - dt.timedelta(hours=back)
            have = self.existing(key_of(target), live_only=True)
            if have and have[1] and have[0] >= target - dt.timedelta(hours=1):
                continue
            self.status = "Loading past hours (%d of %d)" % (back, self.backfill_hours)
            try:
                self.fetch_hour(target, (0, 1, 2))
            except Exception as exc:
                print("Could not load %s: %s" % (key_of(target), exc))
            time.sleep(2)
            if self.want_refresh or this_hour() != now:
                break
            if self.want_forecast:
                self.forecast()
        self.status = self.live_status

    def forecast(self):
        now = this_hour()
        have = self.existing(key_of(now), live_only=True)
        self.want_forecast = False
        if not have and self.collection.snapshot()["auto_refresh"]:
            self.update()
            have = self.existing(key_of(now), live_only=True)
        if not have:
            self.status = (
                "Forecast needs current data first. Select Refresh and try again."
            )
            return
        run, loaded = have[0], 0
        age = int((now - run).total_seconds() // 3600)
        for ahead in range(1, self.forecast_hours + 1):
            if self.want_refresh or this_hour() != now:
                self.want_forecast = True
                return
            hour = age + ahead
            if hour > 18:
                break
            self.status = "Loading forecast (%d of %d)" % (ahead, self.forecast_hours)
            stored = self.existing(
                key_of(now + dt.timedelta(hours=ahead)), live_only=True
            )
            if not (stored and stored[1] and stored[0] >= run):
                try:
                    self.fetch_run(run, hour, now + dt.timedelta(hours=ahead))
                except Exception as exc:
                    print("Forecast hour %d failed: %s" % (hour, exc))
                    continue
                time.sleep(2)
            loaded += 1
        self.status = self.live_status if loaded else "Forecast download failed"

    def run_archive(self):
        while True:
            scheduled = None
            with self.history_lock:
                target = self.history_target
                if target:
                    self.history_target = None
                elif self.history_jobs:
                    target = self.history_jobs.pop(0)
                else:
                    try:
                        scheduled = self.collection.scheduled()
                        if scheduled:
                            target = scheduled[0]
                            self.history_mode = "schedule"
                            self.history_cancelled = False
                    except (OSError, ValueError):
                        self.history_status = "Unable to read archive schedule"
                batch = self.history_mode == "day"
                if target:
                    self.history_active = target
                    self.history_key = key_of(target)
            if not target:
                time.sleep(1)
                continue
            key = key_of(target)
            ok, message = False, ""
            try:
                self.history_status = (
                    "Scheduled archive · " + key
                    if scheduled
                    else "Fetching day · %d/%d · %s"
                    % (
                        self.history_done + self.history_errors + 1,
                        self.history_total,
                        key,
                    )
                    if batch
                    else "Downloading NOAA HRRR archive · " + key
                )
                self.archive_hour(target)
                ok, message = True, "Requested archive hour available"
            except HTTPError as exc:
                message = (
                    "Archive hour not found"
                    if exc.code == 404
                    else "Archive server unavailable"
                )
            except Exception as exc:
                message = "Archive request failed: " + str(exc)
            finally:
                if scheduled:
                    try:
                        self.collection.finish(target, scheduled[1], ok, message)
                    except OSError:
                        message = "Could not persist schedule progress"
                with self.history_lock:
                    self.history_active = None
                    if batch:
                        if ok:
                            self.history_done += 1
                        else:
                            self.history_errors += 1
                        summary = "%d available, %d unavailable" % (
                            self.history_done,
                            self.history_errors,
                        )
                        if self.history_cancelled:
                            self.history_status = "Day request canceled · " + summary
                        elif not self.history_jobs:
                            self.history_status = "Day request complete · " + summary
                        else:
                            self.history_status = "Day request · " + summary
                    else:
                        self.history_status = message
                time.sleep(1 if batch or scheduled else 0.25)

    def run_forever(self, minutes):
        next_check = 0
        last_forecast = None
        checked_hour = None
        while True:
            try:
                config = self.collection.snapshot()
                if self.want_refresh or (
                    config["auto_refresh"]
                    and (time.monotonic() >= next_check or checked_hour != this_hour())
                ):
                    self.want_refresh = False
                    checked_hour = this_hour()
                    ok = self.update()
                    delay = minutes * 60 if ok else min(minutes * 60, 90)
                    next_check = time.monotonic() + delay
                    self.next_check = (
                        (dt.datetime.now(UTC) + dt.timedelta(seconds=delay)).isoformat()
                        if config["auto_refresh"]
                        else None
                    )
                    if ok:
                        self.backfill()
                        if config["auto_forecast"] and last_forecast != this_hour():
                            self.want_forecast = True
                if (
                    self.want_forecast
                    and not self.want_refresh
                    and (not config["auto_refresh"] or checked_hour == this_hour())
                ):
                    self.forecast()
                    if not self.want_forecast:
                        last_forecast = this_hour()
            except Exception as exc:
                self.status = "Update failed: %s" % exc
                print(self.status)
            if not (self.want_refresh or self.want_forecast):
                self.wake.wait(
                    min(60, max(1, next_check - time.monotonic()))
                    if config["auto_refresh"]
                    else 60
                )
            self.wake.clear()


PAGE = (WEB / "index.html").read_text(encoding="utf-8").replace("{{VERSION}}", VERSION)
STATIC = {
    "/geography.js": ("js/geography.js", "text/javascript; charset=utf-8"),
    "/labels.js": ("js/labels.js", "text/javascript; charset=utf-8"),
    "/app.js": ("js/app.js", "text/javascript; charset=utf-8"),
    "/advanced.js": ("js/advanced.js", "text/javascript; charset=utf-8"),
    "/styles.css": ("css/styles.css", "text/css; charset=utf-8"),
    "/logo.png": ("images/logo.png", "image/png"),
    "/barbs.png": ("images/barbs.png", "image/png"),
}


def release_info():
    request = Request(
        RELEASE_API,
        headers={
            "User-Agent": "LibreWindmaps/" + VERSION,
            "Accept": "application/vnd.github+json",
        },
    )
    try:
        with urlopen(request, timeout=15) as response:
            release = json.loads(response.read(1024 * 1024))
        if not isinstance(release, dict) or not isinstance(
            release.get("tag_name"), str
        ):
            raise ValueError("Invalid release metadata")
        tag = release["tag_name"].lstrip("v")

        def version_tuple(value):
            parts = value.split(".")
            if len(parts) != 3 or not all(p.isdigit() for p in parts):
                raise ValueError("Not a stable semantic version")
            return tuple(map(int, parts))

        available = version_tuple(tag) > version_tuple(VERSION)
        info = {
            "current": VERSION,
            "latest": tag,
            "available": available,
            "url": REPOSITORY + "/releases/tag/" + release["tag_name"],
        }
        expected = "LibreWindmaps-v" + tag + ".zip"
        if available and any(
            a.get("name") == expected
            for a in release.get("assets", [])
            if isinstance(a, dict)
        ):
            info["download"] = (
                REPOSITORY
                + "/releases/download/"
                + release["tag_name"]
                + "/"
                + expected
            )
        return info
    except HTTPError as exc:
        return {
            "current": VERSION,
            "error": "No published release found"
            if exc.code == 404
            else "Release check unavailable",
        }
    except (OSError, ValueError, KeyError, TypeError):
        return {"current": VERSION, "error": "Release check unavailable"}


def make_handler(store):
    outlines = gzip.decompress((GEOGRAPHY / "outlines.json.gz").read_bytes())
    city_labels = gzip.decompress((GEOGRAPHY / "citylabels.json.gz").read_bytes())

    @lru_cache(maxsize=24)
    def arrays(key, stamp):
        doc = store.load(key)
        return (
            unpack(doc["u"]),
            unpack(doc["v"]),
            unpack(doc["g"]) if "g" in doc else None,
            doc["forecastHour"],
        )

    def point(lat, lon, day=None):
        x, y = (lon - WEST) / STEP, (lat - SOUTH) / STEP
        if not (-1e-6 <= x <= NX - 1 + 1e-6 and -1e-6 <= y <= NY - 1 + 1e-6):
            return []
        i, j = min(NX - 2, max(0, int(x))), min(NY - 2, max(0, int(y)))
        a, b = min(1, max(0, x - i)), min(1, max(0, y - j))
        at = j * NX + i
        corners = (at, at + 1, at + NX, at + NX + 1)
        weights = ((1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b)

        def mix(values):
            if values is None or any(values[q] == MISSING for q in corners):
                return None
            return sum(values[q] * w for q, w in zip(corners, weights)) / 100

        series = []
        for key, stamp in store.listing():
            if day and not key.startswith(day):
                continue
            try:
                u, v, g, hour = arrays(key, stamp)
                if (
                    len(u) != NX * NY
                    or len(v) != NX * NY
                    or g is not None
                    and len(g) != NX * NY
                ):
                    continue
                eu, nv = mix(u), mix(v)
                if eu is not None and nv is not None:
                    series.append([key, eu, nv, mix(g), hour])
            except (OSError, ValueError, KeyError, EOFError, TypeError, IndexError):
                continue
        return series

    def multi_series(places, scope, day):
        if not isinstance(places, list) or not 1 <= len(places) <= 3:
            raise ValueError("Choose one to three places")
        locations = []
        for place in places:
            if not isinstance(place, list) or len(place) != 2:
                raise ValueError("Invalid place")
            lat, lon = map(float, place)
            x, y = (lon - WEST) / STEP, (lat - SOUTH) / STEP
            if not (
                math.isfinite(x)
                and math.isfinite(y)
                and -1e-6 <= x <= NX - 1 + 1e-6
                and -1e-6 <= y <= NY - 1 + 1e-6
            ):
                raise ValueError("Coordinates outside grid")
            i, j = min(NX - 2, max(0, int(x))), min(NY - 2, max(0, int(y)))
            a, b = min(1, max(0, x - i)), min(1, max(0, y - j))
            at = j * NX + i
            locations.append(
                (
                    (at, at + 1, at + NX, at + NX + 1),
                    ((1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b),
                )
            )

        def mix(values, corners, weights):
            if values is None or any(values[q] == MISSING for q in corners):
                return None
            return sum(values[q] * w for q, w in zip(corners, weights)) / 100

        now = this_hour()
        if scope == "day":
            start = dt.datetime.strptime(day, "%Y-%m-%d").replace(tzinfo=UTC)
            if not ARCHIVE_START.date() <= start.date() <= now.date():
                raise ValueError("Invalid date")
            hours = 24
            directory = dict(store.listing())
        elif scope == "live":
            directory = dict(store.listing(live_only=True))
            end = max(
                (
                    dt.datetime.strptime(key, "%Y%m%d%H").replace(tzinfo=UTC)
                    for key in directory
                ),
                default=now,
            )
            start, hours = end - dt.timedelta(hours=47), 48
        else:
            raise ValueError("Invalid range")
        rows = []
        for offset in range(hours):
            moment = start + dt.timedelta(hours=offset)
            key = key_of(moment)
            row = {
                "key": key,
                "future": moment > now,
                "lead": None,
                "values": [None] * len(locations),
            }
            if key in directory:
                try:
                    u, v, g, lead = arrays(key, directory[key])
                    if (
                        len(u) != NX * NY
                        or len(v) != NX * NY
                        or g is not None
                        and len(g) != NX * NY
                    ):
                        raise ValueError("Invalid grid")
                    row["lead"] = lead
                    row["values"] = [
                        [mix(u, c, w), mix(v, c, w), mix(g, c, w)] for c, w in locations
                    ]
                except (OSError, ValueError, KeyError, EOFError, TypeError, IndexError):
                    pass
            rows.append(row)
        return {"rows": rows}

    def climate_sample(key, stamp, lat, lon):
        x, y = (lon - WEST) / STEP, (lat - SOUTH) / STEP
        i, j = min(NX - 2, max(0, int(x))), min(NY - 2, max(0, int(y)))
        a, b = min(1, max(0, x - i)), min(1, max(0, y - j))
        at = j * NX + i
        corners = (at, at + 1, at + NX, at + NX + 1)
        weights = ((1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b)
        u, v, g, _ = arrays(key, stamp)

        def mix(data):
            if (
                data is None
                or len(data) != NX * NY
                or any(data[q] == MISSING for q in corners)
            ):
                return None
            return sum(data[q] * w for q, w in zip(corners, weights)) / 100

        return mix(u), mix(v), mix(g)

    climate = ClimateAnalysis(store, climate_sample)

    def display_snapshot():
        target = this_hour()
        entries = dict(store.listing(live_only=True))
        for key in sorted((k for k in entries if k <= key_of(target)), reverse=True)[
            :6
        ]:
            try:
                doc = store.read_doc(store.folder / ("wind-" + key + ".json.gz"))
                return key, entries[key], doc
            except (OSError, ValueError, EOFError, KeyError):
                continue
        return None, None, None

    def display_status(snapshot):
        key, _, doc = snapshot
        now = dt.datetime.now(UTC)
        age = (
            max(0, int((now - dt.datetime.fromisoformat(doc["valid"])).total_seconds()))
            if doc
            else None
        )
        return {
            "api_version": 1,
            "version": VERSION,
            "server_time": now.isoformat(),
            "state": "unavailable"
            if not doc
            else "stale"
            if age > 7200
            else "delayed"
            if key != key_of(this_hour())
            else "current",
            "valid_time": doc["valid"] if doc else None,
            "run_time": doc["run"] if doc else None,
            "forecast_hour": doc["forecastHour"] if doc else None,
            "age_seconds": age,
            "source": doc.get("source", "NOAA HRRR") if doc else "NOAA HRRR",
            "map_path": "/display/map",
            "dashboard_path": "/display/dashboard",
            "bounds": {
                "south": SOUTH,
                "north": SOUTH + STEP * (NY - 1),
                "west": WEST,
                "east": WEST + STEP * (NX - 1),
            },
            "map_modes": [
                "flow",
                "classic",
                "speed",
                "gust",
                "arrows",
                "barbs",
                "lines",
                "spread",
            ],
            "zoom_range": [1, 32],
            "embedding_enabled": bool(store.collection.snapshot()["display_origins"]),
        }

    def display_wind(lat, lon):
        snapshot = display_snapshot()
        status = display_status(snapshot)
        x, y = (lon - WEST) / STEP, (lat - SOUTH) / STEP
        if not (
            math.isfinite(x)
            and math.isfinite(y)
            and -1e-6 <= x <= NX - 1 + 1e-6
            and -1e-6 <= y <= NY - 1 + 1e-6
        ):
            raise ValueError("Location outside the display grid")

        def sample_hour(key, stamp):
            try:
                u, v, g = climate_sample(key, stamp, lat, lon)
                if u is None or v is None:
                    return None
                valid = dt.datetime.strptime(key, "%Y%m%d%H").replace(tzinfo=UTC)
                speed = math.hypot(u, v)
                return {
                    "valid_time": valid.isoformat(),
                    "speed_mps": speed,
                    "gust_mps": g,
                    "direction_from_deg": math.degrees(math.atan2(-u, -v)) % 360
                    if speed >= 0.2
                    else None,
                }
            except (OSError, ValueError, EOFError, KeyError, IndexError):
                return None

        key, stamp, doc = snapshot
        current = sample_hour(key, stamp) if doc else None
        future = []
        now = key_of(this_hour())
        end = key_of(this_hour() + dt.timedelta(hours=18))
        for k, mtime in store.listing(live_only=True):
            if now < k <= end and len(future) < 18:
                item = sample_hour(k, mtime)
                if item is not None:
                    future.append(item)
        return {
            **status,
            "location": {"lat": lat, "lon": lon},
            "current": current,
            "forecast": future,
        }

    class Handler(BaseHTTPRequestHandler):
        timeout = 30

        def reply(self, body, kind="application/json", code=200, display_frame=False):
            if "gzip" in self.headers.get("Accept-Encoding", ""):
                body, packed = gzip.compress(body, 5), True
            else:
                packed = False
            self.send_response(code)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            origins = (
                store.collection.snapshot()["display_origins"] if display_frame else []
            )
            if not origins:
                self.send_header("X-Frame-Options", "SAMEORIGIN")
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
                + (" " + " ".join(origins) if origins else ""),
            )
            if packed:
                self.send_header("Content-Encoding", "gzip")
            self.end_headers()
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                return

        def trusted_request(self):
            host = self.headers.get("Host", "")
            try:
                parsed = urlparse("http://" + host)
                hostname = parsed.hostname
                if not hostname or parsed.path or parsed.query or parsed.username:
                    return False
                if hostname != "localhost":
                    ipaddress.ip_address(hostname)
                origin = self.headers.get("Origin")
                return not origin or urlparse(origin).netloc.lower() == host.lower()
            except (ValueError, AttributeError):
                return False

        def do_GET(self):
            if not self.trusted_request():
                self.reply(b'{"error":"untrusted host or origin"}', code=403)
                return
            url = urlparse(self.path)
            if url.path == "/":
                self.reply(PAGE.encode(), "text/html; charset=utf-8")
            elif url.path in ("/display/map", "/display/dashboard"):
                self.reply(
                    PAGE.encode(), "text/html; charset=utf-8", display_frame=True
                )
            elif url.path == "/api/v1/display/status":
                self.json_reply(display_status(display_snapshot()))
            elif url.path == "/api/v1/display/wind":
                try:
                    q = parse_qs(url.query)
                    self.json_reply(
                        display_wind(float(q["lat"][0]), float(q["lon"][0]))
                    )
                except (KeyError, ValueError, TypeError, OverflowError):
                    self.json_reply(
                        {
                            "error": "Valid latitude and longitude within the contiguous US grid are required"
                        },
                        400,
                    )
            elif url.path in STATIC:
                name, mime = STATIC[url.path]
                self.reply((WEB / name).read_bytes(), mime)
            elif url.path == "/api/outlines":
                self.reply(outlines)
            elif url.path == "/api/city-labels":
                self.reply(city_labels)
            elif url.path == "/api/index":
                self.reply(
                    json.dumps(
                        {
                            "keys": store.listing(),
                            "liveKeys": store.listing(live_only=True),
                            "status": store.status,
                            "version": VERSION,
                            "serverTime": dt.datetime.now(UTC).isoformat(),
                            "liveStatus": store.live_status,
                            "liveTarget": key_of(this_hour()),
                            "lastCheck": store.last_check,
                            "lastSuccess": store.last_success,
                            "nextCheck": store.next_check
                            if store.collection.snapshot()["auto_refresh"]
                            else None,
                            "autoRefresh": store.collection.snapshot()["auto_refresh"],
                            "historyStatus": store.history_status,
                            "historyKey": store.history_key,
                            "historyBusy": bool(
                                store.history_active
                                or store.history_target
                                or store.history_jobs
                            ),
                            "archiveCount": store.archive_count(),
                            "keep": store.keep,
                        }
                    ).encode()
                )
            elif url.path == "/api/places":
                try:
                    self.json_reply(
                        search_places(parse_qs(url.query).get("q", [""])[0])
                    )
                except (ValueError, OSError):
                    self.json_reply({"error": "Location search unavailable"}, 400)
            elif url.path == "/api/collection":
                self.reply(json.dumps(store.collection.snapshot()).encode())
            elif url.path == "/api/storage":
                self.reply(json.dumps(inventory(store)).encode())
            elif url.path == "/api/storage/preview":
                try:
                    q = parse_qs(url.query)
                    items = archive_selection(store, q["start"][0], q["end"][0])
                    self.reply(
                        json.dumps(
                            {
                                "count": len(items),
                                "bytes": sum(n for _, n in items),
                                "token": selection_token(items),
                            }
                        ).encode()
                    )
                except (ValueError, KeyError):
                    self.reply(b'{"error":"Invalid date range"}', code=400)
            elif url.path == "/api/analysis/status":
                self.reply(json.dumps(climate.status()).encode())
            elif url.path == "/api/update":
                self.reply(json.dumps(release_info()).encode())
            elif url.path == "/api/wind":
                key = parse_qs(url.query).get("key", [""])[0]
                try:
                    self.reply(json.dumps(store.load(key)).encode())
                except (OSError, ValueError, EOFError):
                    self.reply(b'{"error":"not found"}', code=404)
            elif url.path == "/api/series":
                q = parse_qs(url.query)
                try:
                    if len(url.query) > 2048:
                        raise ValueError("Query too long")
                    result = multi_series(
                        json.loads(q["places"][0]),
                        q.get("range", ["live"])[0],
                        q.get("day", [""])[0],
                    )
                    self.reply(json.dumps(result).encode())
                except (KeyError, ValueError, TypeError, OverflowError):
                    self.reply(b'{"error":"invalid comparison request"}', code=400)
            elif url.path == "/api/point":
                q = parse_qs(url.query)
                try:
                    day = q.get("day", [key_of(this_hour())[:8]])[0]
                    if not re.fullmatch(r"[0-9]{8}", day):
                        raise ValueError("Invalid date")
                    lat, lon = float(q["lat"][0]), float(q["lon"][0])
                    if not (math.isfinite(lat) and math.isfinite(lon)):
                        raise ValueError("Invalid coordinates")
                    series = point(lat, lon, day)
                except (KeyError, ValueError, OverflowError):
                    self.reply(b'{"error":"bad request"}', code=400)
                    return
                self.reply(json.dumps(series).encode())
            else:
                self.reply(b'{"error":"not found"}', code=404)

        def json_body(self):
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 65536:
                raise ValueError("Invalid request size")
            value = json.loads(self.rfile.read(size))
            if not isinstance(value, dict):
                raise ValueError("Invalid request")
            return value

        def json_reply(self, value, code=200):
            self.reply(json.dumps(value).encode(), code=code)

        def on_host(self):
            return self.client_address[0] in ("127.0.0.1", "::1")

        def do_POST(self):
            if not self.trusted_request() or self.headers.get("X-LibreWindmaps") != "1":
                self.reply(b'{"error":"untrusted request"}', code=403)
                return
            if self.path == "/api/geocode":
                try:
                    self.json_reply(address_lookup(self.json_body().get("address")))
                except RuntimeError as exc:
                    self.json_reply({"error": str(exc)}, 429)
                except (ValueError, TypeError):
                    self.json_reply(
                        {"error": "Enter a complete US street address"}, 400
                    )
                except (OSError, KeyError):
                    self.json_reply(
                        {"error": "Census address service unavailable"}, 503
                    )
            elif self.path == "/api/analysis/start":
                try:
                    q = self.json_body()
                    ident = climate.start(
                        q["lat"], q["lon"], q["start"], q["end"], q["group"]
                    )
                    self.json_reply({"id": ident})
                except RuntimeError as exc:
                    self.json_reply({"error": str(exc)}, 409)
                except (KeyError, ValueError, TypeError, OverflowError) as exc:
                    self.json_reply({"error": str(exc)}, 400)
            elif self.path == "/api/analysis/cancel":
                try:
                    climate.cancel(self.json_body()["id"])
                    self.json_reply({"ok": True})
                except (ValueError, KeyError, TypeError):
                    self.json_reply({"error": "Invalid request"}, 400)
            elif self.path in (
                "/api/collection",
                "/api/collection/run",
                "/api/storage/delete",
                "/api/storage/prune",
                "/api/storage/clear-point-cache",
            ):
                if not self.on_host():
                    self.json_reply(
                        {
                            "error": "Change storage and collection settings on the host computer."
                        },
                        403,
                    )
                    return
                try:
                    if self.path == "/api/collection":
                        before = store.collection.snapshot()
                        result = store.collection.update(self.json_body())
                        store.apply_collection()
                        if result["auto_refresh"] and not before["auto_refresh"]:
                            store.want_refresh = True
                        if (
                            result["auto_forecast"]
                            and result["auto_refresh"]
                            and not before["auto_forecast"]
                        ):
                            store.want_forecast = True
                        store.wake.set()
                        self.json_reply(result)
                    elif self.path == "/api/collection/run":
                        store.collection.run_now()
                        self.json_reply({"ok": True})
                    elif self.path == "/api/storage/prune":
                        store.prune()
                        self.json_reply(inventory(store))
                    elif self.path == "/api/storage/clear-point-cache":
                        with climate.lock:
                            if climate.job and climate.job["state"] == "running":
                                raise RuntimeError("Wait until analysis finishes")
                            climate.db.unlink(missing_ok=True)
                        self.json_reply({"ok": True})
                    else:
                        q = self.json_body()
                        if q.get("confirm") != "DELETE":
                            raise ValueError("Confirm archive deletion")
                        with store.history_lock, store.data_lock:
                            if (
                                store.history_active
                                or store.history_jobs
                                or store.history_target
                            ):
                                raise RuntimeError(
                                    "Wait for archive downloads to finish"
                                )
                            items = archive_selection(store, q["start"], q["end"])
                            if q.get("token") != selection_token(items):
                                raise RuntimeError(
                                    "Archive selection changed. Preview again before deleting."
                                )
                            deleted = 0
                            for path, _ in items:
                                try:
                                    path.unlink()
                                    deleted += 1
                                except OSError:
                                    pass
                        store.invalidate_index()
                        self.json_reply({"deleted": deleted, "matched": len(items)})
                except RuntimeError as exc:
                    self.json_reply({"error": str(exc)}, 409)
                except (OSError, ValueError, KeyError, TypeError) as exc:
                    self.json_reply({"error": str(exc)}, 400)
            elif self.path == "/api/forecast" and self.headers.get("X-LibreWindmaps"):
                if not store.collection.snapshot()[
                    "auto_refresh"
                ] and not store.existing(key_of(this_hour()), live_only=True):
                    self.json_reply(
                        {
                            "error": "Select Refresh to load the current hour before requesting a forecast."
                        },
                        409,
                    )
                    return
                store.want_forecast = True
                store.wake.set()
                self.reply(b'{"ok":true}')
            elif (
                self.path == "/api/close" and self.headers.get("X-LibreWindmaps") == "1"
            ):
                if self.client_address[0] not in ("127.0.0.1", "::1"):
                    self.reply(
                        b'{"error":"Shutdown is only available on the host computer"}',
                        code=403,
                    )
                    return
                self.reply(b'{"ok":true}')
                threading.Thread(target=self.server.shutdown, daemon=True).start()
            elif self.path == "/api/refresh" and self.headers.get("X-LibreWindmaps"):
                store.want_refresh = True
                store.wake.set()
                self.reply(b'{"ok":true}')
            elif self.path == "/api/history/cancel":
                if store.history_mode == "schedule" and not self.on_host():
                    self.json_reply(
                        {"error": "Pause the archive schedule on the host computer."},
                        403,
                    )
                    return
                store.cancel_archive()
                self.reply(b'{"ok":true}')
            elif urlparse(self.path).path == "/api/history/day":
                try:
                    day = parse_qs(urlparse(self.path).query)["date"][0]
                    if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", day):
                        raise ValueError
                    if store.queue_day(day):
                        self.reply(b'{"ok":true}')
                    else:
                        self.reply(
                            b'{"error":"Archive request already in progress"}', code=409
                        )
                except (ValueError, KeyError):
                    self.reply(b'{"error":"Choose a valid past date"}', code=400)
            elif urlparse(self.path).path == "/api/history" and self.headers.get(
                "X-LibreWindmaps"
            ):
                try:
                    key = parse_qs(urlparse(self.path).query)["key"][0]
                    target = dt.datetime.strptime(key, "%Y%m%d%H").replace(tzinfo=UTC)
                    if len(key) != 10 or not key.isdigit():
                        raise ValueError
                    if store.queue_history(target):
                        self.reply(b'{"ok":true}')
                    else:
                        self.reply(
                            b'{"error":"Archive request already in progress"}', code=409
                        )
                except (ValueError, KeyError):
                    self.reply(
                        b'{"error":"Choose a past UTC hour on or after 2014-07-30"}',
                        code=400,
                    )
            else:
                self.reply(b'{"error":"not found"}', code=404)

        def log_message(self, *args):
            pass

    return Handler


def main():
    ap = argparse.ArgumentParser(
        description="Self-hosted live wind map of the contiguous US.",
        epilog="Maintenance: python LibreWindmaps.py --manage --help",
    )
    ap.add_argument(
        "--host", default="127.0.0.1", help="use 0.0.0.0 to share on your LAN"
    )
    ap.add_argument("--port", type=int, default=8766)
    ap.add_argument(
        "--data", default=str(Path.home() / ".librewindmaps"), help="snapshot folder"
    )
    ap.add_argument(
        "--keep",
        type=int,
        default=720,
        help="hours of history to keep (8760 = one year)",
    )
    ap.add_argument(
        "--backfill",
        type=int,
        default=12,
        help="past hours to load at start (0 = none)",
    )
    ap.add_argument(
        "--forecast", type=int, default=12, help="hours the forecast button loads"
    )
    ap.add_argument(
        "--every", type=int, default=10, help="minutes between update checks"
    )
    ap.add_argument("--no-browser", action="store_true")
    ap.add_argument("--version", action="version", version="LibreWindmaps " + VERSION)
    args = ap.parse_args()
    if not 1 <= args.port <= 65535:
        ap.error("Port must be between 1 and 65535")
    store = Store(
        Path(args.data).expanduser(),
        max(1, args.keep),
        max(0, args.backfill),
        max(1, min(18, args.forecast)),
    )
    try:
        server = ThreadingHTTPServer((args.host, args.port), make_handler(store))
    except OSError as exc:
        ap.error(
            f"Cannot start on {args.host}:{args.port}. Check the host or choose another --port. {exc}"
        )
    threading.Thread(target=store.run_archive, daemon=True).start()
    threading.Thread(
        target=store.run_forever, args=(max(5, args.every),), daemon=True
    ).start()
    browser_host = (
        "127.0.0.1" if args.host in ("0.0.0.0", "") else socket.gethostbyname(args.host)
    )
    url = f"http://{browser_host}:{args.port}/"
    print(
        "LibreWindmaps %s: %s  (Ctrl+C to stop)\nData: %s" % (VERSION, url, args.data)
    )
    if not args.no_browser:

        def open_browser():
            try:
                webbrowser.open(url)
            except Exception as exc:
                print("Could not open the browser:", exc, file=sys.stderr)

        threading.Thread(target=open_browser, daemon=True).start()
    try:
        server.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        print("LibreWindmaps stopped.", flush=True)


if __name__ == "__main__":
    main()
