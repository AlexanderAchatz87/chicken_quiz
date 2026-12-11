/*
 * Zeichnet ein Huhn (Hahn oder Henne) als SVG aus den Rassendaten.
 * Blick nach links. Zeichenfläche 200 x 200.
 */
window.HuhnSVG = (() => {
  let zaehler = 0;

  const BAU = {
    leicht:  { cx: 104, cy: 110, rx: 45, ry: 30, hr: 11 },
    mittel:  { cx: 104, cy: 114, rx: 51, ry: 36, hr: 12 },
    schwer:  { cx: 104, cy: 117, rx: 57, ry: 42, hr: 12 },
    kugelig: { cx: 106, cy: 119, rx: 59, ry: 46, hr: 12 },
    klein:   { cx: 106, cy: 122, rx: 48, ry: 37, hr: 12 },
  };

  function muster(id, typ, a, b) {
    const p = (w, h, inner, t = '') =>
      `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${t}><rect width="${w}" height="${h}" fill="${a}"/>${inner}</pattern>`;
    switch (typ) {
      case 'gepunktet':
        return p(7, 7, `<circle cx="2" cy="2" r="1" fill="${b}"/><circle cx="5.5" cy="5" r=".8" fill="${b}"/>`);
      case 'gesperbert':
        return p(9, 7, `<rect y="4" width="9" height="3" fill="${b}"/>`, ' patternTransform="rotate(-12)"');
      case 'gestreift':
        return p(6, 12, `<rect x="2.2" width="1.8" height="12" fill="${b}"/>`, ' patternTransform="rotate(25)"');
      case 'gesaeumt':
        return p(12, 10, `<path d="M0 10Q6 3 12 10M-6 5Q0-2 6 5M6 5Q12-2 18 5" fill="none" stroke="${b}" stroke-width="1.8"/>`);
      case 'doppelt':
        return p(14, 12, `<path d="M0 12Q7 3 14 12M-7 6Q0-3 7 6M7 6Q14-3 21 6" fill="none" stroke="${b}" stroke-width="1.6"/><path d="M3 12Q7 7 11 12M-4 6Q0 1 4 6M10 6Q14 1 18 6" fill="none" stroke="${b}" stroke-width="1.2"/>`);
      case 'getupft':
        return p(12, 10, `<circle cx="3" cy="3" r="2.2" fill="${b}"/><circle cx="9" cy="8" r="2.2" fill="${b}"/>`);
      default:
        return p(4, 4, '');
    }
  }

  function zeichne(rasse, geschlecht) {
    const k = rasse.koerper, c = rasse.farben[geschlecht], g = BAU[k.bau];
    const hahn = geschlecht === 'hahn';
    const id = 'h' + (++zaehler);
    const defs = [];
    let np = 0;
    const F = s => {
      if (!s) return 'none';
      if (typeof s === 'string') return s;
      const pid = `${id}p${np++}`;
      defs.push(muster(pid, ...s));
      return `url(#${pid})`;
    };
    const grund = s => (typeof s === 'string' ? s : s[1]);

    const { cx, cy, rx, ry, hr } = g;
    const leicht = k.bau === 'leicht';
    const hx = cx - rx + (leicht ? 14 : 10);
    const hy = cy - ry - (leicht ? 30 : 26);
    const boden = 192;
    const kamm = k.kammFarbe || '#cf2a2f';
    const ohrFarbe = { 'weiß': '#f4f1ea', 'rot': kamm, 'türkisblau': '#3fa7b5', 'weiß bis rot': '#f0d8d2' }[rasse.ohr] || null;
    let o = '';

    // Schatten
    o += `<ellipse cx="${cx}" cy="${boden}" rx="${rx * 0.9}" ry="5" fill="#000" opacity=".13"/>`;

    // Schwanz
    const tx = cx + rx - 12, ty = cy - ry + 10;
    if (!k.schwanzlos) {
      const sf = F(c.schwanz);
      if (k.seide) {
        o += `<ellipse cx="${tx + 6}" cy="${ty + 4}" rx="${hahn ? 20 : 17}" ry="${hahn ? 17 : 14}" fill="${sf}"/>`;
      } else if (k.bau === 'kugelig') {
        o += `<ellipse cx="${tx + 4}" cy="${ty + 2}" rx="20" ry="17" fill="${sf}"/>`;
        if (hahn) o += `<path d="M${tx - 2} ${ty} C${tx + 12} ${ty - 22} ${tx + 32} ${ty - 14} ${tx + 30} ${ty + 6}" fill="none" stroke="${sf}" stroke-width="7" stroke-linecap="round"/>`;
      } else {
        const hoch = leicht ? 1.25 : k.bau === 'schwer' ? 0.8 : 1;
        o += `<path d="M${tx - 12} ${ty + 16} L${tx + 12} ${ty - 34 * hoch} L${tx + 30} ${ty - 26 * hoch} L${tx + 30} ${ty + 18} Z" fill="${sf}" stroke-linejoin="round"/>`;
        if (hahn) {
          for (let i = 0; i < 3; i++) {
            o += `<path d="M${tx - 4} ${ty + 6} C${tx + 8 + i * 6} ${ty - (52 - i * 10) * hoch} ${tx + 50 - i * 4} ${ty - (38 - i * 12) * hoch} ${tx + 46 - i * 6} ${ty + 20 + i * 4}" fill="none" stroke="${sf}" stroke-width="${7 - i * 1.5}" stroke-linecap="round"/>`;
          }
        }
      }
    }

    // Läufe
    const lt = cy + ry - 10;
    const lauf = k.lauf || '#e2b84a';
    [cx - 14, cx + 8].forEach(x => {
      const fx = x - 2, fy = boden - 4;
      o += `<path d="M${x} ${lt} L${fx} ${fy}" stroke="${lauf}" stroke-width="5" stroke-linecap="round"/>`;
      let zehen = `M${fx} ${fy} L${fx - 13} ${boden} M${fx} ${fy} L${fx - 6} ${boden + 1} M${fx} ${fy} L${fx + 6} ${boden}`;
      if (k.zehen === 5) zehen += ` M${fx + 1} ${fy - 2} L${fx + 9} ${fy - 3}`;
      o += `<path d="${zehen}" stroke="${lauf}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      if (k.fuss === 'leicht') {
        o += `<path d="M${x + 3} ${lt + 6} L${fx + 3} ${fy - 4} L${fx - 1} ${fy - 6} Z" fill="${grund(c.brust)}" opacity=".85"/>`;
      } else if (k.fuss) {
        o += `<path d="M${x + 3} ${lt + 4} C${x + 6} ${fy - 10} ${fx + 2} ${fy - 2} ${fx - 14} ${boden - 1} C${fx - 8} ${fy - 6} ${x - 6} ${fy - 14} ${x - 3} ${lt + 4} Z" fill="${grund(c.brust)}" stroke="rgba(0,0,0,.18)"/>`;
      }
    });

    // Körper
    let koerper = '';
    koerper += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${F(c.brust)}"/>`;
    koerper += `<ellipse cx="${cx + rx * 0.25}" cy="${cy - ry * 0.45}" rx="${rx * 0.62}" ry="${ry * 0.5}" fill="${F(c.ruecken)}"/>`;
    if (hahn && !k.seide) {
      const s = (a, b) => `${cx + rx * a},${cy + ry * b}`;
      koerper += `<polygon points="${s(.3, -.85)} ${s(.85, -.75)} ${s(.92, -.05)} ${s(.8, -.3)} ${s(.72, .08)} ${s(.62, -.28)} ${s(.52, 0)} ${s(.42, -.42)}" fill="${F(c.sattel || c.hals)}" stroke-linejoin="round"/>`;
    }
    if (c.spitze) koerper += `<ellipse cx="${cx + rx * 0.6}" cy="${cy + ry * 0.12}" rx="${rx * 0.22}" ry="${ry * 0.17}" fill="${c.spitze}" transform="rotate(-8 ${cx} ${cy})"/>`;
    koerper += `<ellipse cx="${cx + rx * 0.12}" cy="${cy + ry * 0.02}" rx="${rx * 0.58}" ry="${ry * 0.48}" fill="${F(c.fluegel)}" stroke="rgba(0,0,0,.2)" stroke-width="1" transform="rotate(-8 ${cx} ${cy})"/>`;

    // Hals / Behang
    let hals = `M${hx + hr * 0.2} ${hy - hr * 0.6} C${hx + hr * 1.8} ${hy + 4} ${cx - rx * 0.35} ${cy - ry * 0.9} ${cx - rx * 0.05} ${cy - ry * 0.62}`;
    if (hahn) {
      const z = [[.05, -.5], [-.12, -.22], [-.25, -.45], [-.38, -.14], [-.5, -.38], [-.62, -.08], [-.75, -.1]];
      hals += z.map(([a, b]) => ` L${cx + rx * a} ${cy + ry * b}`).join('');
    } else {
      hals += ` L${cx - rx * 0.75} ${cy - ry * 0.1}`;
    }
    hals += ` C${hx - hr * 1.2} ${cy - ry * 0.6} ${hx - hr * 1.1} ${hy + hr * 1.2} ${hx - hr * 0.8} ${hy + hr * 0.3} Z`;
    koerper += `<path d="${hals}" fill="${F(c.hals)}" stroke-linejoin="round"/>`;

    if (k.seide) {
      defs.push(`<filter id="${id}f" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>`);
      o += `<g filter="url(#${id}f)">${koerper}</g>`;
    } else {
      o += koerper;
    }

    // Kopf
    o += `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${grund(c.hals)}"/>`;
    o += `<ellipse cx="${hx - 2}" cy="${hy + 1}" rx="${hr * 0.62}" ry="${hr * 0.58}" fill="${k.gesicht || kamm}"/>`;

    // Kamm
    const ky = hy - hr + 3;
    const gross = k.grosserKamm ? 1.25 : 1;
    const kh = (hahn ? 15 : 7) * gross * (k.kammHoehe || 1);
    const kmm = rasse.kamm;
    if (kmm === 'einfach' || kmm === 'wickel') {
      const x0 = hx - hr * 0.75, x1 = hx + hr * 0.85, h = kmm === 'wickel' ? kh * 0.8 : kh;
      let d = `M${x0} ${ky + 3}`;
      const t = [.65, .9, 1, .9, .7];
      for (let i = 0; i < 5; i++) {
        const xa = x0 + (x1 - x0) * (i + 0.5) / 5, hh = h * t[i];
        d += ` L${xa - 2} ${ky - hh * 0.5} L${xa} ${ky - hh} L${xa + 2} ${ky - hh * 0.5}`;
      }
      d += ` L${x1 + 5} ${ky - h * 0.3} L${x1} ${ky + 4} Z`;
      const umgelegt = !hahn && k.grosserKamm ? ` transform="rotate(-32 ${hx} ${ky})"` : '';
      o += `<path d="${d}" fill="${kamm}" stroke="${kamm}" stroke-width="1.5" stroke-linejoin="round"${umgelegt}/>`;
      if (kmm === 'wickel' && hahn) o += `<path d="M${x1 - 2} ${ky - h * 0.6} q6 -4 5 4" fill="none" stroke="${kamm}" stroke-width="2.5"/>`;
    } else if (kmm === 'rosen') {
      const f = hahn ? 1 : 0.6;
      o += `<path d="M${hx - hr * 0.8} ${ky + 3} Q${hx - hr * 0.7} ${ky - 7 * f} ${hx} ${ky - 6 * f} Q${hx + hr * 0.6} ${ky - 7 * f} ${hx + hr * 0.8} ${ky - 2 * f} L${hx + hr * 1.6} ${ky - 6 * f} L${hx + hr * 0.9} ${ky + 3} Z" fill="${kamm}"/>`;
      o += `<path d="M${hx - hr * 0.5} ${ky - 3 * f} h2 M${hx - 1} ${ky - 4 * f} h2 M${hx + 4} ${ky - 3 * f} h2" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>`;
    } else if (kmm === 'erbsen') {
      o += `<ellipse cx="${hx}" cy="${ky}" rx="${hr * 0.6}" ry="${hahn ? 3.8 : 2.6}" fill="${kamm}"/>`;
      o += `<path d="M${hx - 4} ${ky} h8" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
    } else if (kmm === 'walnuss') {
      o += `<ellipse cx="${hx - 1}" cy="${ky}" rx="${hr * 0.5}" ry="${hahn ? 5 : 3.8}" fill="${kamm}"/>`;
    } else if (kmm === 'hoerner') {
      const hh = hahn ? 9 : 5;
      o += `<path d="M${hx - 4} ${ky + 3} L${hx - 8} ${ky - hh} L${hx} ${ky + 2} Z M${hx + 1} ${ky + 3} L${hx + 1} ${ky - hh} L${hx + 6} ${ky + 2} Z" fill="${kamm}" stroke="${kamm}" stroke-linejoin="round"/>`;
    }

    // Haube
    const hf = grund(c.hals);
    if (k.haube === 'schopf') {
      o += `<path d="M${hx + 6} ${ky + 2} Q${hx + 10} ${ky - 9} ${hx + 18} ${ky - 6} Q${hx + 16} ${ky + 2} ${hx + 12} ${ky + 6} Z" fill="${hf}" stroke="rgba(0,0,0,.2)"/>`;
    } else if (k.haube === 'rund') {
      o += `<circle cx="${hx + 4}" cy="${hy - hr * 0.7}" r="${hahn ? 10 : 11}" fill="${hf}" stroke="rgba(0,0,0,.28)" filter="url(#${id}f)"/>`;
      if (hahn) o += `<path d="M${hx + 8} ${hy - hr} q10 -2 14 6" stroke="${hf}" stroke-width="5" stroke-linecap="round" fill="none" filter="url(#${id}f)"/>`;
    } else if (k.haube === 'gross') {
      const haube = F(c.hals);
      if (hahn) {
        let d = '';
        for (let i = 0; i < 14; i++) {
          const w = (i / 14) * Math.PI * 2, r1 = 13, r2 = 20;
          const ax = hx + 3 + Math.cos(w) * r2, ay = hy - 7 + Math.sin(w) * r2;
          const bx = hx + 3 + Math.cos(w + 0.22) * r1, by = hy - 7 + Math.sin(w + 0.22) * r1;
          d += `${i ? 'L' : 'M'}${ax} ${ay} L${bx} ${by} `;
        }
        o += `<path d="${d}Z" fill="${haube}" stroke="rgba(0,0,0,.25)"/>`;
      } else {
        o += `<circle cx="${hx + 3}" cy="${hy - 7}" r="18" fill="${haube}" stroke="rgba(0,0,0,.2)"/>`;
      }
    } else if (k.haube === 'spitz') {
      o += `<path d="M${hx + 12} ${hy - 4} Q${hx + 8} ${hy - 20} ${hx - 13} ${hy - 26} Q${hx - 2} ${hy - 15} ${hx - 3} ${hy - 7} Z" fill="${hf}" stroke="rgba(0,0,0,.3)"/>`;
    }

    // Auge, Schnabel, Ohrscheibe
    const verdeckt = k.haube === 'gross';
    if (!verdeckt) {
      o += `<circle cx="${hx - 3}" cy="${hy - 1}" r="2.5" fill="#e8902a"/><circle cx="${hx - 3.3}" cy="${hy - 1}" r="1.2" fill="#111"/>`;
    }
    o += `<path d="M${hx - hr * 0.75} ${hy - 3} Q${hx - hr - 8} ${hy - 1} ${hx - hr - 7} ${hy + 3} L${hx - hr * 0.7} ${hy + 3} Z" fill="${k.schnabel || '#e2b24a'}"/>`;
    if (ohrFarbe && !k.bart) o += `<ellipse cx="${hx + 4}" cy="${hy + 5}" rx="2.6" ry="3.4" fill="${ohrFarbe}" stroke="rgba(0,0,0,.15)"/>`;

    // Kehllappen oder Bart
    if (k.bart) {
      o += `<ellipse cx="${hx - 4}" cy="${hy + 10}" rx="9" ry="7" fill="${F(c.hals)}" stroke="rgba(0,0,0,.2)"/>`;
    } else {
      const klein = ['erbsen', 'walnuss', 'hoerner'].includes(kmm);
      const lx = hx - hr * 0.6, ly = hy + hr * 0.85;
      const [wx, wy] = hahn ? (klein ? [2.6, 4] : [3.6, 6.5]) : (klein ? [1.8, 2.6] : [2.6, 3.8]);
      o += `<ellipse cx="${lx}" cy="${ly + wy * 0.4}" rx="${wx}" ry="${wy}" fill="${kamm}"/>`;
    }

    // Ohrbüschel (Araucana)
    if (k.ohrbueschel) {
      o += `<path d="M${hx + 4} ${hy + 7} q8 2 9 12 q-6 -4 -10 -4 Z" fill="${grund(c.hals)}" stroke="rgba(0,0,0,.25)"/>`;
    }

    const titel = `${rasse.name}, ${hahn ? 'Hahn' : 'Henne'}`;
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${titel}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${o}</svg>`;
  }

  return { zeichne };
})();
