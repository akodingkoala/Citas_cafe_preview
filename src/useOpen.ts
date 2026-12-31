import { useEffect, useState } from 'react';
import { shop } from './data';

const read = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = Number(p.day), hour = Number(p.hour);
  const holiday = (p.month === '12' && day === 25) || (p.month === '11' && p.weekday === 'Thu' && day >= 22 && day <= 28);
  return !holiday && hour >= shop.opens && hour < shop.closes;
};

/** Whether the cafe is open right now, by Hollister time. Closed Thanksgiving and Christmas Day. */
export function useOpen() {
  const [open, setOpen] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setOpen(read()), 20000);
    return () => clearInterval(id);
  }, []);
  return open;
}
