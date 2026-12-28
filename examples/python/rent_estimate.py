"""What a StreetEasy home for sale would rent for, and its gross yield at the asking price.

Usage: python rent_estimate.py [sale_id]
       python rent_estimate.py 1861331
With no id, it uses the first home listed for sale today.
"""

import sys

from layercity import get, money

if len(sys.argv) > 1:
    sale_id = sys.argv[1]
else:
    sale_id = get("/sales/today", {"limit": 1})["listings"][0]["id"]

# 1. The listing: asking price, plus monthly common charges (HOA) and taxes.
sale = get("/sales/" + sale_id)

# 2. Layercity's model estimate of the monthly rent.
rent = get("/sales/estimate/rent/" + sale_id)["rental_price"]

price = sale["price"]
carrying = (sale["monthlyHoa"] or 0) + (sale["monthlyTax"] or 0)
gross_yield = rent * 12 / price * 100

print("{}, {} ({} bd/{} ba {})".format(
    sale["address"], sale["neighborhood"], sale["bedrooms"], sale["bathrooms"], sale["propertyType"]))
print("Asking price:        {}".format(money(price)))
print("Estimated rent:      {}/mo".format(money(rent)))
print("Gross yield:         {:.2f}%".format(gross_yield))
print("HOA + tax:           {}/mo".format(money(carrying)))
print("Rent minus HOA+tax:  {}/mo  ({:.2f}% of price per year)".format(
    money(rent - carrying), (rent - carrying) * 12 / price * 100))
