// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit a0e0225, src/components/SatzKartenUmstellen.ts. Unverändert, bis auf diese Zeile.
// K-04 Satzglied-Karten, Modus `umstellen` (Umstellprobe). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzKartenUmstellen.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Wörter (einheit „wort“) oder Karten, dazu ein Ziel. Das Kind holt das Ziel vor den Pfosten.
// check (Kern von K-04): Vor dem Pfosten steht genau ein Satzglied, und zwar das mit dem Ziel; keine Karte ist
// zerrissen. Die Reihenfolge der übrigen Karten prüft check nicht.
import {
  einheitenAus,
  endeVon,
  type Grundaufgabe,
  karteText,
  genDatMehrdeutig,
  nomAkkMehrdeutig,
  type Props,
  satzDerAufgabe,
  satzMitGrenzen,
  satzText,
  t,
  wahlFuer,
} from "./SatzKartenKern.ts";

export interface Aufgabe extends Grundaufgabe {
  modus: "umstellen";
  /** Die Einheit, die vor den Pfosten soll (bei einheit „wort“: der Kern des Satzglieds). */
  ziel: number;
  /** Die Karte (das Satzglied), die vor den Pfosten gehört. */
  zielKarte: number;
}
/** Die Reihenfolge der Einheiten (ihre Indizes). */
export type Antwort = number[];

export function generate(seed: number, d: Props): Aufgabe {
  const einheit = d.einheit === "wort" ? "wort" : "karte";
  const satz = satzDerAufgabe(seed, d, (s) => {
    const k = s.teilsaetze[0]?.karten.length ?? 0;
    const mehrwort = s.teilsaetze[0]?.karten.some((ki, i) => i > 0 && (s.karten[ki]?.woerter.length ?? 0) > 1);
    return (
      s.teilsaetze.length === 1 &&
      k >= 3 &&
      (einheit === "karte" || !!mehrwort) &&
      !nomAkkMehrdeutig(s) &&
      !genDatMehrdeutig(s)
    );
  });
  const g = einheitenAus(satz, einheit);
  const z = wahlFuer(seed);
  // Ziel: eine Karte, die nicht vorn steht und nicht der Pfosten ist; bei Wörtern bevorzugt eine aus mehreren Wörtern.
  const kandidaten = g.karten.map((k, i) => ({ k, i })).filter(({ k, i }) => i > 0 && !k.einheiten.includes(g.pfosten));
  const lang = kandidaten.filter(({ k }) => k.einheiten.length > 1);
  const wahl = z.wahl(einheit === "wort" && lang.length > 0 ? lang : kandidaten);
  if (!wahl) throw new Error("keine Karte zum Umstellen");
  // Bei Wörtern ist das Ziel das erste Nomen der Gruppe (ihr Kern), damit Begleiter und Attribute mitkommen müssen.
  const ziel =
    wahl.k.einheiten.find((e) => g.einheiten[e]?.wortart === "nomen") ??
    wahl.k.einheiten[wahl.k.einheiten.length - 1] ??
    0;
  const ende = endeVon(satz);
  const zielText = g.einheiten[ziel]?.text ?? "";
  const pfostenText = g.einheiten[g.pfosten]?.text ?? "";
  const auftrag =
    einheit === "wort"
      ? t(d, "sk.auftrag.umstellen.wort", { ziel: zielText, pfosten: pfostenText })
      : t(d, "sk.auftrag.umstellen.karte", { ziel: karteText(g, wahl.i), pfosten: pfostenText });
  return { modus: "umstellen", einheit, ...g, ende, auftrag, absurd: satz.absurd, ziel, zielKarte: wahl.i };
}

/** Die Einheiten vor dem Pfosten. */
const vorfeld = (a: Antwort, pfosten: number) => a.slice(0, Math.max(0, a.indexOf(pfosten)));

/** Ob jede Karte zusammenhängend und in ihrer Reihenfolge steht. */
function ganz(task: Aufgabe, answer: Antwort): boolean {
  return task.karten.every((k) => {
    const pos = k.einheiten.map((e) => answer.indexOf(e));
    return pos.every((p, i) => p >= 0 && (i === 0 || p === (pos[i - 1] ?? -2) + 1));
  });
}

const gueltig = (task: Aufgabe, answer: unknown): answer is Antwort =>
  Array.isArray(answer) &&
  answer.length === task.einheiten.length &&
  task.einheiten.every((_, i) => answer.includes(i));

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  const vorn = vorfeld(answer, task.pfosten);
  const soll = task.karten[task.zielKarte]?.einheiten ?? [];
  return vorn.length === soll.length && soll.every((e, i) => vorn[i] === e) && ganz(task, answer);
}

export function solution(task: Aufgabe): Antwort {
  const soll = task.karten[task.zielKarte]?.einheiten ?? [];
  const rest = task.einheiten.map((_, i) => i).filter((i) => !soll.includes(i));
  const p = rest.indexOf(task.pfosten);
  // Was vorher vorn stand, rückt hinter den Pfosten.
  return [...soll, task.pfosten, ...rest.slice(0, p), ...rest.slice(p + 1)];
}

/** Typischer Fehler: nur das Zielwort vorn (Karte zerrissen), oder das Ziel mit der alten ersten Karte. */
export function wrong(task: Aufgabe): Antwort {
  const soll = task.karten[task.zielKarte]?.einheiten ?? [];
  if (soll.length > 1) {
    const rest = task.einheiten.map((_, i) => i).filter((i) => i !== task.ziel && i !== task.pfosten);
    return [task.ziel, task.pfosten, ...rest];
  }
  const erste = task.karten[0]?.einheiten ?? [];
  const rest = task.einheiten
    .map((_, i) => i)
    .filter((i) => !soll.includes(i) && !erste.includes(i) && i !== task.pfosten);
  return [...soll, ...erste, task.pfosten, ...rest];
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const vorn = vorfeld(answer, task.pfosten);
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  const ziel = task.einheiten[task.ziel]?.text ?? "";
  if (vorn.length === 0) return t(d, "sk.umstellen.leer", { ziel, pfosten });
  if (!vorn.includes(task.ziel)) return t(d, "sk.umstellen.ziel-fehlt", { ziel, pfosten });
  const karten = new Set(vorn.map((e) => task.einheiten[e]?.karte));
  if (karten.size > 1) return t(d, "sk.umstellen.zuviel", { ziel, pfosten });
  const soll = task.karten[task.zielKarte]?.einheiten ?? [];
  if (vorn.length < soll.length) return t(d, "sk.umstellen.zerrissen", { ziel, pfosten });
  return t(d, "sk.umstellen.rest-zerrissen", { pfosten });
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  const start = task.einheiten.map((_, i) => i);
  const loesung = solution(task);
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(task, start)}“`,
    solution: `„${satzText(task, loesung)}“ – „${karteText(task, task.zielKarte)}“ wandert als Ganzes, also ist es ein Satzglied. Die Karten: ${satzMitGrenzen(task)}`,
  };
}

export const show = (answer: Antwort, task: Aufgabe) => satzText(task, answer);

/** Für die Tutor-Tabelle: die Aufgabe einmal, mit Platzhaltern. */
export const template = (d: Props) =>
  `Satz: „{Satz}“. ${t(d, d.einheit === "wort" ? "sk.auftrag.umstellen.wort" : "sk.auftrag.umstellen.karte", {
    ziel: "{Ziel}",
    pfosten: "{Pfosten}",
  })}`;
export const params = (task: Aufgabe) => ({
  Satz: satzText(
    task,
    task.einheiten.map((_, i) => i),
  ),
  Ziel: task.einheit === "wort" ? (task.einheiten[task.ziel]?.text ?? "") : karteText(task, task.zielKarte),
  Pfosten: task.einheiten[task.pfosten]?.text ?? "",
});
/** Je Fehler aus `about.mistakes` (zerrissen, zwei Satzglieder vorn, beim Schneiden getrennt) die Antwort. */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const soll = task.karten[task.zielKarte]?.einheiten ?? [];
  const zerrissen = soll.length > 1 ? wrong(task) : undefined;
  const erste = task.karten[0]?.einheiten ?? [];
  const rest = task.einheiten
    .map((_, i) => i)
    .filter((i) => !soll.includes(i) && !erste.includes(i) && i !== task.pfosten);
  return [zerrissen, [...soll, ...erste, task.pfosten, ...rest], undefined];
}
