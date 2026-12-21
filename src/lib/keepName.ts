// Visible headings and short lines: keep the artist name on one line, so a
// phone never shows "DJ" at the end of one line and "DX" on the next. Uses a
// non-breaking space, which search engines read as an ordinary space. Use
// only for rendered text, not for alt text, schema or meta tags.
export const keepName = (s: string) => s.replace(/DJ DX/g, 'DJ\u00A0DX');
