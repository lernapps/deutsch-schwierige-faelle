// E18 (lernapps/deutsch-schwierige-faelle): Kopie aus deutsch-satzzeichen@work, Commit 4377148; Daten für Einschübe ergänzt.
// K-02 Wachsende Checkliste. Zuerst gebaut in lernapps/deutsch-satzzeichen (src/components/Checkliste.ts), nach
// docs/konzepte/K-02-checkliste.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft.
// Eine Liste aus Ja-Nein-Fragen wächst von Kapitel zu Kapitel und bleibt als Werkzeug. Modus `anzeigen`: die Liste.
// Modus `pruefen`: ein Text aus generierten Sätzen mit Mängeln; das Kind urteilt je Frage („erfüllt“ oder „nicht
// erfüllt“) und zeigt bei „nicht erfüllt“ die Stelle (den Satz). Erweiterung dieser App (E04): Der Text besteht aus
// Sätzen des Satzbaukastens (SatzbaukastenZeichen.ts), die Mängel sind weggelassene oder falsch gesetzte Zeichen.
import { absurdeStelle } from "./Schreibweise.ts";
import { type Props } from "./SatzKartenKern.ts";
import { lexikon } from "./Wortarten.ts";
import {
  type Gegensatz,
  type Redeverb,
  satzMitZeichen,
  type Satzpaar,
  zeichenSatz,
  type ZSatz,
} from "./SatzbaukastenZeichen.ts";
import { zufall } from "./Satzbaukasten.ts";

export interface Frage {
  id: string;
  nr: number;
  text: string;
  kapitel: number;
  hinweis: string;
}
export interface MangelArt {
  art: string;
  frage: string;
  wie: string;
}
export type PropsCheckliste = Omit<Props, "modus"> & {
  fragen: Frage[];
  maengel: MangelArt[];
  bisKapitel: number;
  anzahl?: number | undefined;
  redeverben?: Redeverb[] | undefined;
  satzpaare?: Satzpaar[] | undefined;
  gegensaetze?: Gegensatz[] | undefined;
};

/** Ein Mangel: Er liegt in Satz `satz` (ab 1) an der Lücke `luecke` und verletzt genau eine Frage. */
export interface Mangel {
  frage: string;
  satz: number;
  luecke: number;
  wert: string;
}
export interface Aufgabe {
  modus: string;
  /** Die Sätze mit ihren Zeichen, wie das Kind sie liest (Mängel eingebaut). */
  saetze: string[];
  /** Die geprüften Fragen (id, nr, text) bis zum Kapitel. */
  fragen: Frage[];
  maengel: Mangel[];
  absurd: boolean;
}
export type Urteil = { urteil: "erfuellt" | "nicht-erfuellt"; stelle?: number | undefined };
export type Antwort = Record<string, Urteil>;

const geltend = (d: PropsCheckliste) => d.fragen.filter((f) => f.kapitel <= d.bisKapitel);

/** Das Zeichen, das den Mangel ergibt. */
function kaputt(muss: string, wie: string): string {
  if (wie === "komma") return ",";
  if (wie === "falsch") return muss === "?" ? "." : muss;
  if (wie === "kuerzen") return muss.length > 1 ? muss.slice(0, -1) : "";
  return "";
}

/** Ein Text aus Sätzen des Satzbaukastens mit ein bis drei Mängeln (für Checkliste und Fehlertext). */
export function textMitMaengeln(
  seed: number,
  d: Pick<
    PropsCheckliste,
    "plaene" | "bauplaene" | "maengel" | "fragen" | "bisKapitel" | "anzahl" | "redeverben" | "satzpaare" | "gegensaetze"
  > &
    Omit<Props, "modus" | "plaene">,
  anzahl = d.anzahl ?? 4,
): { saetze: ZSatz[]; maengel: Mangel[]; fragen: Frage[] } {
  const fragen = geltend(d as PropsCheckliste);
  const z = zufall(seed * 9973 + 5);
  z.zahl();
  z.zahl();
  const plaene = d.plaene;
  // Sätze bauen, bis es einen Mangel gibt, der zu den geprüften Fragen gehört.
  for (let versuch = 0; versuch < 30; versuch++) {
    const saetze: ZSatz[] = [];
    for (let i = 0; i < anzahl; i++) {
      const id = z.wahl(plaene);
      const plan = d.bauplaene.find((p) => p.id === id);
      if (!plan) throw new Error(`Bauplan ${id} fehlt in den Daten`);
      // E18: je Text höchstens ein absurder Satz, in etwa jeder siebten Übung.
      let satz = zeichenSatz(plan, seed * 131 + versuch * 17 + i * 7, lexikon(d), d.bauplaene, d);
      for (let n = 1; n < 20 && satz.absurd !== (i === absurdeStelle(seed, anzahl)); n++)
        satz = zeichenSatz(plan, seed * 131 + versuch * 17 + i * 7 + n * 1009, lexikon(d), d.bauplaene, d);
      saetze.push(satz);
    }
    // Kandidaten je Satz
    const kandidaten = saetze.map((s, si) =>
      s.luecken.flatMap((l, li) =>
        d.maengel
          .filter((x) => l.art.startsWith(x.art) && fragen.some((f) => f.id === x.frage))
          .flatMap((m) => {
            const wert = kaputt(l.muss, m.wie);
            if (wert === l.muss || l.darf.includes(wert)) return [];
            return [{ frage: m.frage, satz: si + 1, luecke: li, wert } as Mangel];
          }),
      ),
    );
    const alle = kandidaten.flat();
    if (alle.length === 0) continue;
    // Gewichtung: Der erste Mangel gehört meist zur neuen Frage des Kapitels; höchstens ein Mangel am Satzende; je
    // Satz höchstens einer.
    const neu = fragen.reduce((a, b) => (b.kapitel > a.kapitel ? b : a));
    const zuNeu = alle.filter((m) => m.frage === neu.id);
    if (fragen.length > 1 && zuNeu.length === 0 && versuch < 20) continue;
    const wieviele = 1 + z.ganz(3);
    const maengel: Mangel[] = [];
    // Die neue Frage ist nur in etwa jedem zweiten Text verletzt, sonst könnte man „nicht erfüllt“ raten.
    const mitNeu = fragen.length === 1 || z.zahl() < 0.5;
    const ohneNeu = alle.filter((m) => m.frage !== neu.id);
    let frei = mitNeu || ohneNeu.length === 0 ? alle : ohneNeu;
    for (let k = 0; k < wieviele && frei.length > 0; k++) {
      const vorzug = k === 0 && mitNeu ? frei.filter((m) => m.frage === neu.id) : [];
      // Erst die Frage wählen, dann die Stelle: So überwiegt keine Art von Stellen.
      const wahlFrage = z.wahl([...new Set((vorzug.length > 0 ? vorzug : frei).map((m) => m.frage))]);
      const gewaehlt = z.wahl(frei.filter((m) => m.frage === wahlFrage));
      maengel.push(gewaehlt);
      frei = frei.filter((m) => m.satz !== gewaehlt.satz && !(gewaehlt.frage === "satzende" && m.frage === "satzende"));
    }
    maengel.sort((a, b) => a.satz - b.satz);
    return { saetze, maengel, fragen };
  }
  throw new Error("Kein Text mit Mangel gefunden");
}

export function generate(seed: number, d: PropsCheckliste): Aufgabe {
  const { saetze, maengel, fragen } = textMitMaengeln(seed, d);
  const texte = saetze.map((s, si) => {
    const antwort = s.luecken.map((l) => l.muss);
    for (const m of maengel) if (m.satz === si + 1) antwort[m.luecke] = m.wert;
    return satzMitZeichen(s, antwort);
  });
  return { modus: "pruefen", saetze: texte, fragen, maengel, absurd: saetze.some((s) => s.absurd) };
}

const stellenVon = (task: Aufgabe, frage: string) => task.maengel.filter((m) => m.frage === frage).map((m) => m.satz);

const gueltig = (task: Aufgabe, answer: unknown): answer is Antwort =>
  typeof answer === "object" &&
  answer !== null &&
  task.fragen.every((f) => {
    const u = (answer as Antwort)[f.id];
    return !!u && (u.urteil === "erfuellt" || (u.urteil === "nicht-erfuellt" && typeof u.stelle === "number"));
  });

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  return task.fragen.every((f) => {
    const stellen = stellenVon(task, f.id);
    const u = answer[f.id] as Urteil;
    if (stellen.length === 0) return u.urteil === "erfuellt";
    return u.urteil === "nicht-erfuellt" && stellen.includes(u.stelle ?? -1);
  });
}

export const solution = (task: Aufgabe): Antwort =>
  Object.fromEntries(
    task.fragen.map((f) => {
      const s = stellenVon(task, f.id)[0];
      return [f.id, s === undefined ? { urteil: "erfuellt" } : { urteil: "nicht-erfuellt", stelle: s }];
    }),
  ) as Antwort;

/** Typische falsche Antwort: ein Mangel wird übersehen („erfüllt“). */
export function wrong(task: Aufgabe): Antwort {
  const a = solution(task);
  const f = task.fragen.find((x) => stellenVon(task, x.id).length > 0);
  if (f) a[f.id] = { urteil: "erfuellt" };
  return a;
}

const text = (d: Pick<PropsCheckliste, "texte">, id: string, werte: Record<string, string> = {}) =>
  (d.texte.find((t) => t.id === id)?.text ?? id).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? `{${k}}`);

export function reason(task: Aufgabe, answer: Antwort | undefined, d: PropsCheckliste): string | undefined {
  if (!gueltig(task, answer)) return undefined;
  for (const f of task.fragen) {
    const stellen = stellenVon(task, f.id);
    const u = answer[f.id] as Urteil;
    const werte = { nr: String(f.nr), hinweis: f.hinweis, satz: String(u.stelle ?? "") };
    if (stellen.length === 0 && u.urteil === "nicht-erfuellt") return text(d, "chk.zuviel", werte);
    if (stellen.length > 0 && u.urteil === "erfuellt") return text(d, "chk.uebersehen", werte);
    if (stellen.length > 0 && !stellen.includes(u.stelle ?? -1)) return text(d, "chk.stelle", werte);
  }
  return undefined;
}

export const unanswered = (d: PropsCheckliste, _lang?: string) => text(d, "chk.unanswered");

export function describe(task: Aufgabe, d: PropsCheckliste, _lang?: string) {
  const aufgabe = [
    text(d, "chk.auftrag"),
    ...task.saetze.map((s, i) => `Satz ${i + 1}: ${s}`),
    ...task.fragen.map((f) => `Frage ${f.nr}: ${f.text}`),
  ].join("\n");
  const loesung = task.fragen
    .map((f) => {
      const s = stellenVon(task, f.id)[0];
      return s === undefined
        ? `Frage ${f.nr}: erfüllt`
        : `Frage ${f.nr}: nicht erfüllt, Satz ${stellenVon(task, f.id).join(" und ")}`;
    })
    .join("; ");
  return { task: aufgabe, solution: loesung };
}

export const show = (answer: Antwort, task: Aufgabe, _d?: PropsCheckliste, _lang?: string): string =>
  task.fragen
    .map((f) => {
      const u = answer[f.id];
      return `Frage ${f.nr}: ${u?.urteil === "nicht-erfuellt" ? `nicht erfüllt, Satz ${u.stelle ?? "?"}` : "erfüllt"}`;
    })
    .join("; ");

export const about = {
  task: "Das Kind liest einen kurzen Text aus mehreren Sätzen und prüft ihn Frage für Frage mit der Satzzeichen-Checkliste. Zu jeder Frage urteilt es „erfüllt“ oder „nicht erfüllt“. Bei „nicht erfüllt“ zeigt es den Satz, in dem es den Mangel findet. Danach drückt es „Prüfen“.",
  answer: "Je Frage ein Urteil und bei „nicht erfüllt“ die Nummer des Satzes.",
  correct:
    "Bei jeder Frage stimmt das Urteil. Bei „nicht erfüllt“ zeigt das Kind einen Satz, in dem der Mangel zu dieser Frage wirklich steht.",
  mistakes: [
    "Einen Mangel übersehen und die Frage mit „erfüllt“ beantwortet.",
    "Aus Vorsicht „nicht erfüllt“ gewählt, obwohl die Frage erfüllt ist.",
    "Richtig „nicht erfüllt“ gewählt, aber den falschen Satz gezeigt.",
  ],
};

export const template = (d: PropsCheckliste, _lang?: string) => text(d, "chk.template", { text: "{Text}" });
export const params = (task: Aufgabe, _d?: PropsCheckliste, _lang?: string) => ({
  Text: task.saetze.map((s, i) => `Satz ${i + 1}: ${s}`).join(" "),
});

/** Die Antworten zu den typischen Fehlern von `about`, in dieser Reihenfolge (undefined: kein Beispiel). */
export function mistakes(task: Aufgabe, _d?: PropsCheckliste): (Antwort | undefined)[] {
  const uebersehen = wrong(task);
  const g = task.fragen.find((x) => stellenVon(task, x.id).length === 0);
  let zuviel: Antwort | undefined;
  if (g) zuviel = { ...solution(task), [g.id]: { urteil: "nicht-erfuellt", stelle: 1 } };
  const f = task.fragen.find((x) => stellenVon(task, x.id).length > 0);
  let stelle: Antwort | undefined;
  if (f) {
    const richtig = stellenVon(task, f.id);
    const andere = task.saetze.map((_, i) => i + 1).find((s) => !richtig.includes(s));
    if (andere) stelle = { ...solution(task), [f.id]: { urteil: "nicht-erfuellt", stelle: andere } };
  }
  return [uebersehen, zuviel, stelle];
}
