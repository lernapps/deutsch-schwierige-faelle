// Herkunft (E04): Kopie aus lernapps/deutsch-zeitformen, Branch work, Commit e76c7f9, src/components/Fehlertext.ts.
// Erweiterung dieser App: neue Quelle `zeichen` (Sätze des Satzbaukastens mit weggelassenen oder überzähligen Zeichen,
// aus Checkliste.ts). Die Quelle `zeitform` fehlt hier (sie braucht SatzbaukastenZeitformen.ts und Zeitstrahl.ts, die
// E04 nicht hat). check, reason und die Anzeige sind unverändert. Eine „Form“ ist hier das Wort samt Zeichen dahinter.
import { type Frage, type MangelArt, textMitMaengeln } from "./Checkliste.ts";
import { type Vorrat } from "./SatzbaukastenZeichen.ts";
import { zufall } from "./Satzbaukasten.ts";
import { absurdeStelle, type Fall } from "./Schreibweise.ts";
import { type Daten, text } from "./Wortarten.ts";

export interface Props extends Daten, Vorrat {
  /** E18, Quelle schreibung. */
  schreibfaelle?: Fall[] | undefined;
  kapitel?: number | undefined;
  /** Woher der Text kommt: zeichen (E04). */
  quelle: string;
  /** Wie viele Sätze der Text hat (3 bis 5). */
  saetze?: number | undefined;
  /** Die Fragen der Satzzeichen-Checkliste (src/data/checkfragen.yaml) und ihre Mängel (src/data/checkmaengel.yaml). */
  fragen: Frage[];
  maengel: MangelArt[];
  /** Es werden nur Mängel zu Fragen bis zu diesem Kapitel gebaut. */
  bisKapitel: number;
}
/** Ein Wort des Textes mit dem Zeichen dahinter; `satz` zählt ab 1. */
/** `begruendung` (E18): Meldung, wenn das Kind eine richtige Stelle antippt, die nach einem Fehler aussieht. */
export type Wort = {
  text: string;
  zeichen: string;
  satz: number;
  antippbar: boolean;
  begruendung?: string;
  warum?: string;
};
/** Eine falsche Stelle: das Wort, die richtigen Formen, die Angaben für die Meldung. */
export type Stelle = { wort: number; richtig: string[]; satz: number; grund: Record<string, string> };
export interface Task {
  auftrag: string;
  woerter: Wort[];
  stellen: Stelle[];
  /** Platzhalter für die Meldungen, die für den ganzen Text gelten. */
  werte: Record<string, string>;
  /** E18: Groß- und Kleinschreibung zählt (Quelle schreibung). */
  genau?: boolean;
}
/** Die Antwort: die angetippten Wörter mit der geschriebenen Form. */
export type Answer = { wort: number; text: string }[];

const norm = (s: string) => s.trim().replace(/\s+/g, " ");
const ohneEnde = (s: string) => norm(s).replace(/[.,!?]+$/, "");
const gleich = (task: Task, a: string, b: string) =>
  task.genau ? ohneEnde(a) === ohneEnde(b) : norm(a).toLowerCase() === norm(b).toLowerCase();
/** Das Wort einer Stelle: bei Zeichen mit dem Zeichen dahinter, bei Schreibfehlern ohne. */
const form = (task: Task, i: number) =>
  `${task.woerter[i]?.text ?? ""}${task.genau ? "" : (task.woerter[i]?.zeichen ?? "")}`;

/** E18: Welche richtige Stelle wie ein Fehler aussehen kann. */
function grundFuer(art: string, darf: string[]): string | undefined {
  if (darf.length > 0) return "fehlertext.darf";
  if (art.startsWith("eng")) return "fehlertext.einheit";
  if (art.startsWith("zwei")) return "fehlertext.zwei";
  return undefined;
}

// ---------- Erzeugen ----------
/** Ein Text aus Sätzen: Wörter mit dem Zeichen dahinter; ein Mangel ändert das Zeichen hinter dem letzten Wort einer Karte. */
function zeichenText(seed: number, d: Props): Task {
  const r = textMitMaengeln(seed, { ...d, anzahl: Math.max(3, Math.min(5, d.saetze ?? 4)) } as never);
  const woerter: Wort[] = [];
  const stellen: Stelle[] = [];
  r.saetze.forEach((s, si) => {
    s.karten.forEach((k, ki) => {
      const teile = k.text.split(" ");
      const li = s.luecken.findIndex((l) => l.nach === ki);
      const l = li >= 0 ? s.luecken[li] : undefined;
      const mangel = r.maengel.find((m) => m.satz === si + 1 && m.luecke === li);
      teile.forEach((w, wi) => {
        const letztes = wi === teile.length - 1;
        // E18: Wo mehr als ein Zeichen (oder keins) richtig ist, steht mal das eine, mal das andere.
        const erlaubt =
          l && !mangel && l.art !== "erl-nach" && l.darf.length > 0
            ? [l.muss, ...l.darf][(seed + si + li) % (l.darf.length + 1)]
            : undefined;
        const zeichen = letztes && l ? (mangel ? mangel.wert : (erlaubt ?? l.muss)) : "";
        const begruendung = !letztes || !l || mangel ? undefined : grundFuer(l.art, l.darf);
        woerter.push({ text: w, zeichen, satz: si + 1, antippbar: true, ...(begruendung ? { begruendung } : {}) });
        if (letztes && mangel && l) {
          stellen.push({
            wort: woerter.length - 1,
            richtig: [l.muss, ...l.darf].map((z) => `${w}${z}`),
            satz: si + 1,
            grund: {},
          });
        }
      });
    });
  });
  return { auftrag: text(d, "fehlertext.auftrag.zeichen"), woerter, stellen, werte: {} };
}

// ---------- E18: Quelle schreibung ----------
/** Vier Sätze mit je einer markierten Schreibung; ein bis drei davon sind falsch. Die Stelle ist ein Wortknopf. */
function schreibungText(seed: number, d: Props): Task {
  const z = zufall(seed * 6007 + 29);
  z.zahl();
  // kapitel 0: alle Fälle gemischt (Abschluss).
  const alle = (d.schreibfaelle ?? []).filter((f) => !d.kapitel || f.kapitel === d.kapitel);
  const faelle: Fall[] = [];
  const k = absurdeStelle(seed, 4);
  while (faelle.length < Math.min(4, alle.length)) {
    const frei = alle.filter((x) => !faelle.includes(x));
    const passend = frei.filter((x) => !!x.absurd === (faelle.length === k));
    faelle.push(z.wahl(passend.length > 0 ? passend : frei));
  }
  const falsch = new Set<number>();
  const wieviele = 1 + z.ganz(3);
  while (falsch.size < wieviele) falsch.add(z.ganz(faelle.length));
  const woerter: Wort[] = [];
  const stellen: Stelle[] = [];
  faelle.forEach((f, si) => {
    const m = /^(.*)\{([^}]+)\}(.*)$/.exec(f.satz);
    if (!m) throw new Error(`${f.id}: ${f.satz}`);
    const [, vor, inner, nach] = m as unknown as string[];
    const [r, ...andere] = (inner ?? "").split("|");
    const richtig = (r ?? "").split("/");
    const zeigt = falsch.has(si) ? z.wahl(andere) : z.wahl(richtig);
    const anfang = (vor ?? "").split(" ").filter(Boolean);
    const rest = (nach ?? "").split(" ").filter(Boolean);
    const punkt = /[.!?]$/.exec(rest.at(-1) ?? nach ?? "")?.[0] ?? "";
    if (rest.length > 0) rest[rest.length - 1] = (rest.at(-1) as string).replace(/[.!?]$/, "");
    const einzeln = (w: string) =>
      woerter.push({ text: w, zeichen: "", satz: si + 1, antippbar: true, warum: f.warum });
    // Auch sonst stehen manchmal zwei Wörter in einem Knopf, sonst verriete er die Stelle.
    const buendeln = (ws: string[]) => {
      if (ws.length < 2) return ws;
      const i = z.ganz(ws.length - 1);
      return [...ws.slice(0, i), `${ws[i]} ${ws[i + 1]}`, ...ws.slice(i + 2)];
    };
    buendeln(anfang).forEach(einzeln);
    const direkt = (nach ?? "").startsWith(".") || (nach ?? "").startsWith(",");
    woerter.push({
      text: zeigt,
      zeichen: "",
      satz: si + 1,
      antippbar: true,
      warum: f.warum,
      ...(falsch.has(si) ? {} : { begruendung: "fehlertext.schreibung.richtig" }),
    });
    const stelle = woerter.length - 1;
    const nachZeichen = direkt ? rest.shift() : undefined;
    if (nachZeichen !== undefined) (woerter[stelle] as Wort).zeichen = nachZeichen;
    buendeln(rest.filter((w) => w !== "")).forEach(einzeln);
    (woerter.at(-1) as Wort).zeichen += punkt;
    if (falsch.has(si)) stellen.push({ wort: stelle, richtig, satz: si + 1, grund: { warum: f.warum } });
  });
  return { auftrag: text(d, "fehlertext.auftrag.schreibung"), woerter, stellen, werte: {}, genau: true };
}

export function generate(seed: number, d: Props): Task {
  if (d.quelle === "schreibung") return schreibungText(seed, d);
  if (d.quelle === "zeichen") return zeichenText(seed, d);
  throw new Error(`Fehlertext: unbekannte Quelle ${d.quelle}`);
}

// ---------- Prüfen ----------
export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer || answer.length !== task.stellen.length) return false;
  return task.stellen.every((s) => {
    const a = answer.find((x) => x.wort === s.wort);
    return !!a && s.richtig.some((r) => gleich(task, r, a.text));
  });
}
export function solution(task: Task): Answer {
  return task.stellen.map((s) => ({ wort: s.wort, text: s.richtig[0] ?? "" }));
}
/** Typische falsche Antwort: die falsche Stelle gefunden, aber die Form unverändert gelassen. */
export function wrong(task: Task): Answer {
  return task.stellen.map((s) => ({
    wort: s.wort,
    text: form(task, s.wort),
  }));
}

/** Die Meldung: zuerst ein zu Unrecht angetipptes Wort, dann eine falsche Form, dann eine fehlende Stelle. */
export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (!answer || answer.length === 0) return unanswered(props);
  if (check(task, answer)) return undefined;
  for (const a of answer) {
    if (!task.stellen.some((s) => s.wort === a.wort)) {
      const w = task.woerter[a.wort];
      return text(props, w?.begruendung ?? "fehlertext.richtig", {
        warum: w?.warum ?? "",
        ...task.werte,
        satz: String(w?.satz ?? ""),
        wort: w?.text ?? "",
      });
    }
  }
  for (const s of task.stellen) {
    const a = answer.find((x) => x.wort === s.wort);
    if (!a) continue;
    if (!norm(a.text))
      return text(props, task.genau ? "fehlertext.schreibung.leer" : "fehlertext.leer", {
        ...task.werte,
        ...s.grund,
        satz: String(s.satz),
        wort: task.woerter[s.wort]?.text ?? "",
      });
    if (!s.richtig.some((r) => gleich(task, r, a.text)))
      return text(props, task.genau ? "fehlertext.schreibung.form" : "fehlertext.form", {
        ...task.werte,
        ...s.grund,
        satz: String(s.satz),
        wort: task.woerter[s.wort]?.text ?? "",
        antwort: norm(a.text),
      });
  }
  const fehlen = task.stellen.filter((s) => !answer.some((a) => a.wort === s.wort)).length;
  const vor = task.genau ? "fehlertext.schreibung.fehlt" : "fehlertext.fehlt";
  return text(props, fehlen === 1 ? `${vor}.eine` : vor, {
    ...task.werte,
    anzahl: String(fehlen),
  });
}
export function unanswered(props: Props, _lang?: string): string {
  return text(props, "fehlertext.keine");
}

// ---------- Für Leser ohne Bild und den Tutor ----------
export function textVon(task: Task, markiere: number[] = []): string {
  return task.woerter.map((w, i) => (markiere.includes(i) ? `**${w.text}**` : w.text) + w.zeichen).join(" ");
}
export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return {
    task: `${task.auftrag}\n\n${textVon(task)}`,
    solution: task.stellen
      .map((s) =>
        text(props, "fehlertext.loesung", {
          satz: String(s.satz),
          wort: form(task, s.wort),
          richtig: s.richtig.join("“ oder „"),
        }),
      )
      .join("\n\n"),
  };
}
export const about = {
  task: "Ein kurzer Text aus Sätzen. Bei ein bis drei Wörtern fehlt das Zeichen dahinter, oder es steht eines zu viel. Das Kind tippt die Wörter an, bei denen etwas nicht stimmt, schreibt zu jedem das Wort mit dem richtigen Zeichen und drückt „Prüfen“.",
  answer:
    "Die angetippten Wörter, zu jedem eine geschriebene Form. Bei der Quelle schreibung zählt auch Groß- und Kleinschreibung.",
  correct:
    "Richtig, wenn genau die Stellen mit falschem Zeichen angetippt sind und jedes Wort mit dem richtigen Zeichen geschrieben ist (Groß- und Kleinschreibung zählt nur bei Schreibfehlern).",
  mistakes: [
    "Die falsche Stelle gefunden, aber das Wort ohne Änderung abgeschrieben.",
    "Ein Wort angetippt, hinter dem das Zeichen schon richtig steht.",
    "Eine Stelle übersehen.",
  ],
};
