"""Homes listed for sale on StreetEasy today, across NYC and New Jersey.

Usage: python new_listings_today.py [details]
       python new_listings_today.py 3     # full details for the first 3
"""

import sys

from layercity import get, money

details = int(sys.argv[1]) if len(sys.argv) > 1 else 3

# 1. Every sale listed today, in one request (up to 500 per page; use offset for more).
today = get("/sales/today", {"limit": 500})
listings = today["listings"]
print("{} homes listed for sale today".format(today["pagination"]["count"]))

# 2. Address, size and area for the first few (one request each).
for listing in listings[:details]:
    sale = get("/sales/" + listing["id"])
    print("{:>12}  {} bd/{} ba  {:<40} {} ({})  {}".format(
        money(sale["price"]), sale["bedrooms"], sale["bathrooms"], sale["address"][:40],
        sale["neighborhood"], sale["propertyType"], listing["url"]))

# The rest, slim: price and link only.
for listing in listings[details:]:
    print("{:>12}  {}".format(money(listing["price"]), listing["url"]))
