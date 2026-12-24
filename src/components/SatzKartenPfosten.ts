// K-04 Satzglied-Karten, Modus `pfosten` (E04, lernapps/deutsch-satzzeichen, src/components/SatzKartenPfosten.ts): Die
// Karten liegen ohne Rahmen da; das Kind tippt alle gebeugten Verben an (die Pfosten). Antwort: die Nummern der Karten.
import { t, wahlFuer, type Props } from "./SatzKartenKern.ts";
import { lexikon } from "./Wortarten.ts";
import { type Vorrat, zeichenSatz, type ZSatz } from "./SatzbaukastenZeichen.ts";

export interface Aufgabe {
  modus: "pfosten";
  auftrag: string;
  karten: string[];
  pfosten: number[];
  absurd: boolean;
}
export type Antwort = number[];

export function generate(seed: number, d: Props): Aufgabe {
  const id = wahlFuer(seed).wahl(d.plaene);
  const plan = d.bauplaene.find((p) => p.id === id);
  if (!plan) throw new Error(`Bauplan ${id} fehlt in den Daten`);
  const satz: ZSatz = zeichenSatz(plan, seed, lexikon(d), d.bauplaene, d as Vorrat);
  // Ohne Großschreibung am Anfang gäbe es keinen Hinweis; die Karten bleiben, wie sie im Satz stehen.
  return {
    modus: "pfosten",
    auftrag: t(d, "sk.auftrag.pfosten"),
    karten: satz.karten.map((k) => k.text),
    pfosten: satz.karten.flatMap((k, i) => (k.pfosten ? [i] : [])),
    absurd: satz.absurd,
  };
}

const gleich = (a: number[], b: number[]) => a.length === b.length && b.every((x) => a.includes(x));
export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  Array.isArray(answer) && gleich(answer, task.pfosten);
export const solution = (task: Aufgabe): Antwort => [...task.pfosten];
export const wrong = (task: Aufgabe): Antwort => task.pfosten.slice(0, -1);

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!Array.isArray(answer) || check(task, answer)) return undefined;
  const falsch = answer.find((i) => !task.pfosten.includes(i));
  if (falsch !== undefined) return t(d, "sp.zuviel", { a: task.karten[falsch] ?? "" });
  return t(d, "sp.fehlt", { n: String(task.pfosten.length - answer.length) });
}

export const describe = (task: Aufgabe) => ({
  task: `${task.auftrag}\n\n${task.karten.join(" | ")}`,
  solution: task.pfosten.map((i) => task.karten[i] ?? "").join(", "),
});
export const show = (answer: Antwort, task: Aufgabe): string => answer.map((i) => task.karten[i] ?? "").join(", ");
export const template = (d: Props) => t(d, "sp.template", { satz: "{Satz}" });
export const params = (task: Aufgabe) => ({ Satz: task.karten.join(" | ") });
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const andere = task.karten.findIndex((_, i) => !task.pfosten.includes(i));
  return [wrong(task), andere < 0 ? undefined : [...task.pfosten, andere]];
}
export const ANZAHL_FEHLER = 2;
