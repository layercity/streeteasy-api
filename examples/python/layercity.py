"""Tiny helper for the Layercity StreetEasy API (https://data.layercity.com/s).

Reads your key from the LAYERCITY_API_KEY environment variable and turns the
API's auth and billing errors into short, readable messages.
"""

import os
import sys

import requests

BASE_URL = "https://data.layercity.com/s"


def _api_key():
    key = os.environ.get("LAYERCITY_API_KEY")
    if not key:
        sys.exit(
            "LAYERCITY_API_KEY is not set.\n"
            "Get a free key (no card) at https://data.layercity.com/account, then:\n"
            "  export LAYERCITY_API_KEY=your_key"
        )
    return key


def get(path, params=None):
    """GET a StreetEasy API path, e.g. get("/rentals/search", {"areas": "williamsburg"})."""
    response = requests.get(
        BASE_URL + path,
        params=params,
        headers={"x-api-key": _api_key()},
        timeout=30,
    )

    try:
        body = response.json()
    except ValueError:
        body = {"message": response.text}

    if response.status_code == 402:
        sys.exit(
            "402: free allowance used up. Wait for the monthly reset or choose a plan at "
            + str(body.get("upgrade_url") or "https://data.layercity.com/account")
        )
    if response.status_code == 429:
        sys.exit("429: plan limit reached. Check Retry-After and usage at https://data.layercity.com/account")
    if response.status_code in (401, 403):
        sys.exit(
            "API key rejected ({}): {}\n"
            "Get a key at https://data.layercity.com/account".format(
                response.status_code, body.get("message", body.get("error", ""))
            )
        )
    if not response.ok:
        # e.g. 400 "Found unknown areas: ..." or 404 "Requested listing id not found"
        sys.exit("API error {} on {}: {}".format(response.status_code, path, body.get("message", body)))

    return body


def median(values):
    values = sorted(v for v in values if v is not None)
    if not values:
        return None
    mid = len(values) // 2
    return values[mid] if len(values) % 2 else (values[mid - 1] + values[mid]) / 2


def money(value):
    return "n/a" if value is None else "${:,.0f}".format(value)
