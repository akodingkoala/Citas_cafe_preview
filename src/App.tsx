import { useState } from 'react';
import { MapPin, Menu, MessageCircle, X } from 'lucide-react';
import SplitText from './reactbits/SplitText/SplitText';
import CurvedLoop from './reactbits/CurvedLoop/CurvedLoop';
import FlowingMenu from './reactbits/FlowingMenu/FlowingMenu';
import ClickSpark from './reactbits/ClickSpark/ClickSpark';
import Heatwave from './reactbits/Heatwave/Heatwave';
import ScrollExpand from './reactbits/ScrollExpand/ScrollExpand';
import ScrollFloat from './reactbits/ScrollFloat/ScrollFloat';
import StickerPeel from './reactbits/StickerPeel/StickerPeel';
import StrokeText from './reactbits/StrokeText/StrokeText';
import ExplodedDrink from './ExplodedDrink';
import CircleGallery from './CircleGallery';
import InstagramPost from './InstagramPost';
import Reserve from './Reserve';
import { menu, picks, posts, shop } from './data';
import { useOpen } from './useOpen';

/** `npm run build:simple` makes a copy with no booking form, for hosts that only serve files. */
const booking = import.meta.env.MODE !== 'simple';
const out = { target: '_blank', rel: 'noreferrer' };

const heat = ['#f3dfbd', '#ecc491', '#dfa06c', '#cf8157'];
const pen = ['#4b3327', '#b98a35', '#3f6355'];

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 860px)').matches;

const Head = ({ text }: { text: string }) => (
  <ScrollFloat containerClassName="h2" distance={80} stretch={1.7} stagger={0.03} ease="back.out(1.6)" scrollStart="top bottom-=4%" scrollEnd="bottom bottom-=34%">{text}</ScrollFloat>
);

/** Two mugs with the warmth coming off them. The arcs start at the rims. */
const Warmth = () => (
  <div className="warmth" aria-hidden="true">
    <Heatwave colors={heat} source="bottom" spacing={1.15} spread={1.15} stretch={1.25} sharpness={1.3} heat={0.92} fill={0.12} haze={0.3} shimmer={0.9} speed={0.55} grain={0.16} fade={0.55} mouseStrength={0.7} dpr={1} />
    <img src="/art/two-mugs.webp" alt="" width={640} height={330} loading="lazy" />
  </div>
);

export default function App() {
  const open = useOpen();
  const [lamps, setLamps] = useState<boolean | null>(null);
  const lit = lamps ?? open;
  const [course, setCourse] = useState(0);
  const [pick, setPick] = useState(-1);
  const [nav, setNav] = useState(false);
  const chosen = menu[course];

  return (
    <ClickSpark sparkColor={pen} sparkCount={7} sparkSize={9} sparkRadius={20} sparkWidth={2} randomness={0.9} duration={420}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="band" onKeyDown={e => e.key === 'Escape' && setNav(false)}>
        <a className="wordmark" href="#top" aria-label="Citas Cafe, top of page">Citas Cafe</a>
        <nav id="nav" aria-label="Main" data-open={nav || undefined} onClick={() => setNav(false)}>
          <a href="#menu">Menu</a>
          <a href="#photos">Photos</a>
          <a href="#story">Story</a>
          <a href="#visit">Visit</a>
        </nav>
        {booking ? <a className="btn btn--sage btn--small" href="#reserve">Book a table</a>
          : <a className="btn btn--sage btn--small" href={shop.message} {...out}>Message us</a>}
        <button className="burger" type="button" aria-label="Menu" aria-expanded={nav} aria-controls="nav" onClick={() => setNav(n => !n)}>
          {nav ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="scene">
            <img src="/art/hero-dim.webp" alt="" width={1600} height={900} />
            <img src="/art/hero-lit.webp" alt="Painting of the cafe: a sage bench, cane chairs, snake plants and a table set for two" width={1600} height={900} style={{ opacity: lit ? 1 : 0 }} />
            <button className="lamps" type="button" aria-label="Lamps" aria-pressed={lit} title={lit ? 'Turn the lamps off' : 'Turn the lamps on'} onClick={() => setLamps(!lit)} />
          </div>
          <div className="hero__text">
            <SplitText tag="h1" text="Authentic housemade coffee in Hollister" className="h1" splitType="words" delay={70} duration={0.6} effect="rise" trigger="load" textAlign="left" />
            <p>{open ? 'Open now until 3 pm' : 'Open every day, 7 am to 3 pm'}<br />{shop.street}</p>
            <div className="actions">
              {booking ? <a className="btn btn--sage" href="#reserve">Book a table</a>
                : <a className="btn btn--sage" href={shop.directions} {...out}>Directions</a>}
              <a className="btn btn--outline" href="#menu">See the menu</a>
            </div>
          </div>
        </section>

        <ExplodedDrink />

        <section className="date" aria-label="Explore our menu">
          <div className="date__text">
            <Head text="Explore our menu!" />
            <p aria-live="polite" key={pick}>{pick < 0 ? 'Give me a spin, then tap to learn more' : <><b>{picks[pick].name}</b>{picks[pick].note}</>}</p>
          </div>
          <CircleGallery items={picks} onPick={setPick} />
        </section>

        <section className="menu" id="menu">
          <div className="loop" aria-hidden="true">
            <CurvedLoop marqueeText="Horchata latte ✦ Café de olla ✦ Mexican mocha ✦ Strawberry matcha ✦ Garden bloom" speed={0.8} curveAmount={150} fontSize={64} fontWeight={400} letterSpacing={0} separator="✦" className="loop__text" />
          </div>
          <div className="menu__inner">
            <Head text="On the menu" />
            <div className="menu__grid">
              <FlowingMenu
                className="courses" ariaLabel="Menu sections"
                items={menu.map(c => ({ text: c.name, image: c.art, marquee: c.dishes[0][0] }))}
                align="left" showIndex={false} showArrow={false} intro={false} activeIndex={course}
                textColor="#33241b" bgColor="transparent" marqueeBgColor="#3f6355" marqueeTextColor="#fbf5ea" borderColor="rgba(51,36,27,.22)"
                onItemClick={(_, i) => setCourse(i)}
              />
              <div className="check" aria-live="polite">
                <img src={chosen.art} alt="" width={640} height={800} />
                <div>
                  <h3>{chosen.name}</h3>
                  <ul key={chosen.name}>{chosen.dishes.map(([name, note]) => <li key={name}><b>{name}</b>{note && <span>{note}</span>}</li>)}</ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="photos" id="photos">
          <div className="photos__head">
            <Head text="Fresh from the counter" />
            <a href={shop.instagram} target="_blank" rel="noreferrer">{shop.handle}</a>
          </div>
          <ul className="posts">{posts.map(p => <li key={p.id}><InstagramPost {...p} /></li>)}</ul>
        </section>

        <section className="story" id="story">
          <img src="/art/blossoms.webp" alt="" width={560} height={760} loading="lazy" />
          <div>
            <h2 className="h2 story__title">
              <StrokeText text="Citas means dates" trigger="scroll" fontFamily="Delius" fontWeight={400} fontSize={66} letterSpacing={0} strokeColor="#33241b" fillColor="#33241b" strokeWidth={0.9} drawDuration={1.1} fillDelay={0} stagger={0.04} />
            </h2>
            <p>The kind you share over coffee</p>
            <div className="story__more">
              <dl>
                <div><dt>Open since</dt><dd>November 2025</dd></div>
                <div><dt>Beans from Proyecto Diaz</dt><dd>A family company in Oakland</dd></div>
              </dl>
              <div className="sticker" role="img" aria-label="Citas Cafe sticker">
                <StickerPeel imageSrc="/art/sticker.webp" width={190} rotate={-9} peelDirection={35} finish="matte" backColor="#e9dfcb" peelBackHoverPct={26} peelBackActivePct={38} lightingIntensity={0.3} shadowIntensity={0.45} intro={false} />
              </div>
            </div>
          </div>
        </section>

        {booking ? (
          <section className="reserve" id="reserve">
            <Warmth />
            <div className="reserve__text">
              <Head text="Save a table for two" />
              <p>Or up to eight. More than that, <a href={shop.message} {...out}>message us</a></p>
            </div>
            <Reserve />
          </section>
        ) : (
          <section className="reserve reserve--simple" id="reserve">
            <Warmth />
            <div className="reserve__text">
              <Head text="Meet you there" />
              <p>Questions before your date</p>
              <a className="btn btn--sage" href={shop.message} {...out}><MessageCircle size={18} strokeWidth={1.5} />Message us on Instagram</a>
            </div>
          </section>
        )}

        <ScrollExpand className="front" src="/art/storefront.webp" alt="Painting of the Citas Cafe building, with umbrellas out front" useWindowScroll enabled={!still}
          startWidth={phone ? 52 : 30} startHeight={phone ? 84 : 64} startRadius={16} mediaZoom={1.7} scrollDistance={still ? 0 : phone ? 0.7 : 1} holdDistance={still ? 0 : 0.3} smoothing={0.08} overlayScrim={0} />

        <section className="visit" id="visit">
          <div className="visit__text">
            <Head text="7 am to 3 pm, every day" />
            <address>{shop.street}<br />{shop.city}</address>
            <div className="actions">
              <a className="btn btn--sage" href={shop.directions} target="_blank" rel="noreferrer"><MapPin size={18} strokeWidth={1.5} />Directions</a>
              <a className="btn btn--outline" href={shop.message} target="_blank" rel="noreferrer"><MessageCircle size={18} strokeWidth={1.5} />Message us</a>
            </div>
          </div>
          <iframe className="map" src={shop.mapEmbed} title="Map showing Citas Cafe at 1715 Airline Hwy, Hollister" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      </main>

      <footer>
        <span className="wordmark">Citas Cafe</span>
        <nav aria-label="Social">
          <a href={shop.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href={shop.facebook} target="_blank" rel="noreferrer">Facebook</a>
        </nav>
      </footer>
    </ClickSpark>
  );
}
