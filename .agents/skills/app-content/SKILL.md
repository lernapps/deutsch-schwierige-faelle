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

Je ein Kapitel, in dieser Reihenfolge (`src/app.yaml`). Jedes beginnt mit seiner Wiederholungsseite.

- `komma-apposition` (`einschuebe`): `attribut` (recap), `apposition`, `erlaeuterung`, `pruefen` (enge Apposition,
  wachsende Checkliste, Fehlertext Zeichen, offene Aufgabe).
- `komma-infinitiv-partizip` (`gruppen`): `gruppe-erkennen` (recap), `pflichtkomma`, `kannkomma`, `partizipgruppen`,
  `gruppen-pruefen`.
- `nominalisierung-grossschreiben` (`nominalisierung`): `artikelprobe` (recap), `signalwoerter`, `fallen`,
  `nomen-pruefen`.
- `getrennt-und-zusammen` (`getrennt-zusammen`): `zusammensetzung` (recap), `verb-und-verb`, `nomen-und-verb`,
  `adjektiv-und-verb`, `woerter-pruefen`.
- `fremdwoerter-schreiben` (`fremdwoerter`): `woerterbuch` und `herkunft` (recap), `bausteine`, `nachschlagen`,
  `fremd-pruefen`. `erbwort-lehnwort-fremdwort` ist noch nicht live, die Seite verlinkt darum keine andere App.

## Content structure

Kapitel: Wiederholungsseite (`recap: deutsch/<vorwissen>`; erst Anschluss und Wozu, dann „Kannst du das schon? Ich kann
…“, höchstens zwei Übungen), dann Seiten von leicht zu schwer. Jede Inhaltsseite, in dieser Reihenfolge:

1. Absatz ohne Überschrift: Anschluss an die vorige Seite und wozu, an einer Lage aus dem Leben (nicht „Hier lernst du“).
2. `einstieg`: ausgedachtes Material mit einem Fund (meist zwei fast gleiche Sätze in einem `example`), dazu eine Frage,
   an der das Kind den Unterschied selbst bemerkt. Kein Zeichenraten.
3. `regel`: **eine** Erklärung im Fließtext, die den Fund erklärt, mit genau einem fett gesetzten „Merke:“.
   `definition` nur für ein neues Fachwort. Keine Notiz- oder „typischer Fehler“-Boxen, Tabelle nur, wo sie nichts
   wiederholt (Bausteine, Wörterbuchseite).
4. `uebung`: Fragen, die begründen oder anwenden, dann die generierte Komponente.

Die letzte Seite jedes Kapitels endet mit `open-task`: Lage mit Adressat, abgedrucktes `material`, Auftrag, der mehr
verlangt als die Fragen davor (auch die Stellen, die richtig sind), 3 bis 4 Punkte, die den Inhalt an diesem Material
nennen (nicht die Form), Musterlösung, die genau diese Punkte erfüllt. Jede Seite hat `scope`.

## Terminology

„du“, kurze Sätze. KMK-Begriffe (Nomen, Verb, Adjektiv, Satzglied, Attribut). Apposition = Attribut aus Nomen und
Begleitern hinter seinem Bezugswort, Teil desselben Satzglieds, nie „eigenes Satzglied“. „Einschub“, „Zaun“ (Bild für
das Komma), „gebeugtes Verb“, „Weglassprobe“. „Pfosten“ (Bild für den dicken Rahmen am gebeugten Verb auf den Satzkarten) steht nur dort, wo die Karten
zuerst auftauchen (`apposition.yaml`, vor `gemischt`). Jedes Fachwort beim ersten Vorkommen
erklärt, dazu ein `definition`-Block.

## Exercise patterns

- Zeichen setzen: `vue-component` `SatzKarten`, `modus: zeichen`, `plaene` aus `src/data/bauplaene.yaml`; Beispiel
  `apposition.yaml`, `gemischt`. Sätze aus `rahmen.yaml`, `bezuege.yaml`, `erlaeuterungen.yaml`, `nachbarn.yaml`,
  gebaut in `src/components/SatzbaukastenEinschub.ts` (Fälle stehen ausgeschrieben, der Generator beugt nichts).
  Meldungen in `meldungen.yaml`.
- Feste Frage (`single-choice`, `multiple-choice`): verlangt Vergleichen oder Deuten, z. B. `zweiter-zaun` (in welchem Satz
  zwei Personen?). Gleich viele Optionen, Ablenker aus demselben Satz, richtige Position wechselt, `info` sagt warum.
- Wort- und Schreibfälle: `vue-component` `Schreibweise`. `modus: antippen` (Kapitel 3, `teil: leicht|fallen`, `anzahl`) nimmt
  `nominalisierungen.yaml`: `^Wort/signalart/Signal` ist nominalisiert und erscheint klein, `~wort/zu|am|verb` bleibt
  klein. `modus: wahl` (Kapitel 4, 5) nimmt `schreibfaelle.yaml` mit `kapitel` und wahlweise `teil` (`verb`, `nomen`, `adj`,
  `variante`, `baustein`): `satz` mit genau einer Stelle `{richtig|falsch}`, erlaubte Varianten mit `/`; angeboten werden immer
  „nur A“, „nur B“, „beides ist richtig“.
  `warum` erscheint in der Meldung und in der Lösung.
- Text prüfen: `vue-component` `Fehlertext`, `quelle: zeichen` (Kapitel 1, 2; Sätze aus `plaene`, Fragen aus
  `checkfragen.yaml`, `checkmaengel.yaml`) oder `quelle: schreibung` (Kapitel 3 bis 5; Fälle aus
  `schreibfaelle.yaml` mit `kapitel`, Groß/klein zählt; `kapitel: 0` mischt alle Schreibfälle zum Abschluss).
- `Checkliste` und `ChecklisteAnzeige` (nur Kommakapitel 1 und 2): je Kapitel eine Frage mehr (`bisKapitel`).
- Kapitelende: `open-task` wie oben, jeder Punkt mit `source` auf eine Regel der App.
- Keine Zuordnungen, deren Etiketten man am Wortlaut löst: stattdessen eine Frage, die nach dem Grund fragt.
- Gruppen: `gruppen.yaml` und `SatzbaukastenGruppen.ts` (Formen `um`, `nomen`, `verweis`, `verb` = Pflicht,
  `frei` nur versuchen/versprechen/wagen/probieren, `bloss` = nur „zu“ mit Verb, `nie` = scheinen/brauchen/pflegen/drohen; Plan `inf-uebung` mischt auf der Pflichtseite etwa ein Drittel ohne Pflichtkomma, `vorn`, `einschub`).
- Nachgestellte Erläuterung: `kein: true` in `erlaeuterungen.yaml` ist ein Gegenbeispiel (Plan `erl-misch`).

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
2. Baupläne in `bauplaene.yaml`, Schreibfälle in `schreibfaelle.yaml`, Wörter und Sätze in `src/data/`; jede Datei muss als Prop genutzt werden.
3. Übungen nach den Mustern oben; `examples` mit `seed` (Lösung per Test ausrechnen).
4. `npx vp check --fix`, `npm run build`, `npx vp test run`, `npx --no -- lernapps check`, Screenshots ansehen.
5. 1 bis 3 ihrer Übungen in `selfAssessment` (`chapter.yaml`) aufnehmen, wie Skill `lernapps-explainer-self-assessment` sagt.
6. Diese Datei nachführen, committen.

## Rules learned from mistakes

- § 73 E1 (2024): jede erweiterte Gruppe mit „zu“ bekommt ein Komma; E2: beim bloßen „zu“ mit Verb ist es frei; E4: im mehrteiligen Prädikat steht keines. Rückmeldungen, bei denen ein Kind die alte Kann-Regel erwartet, nennen den Paragrafen. Die alte Regel „sonst freiwillig“ ist falsch,
  auch wenn ein Auftrag sie noch nennt.
- Ein Beispielsatz einer Regel darf nicht wörtlich in den Aufgabendaten stehen. Fälle mit `teil: baustein` (Übung und
  Selbsteinschätzung) nehmen außerdem nur Wörter, die auf keiner Seite stehen: so wird der Baustein übertragen.
- Keine Übung vor ihrer Erklärung: Schreibvarianten erst ab `nachschlagen` üben.
- Die Selbsteinschätzung nimmt keine Übung, deren Vorrat aus Wörtern ihrer Seite besteht (`varianten-wahl` darum nicht).
- Nicht jede Aufgabe eines Blocks hat ein Komma oder Treffer: Gegenbeispiele mischen, Zahl der Treffer wechseln, die
  neue Frage der Checkliste nur in etwa jedem zweiten Text verletzen.
- Keine Ordnen- oder Zuordnen-Aufgaben, die man am Wortlaut löst.

- Person mit Apposition am Satzanfang ist auch als Anrede richtig („Frau Demir, unsere Lehrerin kommt“): Rahmen so
  bauen, dass etwas davor steht.
- Titel oder Anrede und Name (§ 72 E2) sind eine Einheit: nicht jede Apposition bekommt Kommas, das gehört auf die Seite.
- Eine Übung, bei der beide Kommas schon dastehen oder das Beispiel wiederholt wird, ist trivial.
- Marken wie „Einschub“ erst bei richtiger Lösung zeigen.
- Texte mit Komma in `{ ... }`-Schreibweise in Anführungszeichen setzen, sonst passt die Seite nicht zum Schema.
- Bei Schreibfehlern gehört der Satzpunkt nicht zur Antwort.
- Ein Satz mit nominalisiertem Wort beginnt nie mit diesem Wort (am Satzanfang wäre die Antwort geschenkt).
