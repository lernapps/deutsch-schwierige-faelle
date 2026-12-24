// Herkunft (E04): Test nach dem Test von lernapps/deutsch-zeitformen (src/components/Fehlertext.test.ts), für die
// Quelle zeichen. Die Lösung besteht; die Stelle gefunden, aber nicht geändert, besteht nicht; ein Wort mit richtigem
// Zeichen angetippt, besteht nicht; jede Meldung ist ein fertiger Text.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import checkfragen from "../data/checkfragen.yaml?raw";
import checkmaengel from "../data/checkmaengel.yaml?raw";
import bezuege from "../data/bezuege.yaml?raw";
import erlaeuterungen from "../data/erlaeuterungen.yaml?raw";
import nachbarn from "../data/nachbarn.yaml?raw";
import gruppen from "../data/gruppen.yaml?raw";
import rahmen from "../data/rahmen.yaml?raw";
import gegensaetze from "../data/gegensaetze.yaml?raw";
import redeverben from "../data/redeverben.yaml?raw";
import satzpaare from "../data/satzpaare.yaml?raw";
import schreibfaelle from "../data/schreibfaelle.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import verben from "../data/verben.yaml?raw";
import { about, check, describe, generate, type Props, reason, solution, textVon, wrong } from "./Fehlertext.ts";

const basis = {
  rahmen: parse(rahmen),
  bezuege: parse(bezuege),
  erlaeuterungen: parse(erlaeuterungen),
  nachbarn: parse(nachbarn),
  gruppen: parse(gruppen),
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
  bauplaene: parse(bauplaene),
  texte: parse(meldungen),
  redeverben: parse(redeverben),
  satzpaare: parse(satzpaare),
  gegensaetze: parse(gegensaetze),
  fragen: parse(checkfragen),
  maengel: parse(checkmaengel),
};
const props = (plaene: string[], bisKapitel: number): Props => ({
  ...basis,
  plaene,
  bisKapitel,
  quelle: "zeichen",
  saetze: 4,
});
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]/);
  expect(s).not.toContain("undefined");
};

test.each([
  [["reihe-wort", "reihe-gruppe", "reihe-sondern", "satzende"], 3],
  [["zs-satzreihe", "zs-gefuege", "reihe-wort"], 4],
  [["ein-alle"], 1],
  [["grp-alle"], 2],
])("Quelle zeichen %j: Lösung richtig, typische Fehler falsch, Meldungen fertig", (plaene, kapitel) => {
  const d = props(plaene, kapitel);
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, d);
    const ort = `#${seed}: ${textVon(task)}`;
    expect(generate(seed, d), ort).toEqual(task);
    expect(task.stellen.length, ort).toBeGreaterThanOrEqual(1);
    expect(task.stellen.length, ort).toBeLessThanOrEqual(3);
    for (const s of task.stellen) {
      // Das Wort samt falschem Zeichen ist keine richtige Form
      const w = task.woerter[s.wort];
      expect(s.richtig, ort).not.toContain(`${w?.text}${w?.zeichen}`);
    }
    expect(check(task, solution(task)), ort).toBe(true);
    expect(check(task, wrong(task)), ort).toBe(false);
    fertig(reason(task, wrong(task), d));
    // ein Wort angetippt, bei dem nichts fehlt
    const frei = task.woerter.findIndex((_, i) => !task.stellen.some((s) => s.wort === i));
    const zuviel = [
      ...solution(task),
      { wort: frei, text: `${task.woerter[frei]?.text ?? ""}${task.woerter[frei]?.zeichen ?? ""}` },
    ];
    expect(check(task, zuviel), ort).toBe(false);
    fertig(reason(task, zuviel, d));
    fertig(describe(task, d, "de").task);
    fertig(describe(task, d, "de").solution);
    expect(reason(task, solution(task), d)).toBeUndefined();
  }
  expect(about.mistakes.length).toBe(3);
});

test.each([3, 4, 5])("Quelle schreibung, Kapitel %i: Groß/klein zählt, richtige Stellen erklärt", (kapitel) => {
  const d = { ...basis, quelle: "schreibung", kapitel, schreibfaelle: parse(schreibfaelle) } as unknown as Props;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, d);
    const ort = `#${seed}: ${textVon(task)}`;
    expect(task.stellen.length, ort).toBeGreaterThanOrEqual(1);
    expect(check(task, solution(task)), ort).toBe(true);
    expect(check(task, wrong(task)), ort).toBe(false);
    fertig(reason(task, wrong(task), d));
    const s = task.stellen[0]!;
    const falsch = solution(task).map((a) => (a.wort === s.wort ? { ...a, text: a.text.toUpperCase() } : a));
    expect(check(task, falsch), ort).toBe(false);
    fertig(reason(task, falsch, d));
    const frei = task.woerter.findIndex((w, i) => w.begruendung && !task.stellen.some((x) => x.wort === i));
    if (frei >= 0) fertig(reason(task, [...solution(task), { wort: frei, text: "x" }], d));
  }
});
