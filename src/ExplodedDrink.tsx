import { useEffect, useRef } from 'react';

/** Where each painted layer sits in the cup (home) and where it floats once apart (away). Cup units, 420 wide. */
const layers = [
  { name: 'chocolate', label: 'Spiced chocolate', side: 1, home: 268, away: -146, h: 210, turn: -2 },
  { name: 'espresso', label: 'Espresso', side: -1, home: 176, away: -340, h: 240, turn: 2.5 },
  { name: 'ice', label: 'Ice', side: 1, home: 60, away: -492, h: 190, turn: -3 },
  { name: 'milk', label: 'Milk', side: -1, home: 22, away: -690, h: 260, turn: 2 },
  { name: 'cream', label: 'Whipped cream', side: 1, home: -108, away: -850, h: 170, turn: -2.5 },
  { name: 'cocoa', label: 'Cinnamon and cocoa', side: -1, home: -124, away: -1026, h: 200, turn: 4 }
];
const BOTTOM = 470;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function ExplodedDrink() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const parts = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = matchMedia('(max-width: 860px)');
    let shown = still ? 1 : 0, raf = 0;
    const goal = () => {
      if (still) return 1;
      const r = track.current!.getBoundingClientRect();
      return clamp((-r.top / (r.height - innerHeight) - 0.04) / 0.72);
    };
    const paint = (p: number) => {
      // on phones the title sits above the drink, so the drink gets the space below it
      const head = narrow.matches ? text.current!.offsetTop + text.current!.offsetHeight : 0;
      const room = stage.current!.clientHeight - head - 40;
      const apart = layers.map((_, i) => ease(clamp((p - (layers.length - 1 - i) * 0.07) / 0.62)));
      // the whole drink steps back as it opens, so the topmost layer stays on screen
      const last = layers.length - 1, top = layers[last].home + (layers[last].away - layers[last].home) * apart[last] + 4;
      const k = Math.min(1.12, room / (BOTTOM - top));
      rig.current!.style.transform = `translate(-50%, -50%) scale(${k}) translateY(${-(top + BOTTOM) / 2}px)`;
      rig.current!.style.top = `${head + 20 + room / 2}px`;
      rig.current!.style.setProperty('--k', String(1 / k));
      layers.forEach((l, i) => {
        const el = parts.current[i]!, t = apart[i];
        el.style.transform = `translateY(${l.home + (l.away - l.home) * t}px) rotate(${l.turn * t}deg) scale(${l.name === 'ice' ? 0.78 + 0.22 * t : 1})`;
        el.style.setProperty('--in', String(clamp((t - 0.72) / 0.28)));
      });
    };
    const tick = () => {
      const g = goal();
      shown += (g - shown) * 0.16;
      if (Math.abs(g - shown) < 0.0008) shown = g;
      paint(shown);
      raf = shown === g ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    paint(shown);
    addEventListener('scroll', wake, { passive: true });
    const size = new ResizeObserver(() => { paint(shown); wake(); });
    size.observe(stage.current!);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', wake); size.disconnect(); };
  }, []);

  return (
    <section className="apart" ref={track} aria-labelledby="apart-title">
      <div className="apart__stage" ref={stage}>
        <div className="apart__text" ref={text}>
          <h2 className="h2" id="apart-title">Inside a Mexican mocha</h2>
          <p>Keep scrolling to take it apart</p>
        </div>
        <div className="apart__rig" ref={rig}>
          {layers.map((l, i) => (
            <div key={l.name} className="part" data-side={l.side} ref={el => { parts.current[i] = el; }}>
              <img src={`/art/mocha-${l.name}.webp`} alt="" width={420} height={l.h} />
              <span className="part__label" style={{ top: l.h * 0.44 }}>
                <svg viewBox="0 0 60 12" aria-hidden="true"><path d="M2 7c11-5 19 3 30-1 9-3 17 2 26 0" /></svg>{l.label}
              </span>
            </div>
          ))}
          <img className="part part--cup" src="/art/mocha-cup.webp" alt="" width={420} height={470} />
        </div>
      </div>
    </section>
  );
}
