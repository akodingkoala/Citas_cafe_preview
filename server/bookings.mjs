// npm run bookings               lists upcoming tables
// npm run bookings cancel CODE   cancels one
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore } from './reservations.mjs';
const store = openStore(process.env.RESERVATIONS_DB ?? join(fileURLToPath(new URL('..', import.meta.url)), 'data', 'reservations.db'));
const [action, code] = process.argv.slice(2);
if (action === 'cancel') console.log(store.cancel(String(code).toUpperCase()) ? 'Cancelled' : 'No booked table with that code');
else { const rows = store.list(); rows.length ? console.table(rows) : console.log('No upcoming tables'); }
