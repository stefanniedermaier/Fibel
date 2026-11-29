# Entwicklung

Wie der Code aufgebaut ist und wie man ihn erweitert. Was die App können soll und warum,
steht in [PLAN.md](../PLAN.md) und [plaene/](../plaene/README.md); was sich geändert hat, im
[CHANGELOG](../CHANGELOG.md). Befehle zum Bauen und Testen stehen im [README](../README.md).

## Projektstruktur

```
fibel/
├─ .github/workflows/   # deploy.yml (Prüfungen, Build, E2E, Deploy bei Tag),
│                       # security.yml, scorecard.yml; dependabot.yml
├─ docs/                # diese Anleitung
├─ e2e/                 # Playwright + axe gegen den Build (app.e2e.ts, klassen.e2e.ts)
├─ plaene/              # Pläne nach Lehrplan: Klassen 1–4, HSU
├─ public/img/          # generiert: benötigte OpenMoji-SVGs, eigene Bilder
├─ scripts/
│  ├─ catalog-add.mjs   # Einheiten und Katalogeinträge aus einer Spec ergänzen
│  ├─ check-dist.mjs    # Build prüfen: CSP, keine externen Zugriffe, keine Source-Maps
│  ├─ check-licenses.mjs# Lizenzen der Laufzeit-Abhängigkeiten
│  ├─ schreibschrift.mjs# erzeugt die Vorlagen von VA und SAS
│  └─ sync-openmoji.mjs # kopiert die verwendeten Bilder
├─ src/
│  ├─ components/       # gemeinsame Bausteine (ChoiceButtons, BildWahlTask, NumberInput …)
│  ├─ composables/      # useDigitSteps, useNativeKeyboard
│  ├─ core/             # Logik ohne Oberfläche (siehe unten)
│  ├─ data/
│  │  ├─ basis/         # catalog, categories, units, grade-defaults,
│  │  │                 # klasse-1 … klasse-4, englisch
│  │  ├─ bilder/        # eigene Bilder (Verkehrszeichen, Mülltonnen …)
│  │  ├─ common/        # klassenübergreifend: letters, phrases, sache, ablaeufe …
│  │  ├─ laender/       # index.json (16 Länder), DE-BY/overlay.json und Wortlisten
│  │  └─ schriften/     # Strichvorlagen: druckschrift, vereinfachte-ausgangsschrift,
│  │                    # schulausgangsschrift
│  ├─ exercises/        # Übungs-Module nach Fach, registry.ts, choices.ts, lazy.ts
│  ├─ stores/app.ts     # Pinia: Profile, Einstellungen, Einheiten, Sprachausgabe
│  ├─ styles/base.css   # Farben, Grundlayout, .task, .shake, Knöpfe
│  ├─ views/            # Seiten; parent/ = Elternbereich, parent/profile/ = Abschnitte
│  ├─ router.ts
│  └─ main.ts
└─ tests/               # Vitest: Logik, Daten, Komponenten
```

### `src/core`

| Modul                                               | Aufgabe                                                                          |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| `content.ts`                                        | Basis + Länderanpassung: Katalog, Einheiten, Kategorien, Startwerte              |
| `words.ts`                                          | Wörterbücher je Klasse (Klasse 4 baut auf Klasse 3 auf), Buchstaben-Filter       |
| `session.ts`                                        | Plant eine Einheit (Gewichte, Schwerpunkt, Stolpersteine), Sterne und Krone      |
| `leitner.ts`                                        | Lernstand pro Item (Box 1–5)                                                     |
| `speech.ts`                                         | Sprachausgabe mit deutscher und englischer Stimme, Rechenzeichen als Wörter      |
| `tts.ts`                                            | Stimmen finden und sortieren (offline bevorzugt)                                 |
| `strokes.ts`                                        | Strichvorlagen: Geometrie, verbundene Wörter, Prüfung beim Laden und beim Spuren |
| `recognizer.ts`                                     | Buchstaben in Kästchen erkennen ($P-Punktwolke)                                  |
| `graphemes.ts`, `lauttreue.ts`, `phenomena.ts`      | Wörter zerlegen, Lauttreue, Rechtschreib-Phänomene                               |
| `datacheck/`                                        | `npm run data:check`: Wörter, Texte, Katalog, Sache, Schriften, Englisch         |
| `storage/`                                          | IndexedDB, Migrationen, Sicherung                                                |
| `random.ts`, `text.ts`, `geometry.ts`, `numbers.ts` | kleine Helfer (`randomInt`, `capitalize`, `rad` …)                               |

## Eine Übung hinzufügen

Eine Übung besteht aus einem **Modul** (Generator) und einer **Komponente** (Anzeige). Die
Klassenstufe kennt das Modul nicht; Inhalt und Schwierigkeit kommen über Parameter aus dem
Katalog.

```ts
// src/exercises/<fach>/<name>/index.ts
import type { ExerciseModule } from '../../types'
import { lazy } from '../../lazy'

const MeineTask = lazy(() => import('./MeineTask.vue'))

export const meine: ExerciseModule<MeineParams, MeineData> = {
  id: 'rechnen.meine',
  topic: 'rechnen',
  items: (ctx, params) => ['rechnen.meine:1', 'rechnen.meine:2'], // Lernstand je Item
  generate: (ctx, params, itemKey, rng) => ({
    instruction: 'Wird vorgelesen.',
    solution: 'Wird nach dem zweiten Fehler vorgelesen.',
    data: { … },
  }),
  component: MeineTask,
}
```

1. **Modul exportieren.** Die Registry (`exercises/registry.ts`) findet jedes exportierte
   Modul unter `src/exercises` selbst; eine Liste gibt es nicht. Ein Test prüft, dass jedes
   Modul im Katalog vorkommt.
2. **Komponente mit `lazy()`** einbinden: Sie wird erst geladen, wenn sie gebraucht wird.
   Typen aus der `.vue`-Datei mit `import type` holen, sonst landet sie im Hauptteil.
3. **Komponente:** Props `data`, `revealed`, `locked`; sie meldet `answer` mit `true` oder
   `false`. Die Wurzel hat die Klasse `task` (zentrierte Spalte aus `base.css`, Abstand mit
   `.task { gap: … }` anpassen). Erst prüfen, ob ein gemeinsamer Baustein reicht:
   - `WahlTask` (Text-Antworten), `BildWahlTask` (Bilder oder Wörter, auch Englisch),
     `ChoiceButtons` (eigene Darstellung der Antworten),
   - `RechnungWaehlen` (erst die Rechnung, dann das Ergebnis), `NumberInput`,
     `DigitPad` + `useDigitSteps` (Ziffer für Ziffer),
   - Antworten aus Texten mit `textChoices(labels, rng)` aus `exercises/choices.ts`.
4. **Barrierefreiheit:** Alles Antippbare ist ein `<button>` oder hat `role="button"`,
   `tabindex="0"` und reagiert auf Enter und Leertaste. Knöpfe ohne Text bekommen einen
   neutralen Namen (`label-prefix="Bild"` bei `ChoiceButtons`), damit der Screenreader die
   Lösung nicht verrät. `npm run e2e` prüft jede Kategorie mit axe.
5. **Katalogeinträge** anlegen (nächster Abschnitt) und Tests schreiben: Generator in
   `tests/<fach>.spec.ts`, besondere Bedienung in `tests/komponenten.spec.ts`.

## Katalog erweitern

Katalog (`catalog.json`), Unterrichtseinheiten (`units.json`) und Kategorien
(`categories.json`) liegen in `src/data/basis`. Statt sie von Hand zu bearbeiten, lassen sich
Einheiten mit ihren Einträgen aus einer kurzen Spec ergänzen:

```json
{
  "grade": 3,
  "categories": [{ "id": "englisch.schule", "topic": "englisch", "title": "Schule", "icon": "🏫" }],
  "units": [
    {
      "id": "k3.englisch.classroom",
      "topic": "englisch",
      "category": "englisch.schule",
      "title": "Classroom phrases",
      "term": 1,
      "entries": [
        {
          "suffix": "hoeren",
          "exercise": "englisch.hoeren",
          "params": { "themen": ["classroom"] },
          "title": "Hören",
          "weight": 0.5
        }
      ]
    }
  ]
}
```

```bash
node scripts/catalog-add.mjs spec.json && npm run format && npm test
```

Die Id eines Eintrags ist `<Einheit>.<suffix>`. Das Skript ist idempotent: Einträge mit
gleicher Id werden ersetzt, vorhandene Einheiten und Kategorien bleiben. `npm run data:check`
prüft danach, ob jeder Eintrag zu einer Kategorie und Einheit seines Fachs und seiner Klasse
gehört.

## Inhalte

- **Wörter:** `basis/klasse-N/words.json`; Silben, Wortart, Bild (OpenMoji-Code) und ab
  Klasse 2 das Rechtschreib-Phänomen. Klasse 4 enthält nur ihre eigenen Wörter und erbt die
  von Klasse 3 (`WORDS_BUILD_ON` in `core/words.ts`), ebenso die Länderanpassung.
- **Bilder:** Nach dem Hinzufügen `npm run data:openmoji`; `data:check` meldet fehlende.
- **Bundesländer:** `laender/<Code>/overlay.json` beschreibt nur Abweichungen (Katalog,
  Startwerte, Wortlisten, Schrift); danach das Land in `laender/index.json` aktivieren.

## Schreibschrift (VA und SAS)

Die Vorlagen in `src/data/schriften/vereinfachte-ausgangsschrift` und
`schulausgangsschrift` sind **erzeugt** – Änderungen gehören in `scripts/schreibschrift.mjs`:

```bash
node scripts/schreibschrift.mjs && npx prettier --write src/data/schriften
```

- Segmente: Linie `l`, Bogen `a`, Punkt `p` und kubische Bézier-Kurve `c`
  (`[x0, y0, x1, y1, x2, y2, x3, y3]`). Koordinaten in der Lineatur 0 (oben) – 50 (Mitte) –
  100 (Grundlinie) – 140 (unten).
- Kleinbuchstaben verbundener Schriften haben `ein` und `aus` (Höhe der Verbindung) und
  `einSegs` (Segmente des Anstrichs); die SAS hat zusätzlich `einAlt` für die hohe
  Verbindung nach o, v, w, b, r.
- Die SAS ist um `neigung` (0,21) nach rechts geneigt; der Generator schert Linien und
  Kontrollpunkte exakt.
- Prüfungen: `data:check` (alle Buchstaben, Striche hängen zusammen, innerhalb der
  Lineatur), `tests/schreibschrift.spec.ts` (Verbindungen ohne Knick), `parseScript` beim
  Laden. Im Elternbereich zeigt „Schrift-Vorlagen“ jeden Buchstaben mit Animation.

Die Druckschrift wird direkt in `schriften/druckschrift/strokes.json` gepflegt.

## Tests und Prüfungen

| Befehl                  | Was                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm test`              | Vitest: Generatoren, Daten, Logik, Komponenten (`@vue/test-utils`, jsdom)                                   |
| `npm run test:coverage` | dazu Coverage mit Schwellen (Ratsche in `vite.config.ts`: nur anheben)                                      |
| `npm run data:check`    | Wörterbücher, Texte, Katalog, Bilder, Schriften, Länderanpassungen                                          |
| `npm run e2e`           | Playwright gegen den Build: Start, Profil, jedes Fach; jede Kategorie der Klassen 2–4 mit axe (WCAG 2.1 AA) |
| `npm run dist:check`    | strenge CSP, keine externen Zugriffe im Build                                                               |

Alle laufen in der CI vor jedem Deploy (`deploy.yml`).

## Build

- Übungs-Komponenten liegen in eigenen Chunks (`lazy()`), Bibliotheken in `vendor`, Inhalte
  je Klasse in `inhalte-*` (`codeSplitting` in `vite.config.ts`). Der Service Worker legt
  alles in den Precache, offline fehlt also nichts.
- Keine externen Requests: Schrift, Bilder und Daten liegen im Build; `dist:check` setzt das
  durch.
