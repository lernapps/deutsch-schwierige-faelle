// K-04 Satzglied-Karten, Modus `zeichen` (der Zaun). Zuerst gebaut in lernapps/deutsch-satzzeichen
// (src/components/SatzKartenZeichen.ts), nach docs/konzepte/K-04-satzkarten.md im Branch konzepte/deutsch von
// lernapps/app-templates („Erweiterung zeichen (von E04)“). Kopien nennen diese Herkunft.
//
// Aufgabe: die Karten des Satzes mit einer Lücke nach jeder Karte (bei wörtlicher Rede auch vor der ersten). Antwort:
// je Lücke eine Zeichenfolge aus . ? ! , : „ “ oder leer. check vergleicht mit den Lücken des gebauten Satzes: Was
// stehen muss, muss stehen; wo ein Zeichen freiwillig ist, gelten beide Antworten.
// reason nennt die Lücke und die Frage der Satzzeichen-Checkliste, nie die Lösung (Regel des Epics).
import type { Props } from "./SatzKartenKern.ts";
import { t, wahlFuer } from "./SatzKartenKern.ts";
import { lexikon } from "./Wortarten.ts";
import {
  luckeRichtig,
  satzMitZeichen,
  type Vorrat,
  type ZLuecke,
  zeichenSatz,
  type ZSatz,
} from "./SatzbaukastenZeichen.ts";

export type PropsZeichen = Props & Vorrat & { zeichen?: string[] | undefined };

export interface Aufgabe extends ZSatz {
  modus: "zeichen";
  auftrag: string;
}
export type Antwort = string[];

const NAMEN: Record<string, string> = {
  ".": "punkt",
  "?": "frage",
  "!": "ausruf",
  ",": "komma",
  ":": "doppelpunkt",
  "„": "auf",
  "“": "zu",
};

/** Der Name eines Zeichens („Komma“), aus den Texten der App. */
export const zeichenName = (d: Pick<Props, "texte">, z: string) => t(d, `sk.zeichen.name.${NAMEN[z] ?? "punkt"}`);

export function generate(seed: number, d: Props): Aufgabe {
  const id = wahlFuer(seed).wahl(d.plaene);
  const plan = d.bauplaene.find((p) => p.id === id);
  if (!plan) throw new Error(`Bauplan ${id} fehlt in den Daten`);
  const satz = zeichenSatz(plan, seed, lexikon(d), d.bauplaene, d as PropsZeichen);
  return { modus: "zeichen", ...satz, auftrag: t(d, satz.vorher ? "sk.auftrag.umbau" : "sk.auftrag.zeichen") };
}

const gueltig = (task: Aufgabe, answer: unknown): answer is Antwort =>
  Array.isArray(answer) && answer.length === task.luecken.length && answer.every((a) => typeof a === "string");

/** Die Nummern (ab 0) der Lücken, die nicht stimmen. */
const falsche = (task: Aufgabe, answer: Antwort): number[] =>
  task.luecken.flatMap((l, i) => (luckeRichtig(l, answer[i] ?? "") ? [] : [i]));

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  return gueltig(task, answer) && falsche(task, answer).length === 0;
}

export const solution = (task: Aufgabe): Antwort => task.luecken.map((l) => l.muss);

/** Typische falsche Antwort: das erste Pflichtzeichen weggelassen, sonst in die erste leere Lücke ein Komma. */
export function wrong(task: Aufgabe): Antwort {
  const a = solution(task);
  const pflicht = task.luecken.findIndex((l) => l.muss !== "" && l.darf.length === 0 && l.muss !== ".");
  const erste = pflicht >= 0 ? pflicht : task.luecken.findIndex((l) => l.muss !== "" && l.darf.length === 0);
  if (erste >= 0) {
    a[erste] = "";
    return a;
  }
  const leer = task.luecken.findIndex((l) => l.muss === "" && !l.darf.includes(","));
  if (leer >= 0) {
    a[leer] = ",";
    return a;
  }
  // Nur Lücken mit freiwilligem Zeichen: ein Zeichen, das nirgends passt.
  const l0 = task.luecken[0] as ZLuecke;
  a[0] = [l0.muss, ...l0.darf].includes("?") ? ";" : "?";
  return a;
}

function meldung(d: Props, l: ZLuecke, antwort: string, nr: number, m: number): string {
  const fall = l.muss !== "" && antwort === "" ? "fehlt" : l.muss === "" && antwort !== "" ? "zuviel" : "anders";
  const gruppe = l.art.split("-")[0] ?? l.art;
  const vorlage =
    [`sz.${l.art}.${fall}`, `sz.${l.art}.anders`, `sz.${gruppe}.${fall}`, `sz.${gruppe}.anders`].find((id) =>
      d.texte.some((x) => x.id === id),
    ) ?? `sz.${l.art}.anders`;
  return t(d, vorlage, { nr: String(nr), m: String(m), a: l.a, b: l.b });
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer)) return undefined;
  const f = falsche(task, answer);
  const erste = f[0];
  if (erste === undefined) return undefined;
  const l = task.luecken[erste] as ZLuecke;
  const vorspann =
    f.length === 1
      ? t(d, "sz.vorspann.eine")
      : t(d, "sz.vorspann.mehr", { n: String(f.length), nr: String(erste + 1) });
  return `${vorspann} ${meldung(d, l, answer[erste] ?? "", erste + 1, task.luecken.length)}`;
}

/** Die Karten mit nummerierten Lücken, für Lesende ohne JavaScript. */
function beschreibung(task: Aufgabe): string {
  const teile: string[] = [];
  task.luecken.forEach((l, i) => {
    if (l.nach === -1) teile.push(`(${i + 1})`);
  });
  task.karten.forEach((k, ki) => {
    const i = task.luecken.findIndex((l) => l.nach === ki);
    teile.push(k.text + (i >= 0 ? ` (${i + 1})` : ""));
  });
  return teile.join(" | ");
}

const zeichenWort = (d: Pick<Props, "texte">, z: string) =>
  z === "" ? t(d, "sk.luecke.leer") : Array.from(z, (c) => zeichenName(d, c)).join(" + ");

export function describe(task: Aufgabe, d: Props = { texte: [] } as unknown as Props) {
  return {
    task: `${task.auftrag}\n\n${task.vorher ? `${t(d, "sk.vorher", { satz: task.vorher })}\n\n` : ""}${beschreibung(task)}`,
    solution: task.luecken.map((l, i) => `(${i + 1}) ${zeichenWort(d, l.muss)}`).join("; "),
  };
}

export const show = (answer: Antwort, task: Aufgabe, d: Props = { texte: [] } as unknown as Props): string =>
  `${answer.map((a, i) => `(${i + 1}) ${zeichenWort(d, a)}`).join("; ")}. ${satzMitZeichen(task, answer)}`;

export const template = (d: Props) => t(d, "sz.template", { satz: "{Satz}" });
export const params = (task: Aufgabe) => ({ Satz: beschreibung(task) });

/** Die Antworten zu den typischen Fehlern von `about` (leer: kein Beispiel für diesen Satz). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const s = solution(task);
  const mit = (art: string, wert: string): Antwort | undefined => {
    const i = task.luecken.findIndex((l) => l.art === art && l.muss !== wert);
    if (i < 0) return undefined;
    const a = [...s];
    a[i] = wert;
    return a;
  };
  const reihe = task.luecken.findIndex((l) => l.art === "reihe");
  const fehlt = (() => {
    if (reihe < 0) return undefined;
    const a = [...s];
    a[reihe] = "";
    return a;
  })();
  return [mit("vorkonj", ","), fehlt, mit("glied", ","), mit("ende", "")];
}

/** Wie viele Fehler `mistakes` beschreibt. */
export const ANZAHL_FEHLER = 4;
