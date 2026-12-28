// Cheapest no-fee rentals in a StreetEasy neighborhood, with details for the top few.
//
// Usage: node find_rentals.mjs [area] [maxPrice] [minBeds] [top]
//        node find_rentals.mjs williamsburg 4500 1 3

import { get, money } from "./layercity.mjs";

const [area = "williamsburg", maxPrice = "4500", minBeds = "1", top = "3"] = process.argv.slice(2);

// 1. Search. Results are slim (id, price, status, lat/lng, url) and ordered by id,
//    not price, so fetch up to 500 at once and sort them ourselves.
const search = await get("/rentals/search", {
  areas: area,
  noFee: "true",
  minBeds,
  maxPrice,
  limit: 500,
});
const listings = search.listings.sort((a, b) => a.price - b.price);
console.log(
  `${search.pagination.count} no-fee rentals in ${area} with ${minBeds}+ bed under ${money(Number(maxPrice))}`,
);

// 2. Full details (address, beds, sqft, availability, subways...) for the cheapest few.
//    Each detail call is one request, so keep `top` small.
for (const listing of listings.slice(0, Number(top))) {
  const rental = await get(`/rentals/${listing.id}`);
  const nearest = rental.subways?.[0];
  console.log(`\n${money(rental.price)}/mo  ${rental.address}  (${rental.neighborhood})`);
  console.log(
    `  ${rental.bedrooms} bed, ${rental.bathrooms} bath, ${rental.sqft || "?"} sqft, available ${rental.availableFrom}`,
  );
  if (nearest) {
    console.log(`  nearest subway: ${nearest.routes.join("/")} (${nearest.line}) ${nearest.distance} mi`);
  }
  console.log(`  ${listing.url}`);
}
