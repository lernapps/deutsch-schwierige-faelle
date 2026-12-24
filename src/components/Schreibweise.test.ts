// Schreibweise (E18): antippen und wahl über viele Seeds.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import nominalisierungen from "../data/nominalisierungen.yaml?raw";
import schreibfaelle from "../data/schreibfaelle.yaml?raw";
import { check, describe, generate, type Props, reason, solution, wrong } from "./Schreibweise.ts";

const basis = {
  nominalisierungen: parse(nominalisierungen),
  schreibfaelle: parse(schreibfaelle),
  texte: parse(meldungen),
};
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^nw\./);
};

test("antippen: Lösung richtig, Vergessen und Falle falsch, Meldungen fertig", () => {
  const d: Props = { ...basis, modus: "antippen" };
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, d);
    const soll = solution(task) as number[];
    expect(soll.length).toBeGreaterThanOrEqual(1);
    for (const i of soll) expect(task.woerter[i]?.antippbar).toBe(true);
    expect(check(task, soll)).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), d));
    fertig(reason(task, soll.slice(1).length ? soll.slice(1) : [soll[0] as number, 0], d));
    fertig(describe(task, d).task);
  }
});

test.each([4, 5])("wahl, Kapitel %i: eine Schreibung je Satz, gleich viele Angebote", (kapitel) => {
  const d: Props = { ...basis, modus: "wahl", kapitel };
  const anzahl = new Set<number>();
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, d);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    for (const s of task.stellen) anzahl.add(s.optionen.length);
    fertig(reason(task, wrong(task), d));
    expect(reason(task, solution(task), d)).toBeUndefined();
  }
  expect(anzahl.size).toBe(1);
});
