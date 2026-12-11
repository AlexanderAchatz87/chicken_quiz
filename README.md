# Hühner-Quiz

Ein Quiz rund um Zuchthühnerrassen, als Unterhaltung und zum Auffrischen des Wissens.
Gedacht für erfahrene Züchterinnen und Züchter, die mit Technik wenig am Hut haben:
große Schrift, große Knöpfe, keine Zeitlimits, keine Anmeldung.

## Spielarten

- **Bilderquiz:** Ein Hahn oder eine Henne wird gezeigt. Man wählt die Rasse aus vier Antworten.
  In der **Profistufe** gibt es sechs Antworten, und zur Auswahl stehen nur leicht verwechselbare Rassen.
  Danach sieht man Hahn und Henne nebeneinander und das wichtigste Erkennungsmerkmal.
- **Memory:** Bildkarten und Namenskarten aufdecken und Paare finden (4, 6 oder 8 Paare).
- **Wissensquiz:** Fragen zu Herkunft, Kammform und Eierfarbe. Die **Profistufe** fragt zusätzlich nach Gefieder von Hahn und Henne, Gewicht und Läufen.
- **Rassen-Lexikon:** Alle Rassen mit Hahn und Henne, Körperbau, Gefieder, Gewicht, Eiern und Wesen.

Die Schriftgröße lässt sich oben rechts in drei Stufen einstellen. Bestwerte werden im Browser gespeichert.

## Starten

Keine Installation nötig: `index.html` doppelt anklicken. Die App läuft in jedem aktuellen Browser,
auch auf Tablet und Handy. Für eine Veröffentlichung im Internet genügt ein einfacher Webspace oder GitHub Pages.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Seitengerüst |
| `css/style.css` | Gestaltung |
| `js/rassen.js` | **Alle Rassendaten** (Texte, Gewichte, Farben für die Zeichnungen) |
| `js/huhn-svg.js` | Zeichnet Hahn und Henne aus den Daten |
| `js/app.js` | Quiz, Memory, Lexikon |
| `docs/rassenuebersicht.md` | Übersichtsdokument mit Bildern, aus den Daten erzeugt |
| `scripts/rassen-uebersicht.js` | Erzeugt das Übersichtsdokument neu: `node scripts/rassen-uebersicht.js` |

## Echte Fotos einbauen

Die Hühner sind derzeit Zeichnungen. Fotos lassen sich pro Rasse ergänzen:

1. Fotos in einen Ordner `fotos/` legen, z. B. `fotos/sussex-hahn.jpg`.
2. In `js/rassen.js` bei der Rasse eintragen:
   `fotos: { hahn: { datei: 'fotos/sussex-hahn.jpg', urheber: 'Name', lizenz: 'CC BY 2.0', quelle: 'https://…' }, henne: { … } },`
3. Die App zeigt dann automatisch das Foto statt der Zeichnung.

Nur Fotos verwenden, für die die Rechte geklärt sind (eigene Fotos, Fotos aus dem Verein mit Erlaubnis,
oder frei lizenzierte Bilder z. B. von Wikimedia Commons mit Namensnennung).

## Eine Rasse hinzufügen

In `js/rassen.js` einen bestehenden Eintrag kopieren und anpassen. Die Zeichnung ergibt sich aus
`koerper` (Körperbau, Haube, Bart, Fußbefiederung, Farbe der Läufe) und `farben` (Farben bzw. Muster für Hals,
Brust, Rücken, Flügel, Schwanz – getrennt für Hahn und Henne).

## Hinweis zu den Daten

Gewichte und Legeleistungen sind Richtwerte. Vor dem Einsatz bitte gegen den gültigen
Rassegeflügelstandard prüfen.
