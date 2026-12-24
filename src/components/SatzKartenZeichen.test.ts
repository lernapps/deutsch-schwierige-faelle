// Test von SatzKarten im Modus zeichen (E04): jeder Bauplan mit vielen Seeds. Die Lösung besteht, die typische falsche
// Antwort nicht, jede Meldung ist ein fertiger Text und verrät die Lösung nicht, freiwillige Zeichen gelten.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import gegensaetze from "../data/gegensaetze.yaml?raw";
import satzpaare from "../data/satzpaare.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import redeverben from "../data/redeverben.yaml?raw";
import verben from "../data/verben.yaml?raw";
import * as K from "./SatzKarten.ts";
import type { Props } from "./SatzKarten.ts";
import type { Aufgabe } from "./SatzKartenZeichen.ts";
import { satzMitZeichen } from "./SatzbaukastenZeichen.ts";

// Der Verteiler ist für die Kernmodi typisiert; der Modus zeichen läuft durch dieselben Funktionen.
const generate = (seed: number, d: Props) => K.generate(seed, d) as unknown as Aufgabe;
const check = (t: Aufgabe, a: string[] | undefined) => K.check(t as never, a as never);
const solution = (t: Aufgabe) => K.solution(t as never) as unknown as string[];
const wrong = (t: Aufgabe) => K.wrong(t as never) as unknown as string[];
const reason = (t: Aufgabe, a: string[] | undefined, d: Props) => K.reason(t as never, a as never, d);
const describe = (t: Aufgabe, d: Props, l: string) => K.describe(t as never, d, l);
const show = (a: string[], t: Aufgabe, d: Props, l: string) => K.show(a as never, t as never, d, l);
const mistakes = (t: Aufgabe, d: Props) => K.mistakes(t as never, d) as unknown as (string[] | undefined)[];
const { about, unanswered } = K;

const basis = {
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
};
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^sk\.|^sz\./);
};
const PLAENE = ["reihe-wort", "reihe-gruppe", "reihe-sondern"];
const props = (plaene: string[]): Props => ({ ...basis, modus: "zeichen", plaene });

test.each(PLAENE.map((p) => [p] as const))("%s: 1000 Seeds", (plan) => {
  const d = props([plan]);
  for (let seed = 1; seed <= 1000; seed++) {
    const task = generate(seed, d);
    expect(generate(seed, d)).toEqual(task);
    expect(task.karten.length).toBeGreaterThanOrEqual(4);
    expect(task.luecken.length).toBe(task.karten.length);
    expect(task.luecken[task.luecken.length - 1]?.muss).toBe(".");
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(check(task, undefined)).toBe(false);
    expect(reason(task, solution(task), d)).toBeUndefined();
    const r = reason(task, wrong(task), d);
    fertig(r);
    // die Meldung nennt nie das Zeichen der Lösung beim Namen
    expect(r).not.toMatch(/Komma|Punkt/);
    fertig(task.auftrag);
    const b = describe(task, d, "de");
    fertig(b.task);
    fertig(b.solution);
    fertig(show(solution(task), task, d, "de"));
    // Die Reihe: Gleichrangiges ohne Konjunktion ist durch Komma getrennt, vor und nach „und“ steht keins.
    const text = show(solution(task), task, d, "de");
    expect(text).not.toMatch(/, (und|oder)\b/);
    // Subjekt und Verb nie getrennt: vor und nach dem Pfosten steht kein Komma
    const p = task.karten.findIndex((k) => k.pfosten);
    expect(task.luecken[p - 1]?.muss).toBe("");
    expect(task.luecken[p]?.muss).toBe("");
    // mistakes: eine Antwort je Fehler von about, jede ist falsch
    const m = mistakes(task, d);
    expect(m.length).toBe(about.mistakes.length);
    for (const a of m) if (a) expect(check(task, a)).toBe(false);
  }
  fertig(unanswered(d));
});

test("Kann-Komma: beide Fassungen gelten", () => {
  const task = generate(1, props(["reihe-wort"]));
  const l = task.luecken.map((x) => ({ ...x }));
  l[0] = { ...(l[0] as (typeof l)[0]), muss: "", darf: [","] };
  const t2 = { ...task, luecken: l } as Aufgabe;
  const mit = solution(t2);
  mit[0] = ",";
  expect(check(t2, mit)).toBe(true);
  expect(check(t2, solution(t2))).toBe(true);
  mit[0] = ";";
  expect(check(t2, mit)).toBe(false);
});

test("Zeichenfolgen aus mehreren Zeichen sind erlaubt und werden verglichen", () => {
  const task = generate(2, props(["reihe-wort"]));
  const a = solution(task);
  a[a.length - 1] = ".!";
  expect(check(task, a)).toBe(false);
});

const REDE: [string, RegExp][] = [
  ["rede-vorn", /^[A-ZÄÖÜ][^„“:]*: „[^„“]+[.!]“$/],
  ["rede-hinten", /^„[^„“]+“, [a-zäöü][^„“]*\.$/],
  ["rede-mitte", /^„[^„“]+“, [a-zäöü][^„“]*, „[^„“]+[.!]“$/],
];
test.each(REDE)("%s: 1000 Seeds, Zeichen wie im Amtlichen Regelwerk § 79 E1", (plan, muster) => {
  const d = props([plan]);
  for (let seed = 1; seed <= 1000; seed++) {
    const task = generate(seed, d);
    expect(generate(seed, d)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    const r = reason(task, wrong(task), d);
    fertig(r);
    const text = show(solution(task), task, d, "de");
    const satz = text.replace(/^.*?\. (?=[A-Z„])/, "");
    expect(satz, text).toMatch(muster);
    // „!“ statt „.“ gilt auch (Nachdruck, § 68), ein falsches Zeichen nicht
    const a = solution(task);
    const i = task.luecken.length - 1;
    if (plan === "rede-vorn" || plan === "rede-mitte") {
      const b = [...a];
      b[i] = b[i]?.replace(".", "!") ?? "";
      expect(check(task, b)).toBe(true);
      b[i] = b[i]?.replace("!", "?") ?? "";
      expect(check(task, b)).toBe(false);
    }
    fertig(describe(task, d, "de").task);
  }
});

const ENDE = ["satzende-leicht", "satzende", "satzende-text"];
test.each(ENDE.map((p) => [p] as const))("%s: 1000 Seeds, Satzschlusszeichen nach der Satzart", (plan) => {
  const d = props([plan]);
  const zeichen = new Set<string>();
  for (let seed = 1; seed <= 1000; seed++) {
    const task = generate(seed, d);
    expect(generate(seed, d)).toEqual(task);
    if (plan !== "satzende-text") expect(task.luecken.length).toBe(1);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), d));
    for (const l of task.luecken) {
      zeichen.add(l.muss);
      // Ein Fragewort oder eine Verb-erst-Stellung zeigt die Frage, eine Befehlsform die Aufforderung.
      if (l.art === "ende-aussage") expect(l.muss).toBe(".");
      if (l.art.includes("frage")) expect(l.muss).toBe("?");
      if (l.art === "ende-aufforderung") {
        expect(l.muss).toBe("!");
        expect(l.darf).toContain(".");
      }
    }
    fertig(describe(task, d, "de").task);
    // Der Satz endet nur mit dem Zeichen der Lösung.
    const text = show(solution(task), task, d, "de");
    expect(text).toMatch(/[.!?]$/);
    // „Wer“ ist immer Subjekt im Singular, nie ein Verb im Plural („Wer tragen …“)
    expect(satzMitZeichen(task, solution(task))).not.toMatch(/(^|[.!?] )Wer \w+en /);
  }
  expect(zeichen.has(".")).toBe(true);
});

test("rede-arten: Frage- und Ausrufezeichen bleiben in der Rede, der Punkt entfällt vor dem Begleitsatz", () => {
  const d = props(["rede-arten"]);
  const gesehen = new Set<string>();
  for (let seed = 1; seed <= 1000; seed++) {
    const task = generate(seed, d);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    const text = satzMitZeichen(task, solution(task));
    expect(text, text).not.toMatch(/\.“, /);
    if (/\?“/.test(text)) gesehen.add("frage");
    if (/!“/.test(text)) gesehen.add("ausruf");
    // vorn: Doppelpunkt vor der Rede; hinten: Komma nach der Rede
    if (text.startsWith("„") && /“, /.test(text)) gesehen.add("komma");
  }
  expect([...gesehen].sort()).toEqual(["ausruf", "frage", "komma"]);
});

const TEIL = [
  "zs-satzreihe",
  "zs-gefuege-hinten",
  "zs-gefuege-vorn",
  "zs-gefuege-mitte",
  "zs-gefuege",
  "zs-dass",
  "zs-umbau",
  "zs-satzreihe-kurz",
];
test.each(TEIL.map((p) => [p] as const))("%s: 1000 Seeds, Komma zwischen Sätzen (§§ 70, 71, 73)", (plan) => {
  const d = props([plan]);
  for (let seed = 1; seed <= 1000; seed++) {
    const task = generate(seed, d);
    expect(generate(seed, d)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), d));
    const text = satzMitZeichen(task, solution(task));
    const kommas = (text.match(/,/g) ?? []).length;
    const nebensatz =
      /\b(weil|wenn|obwohl|bevor|dass)\b/.test(text) || task.luecken.some((l) => l.art === "gefuege-komma");
    const pfosten = task.karten.filter((k) => k.pfosten).length;
    expect(pfosten, text).toBe(2);
    if (plan === "zs-umbau") {
      expect(task.vorher, text).toBeTruthy();
      expect(task.vorher).not.toBe(text);
      fertig(describe(task, d, "de").task);
    }
    if (task.luecken.some((l) => l.art === "gefuege-komma")) {
      // Nebensatz: ein Komma (vorn, hinten) oder zwei (Mitte), nie keins
      expect(kommas, text).toBeGreaterThanOrEqual(1);
      expect(kommas, text).toBeLessThanOrEqual(2);
      if (plan === "zs-gefuege-mitte") expect(kommas, text).toBe(2);
    }
    // Satzreihe: Komma Pflicht vor aber/denn, freiwillig vor und/oder
    for (const [i, l] of task.luecken.entries()) {
      const nach = task.karten[i + 1]?.text ?? "";
      if (l.art === "satzreihe-kann") {
        expect(["und", "oder"]).toContain(nach);
        const mit = solution(task);
        mit[i] = ",";
        expect(check(task, mit), text).toBe(true);
      }
      if (l.art === "satzreihe-komma" && task.karten[i + 1]?.rolle === "konjunktion") {
        expect(["aber", "denn"]).toContain(nach);
      }
      if (l.art === "gefuege-komma" || l.art === "satzreihe-komma" || l.art === "satzreihe-kann") {
        const falsch = solution(task);
        falsch[i] = ".";
        expect(check(task, falsch)).toBe(false);
      }
    }
    expect(nebensatz || plan.startsWith("zs-satzreihe"), text).toBe(true);
  }
});

test("Modus pfosten: genau die gebeugten Verben, 1000 Seeds", () => {
  const d = { ...props(["zs-satzreihe", "zs-gefuege"]), modus: "pfosten" };
  for (let seed = 1; seed <= 1000; seed++) {
    const task = K.generate(seed, d) as unknown as { karten: string[]; pfosten: number[] };
    const loesung = K.solution(task as never) as unknown as number[];
    expect(task.pfosten.length).toBe(2);
    expect(K.check(task as never, loesung as never)).toBe(true);
    expect(K.check(task as never, K.wrong(task as never) as never)).toBe(false);
    fertig(K.reason(task as never, K.wrong(task as never) as never, d));
    fertig(K.describe(task as never, d, "de").task);
    expect(K.mistakes(task as never, d).length).toBe(about.mistakes.length);
  }
  fertig(unanswered(d));
});

test("Umbau der wörtlichen Rede zeigt den Satz an anderer Stelle", () => {
  const d = props(["rede-umbau"]);
  for (let seed = 1; seed <= 500; seed++) {
    const task = generate(seed, d);
    expect(check(task, solution(task))).toBe(true);
    expect(task.vorher).toBeTruthy();
    expect(task.vorher).not.toBe(satzMitZeichen(task, solution(task)));
  }
});
