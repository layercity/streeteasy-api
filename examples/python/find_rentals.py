"""Cheapest no-fee rentals in a StreetEasy neighborhood, with details for the top few.

Usage: python find_rentals.py [area] [max_price] [min_beds] [top]
       python find_rentals.py williamsburg 4500 1 3
"""

import sys

from layercity import get, money

area = sys.argv[1] if len(sys.argv) > 1 else "williamsburg"
max_price = int(sys.argv[2]) if len(sys.argv) > 2 else 4500
min_beds = int(sys.argv[3]) if len(sys.argv) > 3 else 1
top = int(sys.argv[4]) if len(sys.argv) > 4 else 3

# 1. Search. Results are slim (id, price, status, lat/lng, url) and ordered by id,
#    not price, so fetch up to 500 at once and sort them ourselves.
search = get(
    "/rentals/search",
    {"areas": area, "noFee": "true", "minBeds": min_beds, "maxPrice": max_price, "limit": 500},
)
listings = sorted(search["listings"], key=lambda l: l["price"])
print("{} no-fee rentals in {} with {}+ bed under {}".format(
    search["pagination"]["count"], area, min_beds, money(max_price)))

# 2. Full details (address, beds, sqft, availability, subways...) for the cheapest few.
#    Each detail call is one request, so keep `top` small.
for listing in listings[:top]:
    rental = get("/rentals/" + listing["id"])
    nearest = (rental.get("subways") or [{}])[0]
    print("\n{}/mo  {}  ({})".format(money(rental["price"]), rental["address"], rental["neighborhood"]))
    print("  {} bed, {} bath, {} sqft, available {}".format(
        rental["bedrooms"], rental["bathrooms"], rental["sqft"] or "?", rental["availableFrom"]))
    if nearest:
        print("  nearest subway: {} ({}) {} mi".format(
            "/".join(nearest["routes"]), nearest["line"], nearest["distance"]))
    print("  " + listing["url"])
