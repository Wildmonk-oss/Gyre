// The painted pictures on everything you can find, and on every stop of the map. Sixteen to a sheet (pics/a.webp and on), each cut to the badge that says what kind of thing it is.
const SHEET = {
    a: 'move:jab move:rapid move:spear move:drum move:smash move:flick move:lunge move:breaker move:upper move:cleave move:bolt move:shock move:rush move:blink move:slab move:hook',
    b: 'move:line move:pound move:swap move:mend move:sp_cinderhorn move:sp_galewing move:sp_palisade move:sp_tidecoil move:sp_stingshade move:sp_duskmoth move:sp_longwei move:sp_riverjaw move:sp_emberskink move:sp_orchid move:sp_kabuto boon:grit',
    c: 'item:jump item:tilt item:slime item:anchor item:antigrav item:magnet item:ghost item:boost map:shop map:dojo map:altar map:rest map:event map:fight map:elite boon:breath',
    d: 'tech:flurry tech:sledge tech:quickstep tech:wind tech:channel tech:overdrive tech:counter tech:bulwark tech:opener tech:finisher boon:room boon:hands boon:purse charm:tape charm:threadlock charm:graphite',
    e: 'charm:rimweight charm:bell charm:fuse charm:leech charm:quartz charm:mirror gimmick:barrier gimmick:split gimmick:coil gimmick:twist gimmick:flip gimmick:jaw gimmick:canopy gimmick:roller gimmick:stage gimmick:ratch',
    f: 'gimmick:fused gimmick:mail launcher:ripcord launcher:sniper launcher:railgun launcher:crank launcher:turbo launcher:dynamo launcher:clicker launcher:tempo launcher:maestro',
    g: 'ring:penny ring:coin ring:road ring:magpie ring:mender ring:steady ring:scout ring:cap ring:haggle ring:again ring:loaded ring:student ring:clover ring:ticket ring:tinker ring:widow ring:signet ring:garnet ring:opal',
  },
  WIDE = { g: 5 };
const AT = {};
for (const s in SHEET)
  SHEET[s].split(' ').forEach((k, i) => {
    const w = WIDE[s] || 4;
    AT[k] = [s, i % w, Math.floor(i / w), w];
  });
Object.assign(AT, { 'boon:life': AT['boon:breath'], 'boon:blood': AT['map:altar'], 'boon:scrap': AT['boon:purse'] });
export const handUrl = new URL('./pics/hand.webp', import.meta.url).href,
  sheetUrl = (s) => new URL(`./pics/${s}.webp`, import.meta.url).href,
  painted = (k) => k in AT;
let n = 0;
// the picture k (say 'move:jab'), size across, about the middle of the drawing, cut to the outline d
export function pic(k, d, size = 64, frame = '') {
  const [s, x, y, w] = AT[k],
    id = 'pc' + n++,
    h = w === 5 ? 4 : w;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><svg x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" viewBox="${x} ${y} 1 1" preserveAspectRatio="none"><image href="${sheetUrl(s)}" width="${w}" height="${h}" preserveAspectRatio="none"/></svg></g>${frame}`;
}
