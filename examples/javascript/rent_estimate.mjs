// What a StreetEasy home for sale would rent for, and its gross yield at the asking price.
//
// Usage: node rent_estimate.mjs [saleId]
//        node rent_estimate.mjs 1861331
// With no id, it uses the first home listed for sale today.

import { get, money } from "./layercity.mjs";

const saleId = process.argv[2] ?? (await get("/sales/today", { limit: 1 })).listings[0].id;

// 1. The listing: asking price, plus monthly common charges (HOA) and taxes.
const sale = await get(`/sales/${saleId}`);

// 2. Layercity's model estimate of the monthly rent.
const { rental_price: rent } = await get(`/sales/estimate/rent/${saleId}`);

const price = sale.price;
const carrying = (sale.monthlyHoa ?? 0) + (sale.monthlyTax ?? 0);
const grossYield = ((rent * 12) / price) * 100;

console.log(
  `${sale.address}, ${sale.neighborhood} (${sale.bedrooms} bd/${sale.bathrooms} ba ${sale.propertyType})`,
);
console.log(`Asking price:        ${money(price)}`);
console.log(`Estimated rent:      ${money(rent)}/mo`);
console.log(`Gross yield:         ${grossYield.toFixed(2)}%`);
console.log(`HOA + tax:           ${money(carrying)}/mo`);
console.log(
  `Rent minus HOA+tax:  ${money(rent - carrying)}/mo  (${(((rent - carrying) * 12) / price * 100).toFixed(2)}% of price per year)`,
);
