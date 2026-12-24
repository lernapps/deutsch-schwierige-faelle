---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: code
prePushFailures: 1
failedChecks: { checks-pass: 4 }
---

# Plan: deutsch-schwierige-faelle, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-24. Explore, Plan, Code, Commit.*

## Goal

<!-- 1–2 sentences: what learners do, what they learn. -->

Kinder lösen schwierige Fälle, indem sie den Bau ansehen: Sie setzen Kommas bei Einschüben und bei Infinitiv- und Partizipgruppen, schreiben Nominalisierungen groß, entscheiden getrennt oder zusammen und schreiben Fremdwörter.

## Key decisions

<!-- One line each: decision and reason. Archetype first. Your own choice without the creator: mark "(guess)". -->

- Archetyp `explainer` (Issue): erklärende Seiten mit Modell und vielen generierten Übungen.
- Strang-App `deutsch/schreiben`, Format 2, nur Deutsch.
- Auftrag: lernapps/apps#1493; Regeln des Epics lernapps/apps#488 gehen vor. Der Orchestrator beantwortet fachliche und didaktische Fragen.
- Branch `work` (Auftrag), auch für den Vorschau-PR.
- `scope` in `app.yaml` und auf jeder Seite: nötig für die offenen Aufgaben.

## Notes

<!-- Strand or subject, competencies by chapter (ids), didactic approach, scope, sources and licences, open questions. -->

Strang `deutsch/schreiben`, fünf Bausteine (Karte, Stufe 7-8), je ein Kapitel:
1. `komma-apposition` (verlangt `attribut`, live in deutsch-saetze-bauen)
2. `komma-infinitiv-partizip` (verlangt `infinitiv-und-partizipgruppen`, E17 noch nicht live)
3. `nominalisierung-grossschreiben` (verlangt `grossschreibung`)
4. `getrennt-und-zusammen` (verlangt `zusammensetzung`)
5. `fremdwoerter-schreiben` (verlangt `im-woerterbuch-nachschlagen`, `erbwort-lehnwort-fremdwort`; E19 noch nicht gebaut)

Quelle: Amtliches Regelwerk des Rats für deutsche Rechtschreibung, Fassung 2024, Regelteil und Wörterverzeichnis (https://www.rechtschreibrat.com/media/dummy_files/rfdr_amtliches-regelwerk_2024.pdf), gelesen am 2026-12-24.
- Zusätze/Appositionen § 72 (E1 eingeschoben beidseitig; E2 Eigennamen als Einheit ohne Komma, oft auch beides; E3 Partizipgruppen am Satzanfang Komma frei; E4 nachgestellte Erläuterungen, schließendes Komma darf entfallen).
- Infinitivgruppen § 73 E1, E2 (nicht erweiterter Infinitiv: Komma frei), E4 (mehrteiliges Prädikat: kein Komma), 2.5.5 (versuchen, erlauben, versprechen, wagen …).
- Substantivierung § 57, Kleinschreibung § 58 (u. a. „am schnellsten“).
- Getrennt/zusammen §§ 33-35; Fremdwörter §§ 20-21 und Wörterverzeichnis.

Abweichungen vom Issue, die die Quelle verlangt:
- „Er beschloss zu gehen“: nach § 73 E2 darf das Komma stehen; der Bauplan lässt bloße Infinitive weg (wie im Issue).
- Partizipgruppe als Einschub nach dem Nomen: Pflicht nach § 72 E3 nur „wenn als Zusatz aufgefasst“; nachgestellt ist die Zusatzlesart die naheliegende (Beispiel „Der November, kalt und nass, …“). Vor Pflicht in `check` fachlich prüfen.
- Nachgestellte Erläuterung mit „nämlich“, „vor allem“ …: schließendes Komma darf entfallen (§ 72 E4): `check` nimmt beides.
- Verb und Verb: getrennt, aber `bleiben`/`lassen` in übertragener Bedeutung und `kennenlernen` auch zusammen (§ 34 E7).
- Nomen und Verb: `achtgeben`, `haltmachen`, `maßhalten` auch getrennt (§ 34 E6).

Gelesen: Lernlandkarte (deutsch.json), Regeln und Überblick des Epics, K-02, K-04, K-15, K-17, die Apps deutsch-satzzeichen, deutsch-satz-und-verb, deutsch-verwandte-woerter-grossschreibung (Branch work).
Noch ungeprüft: jedes einzelne Wort der künftigen Listen (kommt beim Bauen gegen das Wörterverzeichnis); Lehrpläne nicht gelesen (Strang-App, Karte reicht); keine Zweitquelle je Baustein.

Seiten (Entwurf), je Kapitel ein Baustein, von leicht zu schwer, am Ende eine offene Aufgabe mit Checkliste:
- Kap. 1 Einschübe: Wiederholung `attribut`; Apposition finden und setzen; nachgestellte Erläuterung; enge Apposition, Fehlertext und eigener Satz.
- Kap. 2 Infinitiv/Partizip: Wiederholung Gruppe erkennen; Pflichtkomma bei Infinitivgruppen; Kann-Komma und Partizipgruppen; Fehlertext und eigener Satz.
- Kap. 3 Nominalisierung: Wiederholung Artikelprobe; Signalwörter und Kern; Fallen („am schnellsten“, „zu singen“); Fehlertext und eigener Text.
- Kap. 4 Getrennt/zusammen: Wiederholung Zusammensetzung; Verb+Verb und Partikel+Verb; Nomen+Verb und Adjektiv+Verb; Fehlertext und eigene Sätze.
- Kap. 5 Fremdwörter: Wiederholung Fremdwort erkennen und nachschlagen; fremde Bausteine; Varianten und Nachschlagen; Fehlertext und eigener Text.

Wie die Kinder dorthin kommen und welcher Fehler gefangen wird:
- `komma-apposition`: Weglassprobe und „Wen erklärt die Gruppe?“; Fehler: zweites Komma fehlt, enge Apposition mit Komma.
- `komma-infinitiv-partizip`: drei Pflichtgründe abfragen; Fehler: Pflichtkomma fehlt, Kann-Komma für falsch gehalten.
- `nominalisierung-grossschreiben`: Signalwort und Kern suchen, sonst Artikelprobe; Fehler: nach „zu“ oder bei „am schnellsten“ groß.
- `getrennt-und-zusammen`: Klammerprobe, Steigerungs-/Erweiterungsprobe, Merkwort; Fehler: alles zusammen oder „zu“ falsch.
- `fremdwoerter-schreiben`: in Bausteine zerlegen, gleiches Baustein-Wort, nachschlagen; Fehler: ph/th/rh/y ersetzt.

Umfang: fünf Kapitel, nur Deutsch. Nicht hier: Satzschluss, wörtliche Rede, Aufzählung, Satzreihe/Satzgefüge (E04, nur in Fehlertexten wiederholt); Bau der Gruppen (E17); Herkunft als Thema (E19); Gedankenstrich/Klammern (nur gezeigt). Datenbereich: generierte Sätze (K-15) mit Appositionen, Erläuterungen, Infinitiv-/Partizipgruppen, Nominalisierungen; kuratierte Listen für Getrennt/zusammen und Fremdwörter, jedes Wort am Wörterverzeichnis geprüft. Keine Klassenstufe in Texten.

Prüfrunden vor dem Veröffentlichen:
- Fable-Prüfung: Kap. 2 lehrte die Kommaregel von 2006; umgebaut auf § 73 E1 (2024). Kleine Satzvorräte vergrößert,
  Regelbeispiele aus den Aufgabendaten entfernt, vorhersagbare Muster und unglaubwürdige Ablenker ersetzt.
- Zweite Fach- und Kinderprüfung der geänderten Seiten: u. a. Jogurt ist seit 2024 gestrichen; Zweiwort-Knöpfe im
  Fehlertext verrieten die Stelle; alles Muss behoben.
- Offen: Satzvorräte bleiben endlich; Seite „Pflichtkomma“ hat immer genau ein Komma (Thema der Seite); 7 Tutor-Seiten
  über 64 kB; Fehlertext ohne Aufgabentabelle für den Tutor; Wiederholungsseiten zeigen den technischen Pfad (Vorlage).

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Orchestrator: Ja zu allen vier Befunden, genau am Regelwerk. check nimmt Varianten; bei Partizipgruppen nur klare Zusätze plus eine Erklärung 'Das Komma macht die Gruppe zum Zusatz'. Einschub-Modus und Schalter Groß/klein baust du beide; Fehlertext aus Zeitformen/Satzzeichen; K-17 nicht. E17 nicht verlinken, solange nicht live. Weiter mit dem Plan.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal / Learners / Content / Amount / Terms: gegeben durch Issue lernapps/apps#1493 (Auftrag des Orchestrators).
- Goal: what learners do in the app, what they learn.
- Learners: subject, school year, prior knowledge.
- Model and focus: an app of the catalog (https://lernapps.net/apps/llms.txt) as model; what matters most (exercises,
  visualisations, game feel).
- Hurdles: misconceptions and mistakes of the learners; the creator's examples and experiments.
- Content: who writes it (creator, you, from sources); own material (worksheets, tests).
- Amount: how much content in the first version; what comes later.
- Languages: German only, or German and English. Never English only.
- Look and feel: calm like a worksheet, or like a game (colours, praise, effects); dark mode. Antwort: fixed by the archetype.
- Terms: the creator's words for the main things in the app, used everywhere.
- Finding the app: what teachers and parents would search for.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Plan und Methode bestätigt. Fehlertext nennt die Fehlerzahl erst nach dem ersten Prüfen und enthält richtige Stellen, die wie Fehler aussehen; wer sie markiert, erfährt warum. Weiter mit der Musterseite.

### Content method

Kapitel und Seiten (Strang `deutsch/schreiben`; je Seite Einstieg, Regel mit Beispiel, Gegenbeispiel und typischem Fehler, Übungen von leicht zu schwer):
- `einschuebe`: Wiederholung Attribute (recap) · Apposition · nachgestellte Erläuterung · enge Apposition und Text prüfen (offene Aufgabe).
- `gruppen`: Wiederholung Gruppe mit infinitem Verb (recap, ohne Link auf E17) · Pflichtkomma · Komma frei, Partizipgruppe, „Das Komma macht die Gruppe zum Zusatz“ · Text prüfen (offene Aufgabe).
- `nominalisierung`: Wiederholung Artikelprobe (recap) · Signalwörter und Kern · Fallen („am schnellsten“, „zu singen“) · Text prüfen (offene Aufgabe).
- `getrennt-zusammen`: Wiederholung Zusammensetzung (recap) · Verb+Verb und Verbzusatz · Nomen+Verb und Adjektiv+Verb · Text prüfen (offene Aufgabe).
- `fremdwoerter`: Wiederholung Fremdwort und Nachschlagen (recap) · fremde Bausteine · zwei Schreibungen und nachschlagen · Text prüfen (offene Aufgabe).

Muster:
- Zeichen setzen: `SatzKarten` Modus `zeichen`; Sätze generiert; Pflichtkomma nur so richtig, Kann-Komma beides.
- Groß schreiben: `Schreibweise` Modus `antippen`; Satz generiert, nichts vormarkiert.
- Schreibung wählen: `Schreibweise` Modus `wahl`; zwei bis drei Stellen, je gleich viele Angebote, gemischt.
- Fehlertext: ein bis drei Fehler, Wort antippen und schreiben.
- Liste prüfen: `Checkliste` (K-02).
- Feste Fragen (single-choice, multiple-choice) als Pflichtübung je Seite; Position der richtigen Option wechselt, ein Test prüft die Verteilung. Ablenker aus demselben Satz.
- Kapitelende: `open-task` mit Punkten und Musterlösung.

Komponenten: `SatzKarten`, `Satzbaukasten*` (Kopie aus deutsch-satzzeichen@work), neu `SatzbaukastenEinschub.ts` (Baupläne Apposition, Erläuterung, enge Apposition, Infinitiv- und Partizipgruppen, Nominalisierung), Einschub-Karte in der Ansicht erst nach „Prüfen“; `Checkliste` (Kopie, zwei Fragen dazu); `Fehlertext` (Kopie, neu: Groß/klein zählt, Quellen für Schreibung); `Woerterbuchseite` (Kopie aus deutsch-verwandte-woerter-grossschreibung, für Fremdwörter); neu `Schreibweise` und `Schreibfaelle.ts`. Kein K-17.
Daten: `src/data/*.yaml` (Satzteile, Verbindungen, Fremdwörter, Meldungen). Jedes Wort der Listen am Amtlichen Wörterverzeichnis 2024 geprüft.
Grenzen: Die App prüft keine eigenen Texte; offene Aufgaben kontrolliert das Kind mit Punkten und Muster.
Neues Kapitel: Ordner mit chapter.yaml und Seiten, Baupläne und Wörter in `src/data`.
Einstieg je Seite eine Aufgabe vor der Regel; Kapitelende mit Rückblick. Keine Geschichte als roter Faden (die Sprache ist der Gegenstand).

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Kap. 1 Seite Apposition bauen (Musterseite): Komponenten SatzKarten kopieren, SatzbaukastenEinschub mit Apposition, Tests. Zeigt Einstieg, Regel, Übungen.
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Orchestrator: Ja, der Rest folgt diesem Muster, nach zwei Korrekturen: die Frage zu den gedankten Personen eindeutig machen; in Einleitung und Regel alltägliche Beispiele, Absurdes nur ab und zu in generierten Übungen.
- [x] Kap. 1: Wiederholung, Erläuterung, enge Apposition/Fehlertext/Checkliste, offene Aufgabe.
- [x] Kap. 2: Infinitiv- und Partizipgruppen mit Pflicht- und Kann-Komma, offene Aufgabe.
- [x] Kap. 3: Schreibweise antippen, Signalwörter, Fallen, Fehlertext mit Groß/klein, offene Aufgabe.
- [x] Kap. 4: Verbindungsliste am Wörterverzeichnis geprüft, Schreibweise wahl, Fehlertext, offene Aufgabe.
- [x] Kap. 5: Fremdwortliste geprüft, Bausteine, Varianten, Woerterbuchseite, offene Aufgabe.
- [x] Vorschau-PR öffnen, zwei Prüfer, Fable-Prüfer, Funde beheben, Checkpoint Veröffentlichen.
<!-- tasks: pages (6 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [ ] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [ ] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [ ] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
