# Änderungen

Alle Versionen von Fibel. Veröffentlicht (GitHub Pages) wird nur eine Version mit Tag `vX.Y.Z`,
siehe [README](README.md#veröffentlichen-github-pages). Die Pläne dazu stehen in
[PLAN.md](PLAN.md) und [plaene/](plaene/README.md).

## 0.15.0 – 28.11.2026 (noch ohne Tag)

Aufgeräumt nach einem Review des gesamten Codes. Für Kinder und Eltern ändert sich wenig;
die App startet schneller und ist besser bedienbar.

- **Barrierefreiheit:** Netz, Suchbild und Jahreskreis lassen sich mit der Tastatur bedienen.
  Antwortknöpfe mit sichtbarem Text heißen für Screenreader nicht mehr „Bild 1“.
- **Schneller Start:** Übungs-Komponenten werden erst bei Bedarf geladen; Bibliotheken und
  Inhalte (je Klasse) liegen in eigenen Dateien. Der Hauptteil der App schrumpft von 980 KB
  auf 213 KB.
- **Schreibschrift:** VA und SAS entstehen aus einem Generator im Repo
  (`scripts/schreibschrift.mjs`); weiche Verbindungen als Bézier-Kurven, die Vorlagen sind
  von 422 KB auf 52 KB geschrumpft. Die Vorlagen werden beim Laden geprüft.
- **Wörterbuch:** Klasse 4 baut auf Klasse 3 auf (der Grundwortschatz gilt für 3/4
  gemeinsam) und enthält nur noch ihre eigenen 40 Wörter.
- **Sprachausgabe:** Rechenzeichen werden nur in Rechnungen als Wörter gesprochen
  („7 · 8“ → „7 mal 8“), Doppelpunkte und Klammern in Sätzen bleiben.
- **Code:** gemeinsame Bausteine statt Kopien (Bild-Auswahl, Rechnung wählen,
  Ziffernfeld, Geräte-Tastatur, Antwort-Helfer, Layout und Wackel-Animation), Module nach
  Inhalt benannt, Profil-Einstellungen und Datenprüfung in kleinere Dateien geteilt, die
  Registry findet alle Übungen selbst.
- **Tests:** E2E-Prüfung jeder Kategorie der Klassen 2–4 mit axe, Komponententests,
  Coverage-Schwellen auf 64/53/60/65 % angehoben.
- **Doku:** dieser Changelog, [docs/entwicklung.md](docs/entwicklung.md), PLAN.md und
  README auf dem Stand der Klassen 1–4.

## 0.14.0 bis 0.14.3 – 28.11.2026

- **0.14.0 – Verbundene Schrift (K2-11):** Vereinfachte Ausgangsschrift und
  Schulausgangsschrift als Strichvorlagen, pro Profil im Elternbereich wählbar. Wörter werden
  in einem Zug nachgespurt, i-Punkte und Querstriche kommen zum Schluss.
- **0.14.1:** Schulausgangsschrift nach dem Schulplakat (Neigung, Großbuchstaben).
- **0.14.2:** fließende Schrift: weiche Verbindungen statt gerader Striche.
- **0.14.3:** Schulausgangsschrift nach den Seiten des Schreibhefts (e, c, s, Verbindungen in
  der Mitte).

## 0.13.0 – 28.11.2026: Klasse 4

Zahlen bis zur Million, schriftliches Multiplizieren und Dividieren Schritt für Schritt,
Satzglieder und Fälle, Zeitformen und wörtliche Rede, längere Texte, Redewendungen,
mehrschrittige Sachaufgaben, Maßstab und Würfel kippen, Englisch mit Uhrzeit und Einkaufen,
acht HSU-Themen ([plaene/klasse-4.md](plaene/klasse-4.md)). Klasse 3 bekam Bandornamente, die
Teile des Auges, mehr Texte und Dialoge.

## 0.12.0 – 27.11.2026: Klasse 3

Wörterbuch mit dem ISB-Grundwortschatz 3/4, Rechnen bis 1000 mit halbschriftlichen und
schriftlichen Verfahren, Rechtschreiben, Lesen mit Texten, Sprache mit Zeitformen und
Satzgliedern, das Fach Englisch mit englischer Stimme, Waage und Messbecher, Würfelnetze und
Würfelgebäude, Zeitspannen mit Minuten, acht HSU-Themen ([plaene/klasse-3.md](plaene/klasse-3.md)).

## 0.11.0 – 27.11.2026: Klasse 2 ergänzt

Wortbausteine ver-, vor-, un-, Umfang an Kästchen, HSU-Themen Stoffe und Berufe, mehr Sätze,
Texte und Sachaufgaben.

## 0.10.0 – 27.11.2026: Klasse 2

Neue Bereiche Sprache, Formen und Messen, Wörterbuch mit dem ISB-Grundwortschatz 1/2, Rechnen
bis 100 und Einmaleins, Rechtschreiben nach Phänomenen, Sätze und Texte, digitale Uhr und
Zeitspannen, Geld und Längen, Sachaufgaben, Daten und Zufall, Körper und Symmetrie
([plaene/klasse-2.md](plaene/klasse-2.md)).

## 0.6.0 bis 0.9.0 – 27.11.2026: Klasse 1 nach Lehrplan, Heimat- und Sachunterricht

- **0.6.0:** Unterrichtseinheiten, Kategorien, Wochenschwerpunkt und Stolpersteine; Merkwörter,
  Sätze, Texte, Zuhören, Diktate und Sprache; Zahlen bis 20, Formen, Geld, Längen und Kalender;
  das Fach HSU mit neun Themen ([plaene/klasse-1-abgleich.md](plaene/klasse-1-abgleich.md),
  [plaene/hsu-klasse-1.md](plaene/hsu-klasse-1.md)).
- **0.7.0 – HSU Stufe 2:** „Stimmt das?“, sieben weitere Themen, eigene Bilder für
  Verkehrszeichen und Mülltonnen, Mülltonnen und Forscheraufträge im Elternbereich.
- **0.8.0 – HSU Stufe 3:** Suchbilder, Draufsicht, „Welcher Turm steht sicherer?“,
  Jahreskreis.
- **0.9.0 – Klasse 1, Zusätze:** Wörter zusammensetzen, St/Sp als Buchstabengruppen,
  Schreibwerkstatt (Experiment), Pfeilwege, Symmetrie, Strichlisten.

## 0.5.0 und 0.5.1 – 24.11.2026

- **0.5.0:** Die Uhr ist ein eigener Bereich (Uhr lesen und stellen), Seite „Über Fibel“ mit
  den Lizenztexten aller Abhängigkeiten, GitHub-Hosting in der Datenschutz-Seite erklärt.
- **0.5.1:** Die erste Ansage einer Einheit wird zuverlässig vorgelesen.

## 0.4.0 und 0.4.1 – 23.11.2026

- **Zifferntastatur beim Rechnen:** `NumberPad` ist durch `NumberInput` ersetzt: ein unsichtbares `<input inputmode="numeric">` über der großen Anzeige, nur Ziffern ohne führende Null, ✓ neben dem Feld. Plus/Minus und Zahlenhaus nutzen es; Gleichung und Haus werden bei geöffneter Tastatur kleiner.
- **Elternbereich:** Die Rechenaufgabe der Eltern-Sperre nutzt ebenfalls `NumberInput`, die eigene Tastatur ist entfernt.
- **Sterne, Kronen und Statistik laufen ab:** neue Einstellung `rewardDays` pro Profil (14 Tage oder 1 Monat, Standard 14 Tage). Einheiten, die vor Beginn des Zeitraums (Tagesanfang vor `rewardDays − 1` Tagen) gestartet wurden, werden beim Öffnen des Profils, nach jeder Einheit und in der Statistik vom Gerät gelöscht (`currentSessions`). Der Lernstand pro Aufgabe bleibt erhalten. Kronen-Regal und Statistik zeigen den Zeitraum an; die Statistik zeigt bei einem Monat 30 Balken.
- **Datenschutz-Seite** (`/datenschutz`), verlinkt auf dem Startbildschirm, der Profilauswahl und im Elternbereich: was auf dem Gerät liegt und wie lange, Sicherung, Sprachausgabe (Online-Stimmen können Text an den Anbieter schicken), Bereitstellung über GitHub Pages, Rechte, Projekt. Ohne Links nach außen.
- **0.4.1:** Datenschutz-Seite mit Verantwortlichem nach Art. 13 DSGVO, Rechten und
  Beschwerderecht.

## 0.3.0 und 0.3.1 – 23.11.2026

- **Erste Aufgabe ohne Ton:** Auf Touch-Geräten zählt erst das Loslassen des Fingers als Nutzer-Geste, nicht `pointerdown`. Der Audio-Kontext startete deshalb pausiert, und die Sprachausgabe war beim ersten Satz einer Einheit oft noch nicht bereit. Jetzt werden Audio und Sprachausgabe bei `pointerup`, `touchend`, `click` und `keydown` freigeschaltet, die Sprachausgabe wird mit einem stummen Satz geweckt, und `speak()` bricht nur ab, wenn wirklich etwas läuft, und wartet danach kurz (Chrome verschluckt sonst den nächsten Satz). Der aktuelle Satz wird festgehalten, damit Chrome ihn nicht vorzeitig aufräumt.
- **Native Tastatur:** Die eigene Bildschirmtastatur ist entfernt. „ABC-Tastatur“ und „Buchstaben legen“ nutzen ein gemeinsames Eingabefeld (`schreiben/tippen`) mit der Tastatur des Geräts. Ein unsichtbares `<input>` liegt über der großen Buchstabenanzeige, sodass Markierungen nach Fehlern und der automatische Großbuchstabe erhalten bleiben. Nur Buchstaben werden übernommen; Vorschläge, Autokorrektur und automatische Großschreibung der Tastatur sind aus. „Buchstaben legen“ zeigt ein Kästchen pro Buchstabe (die Wortlänge ist sichtbar), „ABC-Tastatur“ schreibt frei. Mit `interactive-widget=resizes-content` verkleinert die eingeblendete Tastatur das Layout, und ✓ steht neben dem Feld, damit alles sichtbar bleibt.
- **Freihand-Aufgaben im Hochformat ohne Scrollen:** Übungsmodule können `layout: 'fit'` setzen. Die Einheit füllt dann im Hochformat genau die Bildschirmhöhe, und das Schreibfeld nimmt den restlichen Platz. Bei „Wort in Kästchen schreiben“ stehen Bild und Kästchen nebeneinander, und der Hinweis liegt über dem Schreibfeld. „Nachspuren“ nutzt dasselbe Layout.

**CI/CD (0.3.1):**

- **Qualität:** eigener Typecheck-Schritt, Unit-Tests mit Coverage (V8) und Schwellen knapp unter dem aktuellen Stand als Ratsche, Coverage-Bericht als Artefakt.
- **E2E und Barrierefreiheit:** Playwright testet genau das Artefakt, das deployt wird (gleicher `BASE_PATH`), auf einem Pixel-7-Profil. axe prüft nach WCAG 2.1 AA. Dabei gefunden und behoben: zu wenig Kontrast im Gerätetest, Bild-, Formen- und Zehnerfeld-Knöpfe ohne zugänglichen Namen (jetzt neutral „Bild 1“, „Antwort 2“, „Feld 3“, damit die Lösung nicht verraten wird), Name und Sterne auf der Startseite mit abweichendem zugänglichem Namen.
- **Lieferkette:** Lizenzprüfung der Laufzeit-Abhängigkeiten (`scripts/check-licenses.mjs`), SBOM (CycloneDX), Build-Provenienz bei Releases, alle Actions auf Commit-SHAs gepinnt, `persist-credentials: false`, kein Cache im Deploy-Workflow.
- **Workflows:** actionlint (inkl. shellcheck) und zizmor.
- **OpenSSF Scorecard** als eigener Workflow, Ergebnisse in Code scanning; die Prüfung neuer Abhängigkeiten zeigt deren Scorecard-Wert.
- **Nicht aufgenommen:** Lighthouse (die PWA-Kategorie gibt es nicht mehr, Barrierefreiheit deckt axe ab) und ein zweiter SAST-Scanner neben CodeQL.

## 0.2.0 – 20.11.2026

Installationshinweis, zentrierter Zurück-Pfeil, Drag & Drop beim Wortlegen; CodeQL über das
Default Setup.

## 0.1.0 – 20.11.2026

Erste Version für Klasse 1 (Phasen 0–7 in [PLAN.md](PLAN.md), Abschnitt 11): Profile,
Einheiten mit Sternen und Kronen, Elternbereich, Lesen L1–L5, Schreiben S1–S4 mit Nachspuren
der Druckschrift, Rechnen R1–R5, Statistik und Sicherung. Dazu die Erweiterungen E1–E6
(größeres Wörterbuch, Hörwortschatz, Reimen, gleiche Anlaute, Reihen, Wort in Kästchen
schreiben) und das Deployment per Versions-Tag.
