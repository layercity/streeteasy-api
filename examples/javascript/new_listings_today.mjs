// Homes listed for sale on StreetEasy today, across NYC and New Jersey.
//
// Usage: node new_listings_today.mjs [details]
//        node new_listings_today.mjs 3     # full details for the first 3

import { get, money } from "./layercity.mjs";

const details = Number(process.argv[2] ?? 3);

// 1. Every sale listed today, in one request (up to 500 per page; use offset for more).
const today = await get("/sales/today", { limit: 500 });
console.log(`${today.pagination.count} homes listed for sale today`);

// 2. Address, size and area for the first few (one request each).
for (const listing of today.listings.slice(0, details)) {
  const sale = await get(`/sales/${listing.id}`);
  console.log(
    `${money(sale.price).padStart(12)}  ${sale.bedrooms} bd/${sale.bathrooms} ba  ` +
      `${sale.address.slice(0, 40).padEnd(40)} ${sale.neighborhood} (${sale.propertyType})  ${listing.url}`,
  );
}

// The rest, slim: price and link only.
for (const listing of today.listings.slice(details)) {
  console.log(`${money(listing.price).padStart(12)}  ${listing.url}`);
}
