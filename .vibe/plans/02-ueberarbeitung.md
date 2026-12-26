---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 1
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 4 }
---

# Increment: ueberarbeitung

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-26. Explore, Plan, Code, Commit.*

## Goal

Jede Seite sagt, wozu sie da ist, leitet ihre Regel aus einem Fund her und verlangt am Kapitelende ein begründetes Urteil an einem echten Material (Nachtrag 7).

## Key decisions

- Branch `ueberarbeitung`, PR nach `main`, Merge durch den Orchestrator (Auftrag geht den Planregeln zum Branch-Namen vor).
- Checkpoints beantwortet der Orchestrator; nach dem Ja zum Plan baue ich ohne Zwischenstopp.
- Keine neuen Komponenten, keine Änderung an Generatoren und Datenlisten: die geprüften Fakten bleiben.

## Notes

Gleiche fünf Bausteine wie in der ersten Version. Quelle: Amtliches Regelwerk 2024 (§§ 33-35, 57-58, 72, 73), für diese Überarbeitung erneut geöffnet (2026-12-26).

Bestand: 18 Inhaltsseiten ohne Wozu, Einstieg ohne Fund, Regel als Box-Stapel; 5 offene Aufgaben „Schreib n Sätze“; Zuordnungen mit Etiketten, die die Lösung verraten. 6 Wiederholungen beginnen mit kopiertem Kompetenzsatz.

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Inhaltsart, nur neuer Aufbau nach Nachtrag 7) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan; bei 5 nennt die Checkliste eine falsch-positive Markierung der Rechtschreibhilfe; weiter bis Fertig ohne Zwischenstopp.

### Answers

<!-- The creator's answers, in their words, one bullet each. -->

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] (skipped: keine neue Komponente) Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan.

### Content method

Aufbau jeder Inhaltsseite (Vorbild „Wandel“ in deutsch-sprache-und-wirkung):
1. Absatz: Anschluss an die vorige Seite und Wozu, an einer Lage aus dem Leben.
2. `einstieg`: kurzes ausgedachtes Material mit einem Fund, dazu eine Frage, an der das Kind den Unterschied selbst bemerkt (statt Zeichen raten).
3. `regel`: eine zusammenhängende Erklärung, die den Fund erklärt, ein Merksatz; Definitionskarte nur für neue Fachwörter. Keine Notiz- und „typischer Fehler“-Boxen; Tabelle nur, wo sie nichts wiederholt.
4. `uebung`: Fragen, die begründen und anwenden (Etiketten-Zuordnungen werden ersetzt), dann die vorhandenen generierten Übungen (gleiche ids).

Offene Aufgabe je Kapitel (letzte Seite), mit Adressat, Material, 3-4 Inhaltspunkten, Musterlösung:
1. Einschübe: Ankündigung der Theater-AG ohne Kommas an Jona zurück: wo Komma, wo keines, warum (Apposition, Titel und Name, „vor allem“ nachgestellt und im Satz).
2. Gruppen: Nachricht eines Freundes mit zwei möglichen Lesarten (§ 73 E3) und „scheinen“, „um“, Nachtrag: Kommas setzen, Bedeutungen erklären.
3. Nominalisierung: Tims Regel „nach ‚am‘ immer klein“ an einem Chat prüfen (am schnellsten, am Üben, zu + Verb).
4. Getrennt/zusammen: Aushang zum Sportfest: die Korrekturen einer Mitschülerin beurteilen, auch die, die keine Fehler waren.
5. Fremdwörter: Plakat-Entwurf und was die Rechtschreibhilfe markiert: was ist falsch, was erlaubt, wie prüfst du.

Figur `einschub-zaun.svg` bleibt auf der Apposition-Seite.

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch ueberarbeitung laut Auftrag) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] (skipped: Tooling erst kürzlich aktualisiert (627aff0)) Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] (skipped: explainer-Skill in der ersten Version geladen, Aufbau im Inhaltsleitfaden) Load skill `lernapps-explainer` and the content guide.
- [x] (skipped: Aufgabenfelder aus exercises.md und blocks.md gelesen) Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Kapitel 1 Einschübe nach Nachtrag 7 (Musterkapitel)
- [x] Kapitel 2 Gruppen nach Nachtrag 7
- [x] Kapitel 3 Nominalisierung nach Nachtrag 7
- [x] Kapitel 4 Getrennt/zusammen nach Nachtrag 7
- [x] Kapitel 5 Fremdwörter nach Nachtrag 7
<!-- tasks: slices (5 added): one per competency, as written in Plan -->
- [x] (skipped: in der Prüfung der ganzen App enthalten) A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] Do the learner check of skill `lernapps-learner-check` on each new or changed chapter or round, with its
      whole-app brief. Fix what it finds.
- [x] (skipped: Fachprüfung lief über alle Seiten) A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Orchestrator: Weiter bis „Fertig“ ohne Zwischenstopp.
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Aufgaben-ids der Selbsteinschätzung unverändert) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: Creator, vom Orchestrator weitergegeben: „guck Dir die PRs an und merge, wenn es für Dich schlüssig ist“ (PR #4 wurde zusammengeführt)
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: Eintrag im Katalog unverändert: gleiche Klassenstufen und gleiche Zusammenfassung der App) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: Auftrag: nie auf main pushen; der Plan kommt mit dem Folge-PR auf main) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: entry unchanged) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Explore, Plan, Code, Commit. PR #4 zusammengeführt, Deploy geprüft (neue Inhalte online). Folge-PR mit Nacharbeiten offen.

### Creator turns after the plan

Keine direkten; die Checkpoints beantwortet der Orchestrator. Der Creator hat ihm das Zusammenführen überlassen.

### Where I had to guess

- Branch `ueberarbeitung` statt `increment/<NN>`: Auftrag geht vor.
- Keine neuen Komponenten oder Zuschnitte der generierten Übungen; darum stehen Ausnahmen auf „Pflichtkomma“ in einem Satz vorab, und „Bausteine“ erwähnt Varianten vor der Folgeseite (guess).
- Nacharbeit nach PR #4: „Pfosten“ und dicker Rahmen erklärt, wo die Satzkarten zuerst auftauchen; „Bausteine“ übt nur
  Wörter mit einer Schreibung, die auf keiner Seite stehen; `varianten-wahl` nicht mehr in der Selbsteinschätzung.
- „Keine Aufgabe, die auf einer Seite wörtlich steht“: ganze Aufgabensätze stehen auf keiner Seite. In Kapitel 4 stehen
  die Wortgruppen selbst (Merkwörter, Regelbeispiele) weiter auf den Seiten, weil sie der Lernstoff sind (guess).
- Offen: die Selbsteinschätzung kann in zwei Durchgängen dieselben Sätze ziehen; `nachschlagen` und `pruefen` behalten
  zwei Themen, der erste Absatz verbindet sie.
