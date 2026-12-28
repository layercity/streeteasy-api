#!/usr/bin/env bash
# A few raw calls to the Layercity StreetEasy API.
# Get a free key at https://data.layercity.com/account, then: export LAYERCITY_API_KEY=your_key
set -euo pipefail
: "${LAYERCITY_API_KEY:?Set LAYERCITY_API_KEY first (free key: https://data.layercity.com/account)}"
BASE=https://data.layercity.com/s
H="x-api-key: $LAYERCITY_API_KEY"

# No-fee rentals in Williamsburg, 1+ bed, up to $4,500 (slim results: id, price, status, lat/lng, url)
curl -s -H "$H" "$BASE/rentals/search?areas=williamsburg&noFee=true&minBeds=1&maxPrice=4500&limit=10"; echo

# Full record of one rental (address, sqft, availability, amenities, subways...)
# curl -s -H "$H" "$BASE/rentals/5227362"

# West Village homes sold since a date
# curl -s -H "$H" "$BASE/sales/past/search?areas=west-village&status=sold&closedAfter=2026-10-01&limit=20"

# Full record of one sale, with closedPrice and priceHistory
# curl -s -H "$H" "$BASE/sales/1853492"

# Homes listed for sale today
# curl -s -H "$H" "$BASE/sales/today?limit=50"

# Estimated monthly rent for a home for sale
# curl -s -H "$H" "$BASE/sales/estimate/rent/1861331"

# Condos for sale in Hoboken under $1M with a washer/dryer
# curl -s -H "$H" "$BASE/sales/search?areas=hoboken&types=condo&maxPrice=1000000&amenities=washer_dryer&limit=20"
