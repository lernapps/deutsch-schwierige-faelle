// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit 0cba94f, src/components/SatzbaukastenSatzarten.ts. Unverändert, bis auf diese Zeile.
// K-15 Satzbaukasten, Erweiterung „Satzarten“ (E02). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzbaukastenSatzarten.ts). Kopien nennen diese Herkunft. Der Kern (Satzbaukasten.ts) bleibt
// unverändert: Dieses Modul baut aus einem fertigen Aussagesatz (ein Teilsatz, Verbzweit) dieselbe Aussage als
// Entscheidungsfrage, Ergänzungsfrage oder Aufforderung. Wörter, Karten, Teilsatz und Lücken passen danach wieder
// zusammen; `satz.extra.satzart` nennt die Satzart, `satz.extra.fragewort` das Fragewort.
//
// - Entscheidungsfrage: Pfosten vorn, dann das Subjekt, dann der Rest. „Schenkt der Pinguin dem Kaktus …?“
// - Ergänzungsfrage: Eine Karte wird zum Fragewort, das vorn steht, der Pfosten an zweiter Stelle. „Wem schenkt …?“
// - Aufforderung: Das Subjekt fällt weg, der Pfosten steht in der Befehlsform (du) vorn. „Gib dem Opa den Ball!“
//   Die Befehlsform steht im Lexikon am Verb (`imperativ`); Verben ohne sie gehen nicht.
import type { Karte, Lexikon, Luecke, Satz, Wort } from "./Satzbaukasten.ts";
import { praesens, zufall } from "./Satzbaukasten.ts";

export type Satzart = "aussage" | "entscheidungsfrage" | "ergaenzungsfrage" | "aufforderung";
export const SATZARTEN: Satzart[] = ["aussage", "entscheidungsfrage", "ergaenzungsfrage", "aufforderung"];

const BELEBT = ["person", "tier"];
const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
const klein = (s: string) => (s ? (s[0] ?? "").toLowerCase() + s.slice(1) : s);

/** Die Befehlsform eines Verbs aus dem Lexikon (Feld `imperativ` des Eintrags), sonst undefined. */
export const imperativVon = (lex: Lexikon, verbId: string | undefined) =>
  (lex.verben.find((v) => v.id === verbId) as { imperativ?: string } | undefined)?.imperativ;

/** Das Fragewort für eine Karte, oder undefined, wenn nach ihr nicht gefragt wird. */
export function fragewortFuer(satz: Satz, karte: number, lex: Lexikon): string | undefined {
  const k = satz.karten[karte];
  if (!k) return undefined;
  const woerter = k.woerter.map((i) => satz.woerter[i]);
  const nomen = woerter.find((w) => w?.wortart === "nomen");
  const belebt = BELEBT.includes(lex.nomen.find((n) => n.id === nomen?.lex)?.gruppe ?? "");
  if (k.rolle === "subjekt" && k.form === "nominalgruppe") return belebt ? "wer" : "was";
  if (k.rolle === "objekt" && k.form === "nominalgruppe" && k.fall === "dat") return "wem";
  if (k.rolle === "objekt" && k.form === "nominalgruppe" && k.fall === "akk") return belebt ? "wen" : "was";
  if (k.rolle === "adverbiale") {
    const erstes = woerter[0];
    if (k.form === "adverb") {
      const art = erstes?.merkmale.adverbart;
      return art === "zeit" ? "wann" : art === "ort" ? "wo" : undefined;
    }
    if (erstes?.wortart === "praeposition") {
      if (erstes.grund === "während") return "wann";
      if (erstes.grund === "wegen" || erstes.grund === "trotz") return erstes.grund === "wegen" ? "warum" : undefined;
    }
  }
  return undefined;
}

export interface Teil {
  rolle: Karte["rolle"];
  form: Karte["form"];
  pflicht: boolean;
  fall?: Karte["fall"];
  woerter: Omit<Wort, "i" | "karte">[];
  finit?: boolean;
}

/** Setzt Karten (in neuer Reihenfolge) wieder zu einem Satz mit einem Teilsatz zusammen. */
export function zusammen(alt: Satz, teile: Teil[], ende: string, extra: Record<string, unknown>): Satz {
  const woerter: Wort[] = [];
  const karten: Karte[] = [];
  const luecken: Luecke[] = [];
  let finit = 0;
  teile.forEach((t, ki) => {
    const ws: number[] = [];
    for (const w of t.woerter) {
      const i = woerter.length;
      const text = i === 0 ? gross(w.text) : w.text;
      const neu: Wort = { ...w, i, text, karte: ki };
      if (w.wortart === "verb" && w.merkmale.finit) finit = i;
      woerter.push(neu);
      ws.push(i);
    }
    karten.push({
      rolle: t.rolle,
      form: t.form,
      pflicht: t.pflicht,
      woerter: ws,
      teilsatz: 0,
      ...(t.fall ? { fall: t.fall } : {}),
    });
    luecken.push({ nach: ws[ws.length - 1] ?? 0, muss: "", darf: [] });
  });
  const letzte = luecken[luecken.length - 1];
  if (letzte) letzte.muss = ende;
  const nach = new Map(luecken.map((l) => [l.nach, l.muss]));
  const text = woerter.map((w) => w.text + (nach.get(w.i) ?? "")).join(" ");
  return {
    bauplan: alt.bauplan,
    seed: alt.seed,
    absurd: alt.absurd,
    text,
    woerter,
    karten,
    teilsaetze: [{ art: "haupt", karten: karten.map((_, i) => i), finit }],
    luecken,
    extra: { ...alt.extra, ...extra },
  };
}

/** Die Karten eines Satzes als Teile, das erste Wort klein (außer Nomen). */
export function teileVon(satz: Satz): Teil[] {
  return satz.karten.map((k) => ({
    rolle: k.rolle,
    form: k.form,
    pflicht: k.pflicht,
    ...(k.fall ? { fall: k.fall } : {}),
    woerter: k.woerter.map((i) => {
      const w = satz.woerter[i] as Wort;
      const { i: _i, karte: _k, ...rest } = w;
      return { ...rest, text: w.i === 0 && w.wortart !== "nomen" ? klein(w.text) : w.text };
    }),
  }));
}

/**
 * Derselbe Satz in einer anderen Satzart, oder undefined, wenn das nicht geht (kein Aussagesatz mit einem Teilsatz,
 * keine Befehlsform, keine Karte, nach der man fragen kann). Derselbe Seed liefert dieselbe Wahl.
 */
export function inSatzart(satz: Satz, art: Satzart, seed: number, lex: Lexikon): Satz | undefined {
  const t0 = satz.teilsaetze[0];
  if (!t0 || satz.teilsaetze.length !== 1) return undefined;
  if (art === "aussage") return { ...satz, extra: { ...satz.extra, satzart: "aussage" } };
  const teile = teileVon(satz);
  const p = satz.karten.findIndex((k) => k.woerter.includes(t0.finit));
  const s = satz.karten.findIndex((k) => k.rolle === "subjekt");
  if (p < 0 || s < 0) return undefined;
  const pfosten = teile[p] as Teil;
  const rest = (ohne: number[]) => teile.filter((_, i) => !ohne.includes(i));
  if (art === "entscheidungsfrage") {
    return zusammen(satz, [pfosten, teile[s] as Teil, ...rest([p, s])], "?", { satzart: art });
  }
  if (art === "aufforderung") {
    const verb = satz.woerter[t0.finit];
    const imp = imperativVon(lex, verb?.lex);
    if (!imp || !verb) return undefined;
    const befehl: Teil = {
      ...pfosten,
      woerter: [
        {
          ...(pfosten.woerter[0] as Omit<Wort, "i" | "karte">),
          text: imp,
          merkmale: { ...verb.merkmale, person: 2, numerus: "sg", modus: "imperativ" },
        },
      ],
    };
    return zusammen(satz, [befehl, ...rest([p, s])], "!", { satzart: art });
  }
  // Ergänzungsfrage
  const z = zufall(seed * 48271 + 3);
  // Fragt „wer“ oder „was“ nach dem Subjekt, steht der Pfosten in der 3. Person Singular („Wer trägt die Eier?“).
  const pfostenEinzahl = in3Sg(pfosten, lex);
  const moeglich = satz.karten
    .map((_, i) => i)
    .filter((i) => i !== p && fragewortFuer(satz, i, lex) && (i !== s || pfostenEinzahl));
  if (moeglich.length === 0) return undefined;
  const ziel = z.wahl(moeglich);
  const wort = fragewortFuer(satz, ziel, lex) ?? "was";
  const alt = teile[ziel] as Teil;
  const frage: Teil = {
    ...alt,
    form: ["wann", "wo", "warum"].includes(wort) ? "adverb" : "pronomen",
    woerter: [
      {
        text: wort,
        grund: wort,
        wortart: ["wann", "wo", "warum"].includes(wort) ? "adverb" : "pronomen",
        merkmale: {},
        extra: { fragewort: true },
      },
    ],
  };
  const folge = ziel === s ? rest([ziel, p]) : [teile[s] as Teil, ...rest([ziel, p, s])];
  const pf = ziel === s ? (pfostenEinzahl ?? pfosten) : pfosten;
  return zusammen(satz, [frage, pf, ...folge], "?", { satzart: art, fragewort: wort, gefragt: ziel });
}

/** Hilfsverben im Plural und ihre Form in der 3. Person Singular. */
const HILFS_3SG: Record<string, string> = { haben: "hat", sind: "ist", hatten: "hatte", waren: "war" };

/** Der Pfosten in der 3. Person Singular, oder undefined, wenn die Form nicht zu bilden ist. */
function in3Sg(t: Teil, lex: Lexikon): Teil | undefined {
  let ok = true;
  const woerter = t.woerter.map((w) => {
    const m = w.merkmale;
    if (!m.finit || (m.person === 3 && m.numerus === "sg")) return w;
    const v = lex.verben.find((x) => x.id === w.lex);
    const text = m.zeitform === "praesens" && v ? praesens(v, 3, "sg").split("|")[0] : HILFS_3SG[w.text.toLowerCase()];
    if (!text) {
      ok = false;
      return w;
    }
    return { ...w, text, merkmale: { ...m, person: 3 as const, numerus: "sg" as const } };
  });
  return ok ? { ...t, woerter } : undefined;
}
