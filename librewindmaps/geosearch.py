from functools import lru_cache
import gzip
import json
from .paths import GEOGRAPHY
import re
import threading
import time
import unicodedata
from urllib.parse import urlencode
from urllib.request import Request, urlopen

STATES = dict(
    zip(
        "AL AZ AR CA CO CT DE DC FL GA ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(),
        "Alabama|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming".split(
            "|"
        ),
    )
)


def normalize(s):
    return " ".join(
        re.findall(
            r"[a-z0-9]+", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
        )
    )


@lru_cache(maxsize=1)
def index():
    with gzip.open(GEOGRAPHY / "geoindex.json.gz", "rt", encoding="utf-8") as f:
        rows = json.load(f)
    out = []
    for name, state, county, lat, lon, kind in rows:
        full = normalize(name)
        short = re.sub(
            r" (city and borough|city and county|charter township|township|municipality|borough|village|city|town|cdp|precinct|district)$",
            "",
            full,
        )
        out.append((name, state, county, lat, lon, kind, full, short))
    return out


def search(query):
    if not isinstance(query, str) or len(query) > 120:
        raise ValueError("Enter a town, city or ZIP code")
    q = normalize(query)
    if len(q) < 2:
        return []
    zipq = re.fullmatch(r"(\d{3,5})(?: \d{4})?", q)
    if zipq:
        prefix = zipq[1]
        return [
            {
                "name": "ZIP " + r[0],
                "detail": "ZIP area · representative point",
                "lat": r[3],
                "lon": r[4],
                "kind": r[5],
            }
            for r in index()
            if r[5] == "ZIP area" and r[0].startswith(prefix)
        ][:25]
    state_filter = None
    for code, label in sorted(STATES.items(), key=lambda x: -len(x[1])):
        for suffix in (normalize(label), code.lower()):
            if q.endswith(" " + suffix):
                q, state_filter = q[: -len(suffix) - 1], code
                break
        if state_filter:
            break
    ranked = []
    for r in index():
        name, state, county, lat, lon, kind, full, short = r
        if kind == "ZIP area" or state_filter and state != state_filter:
            continue
        if q in (full, short):
            rank = 0
        elif short.startswith(q):
            rank = 1
        elif full.startswith(q):
            rank = 2
        elif all(any(v.startswith(t) for v in full.split()) for t in q.split()):
            rank = 3
        elif q in full:
            rank = 4
        else:
            continue
        ranked.append((rank, kind != "Place", len(short), name, state, r))
    ranked.sort(key=lambda a: a[:5])
    results = []
    for *_, r in ranked:
        name, state, county, lat, lon, kind, full, short = r
        name = (
            re.sub(r" (CDP|city|town|village|borough|municipality)$", "", name)
            if kind == "Place"
            else name
        )
        results.append(
            {
                "name": name + ", " + state,
                "detail": county + " · " + kind if county else kind,
                "lat": lat,
                "lon": lon,
                "kind": kind,
            }
        )
        if len(results) >= 25:
            break
    return results


_geocode_lock = threading.Lock()
_last_request = 0.0


def address_lookup(address):
    global _last_request
    if not isinstance(address, str) or not 8 <= len(address.strip()) <= 240:
        raise ValueError("Enter a complete US street address with city, state or ZIP")
    with _geocode_lock:
        if time.monotonic() - _last_request < 2:
            raise RuntimeError("Wait a moment before trying another address")
        _last_request = time.monotonic()
    query = urlencode({"address": address.strip(), "benchmark": "Public_AR_Current", "format": "json"})
    req = Request(
        "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?" + query,
        headers={"User-Agent": "LibreWindmaps"},
    )
    with urlopen(req, timeout=12) as response:
        body = response.read(512 * 1024 + 1)
    if len(body) > 512 * 1024:
        raise ValueError("Address service returned too much data")
    matches = json.loads(body).get("result", {}).get("addressMatches", [])
    result = []
    for item in matches[:8]:
        coords = item["coordinates"]
        lat, lon = float(coords["y"]), float(coords["x"])
        if 24 <= lat <= 50 and -125 <= lon <= -66:
            result.append(
                {
                    "name": "Home",
                    "detail": item["matchedAddress"] + " · approximate street position",
                    "lat": lat,
                    "lon": lon,
                    "kind": "Address",
                }
            )
    return result
