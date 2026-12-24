// Schreibweise (eigene Komponente, E18, lernapps/deutsch-schwierige-faelle). Zwei Modi: `antippen` (alle Wörter eines
// kurzen Textes sind klein, die nominalisierten soll das Kind antippen) und `wahl` (zu jeder Lücke eine Schreibung
// wählen). Jede richtige Schreibung steht in den Daten; varianten mit „/“ gelten beide.
import { zufall } from "./Satzbaukasten.ts";

export interface Nomi {
  id: string;
  text: string;
  absurd?: boolean;
}
export interface Fall {
  id: string;
  kapitel: number;
  /** Ein Satz mit genau einer Stelle: „{richtig|falsch|falsch}“, Varianten der richtigen mit „/“. */
  satz: string;
  warum: string;
  /** Teilthema im Kapitel (etwa verb, nomen). */
  teil?: string;
  absurd?: boolean;
}
export interface Props {
  modus: string;
  nominalisierungen?: Nomi[] | undefined;
  schreibfaelle?: Fall[] | undefined;
  /** Modus wahl: aus welchem Kapitel die Fälle kommen. */
  kapitel?: number | undefined;
  /** Nur Fälle dieses Teilthemas (wahl: verb, nomen; antippen: leicht, fallen). */
  teil?: string | undefined;
  /** Wie viele Sätze, Standard 3. */
  anzahl?: number | undefined;
  texte: { id: string; text: string }[];
}
export interface Wort {
  /** So zeigt die Aufgabe das Wort (Nominalisierungen klein). */
  zeigen: string;
  /** So ist es richtig. */
  richtig: string;
  /** Zeichen hinter dem Wort. */
  zeichen: string;
  antippbar: boolean;
  /** „^“-Wort: die Signalart; „~“-Wort: die Falle; sonst leer. */
  art: string;
  signal: string;
  gross: boolean;
  /** Satznummer ab 1. */
  satz: number;
}
export interface Stelle {
  vor: string;
  nach: string;
  optionen: string[];
  richtig: string[];
  warum: string;
}
export interface Task {
  modus: string;
  woerter: Wort[];
  stellen: Stelle[];
}
/** antippen: die angetippten Wortnummern; wahl: je Stelle die gewählte Schreibung. */
export type Answer = (number | string)[];

const ABSURD = 1 / 7;

const t = (d: Pick<Props, "texte">, id: string, werte: Record<string, string> = {}) =>
  (d.texte.find((x) => x.id === id)?.text ?? id).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? `{${k}}`);

function waehle<T extends { absurd?: boolean }>(z: ReturnType<typeof zufall>, xs: T[], absurd = false): T {
  const passend = xs.filter((x) => !!x.absurd === absurd);
  return z.wahl(passend.length > 0 ? passend : xs);
}

/** In etwa jeder siebten Übung ist genau eine Stelle absurd: ihre Nummer, sonst -1. */
export function absurdeStelle(seed: number, anzahl: number): number {
  const z = zufall(seed * 7919 + 17);
  z.zahl();
  return z.zahl() < ABSURD ? z.ganz(anzahl) : -1;
}

function mische<T>(z: ReturnType<typeof zufall>, xs: T[]): T[] {
  const r = [...xs];
  for (let i = r.length - 1; i > 0; i--) {
    const j = z.ganz(i + 1);
    [r[i], r[j]] = [r[j] as T, r[i] as T];
  }
  return r;
}

const TOKEN = /^([~^]?)([^/.,!?]+)(?:\/([a-z]+))?(?:\/([^/.,!?]+))?([.,!?]*)$/;

export function zerlege(n: Nomi, satz: number): Wort[] {
  return n.text.split(" ").map((roh, i) => {
    const m = TOKEN.exec(roh);
    if (!m) throw new Error(`${n.id}: ${roh}`);
    const [, marke, wort, art, signal, zeichen] = m as unknown as string[];
    const gross = marke === "^";
    const richtig = wort ?? "";
    const zeigen = gross ? richtig.charAt(0).toLowerCase() + richtig.slice(1) : richtig;
    return {
      zeigen,
      richtig,
      zeichen: zeichen ?? "",
      antippbar: i > 0 && zeigen.charAt(0) === zeigen.charAt(0).toLowerCase(),
      art: marke ? (art ?? "") : "",
      signal: signal && signal !== "-" ? signal : "",
      gross,
      satz,
    };
  });
}

/**
 * Sätze mit Nominalisierung (^) und Sätze zum Vergleich (~). Wie viele von welchen, wechselt, damit man die Zahl der
 * Treffer nicht raten kann. teil „leicht“: nur Signale vor dem Wort; „fallen“: mehr Vergleichssätze.
 */
function antippen(seed: number, d: Props): Task {
  const z = zufall(seed * 4001 + 3);
  z.zahl();
  const alle = d.nominalisierungen ?? [];
  const leicht = /\/(artikel|pronomen|adjektiv)\//;
  const mit = alle.filter((n) => n.text.includes("^") && (d.teil !== "leicht" || leicht.test(n.text)));
  const vergleich = alle.filter((n) => !n.text.includes("^"));
  const anzahl = d.anzahl ?? 3;
  const hoechstens = d.teil === "fallen" ? Math.max(1, anzahl - 2) : Math.max(1, anzahl - 1);
  const treffer = 1 + z.ganz(hoechstens);
  const k = absurdeStelle(seed, anzahl);
  const gewaehlt: Nomi[] = [];
  for (let i = 0; i < anzahl; i++) {
    const pool = (i < treffer ? mit : vergleich).filter((n) => !gewaehlt.includes(n));
    gewaehlt.push(waehle(z, pool, i === k));
  }
  return { modus: "antippen", woerter: mische(z, gewaehlt).flatMap((n, i) => zerlege(n, i + 1)), stellen: [] };
}

/**
 * Die Angebote: „nur A“, „nur B“, „beides“. Gibt es zwei erlaubte Schreibungen (mit „/“), ist „beides“ richtig, sonst
 * die eine. So wird nie eine richtige Schreibung als falsch gewertet.
 */
export function stelleVon(f: Fall, z: ReturnType<typeof zufall>, d: Pick<Props, "texte">): Stelle {
  const m = /^(.*)\{([^}]+)\}(.*)$/.exec(f.satz);
  if (!m) throw new Error(`${f.id}: ${f.satz}`);
  const [, vor, inner, nach] = m as unknown as string[];
  const [richtige, ...falsche] = (inner ?? "").split("|");
  const richtig = (richtige ?? "").split("/");
  const paar = richtig.length > 1 ? richtig : [richtig[0] ?? "", falsche[0] ?? ""];
  const nur = (wort: string) => t(d, "nw.nur", { wort });
  const beide = t(d, "nw.beide");
  return {
    vor: vor ?? "",
    nach: nach ?? "",
    optionen: [...mische(z, paar).map(nur), beide],
    richtig: [richtig.length > 1 ? beide : nur(richtig[0] ?? "")],
    warum: f.warum,
  };
}

function wahl(seed: number, d: Props): Task {
  const z = zufall(seed * 5003 + 11);
  z.zahl();
  const alle = (d.schreibfaelle ?? []).filter((f) => f.kapitel === d.kapitel && (!d.teil || f.teil === d.teil));
  const anzahl = d.anzahl ?? 3;
  const gewaehlt: Fall[] = [];
  const k = absurdeStelle(seed, anzahl);
  for (let i = 0; i < anzahl; i++)
    gewaehlt.push(
      waehle(
        z,
        alle.filter((f) => !gewaehlt.includes(f)),
        i === k,
      ),
    );
  return { modus: "wahl", woerter: [], stellen: gewaehlt.map((f) => stelleVon(f, z, d)) };
}

export function generate(seed: number, d: Props): Task {
  if (d.modus === "antippen") return antippen(seed, d);
  if (d.modus === "wahl") return wahl(seed, d);
  throw new Error(`Schreibweise: unbekannter Modus ${d.modus}`);
}

const gueltig = (task: Task, a: Answer | undefined): a is Answer =>
  Array.isArray(a) &&
  (task.modus === "antippen"
    ? a.length > 0 && a.every((x) => typeof x === "number")
    : a.length === task.stellen.length && a.every((x) => typeof x === "string" && x !== ""));

export const solution = (task: Task): Answer =>
  task.modus === "antippen"
    ? task.woerter.flatMap((w, i) => (w.gross ? [i] : []))
    : task.stellen.map((s) => s.richtig[0] ?? "");

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  if (task.modus === "wahl") return task.stellen.every((s, i) => s.richtig.includes(answer[i] as string));
  const soll = solution(task) as number[];
  return answer.length === soll.length && soll.every((i) => answer.includes(i));
}

/** Typische falsche Antwort: ein Wort vergessen (antippen), eine falsche Schreibung (wahl). */
export function wrong(task: Task): Answer {
  if (task.modus === "wahl") {
    const a = solution(task) as string[];
    const s = task.stellen[0];
    a[0] = s?.optionen.find((o) => !s.richtig.includes(o)) ?? "";
    return a;
  }
  const soll = solution(task) as number[];
  const falle = task.woerter.findIndex((w) => !w.gross && w.antippbar);
  return [...soll.slice(1), falle];
}

export function reason(task: Task, answer: Answer | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  if (task.modus === "wahl") {
    const i = task.stellen.findIndex((s, k) => !s.richtig.includes(answer[k] as string));
    return t(d, "nw.wahl", { nr: String(i + 1), warum: task.stellen[i]?.warum ?? "" });
  }
  const zuviel = (answer as number[]).find((i) => !task.woerter[i]?.gross);
  if (zuviel !== undefined) {
    const w = task.woerter[zuviel] as Wort;
    return t(d, `nw.klein.${w.art || "anderes"}`, { wort: w.richtig });
  }
  const fehlt = task.woerter.findIndex((w, i) => w.gross && !(answer as number[]).includes(i));
  const w = task.woerter[fehlt] as Wort;
  return t(d, `nw.gross.${w.art}`, { wort: w.zeigen, signal: w.signal });
}

export const unanswered = (d: Props) => t(d, d.modus === "wahl" ? "nw.unanswered.wahl" : "nw.unanswered");

const textVon = (task: Task) => task.woerter.map((w) => w.zeigen + w.zeichen).join(" ");

export function describe(task: Task, d: Props, _lang?: string) {
  if (task.modus === "wahl") {
    return {
      task: `${t(d, "nw.auftrag.wahl")}\n\n${task.stellen
        .map((s, i) => `${i + 1}. ${s.vor}___${s.nach} (${s.optionen.join(" / ")})`)
        .join("\n\n")}`,
      solution: task.stellen.map((s, i) => `${i + 1}. ${s.richtig.join(" oder ")}: ${s.warum}`).join("\n\n"),
    };
  }
  return {
    task: `${t(d, "nw.auftrag.antippen")}\n\n${textVon(task)}`,
    solution: task.woerter
      .filter((w) => w.gross)
      .map((w) => w.richtig)
      .join(", "),
  };
}

export const show = (answer: Answer, task: Task, _d?: Props, _lang?: string): string =>
  task.modus === "wahl"
    ? answer.map((a, i) => `${i + 1}. ${a}`).join("; ")
    : (answer as number[]).map((i) => task.woerter[i]?.zeigen ?? "").join(", ");

export const template = (d: Props) =>
  d.modus === "wahl" ? `${t(d, "nw.auftrag.wahl")} {Text}` : `${t(d, "nw.auftrag.antippen")} {Text}`;
export const params = (task: Task) => ({
  Text:
    task.modus === "wahl"
      ? task.stellen.map((s) => `${s.vor}___${s.nach} (${s.optionen.join(" / ")})`).join(" ")
      : textVon(task),
});

export const about = {
  task: "Modus antippen: In kurzen Sätzen sind Wörter, die als Nomen gebraucht werden, klein geschrieben; das Kind tippt genau diese an und drückt „Prüfen“. Modus wahl: Zu drei Sätzen wählt es je eine Schreibung.",
  answer: "Die angetippten Wörter oder je Satz eine Schreibung.",
  correct:
    "Genau die nominalisierten Wörter sind angetippt. Bei der Wahl ist jede im Wörterverzeichnis erlaubte Schreibung richtig.",
  mistakes: ["Ein nominalisiertes Wort übersehen oder ein Wort angetippt, das klein bleibt."],
};

export function mistakes(task: Task, _d?: Props): (Answer | undefined)[] {
  return [wrong(task)];
}
