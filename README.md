# Citas Cafe

Landing page for Citas Cafe, 1715 Airline Hwy, Hollister

## Run it

- `npm run dev` opens the site on http://localhost:5200
- `npm run build`, then `npm start`, runs the finished version
- `npm run build:simple` makes `citas-cafe-online`, a copy with no booking form that any file host can serve. It asks search engines not to list it
- `npm run bookings` lists upcoming tables, `npm run bookings cancel CODE` cancels one
- `npm test` checks the booking rules

## Change it

- `src/data.ts` holds the hours, address, menu, ring cards and Instagram posts
- `server/reservations.mjs` holds the booking rules: hours, seats per time, closed days
- `art/` holds the paintings. `npm run art` repaints them all, `node art/make.mjs latte` repaints one. Needs Chrome

React Bits components are in `src/reactbits` with their licence. The circle gallery and exploded view were written for this site
