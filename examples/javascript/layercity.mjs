// Tiny helper for the Layercity StreetEasy API (https://data.layercity.com/s).
// Reads your key from LAYERCITY_API_KEY and turns auth and billing errors into
// short, readable messages. Node 18+ (built-in fetch), no dependencies.

const BASE_URL = "https://data.layercity.com/s";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function apiKey() {
  const key = process.env.LAYERCITY_API_KEY;
  if (!key) {
    fail(
      "LAYERCITY_API_KEY is not set.\n" +
        "Get a free key (no card) at https://data.layercity.com/account, then:\n" +
        "  export LAYERCITY_API_KEY=your_key",
    );
  }
  return key;
}

// GET a StreetEasy API path, e.g. get("/rentals/search", { areas: "williamsburg" }).
export async function get(path, params = {}) {
  const url = new URL(BASE_URL + path);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  const response = await fetch(url, { headers: { "x-api-key": apiKey() } });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { message: text };
  }

  if (response.status === 402) {
    fail(
      "402: free allowance used up. Wait for the monthly reset or choose a plan at " +
        (body.upgrade_url || "https://data.layercity.com/account")
    );
  }
  if (response.status === 429) {
    fail("429: plan limit reached. Check Retry-After and usage at https://data.layercity.com/account");
  }
  if (response.status === 401 || response.status === 403) {
    fail(
      `API key rejected (${response.status}): ${body.message ?? body.error ?? ""}\n` +
        "Get a key at https://data.layercity.com/account",
    );
  }
  if (!response.ok) {
    // e.g. 400 "Found unknown areas: ..." or 404 "Requested listing id not found"
    fail(`API error ${response.status} on ${path}: ${body.message ?? JSON.stringify(body)}`);
  }
  return body;
}

export function median(values) {
  const v = values.filter((x) => x != null).sort((a, b) => a - b);
  if (v.length === 0) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export function money(value) {
  return value == null ? "n/a" : "$" + Math.round(value).toLocaleString("en-US");
}
