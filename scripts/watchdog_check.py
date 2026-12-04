#!/usr/bin/env python3
"""Decide whether to dispatch Update jobs when data is stale and no run is active."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Literal

Decision = Literal["DISPATCH", "SKIP"]


def parse_last_updated(raw: str | None) -> datetime | None:
    if not raw or not isinstance(raw, str):
        return None
    text = raw.strip()
    if not text:
        return None
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def decide(
    last_updated: datetime | None,
    *,
    now: datetime,
    threshold_hours: float,
    update_run_active: bool,
) -> Decision:
    if update_run_active:
        return "SKIP"
    if last_updated is None:
        return "DISPATCH"
    age_hours = (now - last_updated).total_seconds() / 3600.0
    if age_hours > threshold_hours:
        return "DISPATCH"
    return "SKIP"


def fetch_raw_jobs_json(repo: str) -> dict:
    url = f"https://raw.githubusercontent.com/{repo}/main/jobs.json"
    req = urllib.request.Request(url, headers={"User-Agent": "jobboard-watchdog"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode())


def update_run_active(repo: str, token: str | None) -> bool:
    if not token:
        return False
    owner, name = repo.split("/", 1)
    url = (
        f"https://api.github.com/repos/{owner}/{name}/actions/workflows/update.yml/runs"
        "?per_page=5"
    )
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "User-Agent": "jobboard-watchdog",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
    except urllib.error.HTTPError:
        return False
    for run in data.get("workflow_runs") or []:
        if run.get("status") in ("queued", "in_progress", "waiting", "requested", "pending"):
            return True
    return False


def dispatch_update(repo: str, token: str) -> None:
    import subprocess

    env = {**os.environ, "GH_TOKEN": token}
    subprocess.run(
        ["gh", "workflow", "run", "update.yml", "--ref", "main", "-R", repo],
        check=True,
        env=env,
    )


def run_self_tests() -> None:
    from datetime import timedelta

    threshold = 7.0
    now = datetime(2026, 12, 4, 20, 0, tzinfo=timezone.utc)

    cases: list[tuple[str, Decision, Decision]] = []

    def check(name: str, got: Decision, want: Decision) -> None:
        cases.append((name, got, want))
        if got != want:
            raise AssertionError(f"{name}: got {got}, want {want}")

    check(
        "5h old",
        decide(
            now - timedelta(hours=5),
            now=now,
            threshold_hours=threshold,
            update_run_active=False,
        ),
        "SKIP",
    )
    check(
        "6h30m old (normal gap)",
        decide(
            now - timedelta(hours=6, minutes=30),
            now=now,
            threshold_hours=threshold,
            update_run_active=False,
        ),
        "SKIP",
    )
    check(
        "7h05m old",
        decide(
            now - timedelta(hours=7, minutes=5),
            now=now,
            threshold_hours=threshold,
            update_run_active=False,
        ),
        "DISPATCH",
    )
    check(
        "13h old (one missed slot)",
        decide(
            now - timedelta(hours=13),
            now=now,
            threshold_hours=threshold,
            update_run_active=False,
        ),
        "DISPATCH",
    )
    check(
        "missing timestamp",
        decide(None, now=now, threshold_hours=threshold, update_run_active=False),
        "DISPATCH",
    )
    check(
        "unparseable timestamp",
        decide(
            parse_last_updated("not-a-date"),
            now=now,
            threshold_hours=threshold,
            update_run_active=False,
        ),
        "DISPATCH",
    )
    missed_slot_age = now - timedelta(hours=13)
    check(
        "active update run (stale)",
        decide(
            missed_slot_age,
            now=now,
            threshold_hours=threshold,
            update_run_active=True,
        ),
        "SKIP",
    )

    for name, got, want in cases:
        print(f"PASS {name}: {got} (expected {want})")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print DISPATCH or SKIP without triggering a workflow",
    )
    parser.add_argument(
        "--self-test",
        action="store_true",
        help="Run built-in decision unit checks",
    )
    args = parser.parse_args()

    if args.self_test:
        run_self_tests()
        return 0

    repo = os.environ.get("GITHUB_REPOSITORY", "yashchat007/jobboard")
    threshold = float(
        os.environ.get("STALE_HOURS", os.environ.get("WATCHDOG_STALE_HOURS", "7"))
    )
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")

    payload = fetch_raw_jobs_json(repo)
    last = parse_last_updated(payload.get("last_updated"))
    active = update_run_active(repo, token)
    now = datetime.now(timezone.utc)
    decision = decide(
        last, now=now, threshold_hours=threshold, update_run_active=active
    )

    age = "unknown" if last is None else f"{(now - last).total_seconds() / 3600:.2f}h"
    print(
        f"last_updated={payload.get('last_updated')!r} age={age} "
        f"update_run_active={active} -> {decision}"
    )

    if decision == "SKIP":
        print("fresh, nothing to do")
        return 0

    if args.dry_run:
        print("dry-run: would dispatch update.yml on main")
        return 0

    if not token:
        print("DISPATCH required but GH_TOKEN/GITHUB_TOKEN is not set", file=sys.stderr)
        return 1

    dispatch_update(repo, token)
    print("dispatched update.yml on main")
    return 0


if __name__ == "__main__":
    sys.exit(main())