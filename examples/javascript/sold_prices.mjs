// Recent sold prices in a StreetEasy neighborhood: closing price, price per sq ft, medians.
//
// Usage: node sold_prices.mjs [area] [daysBack] [howMany]
//        node sold_prices.mjs west-village 90 8

import { get, median, money } from "./layercity.mjs";

const [area = "west-village", daysBack = "90", howMany = "8"] = process.argv.slice(2);

const closedAfter = new Date(Date.now() - Number(daysBack) * 86400000).toISOString().slice(0, 10);

// 1. Past sales that closed after a date. status=sold leaves out listings that
//    were simply taken off the market. Results come newest listing id first.
const search = await get("/sales/past/search", {
  areas: area,
  status: "sold",
  closedAfter,
  limit: 500,
});
const picked = search.listings.slice(0, Number(howMany));
console.log(
  `${search.pagination.count} homes sold in ${area} since ${closedAfter}; details for ${picked.length} of them:\n`,
);

// 2. The closing price and size live on the full record: one request per sale.
const sales = [];
for (const listing of picked) sales.push(await get(`/sales/${listing.id}`));
sales.sort((a, b) => (b.closedAt ?? "").localeCompare(a.closedAt ?? ""));

const closedPrices = [];
const perSqft = [];
for (const sale of sales) {
  const closed = sale.closedPrice;
  // sqft is 0 when the listing didn't state a size.
  const ppsf = closed && sale.sqft ? closed / sale.sqft : null;
  closedPrices.push(closed);
  perSqft.push(ppsf);
  console.log(
    `${sale.closedAt}  ${sale.address.slice(0, 38).padEnd(38)} ${sale.bedrooms} bd  ` +
      `closed ${money(closed).padStart(11)}  asked ${money(sale.price).padStart(11)}  ` +
      (ppsf ? `${money(ppsf)}/sqft` : "size n/a"),
  );
}

console.log(`\nMedian closing price: ${money(median(closedPrices))}`);
console.log(`Median price per sq ft: ${money(median(perSqft))}`);
