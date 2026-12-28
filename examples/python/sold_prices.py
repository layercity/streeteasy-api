"""Recent sold prices in a StreetEasy neighborhood: closing price, price per sq ft, medians.

Usage: python sold_prices.py [area] [days_back] [how_many]
       python sold_prices.py west-village 90 8
"""

import sys
from datetime import date, timedelta

from layercity import get, median, money

area = sys.argv[1] if len(sys.argv) > 1 else "west-village"
days_back = int(sys.argv[2]) if len(sys.argv) > 2 else 90
how_many = int(sys.argv[3]) if len(sys.argv) > 3 else 8

closed_after = (date.today() - timedelta(days=days_back)).isoformat()

# 1. Past sales that closed after a date. status=sold leaves out listings that
#    were simply taken off the market. Results come newest listing id first.
search = get(
    "/sales/past/search",
    {"areas": area, "status": "sold", "closedAfter": closed_after, "limit": 500},
)
print("{} homes sold in {} since {}; details for {} of them:\n".format(
    search["pagination"]["count"], area, closed_after, min(how_many, len(search["listings"]))))

# 2. The closing price and size live on the full record: one request per sale.
sales = [get("/sales/" + listing["id"]) for listing in search["listings"][:how_many]]
sales.sort(key=lambda s: s["closedAt"] or "", reverse=True)

closed_prices, per_sqft = [], []
for sale in sales:
    closed = sale["closedPrice"]
    # sqft is 0 when the listing didn't state a size.
    ppsf = closed / sale["sqft"] if closed and sale["sqft"] else None
    closed_prices.append(closed)
    per_sqft.append(ppsf)
    print("{}  {:<38} {} bd  closed {:>11}  asked {:>11}  {}".format(
        sale["closedAt"], sale["address"][:38], sale["bedrooms"], money(closed),
        money(sale["price"]), money(ppsf) + "/sqft" if ppsf else "size n/a"))

print("\nMedian closing price: {}".format(money(median(closed_prices))))
print("Median price per sq ft: {}".format(money(median(per_sqft))))
