{
  const R = window.RASSEN, KAMM = window.KAMMFORMEN, EIER = window.EIERFARBEN;
  const app = document.getElementById('app');
  const RUNDE = 10;
  const SEX = { hahn: 'Hahn', henne: 'Henne' };

  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const zufall = a => a[Math.floor(Math.random() * a.length)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('hq-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('hq-' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher weiter */ } },
  };

  // Bild: Foto, wenn eingetragen, sonst Zeichnung
  // fotos.hahn / fotos.henne: { datei, urheber, lizenz, quelle }
  const foto = (r, s) => r.fotos && r.fotos[s];
  const bild = (r, s) => foto(r, s)
    ? `<img src="${esc(foto(r, s).datei)}" alt="${esc(r.name + ', ' + SEX[s])}">`
    : HuhnSVG.zeichne(r, s);
  const credit = (r, s) => {
    const f = foto(r, s);
    return f ? `<small class="credit">Foto: <a href="${esc(f.quelle)}" target="_blank" rel="noopener">${esc(f.urheber)}</a>, ${esc(f.lizenz)}</small>` : '';
  };
  // Nennung ohne Link auf die Quelle, damit die Bildseite im Quiz die Rasse nicht verrät
  const creditKurz = (r, s) => { const f = foto(r, s); return f ? `<small class="credit">Foto: ${esc(f.urheber)}, ${esc(f.lizenz)}</small>` : ''; };

  // ---------- Schriftgröße ----------
  const setSize = n => {
    document.documentElement.dataset.size = n;
    document.querySelectorAll('.size button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === String(n)));
    store.set('size', n);
  };
  document.querySelectorAll('.size button').forEach(b => b.addEventListener('click', () => setSize(b.dataset.size)));
  setSize(store.get('size', '1'));

  // ---------- Startseite ----------
  function start() {
    const best = store.get('best', {});
    const zeile = (k, t) => best[k] != null ? `<li>${t}: ${best[k]} von ${RUNDE}</li>` : '';
    const bestHtml = zeile('bild', 'Bilderquiz') + zeile('bild-profi', 'Bilderquiz Profi') + zeile('wissen', 'Wissensquiz') + zeile('wissen-profi', 'Wissensquiz Profi') + (best.memory ? `<li>Memory: ${best.memory}</li>` : '');
    const deko = [['sussex', 'hahn'], ['barnevelder', 'henne'], ['appenzeller', 'hahn']]
      .map(([id, s]) => HuhnSVG.zeichne(R.find(r => r.id === id), s)).join('');
    app.innerHTML = `
      <section class="hero">
        <div>
          <h1>Welche Rasse ist das?</h1>
          <p>Erkennst du Hühner an Gefieder, Kamm und Körperbau. ${R.length} Rassen, jeweils Hahn und Henne, zum Raten, Merken und Nachschlagen.</p>
        </div>
        <div class="hero-pic" aria-hidden="true">${deko}</div>
      </section>
      <nav class="modes" aria-label="Spiele">
        <a class="mode" href="#bildquiz"><b>Bilderquiz</b>Ein Huhn wird gezeigt. Welche Rasse ist es? Wähle die richtige Antwort.</a>
        <a class="mode" href="#memory"><b>Memory</b>Karten aufdecken und jedes Huhn seinem Namen zuordnen.</a>
        <a class="mode" href="#wissensquiz"><b>Wissensquiz</b>Fragen zu Herkunft, Kammform, Eiern und mehr.</a>
        <a class="mode" href="#lexikon"><b>Rassen-Lexikon</b>Alle Rassen mit Hahn und Henne zum Nachschlagen.</a>
      </nav>
      ${bestHtml ? `<div class="best"><b>Deine besten Ergebnisse</b><ul>${bestHtml}</ul></div>` : ''}`;
  }

  // ---------- Fragen erzeugen ----------
  // Ähnlichkeit zweier Rassen: gleicher Körperbau, Kamm, Haube, Läufe, Muster und Farbe
  const farbe = x => { const c = x.farben.henne.brust; return typeof c === 'string' ? c : c[1]; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const abstand = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const muster = x => new Set(Object.values(x.farben.henne).filter(v => typeof v !== 'string').map(v => v[0]));
  function aehnlich(a, b) {
    let n = 0;
    if (a.koerper.bau === b.koerper.bau) n += 1;
    if (a.kamm === b.kamm) n += 1;
    if (!!a.koerper.fuss === !!b.koerper.fuss) n += 0.5;
    if ((a.koerper.haube || '') === (b.koerper.haube || '')) n += 0.5;
    if ([...muster(a)].some(m => muster(b).has(m))) n += 1.5;
    if (abstand(farbe(a), farbe(b)) < 90) n += 2;
    return n + Math.random() * 0.8;
  }
  const verwechselbar = (r, n) => pick(R.filter(x => x.id !== r.id).sort((a, b) => aehnlich(r, b) - aehnlich(r, a)).slice(0, n + 2), n);

  function bildFrage(r, profi) {
    const s = zufall(['hahn', 'henne']);
    const andere = profi ? verwechselbar(r, 5) : pick(R.filter(x => x.id !== r.id), 3);
    return {
      frage: 'Welche Rasse ist das?',
      bild: bild(r, s) + creditKurz(r, s), tag: SEX[s],
      optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })),
      rasse: r,
      info: `<p><b>So erkennt man sie:</b> ${esc(r.kennzeichen)}</p>`,
    };
  }

  const WISSEN = [
    r => {
      const falsch = pick(EIER.filter(e => e !== r.eier.kat), 3);
      return { frage: `Welche Eierfarbe legt die Rasse ${r.name}?`, optionen: shuffle([r.eier.kat, ...falsch]).map(t => ({ text: t, richtig: t === r.eier.kat })), info: `<p>${esc(r.name)}: ${esc(r.eier.farbe)}, ${esc(r.eier.leistung)}.</p>` };
    },
    r => {
      const laender = [...new Set(R.map(x => x.land))].filter(l => l !== r.land);
      const opts = shuffle([r.land, ...pick(laender, 3)]);
      return { frage: `Woher stammt die Rasse ${r.name}?`, optionen: opts.map(t => ({ text: t, richtig: t === r.land })), info: `<p>Herkunft: ${esc(r.herkunft)}.</p>` };
    },
    r => {
      const falsch = pick(Object.keys(KAMM).filter(k => k !== r.kamm), 3);
      return { frage: `Welche Kammform hat die Rasse ${r.name}?`, optionen: shuffle([r.kamm, ...falsch]).map(k => ({ text: KAMM[k], richtig: k === r.kamm })), info: `<p>${esc(r.kennzeichen)}</p>` };
    },
    r => {
      const andere = pick(R.filter(x => x.id !== r.id), 3);
      return { frage: `Auf welche Rasse trifft das zu? „${r.kennzeichen}“`, optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })), info: `<p>${esc(r.kurz)}</p>` };
    },
    r => {
      const andere = pick(R.filter(x => x.eier.kat !== r.eier.kat), 3);
      return { frage: `Welche dieser Rassen legt ${r.eier.kat === 'grün bis türkis' ? 'grüne bis türkise' : r.eier.kat.replace(/$/, 'e')} Eier?`, optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })), info: `<p>${esc(r.name)}: ${esc(r.eier.farbe)}.</p>` };
    },
  ];
  const OHR = ['weiß', 'rot', 'türkisblau'];
  const WISSEN_PROFI = [
    r => {
      const andere = verwechselbar(r, 3);
      return { frage: `Welche Rasse passt zu diesem Hahn? „${r.hahn}“`, optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })), info: `<p>${esc(r.kennzeichen)}</p>` };
    },
    r => {
      const andere = verwechselbar(r, 3);
      return { frage: `Welche Rasse passt zu dieser Henne? „${r.henne}“`, optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })), info: `<p>${esc(r.kennzeichen)}</p>` };
    },
    r => {
      const gewichte = [...new Set(R.map(x => x.gewicht.hahn))].filter(g => g !== r.gewicht.hahn);
      return { frage: `Wie schwer wird ein Hahn der Rasse ${r.name} ungefähr?`, optionen: shuffle([r.gewicht.hahn, ...pick(gewichte, 3)]).map(t => ({ text: t, richtig: t === r.gewicht.hahn })), info: `<p>${esc(r.name)}: Hahn ${esc(r.gewicht.hahn)}, Henne ${esc(r.gewicht.henne)}.</p>` };
    },
    r => {
      const laeufe = [...new Set(R.map(x => x.lauf))].filter(l => l !== r.lauf);
      return { frage: `Welche Läufe hat die Rasse ${r.name}?`, optionen: shuffle([r.lauf, ...pick(laeufe, 3)]).map(t => ({ text: t, richtig: t === r.lauf })), info: `<p>${esc(r.kennzeichen)}</p>` };
    },
    r => {
      if (r.kamm === 'keiner') return WISSEN_PROFI[0](r);
      const andere = pick(R.filter(x => x.kamm !== r.kamm), 3);
      return { frage: `Welche dieser Rassen hat einen ${KAMM[r.kamm].replace(/ \(.*\)/, '')}?`, optionen: shuffle([r, ...andere]).map(x => ({ text: x.name, richtig: x.id === r.id })), info: `<p>${esc(r.name)}: ${esc(KAMM[r.kamm])}.</p>` };
    },
  ];
  function wissensFrage(r, profi) {
    const q = (profi && Math.random() < 0.6 ? zufall(WISSEN_PROFI) : zufall(WISSEN))(r);
    return { ...q, rasse: r, bild: null };
  }

  // ---------- Quiz-Ablauf ----------
  function stufenwahl(art) {
    const name = art === 'bild' ? 'Bilderquiz' : 'Wissensquiz';
    const ziel = art === 'bild' ? 'bildquiz' : 'wissensquiz';
    app.innerHTML = `
      <a class="back" href="#">← Zur Startseite</a>
      <h1>${name}</h1>
      <p>Wie schwer soll es sein?</p>
      <nav class="modes" aria-label="Schwierigkeit">
        <a class="mode" href="#${ziel}-normal"><b>Normal</b>${art === 'bild' ? 'Vier Antworten, bunt gemischt.' : 'Herkunft, Kammform und Eierfarbe.'}</a>
        <a class="mode" href="#${ziel}-profi"><b>Profi</b>${art === 'bild' ? 'Sechs Antworten, nur Rassen, die leicht zu verwechseln sind.' : 'Dazu Gefieder von Hahn und Henne, Gewicht und Läufe.'}</a>
      </nav>`;
  }

  function quiz(art, profi) {
    const fragen = pick(R, RUNDE).map(r => (art === 'bild' ? bildFrage : wissensFrage)(r, profi));
    const key = art + (profi ? '-profi' : '');
    let nr = 0, richtig = 0;
    const falsch = [];

    function zeige() {
      const q = fragen[nr];
      app.innerHTML = `
        <a class="back" href="#">← Zur Startseite</a>
        <p class="progress">${profi ? 'Profi · ' : ''}Frage ${nr + 1} von ${fragen.length} · ${richtig} richtig</p>
        <div class="bar"><i style="width:${(nr / fragen.length) * 100}%"></i></div>
        <h2>${esc(q.frage)}</h2>
        <div class="q ${q.bild ? '' : 'nopic'}">
          ${q.bild ? `<figure class="qpic">${q.bild}<span class="tag">${q.tag}</span></figure>` : ''}
          <div>
            <div class="answers">${q.optionen.map((o, i) => `<button class="ans" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>
            <div class="feedback" id="fb" aria-live="polite" hidden></div>
          </div>
        </div>`;
      app.querySelectorAll('.ans').forEach(b => b.addEventListener('click', () => antwort(+b.dataset.i)));
      app.focus();
    }

    function antwort(i) {
      const q = fragen[nr], ok = q.optionen[i].richtig;
      if (ok) richtig++; else falsch.push(q.rasse);
      app.querySelectorAll('.ans').forEach((b, j) => {
        b.disabled = true;
        if (q.optionen[j].richtig) b.classList.add('ok');
        else if (j === i) b.classList.add('no');
      });
      const loesung = q.optionen.find(o => o.richtig).text;
      const r = q.rasse;
      const fb = document.getElementById('fb');
      const letzte = nr === fragen.length - 1;
      fb.innerHTML = `
        <p class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Richtig!' : 'Leider nicht.'}</p>
        ${ok ? '' : `<p>Richtig ist: <b>${esc(loesung)}</b></p>`}
        <div class="pair-s"><figure>${bild(r, 'hahn')}${esc(r.name)}, Hahn${credit(r, 'hahn')}</figure><figure>${bild(r, 'henne')}${esc(r.name)}, Henne${credit(r, 'henne')}</figure></div>
        ${q.info}
        <button class="btn" id="weiter">${letzte ? 'Ergebnis ansehen' : 'Nächste Frage'}</button>`;
      fb.hidden = false;
      const w = document.getElementById('weiter');
      w.addEventListener('click', () => { nr++; nr < fragen.length ? zeige() : ende(); });
      w.focus({ preventScroll: true });
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function ende() {
      const best = store.get('best', {});
      const neu = best[key] == null || richtig > best[key];
      if (neu) { best[key] = richtig; store.set('best', best); }
      const anteil = richtig / fragen.length;
      const lob = anteil === 1 ? 'Perfekt! Da kennt sich jemand aus.' : anteil >= 0.8 ? 'Sehr gut gemacht!' : anteil >= 0.5 ? 'Gut! Mit etwas Übung wird es noch besser.' : 'Nicht aufgeben, beim nächsten Mal klappt es besser.';
      const wiederholen = [...new Map(falsch.map(r => [r.id, r])).values()];
      app.innerHTML = `
        <section class="result">
          <h2>Dein Ergebnis</h2>
          <p class="score">${richtig} von ${fragen.length}</p>
          <p>${lob}${neu && richtig > 0 ? ' Das ist dein bisher bestes Ergebnis.' : ''}</p>
          <div class="row">
            <button class="btn" id="nochmal">Noch eine Runde</button>
            <a class="btn alt" href="#">Zur Startseite</a>
          </div>
          ${wiederholen.length ? `<div class="wrong"><b>Zum Nachlesen:</b><ul>${wiederholen.map(r => `<li><a href="#rasse-${r.id}">${esc(r.name)}</a></li>`).join('')}</ul></div>` : ''}
        </section>`;
      document.getElementById('nochmal').addEventListener('click', () => quiz(art, profi));
      app.focus();
    }

    zeige();
  }

  // ---------- Memory ----------
  function memory(paare = store.get('paare', 6)) {
    store.set('paare', paare);
    const auswahl = pick(R, paare);
    const karten = shuffle(auswahl.flatMap(r => [{ id: r.id, typ: 'bild', s: zufall(['hahn', 'henne']) }, { id: r.id, typ: 'name' }]));
    let offen = [], gefunden = new Set(), zuege = 0, sperre = false;
    const rasse = id => R.find(r => r.id === id);
    const ruecken = '<svg viewBox="0 0 60 76"><ellipse cx="30" cy="42" rx="26" ry="32" fill="#fff7dd" stroke="#2a1c0c" stroke-width="3"/><text x="30" y="52" text-anchor="middle" font-size="30" font-family="Rubik,sans-serif" font-weight="800" fill="#2a1c0c">?</text></svg>';

    app.innerHTML = `
      <a class="back" href="#">← Zur Startseite</a>
      <div class="mem-head">
        <h2>Memory: Huhn und Name finden</h2>
        <div class="levels" role="group" aria-label="Anzahl Paare">
          ${[4, 6, 8].map(n => `<button data-n="${n}" aria-pressed="${n === paare}">${n} Paare</button>`).join('')}
        </div>
      </div>
      <p>Deck zwei Karten auf. Passen Bild und Name zusammen, bleiben sie offen.</p>
      <p class="status" id="st" aria-live="polite">Züge: 0</p>
      <div class="board">${karten.map((k, i) => `<button class="card" data-i="${i}" aria-label="Verdeckte Karte ${i + 1}"><span class="back-face" aria-hidden="true">${ruecken}</span></button>`).join('')}</div>`;

    app.querySelectorAll('.levels button').forEach(b => b.addEventListener('click', () => memory(+b.dataset.n)));
    const st = document.getElementById('st');
    const btns = [...app.querySelectorAll('.card')];

    const aufdecken = i => {
      const k = karten[i], r = rasse(k.id), b = btns[i];
      b.classList.add('open');
      b.innerHTML = k.typ === 'bild' ? bild(r, k.s) : `<span class="name">${esc(r.name)}</span>`;
      b.setAttribute('aria-label', k.typ === 'bild' ? `Bild: ein Huhn (${SEX[k.s]})` : `Name: ${r.name}`);
    };
    const zudecken = i => {
      const b = btns[i];
      b.classList.remove('open');
      b.innerHTML = `<span class="back-face" aria-hidden="true">${ruecken}</span>`;
      b.setAttribute('aria-label', `Verdeckte Karte ${i + 1}`);
    };

    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (sperre || offen.includes(i) || gefunden.has(karten[i].id)) return;
      aufdecken(i);
      offen.push(i);
      if (offen.length < 2) return;
      zuege++;
      const [a, c] = offen;
      if (karten[a].id === karten[c].id && karten[a].typ !== karten[c].typ) {
        gefunden.add(karten[a].id);
        [a, c].forEach(j => btns[j].classList.add('found'));
        offen = [];
        st.textContent = `Gefunden: ${rasse(karten[a].id).name}! · Züge: ${zuege}`;
        if (gefunden.size === paare) fertig();
      } else {
        sperre = true;
        st.textContent = `Passt leider nicht. · Züge: ${zuege}`;
        setTimeout(() => { zudecken(a); zudecken(c); offen = []; sperre = false; }, 1800);
      }
    }));

    function fertig() {
      const best = store.get('best', {});
      const text = `${zuege} Züge bei ${paare} Paaren`;
      best.memory = text; store.set('best', best);
      const box = document.createElement('div');
      box.className = 'feedback';
      box.innerHTML = `<p class="verdict ok">Alle Paare gefunden!</p><p>Du hast ${zuege} Züge gebraucht.</p><div class="row"><button class="btn" id="neu">Neues Spiel</button><a class="btn alt" href="#">Zur Startseite</a></div>`;
      app.appendChild(box);
      box.querySelector('#neu').addEventListener('click', () => memory(paare));
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // ---------- Lexikon ----------
  function lexikon(ziel) {
    const artikel = r => `
      <article class="rasse" id="rasse-${r.id}" data-name="${esc(r.name.toLowerCase())}">
        <h2>${esc(r.name)}</h2>
        <p class="sub">${esc(r.herkunft)} · Farbenschlag: ${esc(r.farbenschlag)}</p>
        <div class="paar"><figure>${bild(r, 'hahn')}Hahn${credit(r, 'hahn')}</figure><figure>${bild(r, 'henne')}Henne${credit(r, 'henne')}</figure></div>
        <p>${esc(r.kurz)}</p>
        <p class="merk"><b>So erkennt man sie:</b> ${esc(r.kennzeichen)}</p>
        <dl class="facts">
          <dt>Körperbau</dt><dd>${esc(r.bau)}</dd>
          <dt>Gefieder Hahn</dt><dd>${esc(r.hahn)}</dd>
          <dt>Gefieder Henne</dt><dd>${esc(r.henne)}</dd>
          <dt>Kamm</dt><dd>${esc(KAMM[r.kamm])}</dd>
          <dt>Ohrscheiben</dt><dd>${esc(r.ohr)}</dd>
          <dt>Läufe</dt><dd>${esc(r.lauf)}</dd>
          <dt>Gewicht</dt><dd>Hahn ${esc(r.gewicht.hahn)}, Henne ${esc(r.gewicht.henne)}</dd>
          <dt>Eier</dt><dd>${esc(r.eier.farbe)}, ${esc(r.eier.leistung)}</dd>
          <dt>Wesen</dt><dd>${esc(r.wesen)}</dd>
          <dt>Weitere Farbenschläge</dt><dd>${esc(r.weitere)}</dd>
        </dl>
        <a href="https://de.wikipedia.org/w/index.php?search=${encodeURIComponent(r.name + ' Huhn')}" target="_blank" rel="noopener">Fotos und mehr auf Wikipedia</a>
      </article>`;
    const sortiert = [...R].sort((a, b) => a.name.localeCompare(b.name, 'de'));
    app.innerHTML = `
      <a class="back" href="#">← Zur Startseite</a>
      <h1>Rassen-Lexikon</h1>
      <label for="suche">Rasse suchen</label><br>
      <input id="suche" class="search" type="search" placeholder="z. B. Sussex" autocomplete="off">
      <nav class="jump" aria-label="Rassen">${sortiert.map(r => `<a href="#rasse-${r.id}">${esc(r.name)}</a>`).join('')}</nav>
      ${sortiert.map(artikel).join('')}`;
    document.getElementById('suche').addEventListener('input', e => {
      const t = e.target.value.trim().toLowerCase();
      app.querySelectorAll('.rasse').forEach(a => { a.hidden = t && !a.dataset.name.includes(t); });
    });
    if (ziel) document.getElementById(ziel)?.scrollIntoView();
  }

  // ---------- Navigation ----------
  function route() {
    const h = location.hash.slice(1);
    if (h === 'bildquiz') stufenwahl('bild');
    else if (h === 'wissensquiz') stufenwahl('wissen');
    else if (h === 'bildquiz-normal' || h === 'bildquiz-profi') quiz('bild', h.endsWith('profi'));
    else if (h === 'wissensquiz-normal' || h === 'wissensquiz-profi') quiz('wissen', h.endsWith('profi'));
    else if (h === 'memory') memory();
    else if (h === 'lexikon') lexikon();
    else if (h.startsWith('rasse-')) lexikon(h);
    else start();
    if (!h.startsWith('rasse-')) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
}
