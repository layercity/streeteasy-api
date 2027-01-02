# StreetEasy API (NYC and New Jersey real estate data)

The Layercity StreetEasy API gives you StreetEasy's New York City and New Jersey listings as JSON over REST and MCP: homes for sale, rentals, sold prices (with closing prices where recorded), past rentals, today's new listings, buildings and rent estimates for homes for sale. It is run by [Layercity](https://layercity.com) and is free to start: 1,000 requests a month, no card.

Unofficial: Layercity is not affiliated with StreetEasy. StreetEasy does not offer a public API for its listings.

This repo has working examples in Python and JavaScript.

[API reference](https://layercity.com/docs/streeteasy) · [NYC neighborhood rent tracker](https://layercity.com/guides/nyc-rental-listings-api) · [Pricing](https://layercity.com/api-key)

## Quick start

1. Get a free API key (sign in with an emailed code, no card): https://data.layercity.com/account
2. Send it as the `x-api-key` header (or `Authorization: Bearer <key>`) to `https://data.layercity.com/s`.

```bash
export LAYERCITY_API_KEY=your_key

curl -H "x-api-key: $LAYERCITY_API_KEY" \
  "https://data.layercity.com/s/rentals/search?areas=williamsburg&noFee=true&minBeds=1&maxPrice=4500&limit=10"
```

```json
{
  "pagination": { "count": 7 },
  "listings": [
    {
      "id": "5227362",
      "price": 3600,
      "status": "open",
      "longitude": -73.93102014,
      "latitude": 40.70624196,
      "url": "https://www.streeteasy.com/rental/5227362"
    }
  ]
}
```

Search results are slim (id, price, status, latitude/longitude, url). Get the full record of a listing with `GET /s/rentals/{id}` or `GET /s/sales/{id}`.

Python (`pip install requests`):

```python
import os, requests

r = requests.get(
    "https://data.layercity.com/s/sales/past/search",
    params={"areas": "west-village", "status": "sold", "closedAfter": "2026-10-01", "limit": 50},
    headers={"x-api-key": os.environ["LAYERCITY_API_KEY"]},
)
for listing in r.json()["listings"]:
    sale = requests.get(
        "https://data.layercity.com/s/sales/" + listing["id"],
        headers={"x-api-key": os.environ["LAYERCITY_API_KEY"]},
    ).json()
    print(sale["address"], sale["closedAt"], sale["closedPrice"])
    break
```

JavaScript (Node 18+, no dependencies):

```js
const headers = { "x-api-key": process.env.LAYERCITY_API_KEY };
const base = "https://data.layercity.com/s";

const today = await (await fetch(`${base}/sales/today?limit=100`, { headers })).json();
console.log(`${today.pagination.count} homes listed for sale today`);

const sale = await (await fetch(`${base}/sales/${today.listings[0].id}`, { headers })).json();
const { rental_price } = await (await fetch(`${base}/sales/estimate/rent/${sale.id}`, { headers })).json();
console.log(sale.address, sale.price, "estimated rent", rental_price);
```

## Endpoints

All paths are under `https://data.layercity.com/s`.

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/sales/search` | Homes for sale by area, price, beds, baths, HOA, taxes, type and amenities |
| GET | `/sales/past/search` | Sold and off-market sales, filterable by status and closing date |
| GET | `/sales/today` | Homes listed for sale today, across every area |
| GET | `/sales/{id}` | One sale: price, closing price, sqft, HOA, taxes, amenities, description, agents, photos, floor plans, nearby subways, price history |
| GET | `/sales/url?url=` | The same record, looked up by a StreetEasy listing URL |
| GET | `/sales/estimate/rent/{id}` | Estimated monthly rent for a home for sale (`{"rental_price": 4520}`) |
| GET | `/rentals/search` | Rentals by area, price, beds, baths and no-fee |
| GET | `/rentals/past/search` | Rented and off-market rentals |
| GET | `/rentals/{id}` | One rental: address, price, beds, baths, sqft, availability date, no-fee flag, amenities, agents, photos, nearby subways |
| GET | `/rentals/url?url=` | The same record, looked up by a StreetEasy listing URL |
| GET | `/buildings/search` | Buildings by area |

Search endpoints return `{"pagination": {"count", "nextOffset"}, "listings": [...]}`. `nextOffset` is present when there are more pages. Results are ordered by listing id (newest first), not by price, so sort client-side if you need the cheapest.

### Useful query parameters

| Parameter | Endpoints | Notes |
| --- | --- | --- |
| `areas` | all searches (required) | Comma-separated StreetEasy area slugs, e.g. `williamsburg`, `west-village`, `all-downtown`, `jersey-city`. A parent area includes its sub-areas (`williamsburg` includes `east-williamsburg`). [List available areas](https://layercity.com/docs/streeteasy/areas). |
| `minPrice`, `maxPrice` | sales, rentals | Asking price (monthly rent for rentals) |
| `minBeds`, `maxBeds`, `minBaths` | sales, rentals | |
| `noFee` | rentals | `true` for no-fee rentals only |
| `maxHoa`, `maxTax` | sales | Monthly common charges / taxes |
| `types` | sales | e.g. `condo`, `coop`, `condop`, `house`, `townhouse`, `multi_family` |
| `amenities` | sales | e.g. `washer_dryer`, `dishwasher`, `doorman`, `elevator`, `laundry`, `private_outdoor_space` |
| `status` | past searches | e.g. `sold`, `closed`, `delisted`, `temporary_off_market` |
| `closedAfter` | past searches | `YYYY-MM-DD` |
| `limit`, `offset` | all searches | Page size up to 500 (default 100) |

Some fields worth knowing: `price` and `closedPrice` (closing price where recorded), `ppsqft`, `sqft` (`0` when the listing gives no size), `monthlyHoa`, `monthlyTax`, `daysOnMarket`, `listedAt`, `closedAt`, `propertyType`, `neighborhood`, `borough`, `noFee` (rentals), `availableFrom` (rentals), `subways` (line, routes, distance in miles). On sales, `priceHistory` is a JSON-encoded string of `{date, price, event}` entries (`LISTED`, `IN_CONTRACT`, `SOLD`...): parse it with `json.loads` / `JSON.parse`.

## Examples

Set your key first: `export LAYERCITY_API_KEY=your_key` (or copy `.env.example` to `.env` and load it).

| Task | Python | JavaScript |
| --- | --- | --- |
| Cheapest no-fee rentals in a neighborhood (e.g. Williamsburg, 1+ bed, under $4,500), with details for the top few | [find_rentals.py](examples/python/find_rentals.py) | [find_rentals.mjs](examples/javascript/find_rentals.mjs) |
| Recent sold prices in a neighborhood (e.g. West Village): closing price, price per sq ft, medians | [sold_prices.py](examples/python/sold_prices.py) | [sold_prices.mjs](examples/javascript/sold_prices.mjs) |
| Homes listed for sale today | [new_listings_today.py](examples/python/new_listings_today.py) | [new_listings_today.mjs](examples/javascript/new_listings_today.mjs) |
| What a home for sale would rent for, and its gross yield at the asking price | [rent_estimate.py](examples/python/rent_estimate.py) | [rent_estimate.mjs](examples/javascript/rent_estimate.mjs) |
| A few raw calls | [curl.sh](examples/curl.sh) | |

```bash
cd examples/python && pip install -r requirements.txt
python find_rentals.py williamsburg 4500 1 3
python sold_prices.py west-village 90 8
python new_listings_today.py 3
python rent_estimate.py 1861331

cd ../javascript
node find_rentals.mjs williamsburg 4500 1 3
node sold_prices.mjs west-village 90 8
node new_listings_today.mjs 3
node rent_estimate.mjs 1861331
```

Sample output of `sold_prices.py`:

```
36 homes sold in west-village since 2026-09-29; details for 8 of them:

2026-12-11  176 Perry Street #10S                  5 bd  closed $24,000,000  asked $28,750,000  $2,182/sqft
2026-12-03  63 Downing Street #8A                  1 bd  closed  $1,750,000  asked  $1,750,000  $2,111/sqft
2026-12-01  63 Downing Street #6A                  1 bd  closed  $1,500,000  asked  $1,500,000  $1,809/sqft
...
Median closing price: $2,056,000
Median price per sq ft: $2,111
```

Sample output of `rent_estimate.py`:

```
240 East 76th Street #3V, lenox-hill (1 bd/1 ba condop)
Asking price:        $815,000
Estimated rent:      $4,520/mo
Gross yield:         6.66%
```

Each search is one request and each detail lookup is one more, so the examples fetch details only for a handful of listings.

## Use it from an AI assistant (MCP)

MCP server (Streamable HTTP): `https://data.layercity.com/mcp/streeteasy` (registry name `com.layercity/streeteasy`).
Add the URL to your client and it signs you in with OAuth (an emailed code; new users get a free key). You can also send your key as `Authorization: Bearer <key>`.

Tools: `search_sales`, `search_rentals`, `search_past_sales`, `get_sale`, `estimate_rent`, `list_areas`.

Claude Code:

```bash
claude mcp add --transport http streeteasy https://data.layercity.com/mcp/streeteasy
```

Claude Desktop / claude.ai: Settings > Connectors > Add custom connector, URL `https://data.layercity.com/mcp/streeteasy`. Or in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "streeteasy": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://data.layercity.com/mcp/streeteasy"]
    }
  }
}
```

Cursor (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "streeteasy": {
      "url": "https://data.layercity.com/mcp/streeteasy"
    }
  }
}
```

Then ask things like "cheapest no-fee 1-bedrooms in Williamsburg under $4,500" or "what did 2-bedrooms in the West Village sell for this quarter?".

## Pricing, freshness and coverage

Get 1,000 free requests per dataset each month. Paid plans start at $29/month for 15,000 requests shared across datasets. Extra requests are optional. [See current pricing and limits](https://layercity.com/api-key).

- A free key returns `402` when its allowance runs out. Wait for the monthly reset or follow `upgrade_url` to choose a plan with the same key.
- A paid plan returns `429` at its limit unless you enabled extra requests. Check `Retry-After` before retrying.
- Check `X-Free-Remaining` or `X-Plan-Remaining` to monitor usage.
- Freshness: new listings show up the same day; `/sales/today` returns homes listed today.
- Coverage: every StreetEasy area. 1M+ property records (sales, rentals, sold and past rentals) across 500+ neighborhoods in Manhattan, Brooklyn, Queens, the Bronx, Staten Island and New Jersey (Jersey City, Hoboken, Weehawken, Fort Lee and more).

## Other ways to get this data

- RapidAPI: [NYC Real Estate API](https://rapidapi.com/realestator/api/nyc-real-estate-api) (publisher realestator), the same API for RapidAPI subscribers.
- Apify: [StreetEasy Scraper](https://apify.com/layercity/streeteasy-scraper), no code: run searches from a form and export CSV, Excel or JSON, on a schedule if you like.

## FAQ

**Is there an official StreetEasy API?**
No. StreetEasy does not offer a public API for its listings. This is an independent, unofficial API by Layercity that returns StreetEasy's NYC and New Jersey listings as JSON, so you don't have to scrape the site.

**How do I get StreetEasy sold prices?**
Call `GET /s/sales/past/search?areas=<area>&status=sold&closedAfter=YYYY-MM-DD`, then `GET /s/sales/{id}` for each listing's `closedPrice`, `closedAt`, `sqft` and price history. See [sold_prices.py](examples/python/sold_prices.py).

**Can I find no-fee apartments?**
Yes: `GET /s/rentals/search?areas=<area>&noFee=true`. Combine with `minBeds`, `maxPrice` and the rest. See [find_rentals.py](examples/python/find_rentals.py).

**Does it cover New Jersey?**
Yes, including Jersey City (and its neighborhoods), Hoboken, Weehawken, Union City, North Bergen, Edgewater, Fort Lee and Bayonne.

**Can Claude or ChatGPT use it?**
Any MCP client can, through `https://data.layercity.com/mcp/streeteasy`. See the MCP section above.

## Links

- [API reference](https://layercity.com/docs/streeteasy) · [Markdown](https://layercity.com/docs/streeteasy.md)
- OpenAPI spec: https://data.layercity.com/s/openapi.json
- Dataset page: https://layercity.com/datasets/streeteasy (Markdown: https://layercity.com/datasets/streeteasy.md)
- NYC rent prices by neighborhood: https://layercity.com/rent/new-york
- Layercity for AI assistants: https://layercity.com/llms.txt
- Free API key: https://data.layercity.com/account
- Contact: hello@layercity.com

## License

MIT. See [LICENSE](LICENSE).
