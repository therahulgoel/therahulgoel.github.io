#!/usr/bin/env python3
"""Sync visited places from a shared Google Maps list URL or Takeout CSV into assets/travel/places.json.

Usage:
  python3 scripts/sync_travel.py --list-url "https://maps.app.goo.gl/..."
  python3 scripts/sync_travel.py --csv path/to/Places_Visited.csv
  GOOGLE_MAPS_LIST_URL="https://maps.app.goo.gl/..." python3 scripts/sync_travel.py
"""

import argparse
import csv
import datetime
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

PLACES_JSON = Path(__file__).resolve().parent.parent / "assets" / "travel" / "places.json"
USER_AGENT = "therahulgoel-travel-sync/1.0 (+https://therahulgoel.github.io/travel.html)"


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or f"place-{int(time.time())}"


def load_data() -> dict:
    if PLACES_JSON.exists():
        with open(PLACES_JSON, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "lastSynced": datetime.date.today().isoformat(),
        "googleMapsListUrl": "",
        "owner": "Rahul Goel",
        "places": [],
    }


def save_data(data: dict) -> None:
    PLACES_JSON.parent.mkdir(parents=True, exist_ok=True)
    data["lastSynced"] = datetime.date.today().isoformat()
    with open(PLACES_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


def fetch_url(url: str) -> tuple[str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        final_url = resp.geturl()
        body = resp.read().decode("utf-8", errors="ignore")
        return final_url, body


def reverse_geocode(lat: float, lng: float) -> dict:
    """Free OpenStreetMap Nominatim lookup (1 req/sec polite limit)."""
    url = (
        f"https://nominatim.openstreetmap.org/reverse?format=jsonv2"
        f"&lat={lat}&lon={lng}&zoom=10&addressdetails=1"
    )
    try:
        _, body = fetch_url(url)
        info = json.loads(body)
        addr = info.get("address", {})
        city = addr.get("city") or addr.get("town") or addr.get("village") or addr.get("county") or ""
        state = addr.get("state") or ""
        country = addr.get("country") or ""
        return {"city": city, "state": state, "country": country}
    except Exception:
        return {"city": "", "state": "", "country": ""}


def parse_google_maps_list(list_url: str) -> list[dict]:
    """Best-effort parser for a public/shared Google Maps list page."""
    final_url, html = fetch_url(list_url)
    # Google Maps embeds entity list payloads inside script/meta blocks with [null,null,lat,lng] and place titles.
    coords_matches = re.findall(
        r'\["([^"\\]{2,80})"\s*,\s*(?:null|"[^"]*")\s*,\s*\[null,null,(-?\d+\.\d+),(-?\d+\.\d+)\]',
        html,
    )
    if not coords_matches:
        # Fallback: look for @lat,lng or !3dLAT!4dLNG pairs near names
        coords_matches = re.findall(
            r'\[null,null,(-?\d+\.\d+),(-?\d+\.\d+)\][^\[]{0,120}"([^"\\]{2,80})"',
            html,
        )
        coords_matches = [(name, lat, lng) for (lat, lng, name) in coords_matches]

    seen = set()
    extracted = []
    for name, lat_s, lng_s in coords_matches:
        if name.startswith("http") or name in seen:
            continue
        seen.add(name)
        lat = round(float(lat_s), 5)
        lng = round(float(lng_s), 5)
        extracted.append({
            "name": name,
            "lat": lat,
            "lng": lng,
            "notes": "",
            "mapsUrl": f"https://www.google.com/maps/search/?api=1&query={lat},{lng}",
            "sourceUrl": final_url,
        })
    return extracted


def parse_takeout_csv(csv_path: Path) -> list[dict]:
    """Parse Google Takeout Saved List CSV (Title, Note, URL, Tags, Comment)."""
    items = []
    with open(csv_path, "r", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for row in reader:
            title = (row.get("Title") or row.get("Name") or "").strip()
            url = (row.get("URL") or "").strip()
            note = (row.get("Note") or row.get("Comment") or "").strip()
            if not title:
                continue
            lat, lng = None, None
            m = re.search(r"@(-?\d+\.\d+),(-?\d+\.\d+)", url)
            if not m:
                m = re.search(r"[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)", url)
            if m:
                lat, lng = round(float(m.group(1)), 5), round(float(m.group(2)), 5)
            items.append({
                "name": title,
                "lat": lat,
                "lng": lng,
                "notes": note,
                "mapsUrl": url or (f"https://www.google.com/maps/search/?api=1&query={lat},{lng}" if lat else ""),
            })
    return items


def merge_places(data: dict, incoming: list[dict], geocode: bool = True) -> int:
    existing_by_name = {p["name"].strip().lower(): p for p in data.get("places", [])}
    added = 0
    for item in incoming:
        key = item["name"].strip().lower()
        if key in existing_by_name:
            continue
        lat, lng = item.get("lat"), item.get("lng")
        if lat is None or lng is None:
            continue
        geo = reverse_geocode(lat, lng) if geocode else {"city": "", "state": "", "country": ""}
        if geocode:
            time.sleep(1.1)
        place = {
            "id": slugify(f"{item['name']}-{geo.get('country', '')}"),
            "name": item["name"],
            "city": geo.get("city") or item["name"],
            "state": geo.get("state") or "",
            "country": geo.get("country") or "Unknown",
            "continent": "Asia" if geo.get("country") == "India" else "Global",
            "category": "Visited",
            "lat": lat,
            "lng": lng,
            "visitedYear": str(datetime.date.today().year),
            "notes": item.get("notes") or "",
            "mapsUrl": item.get("mapsUrl") or f"https://www.google.com/maps/search/?api=1&query={lat},{lng}",
        }
        data["places"].append(place)
        existing_by_name[key] = place
        added += 1
    return added


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Google Maps places to places.json")
    parser.add_argument("--list-url", default=os.environ.get("GOOGLE_MAPS_LIST_URL", "").strip())
    parser.add_argument("--csv", default="")
    parser.add_argument("--no-geocode", action="store_true")
    args = parser.parse_args()

    data = load_data()
    if args.list_url:
        data["googleMapsListUrl"] = args.list_url

    incoming = []
    if args.csv:
        incoming = parse_takeout_csv(Path(args.csv))
    elif args.list_url:
        try:
            incoming = parse_google_maps_list(args.list_url)
        except Exception as exc:
            print(f"Warning: could not fetch Google Maps list ({exc}). Keeping existing places.json.", file=sys.stderr)
            return 0
    else:
        print("No --list-url / GOOGLE_MAPS_LIST_URL or --csv provided; nothing to sync.")
        return 0

    if not incoming:
        print("No places extracted from source; keeping existing places.json intact.")
        return 0

    added = merge_places(data, incoming, geocode=not args.no_geocode)
    if added > 0 or args.list_url:
        save_data(data)
    print(f"Sync complete: {added} new place(s) added. Total: {len(data['places'])}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
