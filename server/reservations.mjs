// Reservation rules and storage. Change the numbers here to suit the shop.
import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const rules = {
  timeZone: 'America/Los_Angeles',
  first: 7 * 60, // first table, 7:00 am
  last: 14 * 60, // last table, 2:00 pm (closes at 3)
  step: 30, // a table every 30 minutes
  stay: 60, // minutes a table is held
  seats: 24, // seats offered online at once; the rest stay for walk-ins
  maxParty: 8,
  daysAhead: 30,
  notice: 30 // minutes of notice needed today
};

const pad = n => String(n).padStart(2, '0');
export const toTime = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const toMinutes = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export function localNow(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: rules.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(date).map(x => [x.type, x.value])
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** Closed on Thanksgiving and Christmas Day, as in the holiday hours they post. */
export function isHoliday(date) {
  if (date.endsWith('-12-25')) return true;
  const day = Number(date.slice(8));
  return date.slice(5, 7) === '11' && day >= 22 && day <= 28 && new Date(`${date}T00:00:00Z`).getUTCDay() === 4;
}

const dayNumber = d => Date.parse(`${d}T00:00:00Z`) / 86400000;
const isDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(dayNumber(d)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

export class BookingError extends Error {
  constructor(message, status = 400, field) { super(message); this.status = status; this.field = field; }
}

export function openStore(file, clock = () => new Date()) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS reservations (
    code TEXT PRIMARY KEY, date TEXT NOT NULL, minutes INTEGER NOT NULL, party INTEGER NOT NULL,
    name TEXT NOT NULL, phone TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'booked', created TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_day ON reservations(date, status);`);
  const forDay = db.prepare(`SELECT minutes, party FROM reservations WHERE date = ? AND status = 'booked'`);
  const insert = db.prepare(`INSERT INTO reservations (code, date, minutes, party, name, phone, created) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const twin = db.prepare(`SELECT code FROM reservations WHERE date = ? AND phone = ? AND status = 'booked'`);

  function checkDay(date, party) {
    if (!isDate(date)) throw new BookingError('Pick a date', 400, 'date');
    if (!Number.isInteger(party) || party < 1 || party > rules.maxParty) throw new BookingError(`Tables are for 1 to ${rules.maxParty}`, 400, 'party');
    const now = localNow(clock());
    const ahead = dayNumber(date) - dayNumber(now.date);
    if (ahead < 0 || ahead > rules.daysAhead) throw new BookingError(`Pick a date in the next ${rules.daysAhead} days`, 400, 'date');
    return ahead === 0 ? now.minutes + rules.notice : 0;
  }

  // Seats taken at the busiest moment of a stay that starts at `start`.
  function peak(rows, start) {
    let most = 0;
    for (let t = start; t < start + rules.stay; t += rules.step) {
      let taken = 0;
      for (const r of rows) if (r.minutes <= t && t < r.minutes + rules.stay) taken += r.party;
      most = Math.max(most, taken);
    }
    return most;
  }

  function availability(date, party) {
    const earliest = checkDay(date, party);
    if (isHoliday(date)) return [];
    const rows = forDay.all(date);
    const slots = [];
    for (let m = rules.first; m <= rules.last; m += rules.step)
      slots.push({ time: toTime(m), open: m >= earliest && peak(rows, m) + party <= rules.seats });
    return slots;
  }

  function book({ date, time, party, name, phone } = {}) {
    const slot = availability(date, party).find(s => s.time === time);
    if (!slot) throw new BookingError('Pick a time', 400, 'time');
    if (!slot.open) throw new BookingError('That time just filled up. Pick another', 409, 'time');
    name = typeof name === 'string' ? name.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '';
    if (!name || name.length > 60) throw new BookingError('Add a name', 400, 'name');
    const digits = (typeof phone === 'string' ? phone : '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (digits.length !== 10) throw new BookingError('Add a 10-digit phone number', 400, 'phone');
    if (twin.get(date, digits)) throw new BookingError('This number already has a table that day', 409, 'phone');
    const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join('');
    insert.run(code, date, toMinutes(time), party, name, digits, clock().toISOString());
    return { code, date, time, party, name };
  }

  return {
    availability, book,
    list: () => db.prepare(`SELECT * FROM reservations WHERE date >= ? ORDER BY date, minutes`).all(localNow(clock()).date).map(r => ({ code: r.code, date: r.date, time: toTime(r.minutes), party: r.party, name: r.name, phone: r.phone, status: r.status })),
    cancel: code => db.prepare(`UPDATE reservations SET status = 'cancelled' WHERE code = ? AND status = 'booked'`).run(code).changes > 0,
    close: () => db.close()
  };
}

/** Handles /api/*. Returns false when the request is for something else. */
export function createApi(store) {
  const hits = new Map();
  const limited = ip => {
    const now = Date.now();
    if (hits.size > 5000) hits.clear();
    const recent = (hits.get(ip) ?? []).filter(t => now - t < 600000);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > 20;
  };
  const send = (res, status, body) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  return async (req, res) => {
    const url = new URL(req.url, 'http://local');
    if (!url.pathname.startsWith('/api/')) return false;
    try {
      if (req.method === 'GET' && url.pathname === '/api/availability') {
        send(res, 200, { slots: store.availability(url.searchParams.get('date'), Number(url.searchParams.get('party'))) });
      } else if (req.method === 'POST' && url.pathname === '/api/reservations') {
        if (!/^application\/json/.test(req.headers['content-type'] ?? '')) throw new BookingError('Send JSON', 415);
        if (limited(req.socket.remoteAddress)) throw new BookingError('Too many tries. Wait a few minutes', 429);
        let raw = '';
        for await (const chunk of req) { raw += chunk; if (raw.length > 4000) throw new BookingError('Too long', 413); }
        let body;
        try { body = JSON.parse(raw); } catch { throw new BookingError('Send JSON'); }
        send(res, 201, store.book(body ?? {}));
      } else send(res, 404, { error: 'Not found' });
    } catch (err) {
      if (!(err instanceof BookingError)) console.error(err);
      send(res, err.status ?? 500, { error: err instanceof BookingError ? err.message : 'Something went wrong. Call us instead', field: err.field });
    }
    return true;
  };
}
