// Embeds creator, credit, copyright and licence (IPTC fields in XMP) into the
// site's own photos, without re-encoding them: JPEGs get an APP1 XMP segment,
// WebPs an 'XMP ' chunk. Google Images reads these fields (Creator, Credit
// Line, Copyright Notice, Web Statement of Rights, Licensor URL) and shows
// them next to the image. Run after adding photos:
//
//   node scripts/embed-rights.mjs            (writes)
//   node scripts/embed-rights.mjs --check    (reports, writes nothing)
//
// RULES (same as src/lib/mediaRights.ts)
// - Holder is "DJ DX" only, never a legal name.
// - Only files listed in RULES below are stamped. A photo someone else took
//   (press, TEDx, archive shots of unknown origin, logos) is left alone.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

sharp.cache(false); // Windows/OneDrive: don't hold files open between read and write

const LICENSE = 'https://djdxmusic.com/media-license';
const ACQUIRE = `${LICENSE}#request`;

// [pattern on the path under public/, holder, year or null, true = "Courtesy of": no creator or copyright claim]
const RULES = [
  [/^venues\/(met-engelhard-court|metropolitan-museum)/, 'DJ DX', 2026],
  [/^venues\/hutong-nyc/, 'DJ DX', 2026],
  [/^venues\/glasshouse-/, 'DJ DX', 2026],
  [/^venues\/argyle-/, 'DJ DX', 2025],
  [/^venues\/culture-lab-/, 'DJ DX', 2024],
  [/^venues\/coral-house-/, 'DJ DX', null],
  // Photographers confirmed by the owner Dec 23 2026. latest-corporate-hero is an
  // AI-altered version of Lance Swanston's photo: never stamp it.
  // DJ Madden is in this one; photographer unknown, owner said credit the club (Dec 29 2026).
  [/^venues\/rebel-nyc-dj-dx-cdjs-midtown/, 'Rebel NYC', null, true],
  [/^venues\/rebel-nyc-/, 'DJ Madden', null],
  [/^show-16[.-]/, 'DJ Madden', null],
  [/^violin-dj-hero[.-]/, 'Lance Swanston', null],
  [/^venues\/groove-on-grove-/, 'Fernando Reyes', 2014],
  [/^venues\/santacruzan-festival-/, 'DJ DX', 2015],
  [/^nautadutilh-/, 'DJ DX', 2026],
  [/^corporate-dj-manhattan-office-party-nyc-poster/, 'DJ DX', 2026], // still from his own video
  [/^corporate-(cocktail-reception-dj|dj-manhattan-office-party|event-dj-booth-manhattan|event-venue-manhattan-skyline|holiday-party-dj-manhattan|party-dj-setup-manhattan)-nyc/, 'Julie Schatz', 2026],
  [/^videos\/(met-|hutong-|glasshouse-|corporate-)/, 'DJ DX', 2026],
  [/^videos\/argyle-/, 'DJ DX', 2025],
  [/^videos\/culture-lab-/, 'DJ DX', 2024],
  [/^(hero-)?saks-(?!watermill-)/, 'Linsey Kromer', 2026],
  // Hourglass Sessions studio set, shot by DJ DX on his phone (owner confirmed Dec 18 2026).
  [/^(epk-hero|show-21|show-22)[.-]/, 'DJ DX', null],
  // Soul Shades portrait, taken by the duo (owner confirmed Dec 18 2026).
  [/^(ss-hero|destination-hero)[.-]/, 'Soul Shades', null],
  // Made From Scratch album and video shoot photos by Alejandra Rincón (owner confirmed Dec 22 2026).
  [/^music\/made-from-scratch\/(?!.*-video-poster)/, 'Alejandra Rincón', 2015],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function xmp(holder, year, courtesy) {
  const notice = courtesy ? 'All rights reserved.' : `© ${year ? `${year} ` : ''}${holder}. All rights reserved.`;
  const credit = courtesy ? `Courtesy of ${holder}` : holder === 'DJ DX' ? 'DJ DX / djdxmusic.com' : holder;
  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
    xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
    xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/"
    xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/">
${courtesy ? '' : `   <dc:creator><rdf:Seq><rdf:li>${esc(holder)}</rdf:li></rdf:Seq></dc:creator>\n`}   <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${esc(notice)}</rdf:li></rdf:Alt></dc:rights>
   <photoshop:Credit>${esc(credit)}</photoshop:Credit>
   <xmpRights:Marked>True</xmpRights:Marked>
   <xmpRights:WebStatement>${LICENSE}</xmpRights:WebStatement>
   <xmpRights:UsageTerms><rdf:Alt><rdf:li xml:lang="x-default">All rights reserved. Licensing: ${LICENSE}</rdf:li></rdf:Alt></xmpRights:UsageTerms>
   <plus:Licensor><rdf:Seq><rdf:li rdf:parseType="Resource"><plus:LicensorName>${esc(courtesy || holder === 'DJ DX' ? 'DJ DX' : `${holder} (via DJ DX)`)}</plus:LicensorName><plus:LicensorURL>${ACQUIRE}</plus:LicensorURL></rdf:li></rdf:Seq></plus:Licensor>
   <Iptc4xmpCore:CreatorContactInfo rdf:parseType="Resource"><Iptc4xmpCore:CiUrlWork>https://djdxmusic.com</Iptc4xmpCore:CiUrlWork></Iptc4xmpCore:CreatorContactInfo>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

const XMP_NS = Buffer.from('http://ns.adobe.com/xap/1.0/\0');

function jpegWithXmp(buf, packet) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error('not a JPEG');
  const segs = [];
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) throw new Error('bad marker');
    const m = buf[i + 1];
    if (m === 0xda) { segs.push({ m, data: buf.subarray(i) }); break; } // SOS: rest of file
    const len = buf.readUInt16BE(i + 2);
    segs.push({ m, data: buf.subarray(i, i + 2 + len) });
    i += 2 + len;
  }
  const isXmp = (s) => s.m === 0xe1 && s.data.subarray(4, 4 + XMP_NS.length).equals(XMP_NS);
  const kept = segs.filter((s) => !isXmp(s));
  const body = Buffer.concat([XMP_NS, Buffer.from(packet, 'utf8')]);
  const seg = Buffer.alloc(4); seg[0] = 0xff; seg[1] = 0xe1; seg.writeUInt16BE(body.length + 2, 2);
  const app1 = Buffer.concat([seg, body]);
  const at = kept.findIndex((s) => s.m !== 0xe0); // after JFIF APP0
  kept.splice(at < 0 ? kept.length : at, 0, { m: 0xe1, data: app1 });
  return Buffer.concat([Buffer.from([0xff, 0xd8]), ...kept.map((s) => s.data)]);
}

async function webpWithXmp(buf, packet) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') throw new Error('not a WebP');
  const chunks = [];
  for (let i = 12; i < buf.length;) {
    const id = buf.toString('ascii', i, i + 4); const size = buf.readUInt32LE(i + 4);
    chunks.push({ id, data: buf.subarray(i + 8, i + 8 + size) });
    i += 8 + size + (size & 1);
  }
  let list = chunks.filter((c) => c.id !== 'XMP ');
  let vp8x = list.find((c) => c.id === 'VP8X');
  if (!vp8x) {
    const meta = await sharp(buf).metadata();
    const d = Buffer.alloc(10);
    d[0] = meta.hasAlpha ? 0x10 : 0;
    d.writeUIntLE(meta.width - 1, 4, 3); d.writeUIntLE(meta.height - 1, 7, 3);
    vp8x = { id: 'VP8X', data: d };
    list = [vp8x, ...list];
  } else {
    vp8x.data = Buffer.from(vp8x.data);
  }
  vp8x.data[0] |= 0x04; // XMP present
  list.push({ id: 'XMP ', data: Buffer.from(packet, 'utf8') });
  const parts = list.map((c) => {
    const h = Buffer.alloc(8); h.write(c.id, 0, 'ascii'); h.writeUInt32LE(c.data.length, 4);
    return Buffer.concat([h, c.data, c.data.length & 1 ? Buffer.alloc(1) : Buffer.alloc(0)]);
  });
  const payload = Buffer.concat([Buffer.from('WEBP'), ...parts]);
  const head = Buffer.alloc(8); head.write('RIFF', 0, 'ascii'); head.writeUInt32LE(payload.length, 4);
  return Buffer.concat([head, payload]);
}

const root = path.resolve('public');
const check = process.argv.includes('--check');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7); // stamp just the paths containing this
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let done = 0; const skipped = [];
for (const file of walk(root)) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (!/\.(jpe?g|webp)$/i.test(rel)) continue;
  if (only && !rel.includes(only)) continue;
  const rule = RULES.find(([re]) => re.test(rel));
  if (!rule) { skipped.push(rel); continue; }
  const [, holder, year, courtesy] = rule;
  if (check) { console.log(`${rel} -> ${holder}${year ? ` ${year}` : ''}`); continue; }
  const buf = fs.readFileSync(file);
  const out = /\.webp$/i.test(rel) ? await webpWithXmp(buf, xmp(holder, year, courtesy)) : jpegWithXmp(buf, xmp(holder, year, courtesy));
  await sharp(out).metadata(); // throws if the rewrite broke the file
  fs.writeFileSync(file, out);
  done++;
}
console.log(`${check ? 'would stamp' : 'stamped'} ${check ? '' : done} files; left alone: ${skipped.length}`);
if (check) console.log('left alone:\n  ' + skipped.join('\n  '));
