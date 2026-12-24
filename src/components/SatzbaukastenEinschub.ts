// K-15 Satzbaukasten, Erweiterung von E18 (lernapps/deutsch-schwierige-faelle): Sätze mit Einschüben (Apposition,
// nachgestellte Erläuterung) und Gegenstücke ohne Komma (enge Apposition, zwei Nominalgruppen nebeneinander). Die
// Sätze entstehen aus Rahmen und Bausteinen aus src/data/; jeder Fall und jede Verbform steht dort ausgeschrieben,
// deshalb rät der Generator nie. Ergebnis ist ein `ZSatz` wie in SatzbaukastenZeichen.ts.
//
// Amtliches Regelwerk 2024: Zusätze zu Nomen § 72 E1, Eigennamen mit Titel § 72 E2, nachgestellte Erläuterungen § 72 E4
// (das schließende Komma darf entfallen).
import type { Zufall } from "./Satzbaukasten.ts";
import { GRUPPENFORMEN, type Gruppe, gruppenSatz } from "./SatzbaukastenGruppen.ts";
import type { ZKarte, ZLuecke, ZSatz } from "./SatzbaukastenZeichen.ts";

/** Ein Rahmen für eine Apposition. Karten mit „*“ vorn sind Pfosten. */
export interface Rahmen {
  id: string;
  /** Fall der Stelle, an der Bezugswort und Apposition stehen. */
  fall: string;
  gruppen: string[];
  vor: string[];
  nach: string[];
}
/** Ein Bezugswort mit seiner Apposition, in Nominativ, Akkusativ und Dativ. */
export interface Bezug {
  id: string;
  gruppe: string;
  nom: string;
  akk: string;
  dat: string;
  appoNom: string;
  appoAkk: string;
  appoDat: string;
  absurd?: boolean;
}
/** Ein Satz mit nachgestellter Erläuterung: `zusatz` sind gleichwertige Fassungen. */
export interface Erlaeuterung {
  id: string;
  vor: string[];
  zusatz: string[];
  nach: string[];
  absurd?: boolean;
  /** Das Signalwort steht mitten im Satz und erklärt nichts nach: kein Komma. */
  kein?: boolean;
}
/** Zwei Nominalgruppen nebeneinander ohne Komma: enge Apposition („Onkel | Paul“) oder zwei Objekte. */
export interface Nachbarn {
  id: string;
  art: string;
  vor: string[];
  a: string;
  b: string;
  nach: string[];
  absurd?: boolean;
}

export interface EinschubVorrat {
  rahmen?: Rahmen[] | undefined;
  bezuege?: Bezug[] | undefined;
  erlaeuterungen?: Erlaeuterung[] | undefined;
  nachbarn?: Nachbarn[] | undefined;
  gruppen?: Gruppe[] | undefined;
}

const NAMEN = ["Lea", "Ben", "Mia", "Tom", "Jonas", "Sara", "Ali", "Emma", "Noah", "Ayla"];
/** Tauscht den Vornamen gegen einen anderen, wenn kein Fürwort an ihm hängt: So wird aus wenigen Sätzen viel. */
export function namen(z: Zufall, texte: string[]): string[] {
  if (texte.some((x) => /\b(sein|seine|seinen|seinem|ihr|ihre|ihren|ihrem|ihn|er|sie)\b/i.test(x))) return texte;
  const neu = z.wahl(NAMEN);
  return texte.map((x) => (NAMEN.includes(x) ? neu : x));
}

const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const ABSURD = 0.15;

/** Ein Eintrag, selten ein absurder. */
export function waehle<T extends { absurd?: boolean }>(z: Zufall, xs: T[]): T {
  const absurd = xs.filter((x) => x.absurd);
  const normal = xs.filter((x) => !x.absurd);
  if (absurd.length > 0 && (normal.length === 0 || z.zahl() < ABSURD)) return z.wahl(absurd);
  return z.wahl(normal);
}

interface Roh {
  text: string;
  rolle: string;
}
const roh = (xs: string[]): Roh[] => xs.map((text) => ({ text, rolle: "rest" }));

export type Luecke = { muss: string; darf?: string[]; art: string };

/** Baut den `ZSatz`: Karten (Pfosten mit „*“), nach jeder Karte eine Lücke; die letzte trägt den Punkt. */
export function zsatz(plan: string, karten: Roh[], arten: Map<number, Luecke>, absurd: boolean): ZSatz {
  const k: ZKarte[] = karten.map((x, i) => {
    const pfosten = x.text.startsWith("*");
    const text = pfosten ? x.text.slice(1) : x.text;
    return { text: i === 0 ? gross(text) : text, pfosten, rolle: pfosten ? "pfosten" : x.rolle };
  });
  const luecken: ZLuecke[] = k.map((x, i) => {
    const a = arten.get(i) ?? (i === k.length - 1 ? { muss: ".", art: "ende" } : { muss: "", art: "frei" });
    return { nach: i, muss: a.muss, darf: a.darf ?? [], art: a.art, a: x.text, b: k[i + 1]?.text ?? "" };
  });
  return { plan, karten: k, luecken, absurd };
}

/** Apposition in der Mitte (beide Kommas) oder am Satzende (nur davor). */
export function apposition(plan: string, z: Zufall, v: EinschubVorrat): ZSatz {
  const alle = v.rahmen ?? [];
  const stellungen = z.zahl() < 0.5 ? "mitte" : "ende";
  const passend = alle.filter((r) => (r.nach.length > 0 ? "mitte" : "ende") === stellungen);
  const r = z.wahl(passend);
  const b = waehle(
    z,
    (v.bezuege ?? []).filter((x) => r.gruppen.includes(x.gruppe)),
  );
  const fall = { nom: [b.nom, b.appoNom], akk: [b.akk, b.appoAkk], dat: [b.dat, b.appoDat] }[r.fall];
  if (!fall) throw new Error(`Rahmen ${r.id}: Fall ${r.fall}`);
  const [bezug, appo] = fall as [string, string];
  const karten = [...roh(r.vor), { text: bezug, rolle: "bezug" }, { text: appo, rolle: "einschub" }, ...roh(r.nach)];
  const i = r.vor.length;
  const arten = new Map<number, Luecke>([[i, { muss: ",", art: "einschub-vor" }]]);
  if (r.nach.length > 0) arten.set(i + 1, { muss: ",", art: "einschub-nach" });
  return zsatz(plan, karten, arten, !!b.absurd);
}

/** Nachgestellte Erläuterung mit „nämlich“, „vor allem“ …: Komma davor; das schließende darf entfallen. */
export function erlaeuterung(plan: string, z: Zufall, v: EinschubVorrat, misch = false): ZSatz {
  const e = waehle(
    z,
    (v.erlaeuterungen ?? []).filter((x) => misch || !x.kein),
  );
  const texte = namen(z, [...e.vor, z.wahl(e.zusatz), ...e.nach]);
  const i = e.vor.length;
  const karten = roh(texte);
  (karten[i] as Roh).rolle = e.kein ? "rest" : "einschub";
  const arten = new Map<number, Luecke>([
    [i - 1, e.kein ? { muss: "", art: "erl-kein" } : { muss: ",", art: "erl-vor" }],
  ]);
  // Das zweite Komma darf nur fehlen, wenn man den Teil als Satzglied liest (§ 72 E4).
  if (e.nach.length > 0)
    arten.set(i, { muss: e.kein ? "" : ",", darf: e.kein ? [] : [""], art: e.kein ? "erl-kein" : "erl-nach" });
  return zsatz(plan, karten, arten, !!e.absurd);
}

/** Kein Komma zwischen den beiden Nominalgruppen. */
export function ohneKomma(plan: string, z: Zufall, v: EinschubVorrat, art: string): ZSatz {
  const n = waehle(
    z,
    (v.nachbarn ?? []).filter((x) => x.art === art),
  );
  const karten = [...roh(n.vor), { text: n.a, rolle: "rest" }, { text: n.b, rolle: "rest" }, ...roh(n.nach)];
  const arten = new Map<number, Luecke>([[n.vor.length, { muss: "", art: `${art}-mitte` }]]);
  return zsatz(plan, karten, arten, !!n.absurd);
}

/** `formen` des Bauplans: apposition, erlaeuterung, eng, zwei. */
export function einschubSatz(plan: string, formen: string[], z: Zufall, v: EinschubVorrat): ZSatz {
  const form = z.wahl(formen);
  if (form === "apposition") return apposition(plan, z, v);
  if (form === "erlaeuterung") return erlaeuterung(plan, z, v);
  if (form === "erl-misch") return erlaeuterung(plan, z, v, true);
  if (form === "eng" || form === "zwei") return ohneKomma(plan, z, v, form);
  if (GRUPPENFORMEN.includes(form)) return gruppenSatz(plan, z, v.gruppen ?? [], form);
  throw new Error(`Bauplan ${plan}: unbekannte Form ${form}`);
}
