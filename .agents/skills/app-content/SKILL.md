---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

## Curriculum

Strang-App `deutsch/schreiben`, Lernlandkarte, keine Lehrpläne gelesen. Auftrag: lernapps/apps#1493, Regeln des Epics
lernapps/apps#488 (gehen vor). Maßgeblich für jede Schreibung und jedes Komma: Amtliches Regelwerk 2024 samt
Wörterverzeichnis. Jede zulässige Variante gilt als richtig. Keine Klassenstufe in Texten, Repo oder README.

## Competencies

Je ein Kapitel. Gebaut ist bisher nur die Seite `src/einschuebe/apposition.yaml`; alles andere ist geplant.

- `komma-apposition` (Kap. `einschuebe`): Ich kann Appositionen und nachgestellte Erläuterungen mit Kommas abtrennen.
  Seite `apposition` (Übungen `einstieg-satz`, `weglassprobe`, `welche-richtig`, `gemischt`, `zweiter-zaun`).
  Geplant: Wiederholung Attribut, Erläuterung, enge Apposition und Text prüfen.
- `komma-infinitiv-partizip` (Kap. `gruppen`, geplant): Ich kann bei Infinitiv- und Partizipgruppen Pflicht- und
  Kann-Komma unterscheiden.
- `nominalisierung-grossschreiben` (Kap. `nominalisierung`, geplant): Ich kann nominalisierte Wörter erkennen und
  großschreiben.
- `getrennt-und-zusammen` (Kap. `getrennt-zusammen`, geplant): Ich kann entscheiden, ob ich getrennt oder zusammen
  schreibe.
- `fremdwoerter-schreiben` (Kap. `fremdwoerter`, geplant): Ich kann Fremdwörter schreiben und nachschlagen.

## Content structure

Kapitel: Wiederholungsseite (`recap: deutsch/<vorwissen>`, nennt das Vorwissen, höchstens zwei Übungen), dann Seiten
von leicht zu schwer, am Ende `open-task` mit Punkten und Musterlösung. Seite: Abschnitte `einstieg` (Aufgabe vor der
Regel), `regel` (Text, Bild, Tabelle, Definitionen, Beispiel „Der typische Fehler“), `uebung` (leicht zu schwer).
Jede Seite hat `scope`.

## Terminology

„du“, kurze Sätze. KMK-Begriffe (Nomen, Verb, Adjektiv, Satzglied, Attribut). Apposition = Attribut aus Nomen und
Begleitern hinter seinem Bezugswort, Teil desselben Satzglieds, nie „eigenes Satzglied“. „Einschub“, „Zaun“ (Bild für
das Komma), „gebeugtes Verb“, „Weglassprobe“. Kein „Pfosten“ im Seitentext. Jedes Fachwort beim ersten Vorkommen
erklärt, dazu ein `definition`-Block.

## Exercise patterns

- Zeichen setzen: `vue-component` `SatzKarten`, `modus: zeichen`, `plaene` aus `src/data/bauplaene.yaml`; Beispiel
  `apposition.yaml`, `gemischt`. Sätze aus `rahmen.yaml`, `bezuege.yaml`, `erlaeuterungen.yaml`, `nachbarn.yaml`,
  gebaut in `src/components/SatzbaukastenEinschub.ts` (Fälle stehen ausgeschrieben, der Generator beugt nichts).
  Meldungen in `meldungen.yaml`.
- Feste Frage (`single-choice`, `multiple-choice`): verlangt Vergleichen oder Deuten, z. B. `zweiter-zaun` (in welchem Satz
  zwei Personen?). Gleich viele Optionen, Ablenker aus demselben Satz, richtige Position wechselt, `info` sagt warum.
- Geplant: `Schreibweise` (antippen, wahl), `Fehlertext`, `Checkliste`, `open-task`.

Beispiele, die eine Regel erklären (Einleitung, Regel, Bild, feste Fragen), sind alltäglich. Absurde Sätze gibt es
nur ab und zu in generierten Übungen (`absurd: true` in den Daten, `ABSURD` in `SatzbaukastenEinschub.ts`).

## Figures

Eigene SVG (CC0), `src/images/einschub-zaun.svg`: Sätze als Karten, gebeugtes Verb dick umrandet, Einschub
gestrichelt, Zaun = oranger Doppelstrich mit Komma darunter. `alt` beschreibt das Bild, `caption` erklärt die Zeichen.
Unten Platz lassen: Die Lizenzmarke liegt rechts unten über dem Bild.

## Sources

Amtliches Regelwerk 2024, https://www.rechtschreibrat.com/media/dummy_files/rfdr_amtliches-regelwerk_2024.pdf:
§ 72 (Zusätze, Eigennamen, nachgestellte Erläuterungen), § 73 (Infinitivgruppen), §§ 57-58 (Groß/klein), §§ 33-35
(getrennt/zusammen), §§ 20-21 und Wörterverzeichnis (Fremdwörter). Jedes Listenwort dort nachschlagen.

## Adding a chapter or round

1. Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten; Kapitel in `src/app.yaml` eintragen.
2. Baupläne in `bauplaene.yaml`, Wörter und Sätze in `src/data/`; jede Datei muss als Prop genutzt werden.
3. Übungen nach den Mustern oben; `examples` mit `seed` (Lösung per Test ausrechnen).
4. `npx vp check --fix`, `npm run build`, `npx vp test run`, `npx --no -- lernapps check`, Screenshots ansehen.
5. Diese Datei nachführen, committen.

## Rules learned from mistakes

- Person mit Apposition am Satzanfang ist auch als Anrede richtig („Frau Demir, unsere Lehrerin kommt“): Rahmen so
  bauen, dass etwas davor steht.
- Titel oder Anrede und Name (§ 72 E2) sind eine Einheit: nicht jede Apposition bekommt Kommas, das gehört auf die Seite.
- Eine Übung, bei der beide Kommas schon dastehen oder das Beispiel wiederholt wird, ist trivial.
- Marken wie „Einschub“ erst bei richtiger Lösung zeigen.
