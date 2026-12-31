import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, rules, isHoliday } from './reservations.mjs';
// 10:10 am in Hollister on Jan 5, 2027
const clock = () => new Date('2027-01-05T18:10:00Z');
const open = () => openStore(':memory:', clock);
let n = 0;
const guest = o => ({ date: '2027-01-06', time: '09:00', party: 4, name: 'Test Guest', phone: `831555${String(++n).padStart(4, '0')}`, ...o });
const at = (s, time, party = 1, date = '2027-01-06') => s.availability(date, party).find(x => x.time === time).open;

test('offers 7:00 to 1:00 every half hour', () => {
  const t = open().availability('2027-01-06', 2).map(s => s.time);
  assert.equal(t.length, 15); assert.equal(t[0], '07:00'); assert.equal(t.at(-1), '14:00');
});
test('today needs 30 minutes of notice, in Hollister time', () => {
  const s = open();
  assert.equal(at(s, '10:30', 2, '2027-01-05'), false);
  assert.equal(at(s, '11:00', 2, '2027-01-05'), true);
});
test('never seats more than the limit, counting overlapping stays', () => {
  const s = open();
  for (let i = 0; i < 3; i++) s.book(guest({ party: 8 }));
  assert.equal(at(s, '09:00'), false); assert.equal(at(s, '09:30'), false); assert.equal(at(s, '08:30'), false);
  assert.equal(at(s, '08:00'), true); assert.equal(at(s, '10:00'), true);
  assert.throws(() => s.book(guest()), { status: 409 });
});
test('staggered stays are not double counted', () => {
  const s = open();
  s.book(guest({ time: '08:30', party: 8 })); s.book(guest({ time: '08:30', party: 8 })); s.book(guest({ time: '09:30', party: 8 }));
  assert.equal(at(s, '09:00', 8), true);
});
test('cancelling frees the seats', () => {
  const s = open(); const all = [1, 2, 3].map(() => s.book(guest({ party: 8 })));
  assert.equal(s.cancel(all[0].code), true); assert.equal(at(s, '09:00', 8), true); assert.equal(s.cancel(all[0].code), false);
});
test('rejects bad input', () => {
  const s = open();
  for (const [o, field] of [[{ date: '2027-02-30' }, 'date'], [{ date: '2027-01-04' }, 'date'], [{ date: '2027-03-05' }, 'date'], [{ party: 9 }, 'party'], [{ party: '4' }, 'party'], [{ time: '15:00' }, 'time'], [{ time: null }, 'time'], [{ name: ' ' }, 'name'], [{ name: 5 }, 'name'], [{ phone: '123' }, 'phone']])
    assert.throws(() => s.book(guest(o)), { field }, JSON.stringify(o));
  assert.throws(() => s.book());
});
test('one table per phone per day', () => {
  const s = open(); s.book(guest({ phone: '(831) 555-9999' }));
  assert.throws(() => s.book(guest({ phone: '+1 831 555 9999', time: '11:00' })), { status: 409, field: 'phone' });
  assert.ok(rules.maxParty === 8);
});

test('closed on Thanksgiving and Christmas', () => {
  assert.deepEqual(['2026-11-26', '2027-11-25', '2026-12-25'].map(isHoliday), [true, true, true]);
  assert.deepEqual(['2026-11-19', '2026-11-27', '2026-12-24', '2027-01-01'].map(isHoliday), [false, false, false, false]);
});
