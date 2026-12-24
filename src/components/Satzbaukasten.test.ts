// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit 1a8d5b0, src/components/Satzbaukasten.test.ts. Unverändert, bis auf diese Zeile.
// Herkunft: Kopie aus lernapps/deutsch-wortarten, Branch work, Commit ba3b727, src/components/Satzbaukasten.test.ts. Erweiterungen dieser App (E02) sind markiert.
// Test des Satzbaukastens (K-15): jeder Bauplan mit 1000 Seeds. Prüft Übereinstimmung (Subjekt und Prädikat,
// Begleiter, Adjektiv und Nomen), Valenz, Großschreibung, vollständige Lösungsangaben und die Ablenker.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import verben from "../data/verben.yaml?raw";
import {
  adjektivForm,
  artikelForm,
  baue,
  falsch,
  formen,
  haupt,
  nomenForm,
  praesens,
  type Bauplan,
  type Lexikon,
  type Satz,
  varianten,
} from "./Satzbaukasten.ts";

export const lexikon: Lexikon = {
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
};
export const plaene: Bauplan[] = parse(bauplaene);
const SEEDS = 1000;

/** Prüft einen Satz auf die Regeln der Kernlogik. */
function pruefe(satz: Satz): void {
  const ort = `${satz.bauplan} #${satz.seed}: ${satz.text}`;
  expect(satz.woerter.length, ort).toBeGreaterThan(1);
  // Großschreibung: Satzanfang und Nomen
  expect(satz.text.charAt(0), ort).toMatch(/[A-ZÄÖÜ]/);
  for (const w of satz.woerter) {
    expect(w.text.length, ort).toBeGreaterThan(0);
    if (w.wortart === "nomen") expect(w.text.charAt(0), ort).toMatch(/[A-ZÄÖÜ]/);
    expect(satz.karten[w.karte]?.woerter, ort).toContain(w.i);
  }
  expect(satz.text.endsWith("."), ort).toBe(true);
  for (const t of satz.teilsaetze) {
    const finit = satz.woerter[t.finit];
    expect(finit?.wortart, ort).toBe("verb");
    expect(finit?.merkmale.finit, ort).toBe(true);
    // Subjekt und Prädikat stimmen in Person und Numerus überein
    const subjekt = t.karten.map((k) => satz.karten[k]).find((k) => k?.rolle === "subjekt");
    if (subjekt) {
      const kopf = subjekt.woerter
        .map((i) => satz.woerter[i])
        .find((w) => w?.wortart === "nomen" || w?.wortart === "pronomen");
      expect(kopf?.merkmale.numerus, ort).toBe(finit?.merkmale.numerus);
      expect(kopf?.merkmale.person ?? 3, ort).toBe(finit?.merkmale.person);
      const v = lexikon.verben.find((x) => x.id === finit?.lex);
      if (v && kopf)
        expect(varianten(praesens(v, finit?.merkmale.person ?? 3, finit?.merkmale.numerus ?? "sg")), ort).toContain(
          finit?.text.toLowerCase(),
        );
    }
    // Valenz: genau die Pflicht-Ergänzungen des Verbs
    const v = lexikon.verben.find((x) => x.id === finit?.lex);
    const faelle = t.karten
      .map((k) => satz.karten[k])
      .filter((k) => k?.rolle === "objekt")
      .map((k) => k?.fall);
    const hatInfinitiv = t.karten.some((k) =>
      satz.karten[k]?.woerter.some((i) => satz.woerter[i]?.merkmale.finit === false),
    );
    if (v && !hatInfinitiv) {
      for (const f of v.valenz.filter((x) => !x.endsWith("?") && x !== "ort")) expect(faelle, ort).toContain(f);
      if (v.valenz.includes("ort"))
        expect(
          t.karten.some((k) => satz.karten[k]?.form === "praepositionalgruppe"),
          ort,
        ).toBe(true);
      for (const f of faelle)
        expect(
          v.valenz.map((x) => x.replace("?", "")),
          ort,
        ).toContain(f);
    }
    // Nebensatz: das finite Verb steht am Ende
    if (t.art === "neben") {
      const letzte = satz.karten[t.karten[t.karten.length - 1] ?? 0];
      expect(letzte?.woerter, ort).toContain(t.finit);
      expect(t.einleitung, ort).toBeDefined();
    } else {
      // Hauptsatz: das finite Verb steht an zweiter Stelle (hinter der Konjunktion „und“, „aber“ …)
      const ohneKonj = t.karten.filter((k) => satz.karten[k]?.rolle !== "konjunktion");
      expect(satz.karten[ohneKonj[1] ?? -1]?.woerter, ort).toContain(t.finit);
    }
  }
  // Nominalgruppen: Begleiter, Adjektiv und Nomen stimmen überein
  for (const k of satz.karten) {
    const ws = k.woerter.map((i) => satz.woerter[i]);
    const nomen = ws.find((w) => w?.wortart === "nomen");
    if (!nomen) continue;
    const n = lexikon.nomen.find((x) => x.id === nomen.lex);
    expect(n, ort).toBeDefined();
    if (!n) continue;
    const { kasus, numerus } = nomen.merkmale;
    expect(kasus && numerus, ort).toBeTruthy();
    if (!kasus || !numerus) continue;
    expect(varianten(nomenForm(n, kasus, numerus)), ort).toContain(nomen.text);
    if (k.fall) {
      // das erste Nomen der Karte trägt den Fall der Karte (ein Genitivattribut folgt)
      const erstes = ws.find((w) => w?.wortart === "nomen");
      expect(erstes?.merkmale.kasus, ort).toBe(k.fall);
    }
    const idx = ws.indexOf(nomen);
    let start = idx;
    while (start > 0 && ["artikel", "pronomen", "adjektiv"].includes(ws[start - 1]?.wortart ?? "")) start--;
    for (const w of ws.slice(start, idx)) {
      if (!w) continue;
      if (w.wortart === "artikel") {
        expect(w.text.toLowerCase(), ort).toBe(
          artikelForm(w.merkmale.artikelart ?? "bestimmt", kasus, n.genus as "m", numerus),
        );
      }
      if (w.wortart === "adjektiv") {
        const a = lexikon.adjektive.find((x) => x.id === w.lex);
        if (a)
          expect(w.text.toLowerCase(), ort).toBe(
            adjektivForm(a, w.merkmale.beugung ?? "stark", kasus, n.genus as "m", numerus),
          );
      }
      if (w.wortart === "artikel" || w.wortart === "pronomen" || w.wortart === "adjektiv") {
        expect(w.merkmale.kasus, ort).toBe(kasus);
        expect(w.merkmale.numerus, ort).toBe(numerus);
      }
    }
  }
  // Präposition: der Fall der Nominalgruppe ist der, den sie verlangt
  for (const w of satz.woerter) {
    if (w.wortart !== "praeposition" || w.extra?.["ohneFach"]) continue;
    const p = lexikon.praepositionen.find((x) => x.id === w.lex);
    expect(p, ort).toBeDefined();
    const k = satz.karten[w.karte];
    expect(k?.fall, ort).toBe(w.merkmale.regiert);
    if (p?.fall === "wechsel") {
      expect(w.merkmale.lage, ort).toBeDefined();
      expect(w.merkmale.regiert, ort).toBe(w.merkmale.lage === "wo" ? "dat" : "akk");
    } else expect(w.merkmale.regiert, ort).toBe(p?.fall);
    // keine Verschmelzung wie „in dem“, „zu dem“
    const naechstes = satz.woerter[w.i + 1];
    if (naechstes?.wortart === "artikel") expect(p?.verschmilzt ?? [], ort).not.toContain(naechstes.text);
  }
  // Pronomen mit Bezug: Genus und Numerus des Nomens
  for (const w of satz.woerter) {
    if (w.wortart !== "pronomen" || w.bezug === undefined) continue;
    const n = satz.woerter[w.bezug];
    expect(n?.wortart, ort).toBe("nomen");
    if (w.merkmale.pronomenart !== "possessiv") expect(w.merkmale.numerus, ort).toBe(n?.merkmale.numerus);
  }
  // kein Nomen zweimal im Satz
  const nomenIds = satz.woerter.filter((w) => w.wortart === "nomen").map((w) => w.lex);
  expect(new Set(nomenIds).size, ort).toBe(nomenIds.length);
  // nach einer Genitivpräposition nur Singular
  for (const w of satz.woerter)
    if (w.wortart === "praeposition" && w.merkmale.regiert === "gen") {
      const n = satz.woerter.find((x) => x.karte === w.karte && x.wortart === "nomen");
      expect(n?.merkmale.numerus, ort).toBe("sg");
    }
  // Lösungsangaben vollständig
  for (const w of satz.woerter) {
    if (w.wortart === "nomen") expect(w.merkmale.genus && w.merkmale.numerus && w.merkmale.kasus, ort).toBeTruthy();
    if (w.wortart === "artikel") expect(w.merkmale.artikelart, ort).toBeDefined();
    if (w.wortart === "pronomen") expect(w.merkmale.pronomenart, ort).toBeDefined();
    if (w.wortart === "adjektiv") expect(w.merkmale.stufe, ort).toBeDefined();
    if (w.wortart === "verb") expect(w.merkmale.finit, ort).toBeDefined();
    if (w.wortart === "konjunktion" && !w.extra?.["ohneFach"]) expect(w.merkmale.konjart, ort).toBeDefined();
    if (w.wortart === "adverb") expect(w.merkmale.adverbart, ort).toBeDefined();
  }
}

test("jeder Bauplan baut mit 1000 Seeds richtige Sätze", () => {
  const ziele = plaene.filter(
    (p) =>
      // E04: Die Satzpaar-Baupläne baut SatzbaukastenZeichen.ts, nicht `baue` (Test: SatzKartenZeichen.test.ts).
      !["paare", "einschub"].includes((p.extra as { zeichen?: { art: string } } | undefined)?.zeichen?.art ?? "") &&
      !p.id.endsWith("-teil") &&
      !["einfach", "meinen", "fragen", "einfach-akk", "einfach-ding", "relativ-nom", "relativ-akk"].includes(p.id),
  );
  for (const plan of ziele) {
    let absurd = 0;
    const texte = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const satz = baue(plan, seed, lexikon, plaene);
      pruefe(satz);
      if (satz.absurd) absurd++;
      texte.add(satz.text);
      expect(baue(plan, seed, lexikon, plaene).text).toBe(satz.text);
    }
    expect(absurd, plan.id).toBeLessThan(SEEDS * 0.3);
    expect(texte.size, plan.id).toBeGreaterThan(SEEDS * 0.5);
  }
}, 120_000);

test("falsch liefert nie eine erlaubte Form", () => {
  for (const plan of plaene.filter((p) => ["nominal", "faelle", "konjugation", "adjektiv-sein"].includes(p.id))) {
    for (let seed = 1; seed <= 200; seed++) {
      const satz = baue(plan, seed, lexikon, plaene);
      for (const merkmal of ["kasus", "person", "plural", "genus", "stufe", "vokalwechsel"]) {
        for (const f of falsch(satz, merkmal, seed, lexikon)) {
          const w = satz.woerter[f.wort];
          expect(w).toBeDefined();
          if (!w) continue;
          const tab = formen(w, lexikon);
          if (merkmal === "person") {
            const richtig = tab[`praesens.${w.merkmale.person}.${w.merkmale.numerus}`] ?? "";
            expect(varianten(richtig)).not.toContain(f.text);
          }
          if (merkmal === "plural") expect(f.text).not.toBe(tab["plural"]);
          if (merkmal === "stufe") {
            expect(varianten(tab["komparativ"] ?? "")).not.toContain(f.text);
            expect(varianten(tab["superlativ"] ?? "")).not.toContain(f.text);
          }
        }
      }
    }
  }
}, 60_000);

test("Formen nach Regel: Konjugation, Adjektivbeugung, Nomen", () => {
  const v = (id: string) => lexikon.verben.find((x) => x.id === id);
  const verb = (id: string) => {
    const e = v(id);
    if (!e) throw new Error(id);
    return e;
  };
  expect(praesens(verb("finden"), 2, "sg")).toBe("findest");
  expect(praesens(verb("finden"), 2, "pl")).toBe("findet");
  expect(praesens(verb("tanzen"), 2, "sg")).toBe("tanzt");
  expect(praesens(verb("lesen"), 3, "sg")).toBe("liest");
  expect(praesens(verb("lesen"), 2, "pl")).toBe("lest");
  expect(praesens(verb("laufen"), 2, "pl")).toBe("lauft");
  expect(praesens(verb("laecheln"), 1, "sg")).toBe("lächle|lächele");
  expect(praesens(verb("wandern"), 1, "sg")).toBe("wandere|wandre");
  expect(praesens(verb("wandern"), 3, "sg")).toBe("wandert");
  expect(praesens(verb("warten"), 3, "sg")).toBe("wartet");
  expect(praesens(verb("giessen"), 2, "sg")).toBe("gießt");
  expect(praesens(verb("sein"), 2, "pl")).toBe("seid");
  const adj = lexikon.adjektive.find((a) => a.id === "hoch");
  if (!adj) throw new Error("hoch");
  expect(adjektivForm(adj, "schwach", "nom", "m", "sg")).toBe("hohe");
  expect(adjektivForm(adj, "gemischt", "nom", "m", "sg")).toBe("hoher");
  expect(adjektivForm(adj, "stark", "dat", "f", "sg")).toBe("hoher");
  const leise = lexikon.adjektive.find((a) => a.id === "leise");
  if (!leise) throw new Error("leise");
  expect(adjektivForm(leise, "schwach", "dat", "m", "sg")).toBe("leisen");
  expect(adjektivForm(leise, "schwach", "nom", "f", "sg")).toBe("leise");
  const loewe = lexikon.nomen.find((n) => n.id === "loewe");
  const kuh = lexikon.nomen.find((n) => n.id === "kuh");
  if (!loewe || !kuh) throw new Error("nomen");
  expect(nomenForm(loewe, "akk", "sg")).toBe("Löwen");
  expect(nomenForm(kuh, "dat", "pl")).toBe("Kühen");
  expect(haupt(nomenForm(lexikon.nomen.find((n) => n.id === "hund") ?? kuh, "gen", "sg"))).toBe("Hundes");
});
