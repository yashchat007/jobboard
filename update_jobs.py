#!/usr/bin/env python3
"""Fetch intern openings and write jobs.json. Python stdlib only."""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from typing import Any
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
USER_AGENT = "jobboard/1.0 (+https://github.com/yashchat007/jobboard)"
TIMEOUT = 25
TODAY = datetime.now(timezone.utc).date().isoformat()

INDIA_MARKERS = (
    "india",
    "bengaluru",
    "bangalore",
    "hyderabad",
    "pune",
    "gurgaon",
    "gurugram",
    "mumbai",
    "noida",
    "delhi",
    "chennai",
    "kolkata",
    "ahmedabad",
    "kochi",
    "coimbatore",
    "chandigarh",
    "jaipur",
    "indore",
    "lucknow",
    "ncr",
)

# Intern as a word, not internal / international / internet.
INTERN_RE = re.compile(r"(?<![a-z])intern(?:s|ship|ships)?(?![a-z])", re.I)


class FetchError(Exception):
    pass


def warn(company: str, message: str) -> None:
    print(f"::warning::{company}: {message}", file=sys.stderr)
    print(f"WARNING {company}: {message}", file=sys.stderr)


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def http_request(
    url: str,
    method: str = "GET",
    data: bytes | None = None,
    extra_headers: dict[str, str] | None = None,
) -> tuple[str, str, bytes]:
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json, application/atom+xml, text/html;q=0.9,*/*;q=0.8",
    }
    if extra_headers:
        headers.update(extra_headers)
    delay = 1.5
    last_err: Exception | None = None
    for attempt in range(4):
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                body = resp.read()
                ctype = resp.headers.get("Content-Type", "")
                return resp.geturl(), ctype, body
        except urllib.error.HTTPError as e:
            last_err = FetchError(f"HTTP {e.code} for {url}")
            if e.code in (429, 503) and attempt < 3:
                time.sleep(delay)
                delay *= 2
                continue
            raise last_err from e
        except Exception as e:  # noqa: BLE001
            last_err = FetchError(f"{type(e).__name__}: {e}")
            if attempt < 3:
                time.sleep(delay)
                delay *= 2
                continue
            raise last_err from e
    raise last_err or FetchError(f"request failed for {url}")


def http_get(url: str) -> tuple[str, str, bytes]:
    return http_request(url)


def http_json(
    url: str,
    method: str = "GET",
    payload: Any = None,
    extra_headers: dict[str, str] | None = None,
) -> Any:
    data = None
    headers = dict(extra_headers or {})
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers.setdefault("Content-Type", "application/json")
        headers.setdefault("Accept", "application/json")
        method = method or "POST"
    _final, ctype, body = http_request(url, method=method, data=data, extra_headers=headers)
    try:
        return json.loads(body.decode("utf-8"))
    except json.JSONDecodeError as e:
        raise FetchError(f"JSON parse error ({ctype}): {e}") from e


def is_intern_title(title: str) -> bool:
    return bool(INTERN_RE.search(title or ""))


def title_matches(title: str, keywords: list[str]) -> bool:
    if not is_intern_title(title):
        return False
    lower = title.lower()
    return any(k.lower() in lower for k in keywords if k.strip())


def location_text(*parts: Any) -> str:
    bits: list[str] = []
    for part in parts:
        if part is None:
            continue
        if isinstance(part, dict):
            bits.append(location_text(*part.values()))
        elif isinstance(part, (list, tuple)):
            bits.append(location_text(*part))
        else:
            s = str(part).strip()
            if s and s.lower() not in ("none", "null"):
                bits.append(s)
    # unique-ish preserve order
    seen: set[str] = set()
    out: list[str] = []
    for b in bits:
        if b.lower() not in seen:
            seen.add(b.lower())
            out.append(b)
    return ", ".join(out)


def is_india_location(location: str) -> bool:
    loc = (location or "").lower()
    loc = loc.replace("indiana", " ")  # "india" is a substring of Indiana
    if any(marker in loc for marker in INDIA_MARKERS):
        return True
    if re.search(r"(^|[\s,;/])in([\s,;/]|$)", loc):
        return True
    if re.search(r"(^|[\s,;/])ind([\s,;/]|$)", loc):
        return True
    return False


def keep_location(location: str) -> tuple[bool, bool]:
    """Return (keep, location_listed)."""
    if not (location or "").strip():
        return True, False
    return is_india_location(location), True


def job_key(job: dict[str, Any]) -> str:
    if job.get("link"):
        return "link:" + job["link"]
    if job.get("id"):
        return "id:" + str(job["company"]) + ":" + str(job["id"])
    return "title:" + str(job.get("company")) + "|" + str(job.get("title")) + "|" + str(
        job.get("location")
    )


def fetch_json(url: str, extra_headers: dict[str, str] | None = None) -> Any:
    return http_json(url, extra_headers=extra_headers)


def greenhouse_jobs(slug: str) -> list[dict[str, Any]]:
    data = fetch_json(f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs")
    out = []
    for raw in data.get("jobs") or []:
        loc = ""
        loc_obj = raw.get("location") or {}
        if isinstance(loc_obj, dict):
            loc = loc_obj.get("name") or ""
        offices = raw.get("offices") or []
        if not loc and offices:
            loc = location_text(*[o.get("name") or o.get("location") for o in offices])
        out.append(
            {
                "id": raw.get("id") or raw.get("internal_job_id"),
                "title": raw.get("title") or "",
                "location": loc,
                "link": raw.get("absolute_url") or "",
            }
        )
    return out


def lever_jobs(slug: str) -> list[dict[str, Any]]:
    data = fetch_json(f"https://api.lever.co/v0/postings/{slug}?mode=json")
    if not isinstance(data, list):
        raise FetchError("Lever response was not a list")
    out = []
    for raw in data:
        cats = raw.get("categories") or {}
        loc = cats.get("location") or ""
        if raw.get("country"):
            loc = location_text(loc, raw.get("country"))
        out.append(
            {
                "id": raw.get("id"),
                "title": raw.get("text") or raw.get("title") or "",
                "location": loc,
                "link": raw.get("hostedUrl") or raw.get("applyUrl") or "",
            }
        )
    return out


def ashby_jobs(slug: str) -> list[dict[str, Any]]:
    data = fetch_json(f"https://api.ashbyhq.com/posting-api/job-board/{slug}")
    out = []
    for raw in data.get("jobs") or []:
        loc = raw.get("location") or ""
        if isinstance(loc, dict):
            loc = loc.get("name") or location_text(loc)
        secs = raw.get("secondaryLocations") or []
        extra = []
        for s in secs:
            if isinstance(s, dict):
                extra.append(s.get("location") or "")
            else:
                extra.append(str(s))
        loc = location_text(loc, *extra)
        out.append(
            {
                "id": raw.get("id"),
                "title": raw.get("title") or "",
                "location": loc,
                "link": raw.get("jobUrl") or raw.get("applyUrl") or "",
            }
        )
    return out


def amazon_jobs(url: str) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    parsed = urllib.parse.urlparse(url)
    qs = urllib.parse.parse_qs(parsed.query)
    limit = int((qs.get("result_limit") or ["100"])[0])
    offset = int((qs.get("offset") or ["0"])[0])
    seen = 0
    hits = None
    while True:
        qs["offset"] = [str(offset)]
        qs["result_limit"] = [str(limit)]
        page_url = urllib.parse.urlunparse(
            parsed._replace(query=urllib.parse.urlencode(qs, doseq=True))
        )
        data = fetch_json(page_url)
        jobs = data.get("jobs") or []
        hits = data.get("hits")
        if not jobs:
            break
        for raw in jobs:
            loc = raw.get("location") or location_text(
                raw.get("city"), raw.get("country_code")
            )
            path = raw.get("job_path") or ""
            link = urllib.parse.urljoin("https://www.amazon.jobs", path) if path else ""
            out.append(
                {
                    "id": raw.get("id") or raw.get("id_icims"),
                    "title": raw.get("title") or "",
                    "location": loc,
                    "link": link,
                }
            )
        seen += len(jobs)
        offset += len(jobs)
        if hits is not None and seen >= int(hits):
            break
        if len(jobs) < limit:
            break
        if offset > 500:
            break
    return out


def oracle_hcm_jobs(url: str, job_url_template: str) -> list[dict[str, Any]]:
    data = fetch_json(url)
    items = data.get("items") or []
    reqs: list[Any] = []
    if items and isinstance(items[0], dict) and "requisitionList" in items[0]:
        reqs = items[0].get("requisitionList") or []
    elif isinstance(items, list) and items and "Title" in (items[0] or {}):
        reqs = items
    out = []
    for raw in reqs:
        jid = raw.get("Id") or raw.get("id")
        loc = raw.get("PrimaryLocation") or ""
        country = raw.get("PrimaryLocationCountry") or ""
        loc = location_text(loc, country)
        link = ""
        if job_url_template and jid:
            link = job_url_template.format(id=jid)
        out.append(
            {
                "id": jid,
                "title": raw.get("Title") or raw.get("title") or "",
                "location": loc,
                "link": link,
            }
        )
    return out


def atom_jobs(url: str) -> list[dict[str, Any]]:
    _final, _ctype, body = http_get(url)
    try:
        root = ET.fromstring(body)
    except ET.ParseError as e:
        raise FetchError(f"Atom parse error: {e}") from e
    ns = ""
    if root.tag.startswith("{"):
        ns = root.tag.split("}")[0] + "}"
    out = []
    for entry in root.findall(f"{ns}entry"):
        title = (entry.findtext(f"{ns}title") or "").strip()
        link_el = entry.find(f"{ns}link")
        link = ""
        if link_el is not None:
            link = link_el.attrib.get("href") or ""
        if not link:
            link = (entry.findtext(f"{ns}id") or "").strip()
        summary = entry.findtext(f"{ns}summary") or entry.findtext(f"{ns}content") or ""
        loc = ""
        m = re.search(
            r"(India|Bengaluru|Bangalore|Hyderabad|Mumbai|Pune|Chennai|Delhi|Gurgaon|Gurugram|Noida)",
            unescape(summary + " " + title),
            re.I,
        )
        if m:
            loc = m.group(1)
        out.append({"id": link, "title": unescape(title), "location": loc, "link": link})
    if not out:
        raise FetchError("Atom feed contained no entries")
    return out


def _google_payload(html: str) -> Any:
    marker = "AF_initDataCallback({key: 'ds:1'"
    idx = html.find(marker)
    if idx < 0:
        raise FetchError("Google page missing AF_initDataCallback ds:1")
    data_idx = html.find("data:", idx)
    if data_idx < 0:
        raise FetchError("Google ds:1 chunk missing data:")
    snippet = html[data_idx + len("data:") :].lstrip()
    try:
        payload, _end = json.JSONDecoder().raw_decode(snippet)
        return payload
    except json.JSONDecodeError as e:
        raise FetchError(f"Google init data JSON error: {e}") from e


def google_af_jobs(url: str) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    parsed = urllib.parse.urlparse(url)
    qs = urllib.parse.parse_qs(parsed.query)
    for page in range(1, 8):
        qs["page"] = [str(page)]
        page_url = urllib.parse.urlunparse(
            parsed._replace(query=urllib.parse.urlencode(qs, doseq=True))
        )
        _final, _ctype, body = http_get(page_url)
        data = _google_payload(body.decode("utf-8", errors="replace"))
        jobs = data[0] if isinstance(data, list) and data else None
        if not jobs:
            break
        for raw in jobs:
            if not isinstance(raw, list) or len(raw) < 2:
                continue
            jid = raw[0]
            title = raw[1] or ""
            locs = []
            if len(raw) > 9 and isinstance(raw[9], list):
                for loc in raw[9]:
                    if isinstance(loc, list) and loc:
                        locs.append(str(loc[0]))
            link = f"https://www.google.com/about/careers/applications/jobs/results/{jid}"
            out.append(
                {
                    "id": jid,
                    "title": title,
                    "location": location_text(*locs),
                    "link": link,
                }
            )
        if len(jobs) < 10:
            break
    if not out:
        raise FetchError("Google returned no job rows")
    return out


N_LOCATIONS_RE = re.compile(r"\d+\s+Locations?", re.I)


def workday_detail_locations(host: str, tenant: str, site: str, external_path: str) -> str | None:
    url = f"https://{host}/wday/cxs/{tenant}/{site}{external_path}"
    referer = f"https://{host}/{site}"
    try:
        data = http_json(url, extra_headers={"Accept": "application/json", "Referer": referer})
    except FetchError:
        return None
    info = data.get("jobPostingInfo") if isinstance(data, dict) else None
    if not isinstance(info, dict):
        return None
    extras = info.get("additionalLocations") or []
    if isinstance(extras, str):
        extras = [extras]
    return location_text(info.get("location"), info.get("jobLocation"), *extras)


def workday_jobs(company: dict[str, Any]) -> list[dict[str, Any]]:
    tenant = company.get("tenant") or ""
    site = company.get("site") or ""
    if not tenant or not site:
        raise FetchError("workday entries need tenant and site")
    host = company.get("host") or f"{tenant}.wd1.myworkdayjobs.com"
    search = company.get("searchText")
    if search is None:
        search = "intern"
    limit = int(company.get("limit") or 20)
    list_url = f"https://{host}/wday/cxs/{tenant}/{site}/jobs"
    referer = f"https://{host}/{site}"
    headers = {
        "Accept": "application/json",
        "Origin": f"https://{host}",
        "Referer": referer,
    }
    out: list[dict[str, Any]] = []
    offset = 0
    total = None
    detail_budget = 40
    while True:
        data = http_json(
            list_url,
            method="POST",
            payload={
                "appliedFacets": {},
                "limit": limit,
                "offset": offset,
                "searchText": search,
            },
            extra_headers=headers,
        )
        postings = data.get("jobPostings") if isinstance(data, dict) else None
        if not isinstance(postings, list):
            raise FetchError("Workday response missing jobPostings")
        if total is None:
            total = data.get("total")
        if not postings:
            break
        for raw in postings:
            path = raw.get("externalPath") or ""
            loc = (raw.get("locationsText") or "").strip()
            listed_hidden = bool(N_LOCATIONS_RE.search(loc))
            if listed_hidden and detail_budget > 0:
                detailed = workday_detail_locations(host, tenant, site, path)
                detail_budget -= 1
                if detailed:
                    loc = detailed
                    listed_hidden = False
            link = f"https://{host}/{site}{path}" if path else ""
            jid = None
            if path and "_" in path:
                jid = path.rsplit("_", 1)[-1]
            job = {
                "id": jid or path,
                "title": raw.get("title") or "",
                "location": loc,
                "link": link,
            }
            if listed_hidden and not is_india_location(loc):
                # List endpoint hid cities; keep the row and let the filter treat it as unlisted.
                job["location"] = ""
            out.append(job)
        offset += len(postings)
        if total is not None and offset >= int(total):
            break
        if len(postings) < limit or offset > 500:
            break
        time.sleep(0.35)
    if not out:
        raise FetchError("Workday returned no job postings")
    return out


def phenom_jobs(company: dict[str, Any]) -> list[dict[str, Any]]:
    url = company.get("url") or ""
    if not url:
        raise FetchError("missing phenom widgets url")
    keywords = company.get("searchText")
    if keywords is None:
        keywords = "intern"
    size = int(company.get("limit") or 50)
    origin = urllib.parse.urljoin(url, "/")
    headers = {
        "Accept": "application/json",
        "Origin": origin.rstrip("/"),
        "Referer": urllib.parse.urljoin(origin, "global/en/search-results"),
    }
    out: list[dict[str, Any]] = []
    start = 0
    total = None
    while True:
        payload = {
            "lang": company.get("lang") or "en_global",
            "deviceType": "desktop",
            "country": "global",
            "pageName": "search-results",
            "ddoKey": "refineSearch",
            "sortBy": "",
            "subsearch": "",
            "from": start,
            "jobs": True,
            "counts": True,
            "all_fields": ["category", "country", "state", "city", "type"],
            "size": size,
            "clearAll": False,
            "jdsource": "facets",
            "isSliderEnable": False,
            "pageId": "page11",
            "siteType": "external",
            "keywords": keywords,
            "global": True,
            "selected_fields": {},
        }
        data = http_json(url, method="POST", payload=payload, extra_headers=headers)
        refine = (data or {}).get("refineSearch") or {}
        jobs = ((refine.get("data") or {}).get("jobs")) if isinstance(refine, dict) else None
        if not isinstance(jobs, list):
            raise FetchError("Phenom refineSearch returned no jobs list")
        if total is None:
            total = refine.get("totalHits")
        if not jobs:
            break
        for raw in jobs:
            locs = [
                raw.get("location"),
                raw.get("city"),
                raw.get("state"),
                raw.get("country"),
            ]
            locs.extend(raw.get("multi_location") or [])
            jid = raw.get("jobId") or raw.get("reqId")
            link = ""
            if jid:
                link = f"https://careers.cisco.com/global/en/job/{jid}"
            if company.get("job_url_template") and jid:
                link = company["job_url_template"].format(id=jid)
            elif raw.get("applyUrl") and not jid:
                link = raw.get("applyUrl")
            out.append(
                {
                    "id": jid,
                    "title": raw.get("title") or "",
                    "location": location_text(*locs),
                    "link": link,
                }
            )
        start += len(jobs)
        if total is not None and start >= int(total):
            break
        if len(jobs) < size or start > 400:
            break
    if not out:
        raise FetchError("Phenom returned no job rows")
    return out


def bain_jobsearch(company: dict[str, Any]) -> list[dict[str, Any]]:
    base = (company.get("url") or "").strip()
    if not base:
        raise FetchError("missing bain jobsearch url")
    keyword = company.get("searchText")
    if keyword is None:
        keyword = "intern"
    # Bain caps responses at 10 roles per page regardless of pageSize.
    page_size = int(company.get("limit") or 10)
    if page_size > 10:
        page_size = 10
    parsed = urllib.parse.urlparse(base)
    qs = urllib.parse.parse_qs(parsed.query)
    out: list[dict[str, Any]] = []
    page = 1
    total = None
    while True:
        qs["searchKeyword"] = [str(keyword)]
        qs["pageNumber"] = [str(page)]
        qs["pageSize"] = [str(page_size)]
        page_url = urllib.parse.urlunparse(
            parsed._replace(query=urllib.parse.urlencode(qs, doseq=True))
        )
        data = fetch_json(
            page_url,
            extra_headers={
                "Referer": "https://www.bain.com/careers/find-a-role/",
                "X-Requested-With": "XMLHttpRequest",
            },
        )
        if not isinstance(data, dict):
            raise FetchError("Bain jobsearch response was not an object")
        if total is None:
            total = data.get("totalResults")
        rows = data.get("results") or []
        if not isinstance(rows, list) or not rows:
            break
        for raw in rows:
            if not isinstance(raw, dict):
                continue
            locs = raw.get("Location") or raw.get("location") or ""
            if isinstance(locs, list):
                locs = location_text(*locs)
            else:
                locs = str(locs).strip()
            link = raw.get("Link") or ""
            if link and not link.startswith("http"):
                link = urllib.parse.urljoin("https://www.bain.com", link)
            out.append(
                {
                    "id": raw.get("JobId"),
                    "title": raw.get("JobTitle") or "",
                    "location": locs,
                    "link": link,
                }
            )
        page += 1
        if total is not None and len(out) >= int(total):
            break
        if page > 80:
            break
        time.sleep(0.25)
    if not out:
        raise FetchError("Bain jobsearch returned no results")
    return out


def microsoft_pcsx(company: dict[str, Any]) -> list[dict[str, Any]]:
    base = (company.get("url") or "").strip()
    if not base:
        raise FetchError("missing microsoft pcsx url")
    domain = company.get("domain") or "microsoft.com"
    query = company.get("searchText")
    if query is None:
        query = "intern"
    location = company.get("location") or company.get("locationFilter") or ""
    batch = int(company.get("limit") or 10)
    if batch > 10:
        batch = 10
    parsed = urllib.parse.urlparse(base)
    qs = urllib.parse.parse_qs(parsed.query)
    referer = company.get("referer") or "https://apply.careers.microsoft.com/careers"
    out: list[dict[str, Any]] = []
    start = 0
    total = None
    while True:
        qs["domain"] = [domain]
        qs["query"] = [str(query)]
        if location:
            qs["location"] = [str(location)]
        qs["start"] = [str(start)]
        qs["num"] = [str(batch)]
        page_url = urllib.parse.urlunparse(
            parsed._replace(query=urllib.parse.urlencode(qs, doseq=True))
        )
        data = fetch_json(
            page_url,
            extra_headers={"Referer": referer},
        )
        if not isinstance(data, dict):
            raise FetchError("Microsoft pcsx response was not an object")
        payload = data.get("data") if isinstance(data.get("data"), dict) else {}
        if total is None:
            total = payload.get("count")
        positions = payload.get("positions") or []
        if not isinstance(positions, list) or not positions:
            break
        for raw in positions:
            if not isinstance(raw, dict):
                continue
            loc = raw.get("standardizedLocations") or raw.get("locations") or ""
            if isinstance(loc, list):
                loc = location_text(*loc)
            else:
                loc = str(loc).strip()
            link = raw.get("positionUrl") or raw.get("url") or ""
            if link and not link.startswith("http"):
                link = urllib.parse.urljoin("https://apply.careers.microsoft.com", link)
            out.append(
                {
                    "id": raw.get("id") or raw.get("positionId"),
                    "title": raw.get("name") or raw.get("title") or "",
                    "location": loc,
                    "link": link,
                }
            )
        start += len(positions)
        if total is not None and start >= int(total):
            break
        if len(positions) < batch or start > 800:
            break
        time.sleep(0.5)
    if not out:
        raise FetchError("Microsoft pcsx returned no positions")
    return out


def atlassian_jobs(url: str) -> list[dict[str, Any]]:
    _final, _ctype, body = http_get(url)
    html = body.decode("utf-8", errors="replace")
    rows = re.findall(
        r'href="(/company/careers/details/\d+)"[^>]*>([^<]+)</a></td><td[^>]*>([^<]+)</td>',
        html,
    )
    out = []
    for href, title, loc in rows:
        out.append(
            {
                "id": href.rsplit("/", 1)[-1],
                "title": unescape(title).strip(),
                "location": unescape(loc).strip(),
                "link": urllib.parse.urljoin("https://www.atlassian.com", href),
            }
        )
    if not out:
        raise FetchError("Atlassian HTML table rows not found (page markup changed)")
    return out


PARSERS = {
    "google_af": lambda c: google_af_jobs(c["url"]),
    "amazon_json": lambda c: amazon_jobs(c["url"]),
    "oracle_hcm": lambda c: oracle_hcm_jobs(c["url"], c.get("job_url_template") or ""),
    "atom": lambda c: atom_jobs(c["url"]),
    "atlassian_table": lambda c: atlassian_jobs(c["url"]),
    "phenom": lambda c: phenom_jobs(c),
    "workday": lambda c: workday_jobs(c),
    "bain_jobsearch": lambda c: bain_jobsearch(c),
    "microsoft_pcsx": lambda c: microsoft_pcsx(c),
}


def fetch_company(company: dict[str, Any]) -> list[dict[str, Any]]:
    ctype = (company.get("type") or "").lower()
    name = company.get("name") or "?"
    if ctype == "greenhouse":
        slug = company.get("slug") or ""
        if not slug:
            raise FetchError("missing greenhouse slug")
        return greenhouse_jobs(slug)
    if ctype == "lever":
        slug = company.get("slug") or ""
        if not slug:
            raise FetchError("missing lever slug")
        return lever_jobs(slug)
    if ctype == "ashby":
        slug = company.get("slug") or ""
        if not slug:
            raise FetchError("missing ashby slug")
        return ashby_jobs(slug)
    if ctype == "workday":
        return workday_jobs(company)
    if ctype == "html":
        parser = company.get("parser") or ""
        if not parser:
            raise FetchError("html entries need a parser")
        fn = PARSERS.get(parser)
        if not fn:
            raise FetchError(f"unknown html parser {parser}")
        if not company.get("url"):
            raise FetchError("missing url")
        return fn(company)
    raise FetchError(f"unknown type {ctype}")


def filter_jobs(
    company_name: str, raw_jobs: list[dict[str, Any]], keywords: list[str]
) -> list[dict[str, Any]]:
    kept: list[dict[str, Any]] = []
    for raw in raw_jobs:
        title = (raw.get("title") or "").strip()
        if not title_matches(title, keywords):
            continue
        loc = (raw.get("location") or "").strip()
        keep, listed = keep_location(loc)
        if not keep:
            continue
        kept.append(
            {
                "company": company_name,
                "title": title,
                "location": loc,
                "link": raw.get("link") or "",
                "id": raw.get("id"),
                "location_listed": listed,
            }
        )
    return kept


def apply_first_seen(
    jobs: list[dict[str, Any]], previous: list[dict[str, Any]]
) -> None:
    prev_map = {job_key(j): j.get("first_seen") for j in previous if j.get("first_seen")}
    # also map by company+id
    for j in previous:
        if j.get("id") is not None and j.get("company"):
            prev_map.setdefault("id:" + str(j["company"]) + ":" + str(j["id"]), j.get("first_seen"))
    for job in jobs:
        seen = prev_map.get(job_key(job))
        if not seen and job.get("id") is not None:
            seen = prev_map.get("id:" + str(job["company"]) + ":" + str(job["id"]))
        job["first_seen"] = seen or TODAY
        if job.get("id") is None:
            job.pop("id", None)


def main() -> int:
    companies = load_json(ROOT / "companies.json", [])
    keywords = load_json(ROOT / "titles.json", [])
    prev_doc = load_json(ROOT / "jobs.json", {})
    prev_jobs = prev_doc.get("jobs") if isinstance(prev_doc, dict) else []
    if not isinstance(prev_jobs, list):
        prev_jobs = []

    all_jobs: list[dict[str, Any]] = []
    for company in companies:
        name = company.get("name") or "?"
        try:
            raw = fetch_company(company)
            kept = filter_jobs(name, raw, keywords)
            print(f"{name}: fetched {len(raw)} kept {len(kept)}")
            all_jobs.extend(kept)
        except Exception as e:  # noqa: BLE001
            warn(name, str(e))
            continue

    apply_first_seen(all_jobs, prev_jobs)
    all_jobs.sort(key=lambda j: (j.get("first_seen") or "", j.get("title") or ""), reverse=True)

    doc = {
        "last_updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "jobs": [
            {
                "company": j["company"],
                "title": j["title"],
                "location": j["location"],
                "link": j["link"],
                "first_seen": j["first_seen"],
                "location_listed": j["location_listed"],
            }
            for j in all_jobs
        ],
    }
    out_path = ROOT / "jobs.json"
    out_path.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(all_jobs)} jobs to {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
