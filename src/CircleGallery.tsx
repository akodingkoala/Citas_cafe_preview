import { useEffect, useRef, useState } from 'react';
import type { Pick } from './data';

const SPIN = 5; // degrees a second when nobody is touching it
const rad = Math.PI / 180;

/** A ring of pictures you can throw. Tap one to bring it to the middle; tap again, or press Escape, to put it back. */
export default function CircleGallery({ items, onPick }: { items: Pick[]; onPick: (i: number) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(-1);
  const live = useRef({ open: -1, wake: () => {} });

  const choose = (i: number) => { live.current.open = i; setOpen(i); onPick(i); live.current.wake(); };

  useEffect(() => {
    const el = host.current!, n = items.length, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = -90, speed = 0, fan = still ? 1 : 0, raf = 0, last = 0, seen = false, hover = false, focus = false;
    let drag: { id: number; a: number; t: number; far: number } | null = null, moved = false;
    let R = 0, focusScale = 2;
    const lift = new Float32Array(n);

    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight, s = Math.min(h, w * 1.18), card = s * 0.255;
      el.style.setProperty('--card', `${card}px`);
      R = s / 2 - card * 0.625 - 10;
      focusScale = Math.min((h * 0.86) / (card * 1.25), (w * 0.88) / card);
      wake();
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      const { open } = live.current;
      if (fan < 1) fan = Math.min(1, fan + dt / 1.3);
      const f = 1 - Math.pow(1 - fan, 4);
      if (!drag) {
        const rest = still || hover || focus || open >= 0 ? 0 : SPIN;
        speed += (rest - speed) * (1 - Math.exp(-dt * 2.2));
        angle += speed * dt;
      }
      let busy = fan < 1 || !!drag || Math.abs(speed) > 0.02;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const goal = i === open ? 1 : 0;
        lift[i] = still ? goal : lift[i] + (goal - lift[i]) * (1 - Math.exp(-dt * 9));
        if (Math.abs(goal - lift[i]) < 0.002) lift[i] = goal; else busy = true;
        const o = lift[i], a = angle + (i / n) * 360 * f, r = R * f * (1 - o);
        const turn = ((((a + 90) % 360) + 540) % 360) - 180;
        c.style.transform = `translate(-50%, -50%) translate(${Math.cos(a * rad) * r}px, ${Math.sin(a * rad) * r}px) rotate(${turn * (1 - o)}deg) scale(${1 + (focusScale - 1) * o})`;
        c.style.zIndex = o > 0.01 ? '20' : String(i);
      });
      if (busy && seen) raf = requestAnimationFrame(frame); else last = 0;
    };
    const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
    live.current.wake = wake;

    const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) / rad; };
    const down = (e: PointerEvent) => { if (e.button || live.current.open >= 0) return; drag = { id: e.pointerId, a: at(e), t: e.timeStamp, far: 0 }; moved = false; speed = 0; wake(); };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = at(e), d = ((a - drag.a + 540) % 360) - 180, dt = Math.max(8, e.timeStamp - drag.t) / 1000;
      drag.far += Math.abs(d); drag.a = a; drag.t = e.timeStamp; angle += d;
      speed = speed * 0.6 + Math.max(-540, Math.min(540, d / dt)) * 0.4;
      if (drag.far > 2 && !moved) { moved = true; el.setPointerCapture(e.pointerId); }
      wake();
    };
    const up = () => { drag = null; wake(); };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    const enter = (e: PointerEvent) => { hover = e.pointerType === 'mouse'; };
    const leave = () => { hover = false; wake(); };
    const inn = (e: FocusEvent) => { focus = (e.target as HTMLElement).matches(':focus-visible'); };
    const out = () => { focus = false; wake(); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && live.current.open >= 0) return choose(-1);
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && live.current.open < 0) { e.preventDefault(); speed = e.key === 'ArrowRight' ? 90 : -90; wake(); }
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true); el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave);
    el.addEventListener('focusin', inn); el.addEventListener('focusout', out); el.addEventListener('keydown', key);
    const size = new ResizeObserver(measure); size.observe(el);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { threshold: 0.15 }); view.observe(el);
    return () => {
      cancelAnimationFrame(raf); size.disconnect(); view.disconnect();
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', inn); el.removeEventListener('focusout', out); el.removeEventListener('keydown', key);
    };
  }, [items]);

  return (
    <div className="ring" ref={host} role="group" aria-label="Drinks and food. Drag or use the arrow keys to spin." data-open={open >= 0 || undefined} onClick={() => open >= 0 && choose(-1)}>
      <img className="ring__sun" src="/art/sun.webp" alt="" draggable={false} />
      {items.map((it, i) => (
        <button key={it.name} type="button" className="ring__card" aria-pressed={i === open} aria-label={it.name} tabIndex={open >= 0 && i !== open ? -1 : 0}
          ref={el => { cards.current[i] = el; }} onClick={e => { e.stopPropagation(); choose(open >= 0 ? -1 : i); }}>
          <img src={it.art} alt="" width={640} height={800} draggable={false} />
        </button>
      ))}
    </div>
  );
}
