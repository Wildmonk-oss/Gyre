// The pictures of a team: the bar that says whose top is in your hand, the three each side brings to a match, the calling at the start, and the capsule machine.
// Words and markup only. app/prep.js and app/versus.js decide what a tap does.
import { AVATARS, TIPS } from './data.js';
import { KITS } from './kits.js';
import { EL } from './fx.js';
import { styleOf } from './styles.js';
import { VOICE } from './lore.js';
import { ABILITIES } from './abilities.js';
import { INSTINCT } from './instinct.js';
import { FIRST_TOP } from './run.js';
import { BIT_TYPE } from './xparts.js';
import { faceUrl } from './tag.js';
export const TYPE_NAME = { attack: 'Attack', defense: 'Defence', stamina: 'Stamina', balance: 'Balance' };
const hue = (av) => {
    const E = EL[KITS[av]?.el] || EL.force;
    return KITS[av]?.el === 'dread' ? ['#ff1f2e', '#7a0a14'] : [E.c[0], E.c[1]];
  },
  cut = (av) => `<img alt="" src="${faceUrl(av)}" draggable="false">`;
// in the menus: tap one to put its top in your hand
export const teamBar = (d) =>
  `<div class="team" role="group" aria-label="Your team">${d.team
    .map((t, i) => {
      const b = i === d.me ? d.build : t.build;
      return `<button data-a="lead:${i}" aria-pressed="${i === d.me}" aria-label="${AVATARS[b.avatar].name}, ${TYPE_NAME[BIT_TYPE[b.tip]]}" style="--c:${hue(b.avatar)[0]}">${cut(b.avatar)}<u data-t="${BIT_TYPE[b.tip]}"></u></button>`;
    })
    .join('')}</div>`;
// in the workshop: the same three, large, a third of the page each. The one in hand opens its own page
export const mates = (d) =>
  `<div class="mates" role="group" aria-label="Your team">${d.team
    .map((t, i) => {
      const b = i === d.me ? d.build : t.build,
        ty = BIT_TYPE[b.tip];
      return `<button data-a="lead:${i}" aria-pressed="${i === d.me}" style="--c:${hue(b.avatar)[0]}">${cut(b.avatar)}<span><b>${AVATARS[b.avatar].name}</b><small data-t="${ty}">${TYPE_NAME[ty]}</small></span></button>`;
    })
    .join('')}</div>`;
// before a round: the three you have, and the three they have. `on`: which is chosen, -1 for not shown yet
export const trio = (L, used, on, mine) =>
  `<div class="trio${mine ? ' mine' : ''}">${L.map((b, i) => {
    const out = used.includes(i),
      t = BIT_TYPE[b.tip];
    return `<${mine ? 'button' : 'div'} ${mine ? `data-a="send:${i}" ${out ? 'disabled' : ''} aria-pressed="${i === on}"` : ''} class="${out ? 'spent' : i === on ? 'on' : ''}" style="--c:${hue(b.avatar)[0]}">${cut(b.avatar)}<b>${AVATARS[b.avatar].name}</b><small data-t="${t}">${out ? 'Played' : `${TYPE_NAME[t]}, ${TIPS[b.tip].name}`}</small></${mine ? 'button' : 'div'}>`;
  }).join('')}</div>`;

// ---- the calling: five answer, three are bound ----
export const calling = (L) =>
  `<div class="ritual"><i class="ring a"></i><i class="ring b"></i><header><h2>Who answers?</h2><p>Five hear you. <b>Bind three.</b></p></header><div class="souls">${L.map(
    (id, i) => {
      const [a, b] = hue(id);
      return `<button class="soul" data-a="soul:${i}" aria-pressed="false" style="--i:${i};--c:${a};--d:${b}"><i class="beam"></i>${cut(id)}<b>${AVATARS[id].name}</b><small>${styleOf(id).name}</small><em class="seal" aria-hidden="true"></em></button>`;
    },
  ).join(
    '',
  )}</div><div class="about"></div><div class="end"><button class="go" data-a="bind" disabled>Bind three</button><button class="quiet" data-a="title">Menu</button></div></div>`;
export const about = (id, f) => {
  const A = AVATARS[id],
    V = VOICE[id],
    Z = styleOf(id),
    K = KITS[id],
    bar = (n, v, t) => `<div><span>${n}</span><i style="--v:${Math.round(Math.max(0.05, Math.min(1, v)) * 100)}%"></i><b>${t}</b></div>`;
  return `<q style="--c:${hue(id)[0]}">${V.say}</q><div class="who"><p><b>${A.name}, ${Z.name.toLowerCase()}.</b> ${Z.plan} ${V.fit}</p><p class="sub">${['', 'Easy to pick up', 'Takes a few fights', 'Hard, and worth it'][V.hard]}. Likes ${TYPE_NAME[V.bits].toLowerCase()} bits. <b>${A.special}:</b> ${A.sp}</p><p class="sub"><b>Its top, ${INSTINCT[FIRST_TOP[id]].name.toLowerCase()}:</b> ${INSTINCT[FIRST_TOP[id]].note}</p></div><div class="bars three">${bar('Power', (f.pow - 0.7) / 0.6, Math.round(f.pow * 100))}${bar('Speed', (f.spd - 0.7) / 0.6, Math.round(f.spd * 100))}${bar('Toughness', (f.max - 70) / 70, f.max)}</div>`;
};

// ---- the capsule machine: three turns of the handle, keep two ----
const CAPS = ['#ff4b6e', '#ffc21a', '#37d6c0', '#7a5cff', '#4aa8ff', '#ff8a2a'];
export function machine(L, icon) {
  const balls = Array.from({ length: 26 }, (_, i) => {
    const a = i * 2.4,
      r = Math.sqrt(i / 26) * 52,
      x = 100 + Math.cos(a) * r * 1.05,
      y = 92 + Math.sin(a) * r * 0.62 + 18,
      c = CAPS[i % 6];
    return `<g class="ball" style="--n:${i % 7}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${c}"/><path d="M${(x - 13).toFixed(1)} ${y.toFixed(1)}a13 13 0 0026 0z" fill="#fff" opacity=".88"/><path d="M${(x - 13).toFixed(1)} ${y.toFixed(1)}h26" stroke="#0b0b14" stroke-width="2.4"/><circle cx="${(x - 4).toFixed(1)}" cy="${(y - 5).toFixed(1)}" r="3" fill="#fff" opacity=".85"/></g>`;
  }).join('');
  return `<div class="gacha"><header><h2>Try your luck</h2><p>Two powers for your tops. You fire them while the tops spin.</p></header><div class="box"><svg viewBox="0 0 200 300" aria-hidden="true"><path d="M22 150L10 292H190L178 150z" fill="var(--k-hot)" stroke="#0b0b14" stroke-width="5"/><path d="M16 236L12 292H188L184 236z" fill="#0b0b14" opacity=".34"/><clipPath id="gl"><path d="M22 150V84a78 76 0 01156 0V150z"/></clipPath><path d="M22 150V84a78 76 0 01156 0V150z" fill="#0f1a36"/><g clip-path="url(#gl)">${balls}</g><path d="M22 150V84a78 76 0 01156 0V150z" fill="#bfe6ff" opacity=".13" stroke="#0b0b14" stroke-width="5"/><path d="M42 122V84q3-34 34-48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/><path d="M14 146H186V162H14z" fill="#e9edf5" stroke="#0b0b14" stroke-width="4"/><path d="M62 4H138L130 18H70z" fill="var(--k-acc)" stroke="#0b0b14" stroke-width="4"/><rect x="122" y="184" width="42" height="26" rx="3" fill="#0b0b14"/><path d="M134 197H152" stroke="#ffc21a" stroke-width="3.5"/><path d="M34 238H92V282H34z" fill="#0b0b14"/><path d="M34 238H92V250H34z" fill="#2a2d3c"/><g class="crank"><circle cx="74" cy="198" r="25" fill="#e9edf5" stroke="#0b0b14" stroke-width="4"/><path d="M52 191H96V205H52z" fill="var(--k-acc)" stroke="#0b0b14" stroke-width="3.5"/></g></svg><button class="go turn" data-a="crank">Turn the handle</button></div><div class="tray">${L.map((q, i) => `<button class="cap" data-a="capsel:${i}" disabled aria-pressed="false" style="--c:${CAPS[(i * 2 + 1) % 6]}" data-r="${q.rarity}"><i class="shell"><u></u></i><span class="in">${icon('item', q.id)}<b>${ABILITIES[q.id].name}</b><small>${ABILITIES[q.id].note}</small><em>Ready every ${ABILITIES[q.id].cd} s</em></span></button>`).join('')}</div><div class="end"><button class="go" data-a="capkeep" disabled>Keep two</button></div></div>`;
}
