// Erzeugt docs/rassenuebersicht.md und docs/bilder/*.svg aus js/rassen.js.
// Aufruf: node scripts/rassen-uebersicht.js
const fs = require('fs'), path = require('path');
global.window = {};
const root = path.join(__dirname, '..');
eval(fs.readFileSync(path.join(root, 'js/rassen.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'js/huhn-svg.js'), 'utf8'));
const { RASSEN, KAMMFORMEN, HuhnSVG } = window;
const bilder = path.join(root, 'docs/bilder');
fs.mkdirSync(bilder, { recursive: true });
const sort = [...RASSEN].sort((a, b) => a.name.localeCompare(b.name, 'de'));
let md = `# Übersicht Zuchthühnerrassen\n\nGrundlage für das Hühner-Quiz. ${RASSEN.length} Rassen, jeweils Hahn und Henne.\n\n` +
  `> **Hinweis:** Gewichte und Legeleistungen sind Richtwerte und müssen gegen den gültigen Rassegeflügelstandard geprüft werden. ` +
  `Die Bilder sind Zeichnungen aus den Daten in \`js/rassen.js\`, keine Fotos.\n\n` +
  `| Rasse | Herkunft | Kamm | Eierfarbe | Gewicht Hahn / Henne |\n|---|---|---|---|---|\n` +
  sort.map(r => `| [${r.name}](#${r.id}) | ${r.land} | ${KAMMFORMEN[r.kamm]} | ${r.eier.kat} | ${r.gewicht.hahn} / ${r.gewicht.henne} |`).join('\n') + '\n\n';
for (const r of sort) {
  for (const s of ['hahn', 'henne']) fs.writeFileSync(path.join(bilder, `${r.id}-${s}.svg`), HuhnSVG.zeichne(r, s));
  md += `<a id="${r.id}"></a>\n## ${r.name}\n\n${r.herkunft} · Farbenschlag: ${r.farbenschlag}\n\n` +
    `| Hahn | Henne |\n|---|---|\n| <img src="bilder/${r.id}-hahn.svg" width="220" alt="${r.name} Hahn"> | <img src="bilder/${r.id}-henne.svg" width="220" alt="${r.name} Henne"> |\n\n` +
    `${r.kurz}\n\n**So erkennt man sie:** ${r.kennzeichen}\n\n` +
    `- **Körperbau:** ${r.bau}\n- **Gefieder Hahn:** ${r.hahn}\n- **Gefieder Henne:** ${r.henne}\n- **Kamm:** ${KAMMFORMEN[r.kamm]}\n` +
    `- **Ohrscheiben:** ${r.ohr}\n- **Läufe:** ${r.lauf}\n- **Gewicht:** Hahn ${r.gewicht.hahn}, Henne ${r.gewicht.henne}\n` +
    `- **Eier:** ${r.eier.farbe}, ${r.eier.leistung}\n- **Wesen:** ${r.wesen}\n- **Weitere Farbenschläge:** ${r.weitere}\n\n`;
}
fs.writeFileSync(path.join(root, 'docs/rassenuebersicht.md'), md);
console.log('docs/rassenuebersicht.md geschrieben');
