import { useEffect, useRef, useState } from 'react';

/** Instagram's own embed. It tells us how tall it is, so nothing is cropped. */
export default function InstagramPost({ id, dish }: { id: string; dish: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(560);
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
  return <iframe ref={ref} src={`https://www.instagram.com/p/${id}/embed/`} title={`${dish}, on the Citas Cafe Instagram`} style={{ height }} loading="lazy" scrolling="no" />;
}
