// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit a0e0225, src/components/SatzKartenSchneiden.ts. Unverändert, bis auf diese Zeile.
// K-04 Satzglied-Karten, Modus `schneiden` (Satzglied-Grenzen setzen). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKartenSchneiden.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Wortreihe. Die Grenzen um den Pfosten stehen schon. Antwort: die Stellen, an denen das Kind
// eine Grenze setzt (Index des Wortes vor der Grenze). check: genau die Satzglied-Grenzen des Bauplans.
import {
  einheitenAus,
  endeVon,
  type Grundaufgabe,
  genDatMehrdeutig,
  nomAkkMehrdeutig,
  type Props,
  satzDerAufgabe,
  satzMitGrenzen,
  satzText,
  t,
} from "./SatzKartenKern.ts";

export interface Aufgabe extends Grundaufgabe {
  modus: "schneiden";
  /** Stellen, an denen das Kind eine Grenze setzen kann (nach dem Wort mit diesem Index). */
  frei: number[];
  /** Die richtigen Grenzen unter den freien Stellen. */
  grenzen: number[];
}
/** Die gesetzten Grenzen (aufsteigend). */
export type Antwort = number[];

export function generate(seed: number, d: Props): Aufgabe {
  const satz = satzDerAufgabe(seed, d, (s) => {
    const t0 = s.teilsaetze[0];
    if (!t0 || s.teilsaetze.length !== 1) return false;
    const k = t0.karten.map((i) => s.karten[i]);
    const ohnePfosten = k.filter((x) => x && !x.woerter.includes(t0.finit));
    // zwei Karten nebeneinander, keine davon der Pfosten: Dann gibt es eine Grenze zu finden.
    const nachbarn = k.some((x, i) => i > 0 && ohnePfosten.includes(x) && ohnePfosten.includes(k[i - 1]));
    return (
      nachbarn && ohnePfosten.some((x) => (x?.woerter.length ?? 0) > 1) && !nomAkkMehrdeutig(s) && !genDatMehrdeutig(s)
    );
  });
  const g = einheitenAus(satz, "wort");
  const n = g.einheiten.length;
  const frei: number[] = [];
  const grenzen: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    if (i === g.pfosten || i + 1 === g.pfosten) continue;
    frei.push(i);
    if (g.einheiten[i]?.karte !== g.einheiten[i + 1]?.karte) grenzen.push(i);
  }
  const auftrag = t(d, "sk.auftrag.schneiden", { pfosten: g.einheiten[g.pfosten]?.text ?? "" });
  return {
    modus: "schneiden",
    einheit: "wort",
    ...g,
    ende: endeVon(satz),
    auftrag,
    absurd: satz.absurd,
    frei,
    grenzen,
  };
}

const gueltig = (task: Aufgabe, answer: unknown): answer is Antwort =>
  Array.isArray(answer) && answer.every((x) => typeof x === "number" && task.frei.includes(x));

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  const a = new Set(answer);
  return a.size === task.grenzen.length && task.grenzen.every((g) => a.has(g));
}

export const solution = (task: Aufgabe): Antwort => [...task.grenzen];

/** Typischer Fehler: eine Wortgruppe zerschnitten (Begleiter vom Nomen getrennt). */
export function wrong(task: Aufgabe): Antwort {
  const innen = task.frei.find((i) => !task.grenzen.includes(i));
  if (innen !== undefined) return [...task.grenzen, innen].sort((a, b) => a - b);
  return task.grenzen.slice(1);
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const a = new Set(answer);
  const falsch = task.frei.filter((i) => a.has(i) !== task.grenzen.includes(i));
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  const stellen = falsch.map((i) =>
    t(d, "sk.schneiden.stelle", {
      a: (i === 0 ? task.einheiten[i]?.gross : task.einheiten[i]?.text) ?? "",
      b: task.einheiten[i + 1]?.text ?? "",
    }),
  );
  return t(d, "sk.schneiden.pruefen", { stellen: stellen.join(", "), pfosten });
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(
      task,
      task.einheiten.map((_, i) => i),
    )}“`,
    solution: `Die Satzglieder: ${satzMitGrenzen(task)}`,
  };
}

export function show(answer: Antwort, task: Aufgabe): string {
  const a = new Set(answer);
  return (
    task.einheiten
      .map((e, i) => {
        const s = i === 0 ? e.gross : e.text;
        const grenze = i === task.pfosten || i + 1 === task.pfosten || a.has(i);
        return i < task.einheiten.length - 1 && grenze ? `${s} |` : s;
      })
      .join(" ") + task.ende
  );
}

/** Für die Tutor-Tabelle: die Aufgabe einmal, mit Platzhaltern. */
export const template = (d: Props) => `Satz: „{Satz}“. ${t(d, "sk.auftrag.schneiden", { pfosten: "{Pfosten}" })}`;
export const params = (task: Aufgabe) => ({
  Satz: satzText(
    task,
    task.einheiten.map((_, i) => i),
  ),
  Pfosten: task.einheiten[task.pfosten]?.text ?? "",
});
/** Je Fehler aus `about.mistakes`: nur der dritte (eine Wortgruppe zerschnitten) passt zu diesem Modus. */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const innen = task.frei.find((i) => !task.grenzen.includes(i));
  return [undefined, undefined, innen === undefined ? undefined : [...task.grenzen, innen].sort((a, b) => a - b)];
}
