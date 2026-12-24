// Test der Checkliste (K-02): Modus pruefen mit vielen Seeds, Modus anzeigen mit wachsender Liste.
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
import konjunktionen from "../data/konjunktionen.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import redeverben from "../data/redeverben.yaml?raw";
import gegensaetze from "../data/gegensaetze.yaml?raw";
import satzpaare from "../data/satzpaare.yaml?raw";
import verben from "../data/verben.yaml?raw";
import {
  about,
  mistakes,
  check,
  describe,
  generate,
  type PropsCheckliste,
  reason,
  show,
  solution,
  unanswered,
  wrong,
} from "./Checkliste.ts";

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
const props = (bisKapitel: number, plaene: string[]): PropsCheckliste =>
  ({ ...basis, bisKapitel, plaene }) as PropsCheckliste;
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^chk\./);
};

test.each([
  [3, ["reihe-wort", "reihe-gruppe", "reihe-sondern", "rede-arten", "satzende"]],
  [4, ["zs-satzreihe", "zs-gefuege", "reihe-wort", "rede-arten", "satzende"]],
  [0, ["satzende-leicht", "satzende"]],
  [1, ["ein-alle", "rede-arten", "zs-gefuege", "reihe-wort"]],
  [2, ["grp-alle", "ein-alle", "rede-arten", "zs-gefuege"]],
])(
  "pruefen bis Kapitel %i: 500 Seeds",
  (kapitel, plaene) => {
    const d = props(kapitel, plaene);
    for (let seed = 1; seed <= 500; seed++) {
      const task = generate(seed, d);
      expect(generate(seed, d)).toEqual(task);
      expect(task.saetze.length).toBe(4);
      expect(task.maengel.length).toBeGreaterThanOrEqual(1);
      expect(task.maengel.length).toBeLessThanOrEqual(3);
      // Jeder Mangel gehört zu einer geprüften Frage; zwei Mängel liegen nie in derselben Lücke
      for (const m of task.maengel) expect(task.fragen.some((f) => f.id === m.frage)).toBe(true);
      expect(new Set(task.maengel.map((m) => `${m.satz}.${m.luecke}`)).size).toBe(task.maengel.length);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(check(task, undefined)).toBe(false);
      expect(reason(task, solution(task), d)).toBeUndefined();
      const r = reason(task, wrong(task), d);
      fertig(r);
      // Stimmt das Urteil, aber nicht die Stelle: eigene Meldung
      const a = solution(task);
      const f = task.fragen.find((x) => task.maengel.some((m) => m.frage === x.id));
      if (f) {
        const richtig = task.maengel.filter((m) => m.frage === f.id).map((m) => m.satz);
        const andere = [1, 2, 3, 4].find((s) => !richtig.includes(s));
        if (andere) {
          a[f.id] = { urteil: "nicht-erfuellt", stelle: andere };
          expect(check(task, a)).toBe(false);
          fertig(reason(task, a, d));
        }
      }
      // Aus Vorsicht „nicht erfüllt“ bei einer erfüllten Frage ist falsch
      const g = task.fragen.find((x) => !task.maengel.some((m) => m.frage === x.id));
      if (g) {
        const b = solution(task);
        b[g.id] = { urteil: "nicht-erfuellt", stelle: 1 };
        expect(check(task, b)).toBe(false);
        fertig(reason(task, b, d));
      }
      const m = mistakes(task, d);
      expect(m.length).toBe(about.mistakes.length);
      for (const a of m) if (a) expect(check(task, a)).toBe(false);
      fertig(describe(task, d, "de").task);
      fertig(describe(task, d, "de").solution);
      fertig(show(solution(task), task, d, "de"));
    }
    fertig(unanswered(d));
    expect(about.mistakes.length).toBe(3);
    // 500 Texte zu je vier Sätzen; absurde Sätze werden neu gebaut, das braucht auf dem CI-Rechner über 5 s.
  },
  30_000,
);
