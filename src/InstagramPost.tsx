import { useEffect, useRef, useState } from 'react';

/**
 * Instagram's own embed, behind a painted card. The card shows straight away and only steps aside once
 * Instagram says the post is drawn, so a slow or blocked Instagram never leaves a white box.
 */
export default function InstagramPost({ id, dish, art, tall }: { id: string; dish: string; art: string; tall?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin !== 'https://www.instagram.com' || e.source !== ref.current?.contentWindow) return;
      try {
        const m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data, h = Number(m?.details?.height);
        if (m?.type === 'MEASURE' && h > 200 && h < 1600) setHeight(Math.ceil(h));
      } catch { /* not for us */ }
    };
    addEventListener('message', hear);
    return () => removeEventListener('message', hear);
  }, []);
  return (
    <div className="post" data-ready={height > 0 || undefined} style={{ height: height || tall }}>
      <a className="post__card" href={`https://www.instagram.com/p/${id}/`} target="_blank" rel="noreferrer" aria-label={`${dish}, see it on Instagram`}>
        <img src={`/art/${art}.webp`} alt="" loading="lazy" />
        <span>See it on Instagram</span>
      </a>
      <iframe ref={ref} src={`https://www.instagram.com/p/${id}/embed/`} title={`${dish}, on the Citas Cafe Instagram`} loading="lazy" scrolling="no" tabIndex={height ? undefined : -1} />
    </div>
  );
}
