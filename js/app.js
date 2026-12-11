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
  const bild = (r, s) => r.fotos && r.fotos[s]
    ? `<img src="${esc(r.fotos[s])}" alt="${esc(r.name + ', ' + SEX[s])}">`
    : HuhnSVG.zeichne(r, s);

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
    const bestHtml = zeile('bild', 'Bilderquiz') + zeile('wissen', 'Wissensquiz') + (best.memory ? `<li>Memory: ${best.memory}</li>` : '');
    const deko = [['sussex', 'hahn'], ['barnevelder', 'henne'], ['appenzeller', 'hahn']]
      .map(([id, s]) => HuhnSVG.zeichne(R.find(r => r.id === id), s)).join('');
    app.innerHTML = `
      <section class="hero">
        <div>
          <h1>Welche Rasse ist das?</h1>
          <p>Erkennen Sie Hühner an Gefieder, Kamm und Körperbau. ${R.length} Rassen, jeweils Hahn und Henne, zum Raten, Merken und Nachschlagen.</p>
        </div>
        <div class="hero-pic" aria-hidden="true">${deko}</div>
      </section>
      <nav class="modes" aria-label="Spiele">
        <a class="mode" href="#bildquiz"><b>Bilderquiz</b>Ein Huhn wird gezeigt. Welche Rasse ist es? Vier Antworten zur Auswahl.</a>
        <a class="mode" href="#memory"><b>Memory</b>Karten aufdecken und jedes Huhn seinem Namen zuordnen.</a>
        <a class="mode" href="#wissensquiz"><b>Wissensquiz</b>Fragen zu Herkunft, Kammform und Eierfarbe.</a>
        <a class="mode" href="#lexikon"><b>Rassen-Lexikon</b>Alle Rassen mit Hahn und Henne zum Nachschlagen.</a>
      </nav>
      ${bestHtml ? `<div class="best"><b>Ihre besten Ergebnisse</b><ul>${bestHtml}</ul></div>` : ''}`;
  }

  // ---------- Fragen erzeugen ----------
  function bildFrage(r) {
    const s = zufall(['hahn', 'henne']);
    const andere = pick(R.filter(x => x.id !== r.id), 3);
    return {
      frage: 'Welche Rasse ist das?',
      bild: bild(r, s), tag: SEX[s],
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
  function wissensFrage(r) {
    const q = zufall(WISSEN)(r);
    return { ...q, rasse: r, bild: null };
  }

  // ---------- Quiz-Ablauf ----------
  function quiz(art) {
    const fragen = pick(R, RUNDE).map(art === 'bild' ? bildFrage : wissensFrage);
    let nr = 0, richtig = 0;
    const falsch = [];

    function zeige() {
      const q = fragen[nr];
      app.innerHTML = `
        <a class="back" href="#">← Zur Startseite</a>
        <p class="progress">Frage ${nr + 1} von ${fragen.length} · ${richtig} richtig</p>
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
        <div class="pair-s"><figure>${bild(r, 'hahn')}${esc(r.name)}, Hahn</figure><figure>${bild(r, 'henne')}${esc(r.name)}, Henne</figure></div>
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
      const neu = best[art] == null || richtig > best[art];
      if (neu) { best[art] = richtig; store.set('best', best); }
      const anteil = richtig / fragen.length;
      const lob = anteil === 1 ? 'Perfekt! Da kennt sich jemand aus.' : anteil >= 0.8 ? 'Sehr gut gemacht!' : anteil >= 0.5 ? 'Gut! Mit etwas Übung wird es noch besser.' : 'Nicht aufgeben, beim nächsten Mal klappt es besser.';
      const wiederholen = [...new Map(falsch.map(r => [r.id, r])).values()];
      app.innerHTML = `
        <section class="result">
          <h2>Ihr Ergebnis</h2>
          <p class="score">${richtig} von ${fragen.length}</p>
          <p>${lob}${neu && richtig > 0 ? ' Das ist Ihr bisher bestes Ergebnis.' : ''}</p>
          <div class="row">
            <button class="btn" id="nochmal">Noch eine Runde</button>
            <a class="btn alt" href="#">Zur Startseite</a>
          </div>
          ${wiederholen.length ? `<div class="wrong"><b>Zum Nachlesen:</b><ul>${wiederholen.map(r => `<li><a href="#rasse-${r.id}">${esc(r.name)}</a></li>`).join('')}</ul></div>` : ''}
        </section>`;
      document.getElementById('nochmal').addEventListener('click', () => quiz(art));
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
      <p>Decken Sie zwei Karten auf. Passen Bild und Name zusammen, bleiben sie offen.</p>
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
      box.innerHTML = `<p class="verdict ok">Alle Paare gefunden!</p><p>Sie haben ${zuege} Züge gebraucht.</p><div class="row"><button class="btn" id="neu">Neues Spiel</button><a class="btn alt" href="#">Zur Startseite</a></div>`;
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
        <div class="paar"><figure>${bild(r, 'hahn')}Hahn</figure><figure>${bild(r, 'henne')}Henne</figure></div>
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
    if (h === 'bildquiz') quiz('bild');
    else if (h === 'wissensquiz') quiz('wissen');
    else if (h === 'memory') memory();
    else if (h === 'lexikon') lexikon();
    else if (h.startsWith('rasse-')) lexikon(h);
    else start();
    if (!h.startsWith('rasse-')) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
}
