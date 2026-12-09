// Hero photos ship as /name.jpg plus /name-900.webp and /name.webp (1920 wide),
// so phones download the small WebP and browsers without WebP keep the JPG src.
export const heroSrcSet = (jpg: string) => {
  const base = jpg.replace(/\.jpe?g$/i, '');
  return `${base}-900.webp 900w, ${base}.webp 1920w`;
};
