// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit 1a8d5b0, src/components/SatzKartenKern.ts. Unverändert, bis auf diese Zeile.
// K-04 Satzglied-Karten: gemeinsame Typen und Hilfen aller Modi von SatzKarten. Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKartenKern.ts), nach docs/konzepte/K-04-satzkarten.md im Branch
// konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft. Neue Modi (E04 `zeichen`, E17 `felder`)
// kommen als eigene Datei SatzKarten<Modus>.ts und eine Zeile im Verteiler SatzKarten.ts dazu; der Kern bleibt.
//
// Ein Satz aus dem Satzbaukasten (K-15) wird zu Einheiten: Wörter (einheit „wort“) oder Karten (einheit „karte“).
// Jede Karte ist ein Satzglied; das gebeugte Verb ist der Pfosten. Die Aufgabe trägt ihre Lösung (Regel des Epics:
// check bekommt keine Props).
import { type Satz, zufall } from "./Satzbaukasten.ts";
import { type Daten, satzFuer, text } from "./Wortarten.ts";

export interface Props extends Daten {
  /** Der Modus: schneiden, umstellen (weitere folgen). */
  modus: string;
  /** Die Einheit, die das Kind bewegt: wort oder karte (Standard). */
  einheit?: string | undefined;
  /** Die Rollen, die in diesem Kapitel zur Wahl stehen. */
  rollen?: string[] | undefined;
}

/** Eine Einheit der Anzeige: ein Wort oder eine ganze Karte. */
export interface Einheit {
  /** Text, wie er im Satz steht, wenn die Einheit nicht am Satzanfang steht. */
  text: string;
  /** Text am Satzanfang (erster Buchstabe groß). */
  gross: string;
  /** Index der Karte (des Satzglieds) in `karten` der Aufgabe. */
  karte: number;
  /** Diese Einheit ist der Pfosten (das gebeugte Verb oder seine Karte). */
  pfosten: boolean;
  /** Wortart des Wortes (bei einheit „karte“: des Kerns der Karte). */
  wortart: string;
}

/** Ein Satzglied der Aufgabe: seine Einheiten in der Reihenfolge des Satzes. */
export interface KarteDerAufgabe {
  einheiten: number[];
  rolle: string;
  pflicht: boolean;
}

/** Was jede Aufgabe trägt. */
export interface Grundaufgabe {
  modus: string;
  einheit: "wort" | "karte";
  einheiten: Einheit[];
  karten: KarteDerAufgabe[];
  /** Index der Pfosten-Einheit. */
  pfosten: number;
  /** Zeichen am Satzende. */
  ende: string;
  auftrag: string;
  absurd: boolean;
}

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
const klein = (s: string) => (s ? (s[0] ?? "").toLowerCase() + s.slice(1) : s);

/**
 * Der Satz zu einem Seed, der `passt`: Es werden nacheinander verwandte Seeds versucht, damit jede Aufgabennummer
 * eine Aufgabe hat. Derselbe Seed liefert dieselbe Aufgabe.
 */
export function satzDerAufgabe(seed: number, d: Daten, passt: (s: Satz) => boolean): Satz {
  let letzter: Satz | undefined;
  for (let k = 0; k < 40; k++) {
    const s = satzFuer(seed + k * 7919, d);
    if (passt(s)) return s;
    letzter = s;
  }
  if (!letzter) throw new Error("kein Satz");
  return letzter;
}

/**
 * Mehrdeutig beim Umstellen: Subjekt und Akkusativobjekt sehen im Nominativ und Akkusativ gleich aus (Femininum,
 * Neutrum, Plural). Dann ändert die Umstellprobe den Sinn („Das Kaninchen findet eine Banane“). Solche Sätze meiden
 * die Modi, die Karten bewegen.
 */
export function nomAkkMehrdeutig(satz: Satz): boolean {
  const gleich = (rolle: string, fall: string) =>
    satz.karten.some((k) => {
      if (k.rolle !== rolle || k.fall !== fall || k.teilsatz !== 0) return false;
      const kern = k.woerter
        .map((i) => satz.woerter[i])
        .find((w) => w?.wortart === "nomen" || w?.wortart === "pronomen");
      if (!kern) return false;
      const m = kern.merkmale;
      return m.numerus === "pl" || m.genus === "f" || m.genus === "n";
    });
  return gleich("subjekt", "nom") && gleich("objekt", "akk");
}

/**
 * Mehrdeutig zwischen Genitivattribut und Dativobjekt: „der Tante“, „einer Freundin“, „der Kinder“ sehen im Genitiv
 * und im Dativ (Femininum Singular) gleich aus. „Der Brief der Tante hilft …“ wäre dann auch richtig umgestellt. Solche
 * Sätze meiden die Modi, die Karten bewegen: kein Genitivattribut und kein Dativobjekt mit „der“ oder „einer“ (nach dem
 * Umstellen kann jede Nominalgruppe davor stehen). Dazu kein Nomen und kein Adjektiv zweimal im Satz.
 */
export function genDatMehrdeutig(satz: Satz): boolean {
  const zweideutig = (i: number) => /^(der|einer)$/i.test(satz.woerter[i]?.text ?? "");
  const t0 = satz.teilsaetze[0]?.karten ?? [];
  for (const ki of t0) {
    const k = satz.karten[ki];
    if (!k) continue;
    if (k.form === "nominalgruppe") {
      for (const wi of k.woerter.slice(1)) {
        const w = satz.woerter[wi];
        if (w?.merkmale.kasus === "gen" && (w.wortart === "artikel" || w.wortart === "pronomen") && zweideutig(wi))
          return true;
      }
    }
    // Nach dem Umstellen kann jede Nominalgruppe davor stehen: kein Dativobjekt mit „der“ oder „einer“.
    if (k.rolle === "objekt" && k.fall === "dat" && zweideutig(k.woerter[0] ?? -1)) return true;
  }
  // kein Nomen und kein Adjektiv zweimal („die laute Katze … einen lauten Pinguin“)
  const doppelt = satz.woerter
    .filter((w) => w.wortart === "nomen" || w.wortart === "adjektiv")
    .map((w) => `${w.wortart}:${w.lex ?? w.grund}`);
  return new Set(doppelt).size < doppelt.length;
}

/** Die Karten des Hauptsatzes (Teilsatz 0) als Einheiten: je Wort oder je Karte. */
export function einheitenAus(
  satz: Satz,
  einheit: "wort" | "karte",
): Pick<Grundaufgabe, "einheiten" | "karten" | "pfosten"> {
  const t = satz.teilsaetze[0];
  if (!t) throw new Error("Satz ohne Teilsatz");
  const einheiten: Einheit[] = [];
  const karten: KarteDerAufgabe[] = [];
  let pfosten = -1;
  t.karten.forEach((ki, kartenIndex) => {
    const k = satz.karten[ki];
    if (!k) return;
    const ids: number[] = [];
    const istPfosten = k.woerter.includes(t.finit);
    const woerter = k.woerter.map((i) => satz.woerter[i]);
    const textVon = (wi: number) => {
      const w = satz.woerter[wi];
      if (!w) return "";
      return w.i === 0 && w.wortart !== "nomen" ? klein(w.text) : w.text;
    };
    if (einheit === "karte") {
      const s = k.woerter.map(textVon).join(" ");
      ids.push(einheiten.length);
      if (istPfosten) pfosten = einheiten.length;
      const kern = woerter.find((w) => w?.wortart === "nomen") ?? woerter[0];
      einheiten.push({
        text: s,
        gross: gross(s),
        karte: kartenIndex,
        pfosten: istPfosten,
        wortart: kern?.wortart ?? "",
      });
    } else {
      for (const w of woerter) {
        if (!w) continue;
        const s = textVon(w.i);
        ids.push(einheiten.length);
        if (w.i === t.finit) pfosten = einheiten.length;
        einheiten.push({ text: s, gross: gross(s), karte: kartenIndex, pfosten: w.i === t.finit, wortart: w.wortart });
      }
    }
    karten.push({ einheiten: ids, rolle: k.rolle, pflicht: k.pflicht });
  });
  return { einheiten, karten, pfosten };
}

/** Der Satz in einer Reihenfolge der Einheiten, mit großem Anfang und Satzzeichen. */
export function satzText(a: Pick<Grundaufgabe, "einheiten" | "ende">, reihenfolge: number[]): string {
  const teile = reihenfolge.map((id, i) => {
    const e = a.einheiten[id];
    return e ? (i === 0 ? e.gross : e.text) : "";
  });
  return teile.join(" ") + a.ende;
}

/** Der Text einer Karte (Satzglied), aus ihren Einheiten. */
export const karteText = (a: Pick<Grundaufgabe, "einheiten" | "karten">, karte: number) =>
  (a.karten[karte]?.einheiten ?? []).map((i) => a.einheiten[i]?.text ?? "").join(" ");

/** Der Satz mit Kartengrenzen, für Lesende ohne JavaScript („Am Montag | schenkt | …“). */
export function satzMitGrenzen(a: Pick<Grundaufgabe, "einheiten" | "karten" | "ende">): string {
  return (
    a.karten
      .map((_, i) => {
        const s = karteText(a, i);
        return i === 0 ? gross(s) : s;
      })
      .join(" | ") + a.ende
  );
}

/** Ein Text der App mit Platzhaltern (aus den Props). */
export const t = (d: Pick<Daten, "texte">, id: string, werte: Record<string, string> = {}) => text(d, id, werte);

/** Eine Zufallswahl, die nur vom Seed abhängt. */
export const wahlFuer = (seed: number) => zufall(seed * 104729 + 11);

/** Zeichen am Satzende nach der Satzart. */
export const endeVon = (satz: Satz) => {
  const letzte = satz.luecken[satz.luecken.length - 1];
  return letzte?.muss || ".";
};
