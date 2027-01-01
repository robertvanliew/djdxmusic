import type { ImgHTMLAttributes } from 'react';
import { heroSrcSet, phoneHero } from '../lib/heroSrcSet';

// Full-screen header photo. Phones get an upright cut at the photo's full height
// (scripts/phone-heroes.mjs); wider screens get the wide file. Without the cut, a
// phone stretched a 500 px tall photo to fill the whole screen.
export default function HeroImg({ src, ...img }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  return (
    <picture style={{ display: 'contents' }}>
      <source media="(max-width: 700px) and (orientation: portrait)" type="image/webp" srcSet={phoneHero(src)} />
      <img fetchPriority="high" loading="eager" decoding="async" {...img} src={src} srcSet={heroSrcSet(src)} sizes="100vw" />
    </picture>
  );
}
