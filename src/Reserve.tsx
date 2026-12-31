import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { shop } from './data';

type Slot = { time: string; open: boolean };
type Booked = { code: string; date: string; time: string; party: number; name: string };

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const shift = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const label = (d: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(new Date(`${d}T00:00:00Z`));
const clock = (t: string) => { const h = Number(t.slice(0, 2)); return `${h > 12 ? h - 12 : h}:${t.slice(3)} ${h < 12 ? 'am' : 'pm'}`; };

export default function Reserve() {
  const [start] = useState(today);
  const [date, setDate] = useState(() => shift(start, 1));
  const [party, setParty] = useState(2);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [down, setDown] = useState(false);
  const [time, setTime] = useState('');
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState<Booked | null>(null);
  const [refresh, setRefresh] = useState(0);
  const id = useId();
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetch(`/api/availability?date=${date}&party=${party}`, { signal: ctl.signal })
      .then(async r => { if (!r.ok) throw new Error(); return (await r.json()).slots as Slot[]; })
      .then(s => { setSlots(s); setDown(false); setTime(t => (s.some(x => x.time === t && x.open) ? t : '')); })
      .catch(() => { if (!ctl.signal.aborted) { setSlots(null); setDown(true); } });
    return () => ctl.abort();
  }, [date, party, refresh]);

  useEffect(() => { if (booked) done.current?.focus(); }, [booked]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!time) return setError({ text: 'Pick a time', field: 'time' });
    setBusy(true);
    setError(null);
    try {
      const r = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ date, time, party, name: data.get('name'), phone: data.get('phone') })
      });
      const body = await r.json();
      if (!r.ok) {
        setError({ text: body.error, field: body.field });
        if (body.field === 'time') setRefresh(n => n + 1);
        else (form.elements.namedItem(body.field) as HTMLElement | null)?.focus();
      } else setBooked(body);
    } catch {
      setError({ text: 'That didn’t go through. Try again' });
    } finally {
      setBusy(false);
    }
  }

  if (booked) return (
    <div className="ticket ticket--done">
      <h3 ref={done} tabIndex={-1}>See you {label(booked.date, { weekday: 'long' })}, {booked.name}</h3>
      <dl>
        <div><dt>When</dt><dd>{label(booked.date, { month: 'long', day: 'numeric' })}, {clock(booked.time)}</dd></div>
        <div><dt>Table for</dt><dd>{booked.party}</dd></div>
        <div><dt>Code</dt><dd>{booked.code}</dd></div>
      </dl>
      <p>To change it, <a href={shop.message} target="_blank" rel="noreferrer">message us</a> with your code</p>
      <button className="btn btn--dark" type="button" onClick={() => { setBooked(null); setTime(''); setRefresh(n => n + 1); }}>Book another</button>
    </div>
  );

  const bad = (f: string) => (error?.field === f ? { 'aria-invalid': true, 'aria-describedby': `${id}-err` } : {});
  return (
    <form className="ticket" onSubmit={submit} noValidate>
      <fieldset>
        <legend>Day</legend>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => shift(start, i)).map((d, i) => (
            <label key={d} className="chip chip--day">
              <input type="radio" name="day" value={d} checked={d === date} onChange={() => setDate(d)} />
              <span><small>{i === 0 ? 'Today' : label(d, { weekday: 'short' })}</small>{label(d, { day: 'numeric' })}</span>
            </label>
          ))}
        </div>
        <label className="later">Another day
          <input type="date" min={start} max={shift(start, 30)} value={date} onChange={e => e.target.value && setDate(e.target.value)} />
        </label>
      </fieldset>
      <div className="party" role="group" aria-label="Party size">
        <span>Table for</span>
        <button type="button" aria-label="Fewer people" disabled={party <= 1} onClick={() => setParty(p => p - 1)}><Minus size={18} strokeWidth={1.5} /></button>
        <output aria-live="polite">{party}</output>
        <button type="button" aria-label="More people" disabled={party >= 8} onClick={() => setParty(p => p + 1)}><Plus size={18} strokeWidth={1.5} /></button>
      </div>
      <fieldset {...bad('time')}>
        <legend>Time</legend>
        {down ? <p className="note">Online booking is offline. <a href={shop.message} target="_blank" rel="noreferrer">Message us</a></p>
          : slots && !slots.some(s => s.open) ? <p className="note">{slots.length ? 'No tables left that day' : 'Closed that day'}</p>
          : <div className="times">
              {(slots ?? []).map(s => (
                <label key={s.time} className="chip">
                  <input type="radio" name="time" value={s.time} disabled={!s.open} checked={s.time === time} onChange={() => { setTime(s.time); setError(null); }} />
                  <span>{clock(s.time)}</span>
                </label>
              ))}
            </div>}
      </fieldset>
      <div className="who">
        <label>Name<input name="name" autoComplete="name" maxLength={60} required {...bad('name')} /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={24} required {...bad('phone')} /></label>
      </div>
      <p id={`${id}-err`} className="err" role="alert">{error?.text}</p>
      <button className="btn btn--sage btn--wide" type="submit" disabled={busy || down}>{busy ? 'Booking' : 'Book a table'}</button>
    </form>
  );
}
