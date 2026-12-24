// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit a0e0225, src/components/SatzKarten.test.ts. Unverändert, bis auf diese Zeile.
// Test von SatzKarten (K-04): jeder Modus mit vielen Seeds. Die Lösung besteht, die typische falsche Antwort nicht,
// jede Meldung ist ein fertiger Text aus den Daten (kein Platzhalter, keine fehlende id); andere richtige Antworten,
// die der Auftrag erlaubt, bestehen.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import verben from "../data/verben.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./SatzKarten.ts";
import { nomAkkMehrdeutig } from "./SatzKartenKern.ts";
import { satzFuer } from "./Wortarten.ts";
import type { Aufgabe as Umstellen } from "./SatzKartenUmstellen.ts";
import type { Aufgabe as Schneiden } from "./SatzKartenSchneiden.ts";

const basis = {
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
  bauplaene: parse(bauplaene),
  texte: parse(meldungen),
};
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^sk\./);
};

const FAELLE: Props[] = [
  { ...basis, modus: "umstellen", einheit: "wort", plaene: ["proben"] },
  { ...basis, modus: "umstellen", plaene: ["proben"] },
  { ...basis, modus: "schneiden", plaene: ["proben"] },
];

test.each(FAELLE.map((p) => [`${p.modus} ${p.einheit ?? ""}`, p] as const))("%s: 300 Seeds", (_, props) => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props);
    expect(generate(seed, props)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, solution(task), props)).toBeUndefined();
    fertig(reason(task, wrong(task), props));
    fertig(task.auftrag);
    const d = describe(task, props, "de");
    fertig(d.task);
    fertig(d.solution);
    expect(show(solution(task), task, props, "de")).toMatch(/^[A-ZÄÖÜ]/);
  }
  fertig(unanswered(props));
});

test("umstellen: Pfosten bleibt, die übrigen Karten dürfen in anderer Reihenfolge stehen", () => {
  const props = FAELLE[0] as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Umstellen;
    const soll = task.karten[task.zielKarte]?.einheiten ?? [];
    const rest = task.karten.filter(
      (_, i) => i !== task.zielKarte && !task.karten[i]?.einheiten.includes(task.pfosten),
    );
    if (rest.length < 2) continue;
    // andere Reihenfolge der Karten hinter dem Pfosten
    const umgedreht = [...soll, task.pfosten, ...[...rest].reverse().flatMap((k) => k.einheiten)];
    expect(check(task, umgedreht)).toBe(true);
    // zwei Satzglieder vor dem Pfosten
    const zwei = [...soll, ...(rest[0]?.einheiten ?? []), task.pfosten, ...rest.slice(1).flatMap((k) => k.einheiten)];
    expect(check(task, zwei)).toBe(false);
    fertig(reason(task, zwei, props));
    expect(reason(task, zwei, props)).toContain("zwei Wortgruppen");
  }
});

test("umstellen: eine zerrissene Karte hinter dem Pfosten ist falsch", () => {
  const props = FAELLE[0] as Props;
  let gesehen = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Umstellen;
    const loesung = solution(task);
    const lang = task.karten.find(
      (k, i) => i !== task.zielKarte && k.einheiten.length > 1 && !k.einheiten.includes(task.pfosten),
    );
    if (!lang) continue;
    const [a, b] = lang.einheiten;
    const ohne = loesung.filter((x) => x !== a);
    const zerrissen = [...ohne, a ?? 0];
    if (zerrissen.indexOf(b ?? 0) === zerrissen.indexOf(a ?? 0) - 1) continue;
    expect(check(task, zerrissen)).toBe(false);
    fertig(reason(task, zerrissen, props));
    gesehen++;
  }
  expect(gesehen).toBeGreaterThan(10);
});

test("schneiden: eine Grenze zu viel oder zu wenig ist falsch und nennt die Stelle", () => {
  const props = FAELLE[2] as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Schneiden;
    expect(task.grenzen.length).toBeGreaterThan(0);
    const weniger = task.grenzen.slice(1);
    expect(check(task, weniger)).toBe(false);
    expect(reason(task, weniger, props)).toContain("zwischen");
    expect(check(task, [...task.grenzen].reverse())).toBe(true);
  }
});

test("nomAkkMehrdeutig erkennt Sätze, in denen die Umstellprobe den Sinn ändert", () => {
  const d = { ...basis, plaene: ["proben"] };
  let ja = 0;
  let nein = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const s = satzFuer(seed, d);
    const subjekt = s.karten.find((k) => k.rolle === "subjekt" && k.teilsatz === 0);
    const akk = s.karten.find((k) => k.rolle === "objekt" && k.fall === "akk");
    const zweideutig = (k: typeof subjekt) => {
      const kern = k?.woerter.map((i) => s.woerter[i]).find((w) => w?.wortart === "nomen");
      return !!kern && (kern.merkmale.numerus === "pl" || kern.merkmale.genus !== "m");
    };
    const erwartet = zweideutig(subjekt) && zweideutig(akk);
    expect(nomAkkMehrdeutig(s)).toBe(erwartet);
    if (erwartet) ja++;
    else nein++;
  }
  expect(ja).toBeGreaterThan(0);
  expect(nein).toBeGreaterThan(0);
});

test("genDatMehrdeutig: Genitivattribut und Dativobjekt mit „der“/„einer“ und doppelte Nomen kommen nicht vor", () => {
  for (const props of FAELLE) {
    for (let seed = 1; seed <= 200; seed++) {
      const task = generate(seed, props);
      const w = task.einheiten.map((e) => e.text);
      const text = w.join(" ");
      // kein „<Nomen> der/einer …“ (Nomen: großgeschrieben, nicht am Satzanfang)
      const treffer = w.some(
        (x, i) => i > 0 && /^[A-ZÄÖÜ]/.test(w[i - 1] ?? "") && i - 1 > 0 && /^(der|einer)$/.test(x),
      );
      expect(treffer, text).toBe(false);
      const nomen = w.filter((x, i) => i > 0 && /^[A-ZÄÖÜ]/.test(x));
      expect(new Set(nomen).size, text).toBe(nomen.length);
    }
  }
});
