// Herkunft (E04): Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit 1a8d5b0, src/components/Satzbaukasten.ts. Unverändert, bis auf diese Zeile.
// Herkunft: Kopie aus lernapps/deutsch-wortarten, Branch work, Commit ba3b727, src/components/Satzbaukasten.ts. Erweiterungen dieser App (E02) sind markiert.
// K-15 Satzbaukasten. Zuerst gebaut in lernapps/deutsch-wortarten (src/components/Satzbaukasten.ts), nach der
// Beschreibung docs/konzepte/K-15-satzbaukasten.md im Branch konzepte/deutsch von lernapps/app-templates.
// Kopien nennen diese Herkunft im Dateikopf. Erweitern (Baupläne, Wörter, Felder) ja, den Kern umbauen nein.
//
// Ein Modul ohne Oberfläche: Aus Wortlisten (Daten in src/data/, als Props in die Komponenten) und Bauplänen baut
// `baue` grammatisch richtige Sätze und kennt jede Lösung, weil es den Satz selbst baut. `formen` liefert die
// Formen eines Wortes als flache Tabelle, `falsch` plausible falsche Formen für Ablenker. Derselbe Seed liefert mit
// denselben Daten denselben Satz.

// ---------- Grundwerte ----------
export type Wortart =
  | "nomen"
  | "artikel"
  | "verb"
  | "adjektiv"
  | "pronomen"
  | "adverb"
  | "praeposition"
  | "konjunktion";
export const WORTARTEN: Wortart[] = [
  "nomen",
  "artikel",
  "verb",
  "adjektiv",
  "pronomen",
  "adverb",
  "praeposition",
  "konjunktion",
];
export type Genus = "m" | "f" | "n";
export type Numerus = "sg" | "pl";
export type Kasus = "nom" | "gen" | "dat" | "akk";
export const KASUS: Kasus[] = ["nom", "gen", "dat", "akk"];
export type Person = 1 | 2 | 3;
export type Zeitform = "praesens" | "praeteritum" | "perfekt" | "plusquamperfekt" | "futur1" | "futur2";
export type Modus = "indikativ" | "konjunktiv1" | "konjunktiv2" | "imperativ";
export type Stufe = "positiv" | "komparativ" | "superlativ";
export type Beugung = "stark" | "schwach" | "gemischt";
export type Rolle =
  | "subjekt"
  | "praedikat"
  | "objekt"
  | "adverbiale"
  | "praedikativ"
  | "attribut"
  | "konjunktion"
  | "nebensatz";
export type Form =
  | "nominalgruppe"
  | "pronomen"
  | "praepositionalgruppe"
  | "adverb"
  | "adjektiv"
  | "verb"
  | "konjunktion"
  | "nebensatz";
export type Pronomenart = "personal" | "possessiv" | "demonstrativ" | "relativ";

// ---------- Daten (src/data/*.yaml) ----------
// Felder wie in den Dateien. Varianten einer Form stehen mit | getrennt; die erste ist die Hauptform.
export type NomenEintrag = {
  id: string;
  grund: string;
  genus: string;
  plural?: string | undefined;
  genSg: string;
  obl?: string | undefined;
  gruppe: string;
  erstglied?: string | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type VerbEintrag = {
  id: string;
  inf: string;
  du?: string | undefined;
  er?: string | undefined;
  praesens?: string[] | undefined;
  valenz: string[];
  subjekt: string[];
  akk?: string[] | undefined;
  dat?: string[] | undefined;
  lage?: string | undefined;
  satz?: string | undefined;
  praet?: string | undefined;
  partizip2?: string | undefined;
  hilfsverb?: string | undefined;
  klasse?: string | undefined;
  trennbar?: string | undefined;
  konj1?: string | undefined;
  konj2?: string | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type AdjektivEintrag = {
  id: string;
  grund: string;
  komp: string;
  sup: string;
  attr?: string | undefined;
  attributiv?: boolean | undefined;
  gruppen: string[];
  extra?: Record<string, unknown> | undefined;
};
export type AdverbEintrag = {
  id: string;
  wort: string;
  art: string;
  komp?: string | undefined;
  sup?: string | undefined;
  verwandt?: boolean | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type PraepEintrag = {
  id: string;
  wort: string;
  fall: string;
  gruppen: string[];
  verschmilzt?: string[] | undefined;
  plural?: boolean | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type KonjEintrag = {
  id: string;
  wort: string;
  art: string;
  bedeutung: string;
  meiden?: boolean | undefined;
  braucht?: string | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type Lexikon = {
  nomen: NomenEintrag[];
  verben: VerbEintrag[];
  adjektive: AdjektivEintrag[];
  adverbien: AdverbEintrag[];
  praepositionen: PraepEintrag[];
  konjunktionen: KonjEintrag[];
};

// ---------- Bauplan ----------
export type Glied = {
  rolle: string;
  /** Auswahl der Formen; der Seed entscheidet. */
  form: string[];
  fall?: string | undefined;
  /** Präpositionalgruppe: Auswahl aus akk, dat, gen, wechsel. */
  praep?: string[] | undefined;
  /** Wahrscheinlichkeit für ein Genitivattribut nach dem Nomen („das Klavier der Tante“). */
  genitiv?: number | undefined;
  /** Erlaubte Begleiter des Nomens: bestimmt, unbestimmt, possessiv, demonstrativ, ohne. */
  begleiter?: string[] | undefined;
  /** Wahrscheinlichkeit für ein Adjektiv vor dem Nomen. */
  adjektiv?: number | undefined;
  numerus?: string[] | undefined;
  person?: number[] | undefined;
  gruppe?: string[] | undefined;
  adverbart?: string[] | undefined;
  /** Freies Glied: Wahrscheinlichkeit, dass es vorkommt. */
  vielleicht?: number | undefined;
  /** Prädikativ: erlaubte Steigerungsstufen. */
  stufe?: string[] | undefined;
  /** Prädikativ im Komparativ: Wahrscheinlichkeit für einen Vergleich mit „als“. */
  vergleich?: number | undefined;
  /** Pronomen: personal, demonstrativ, relativ. */
  pronomen?: string | undefined;
  /** Pronomen im zweiten Satz: steht für das Nomen der Karte mit dieser Rolle im ersten Satz. */
  bezug?: string | undefined;
  /** Prädikat: Wahrscheinlichkeit für „gehen“ mit einem zweiten Verb im Infinitiv. */
  infinitiv?: number | undefined;
  extra?: Record<string, unknown> | undefined;
};
export type Bauplan = {
  id: string;
  satzart: string;
  verbstellung: string;
  zeitform: string;
  glieder: Glied[];
  verb?: { ids?: string[] | undefined; lage?: string | undefined; satz?: string | undefined } | undefined;
  /** Zwei Teilsätze: mit Konjunktion (art, bedeutung) oder als zwei Sätze (art: punkt). */
  verbunden?: { art: string; bedeutung?: string[] | undefined; teile: string[] } | undefined;
  /** Relativsatz an das Nomen der Karte mit der Rolle `an` (die letzte Karte des Hauptsatzes). */
  relativ?: { an: string; teil: string } | undefined;
  /** Anteil absurder Sätze, Standard 0.15. */
  absurd?: number | undefined;
  extra?: Record<string, unknown> | undefined;
};

// ---------- Ergebnis ----------
export type Merkmale = {
  genus?: Genus;
  numerus?: Numerus;
  kasus?: Kasus;
  person?: Person;
  zeitform?: Zeitform;
  modus?: Modus;
  finit?: boolean;
  stufe?: Stufe;
  beugung?: Beugung;
  artikelart?: "bestimmt" | "unbestimmt";
  pronomenart?: Pronomenart;
  begleiter?: boolean;
  /** Possessivpronomen: wem es gehört, als Personalpronomen im Nominativ („ich“, „er“, „sie (Plural)“). */
  besitzer?: string;
  adverbart?: string;
  regiert?: Kasus;
  lage?: "wo" | "wohin";
  konjart?: "nebenordnend" | "unterordnend";
  bedeutung?: string;
};
export type Wort = {
  i: number;
  text: string;
  grund: string;
  wortart: Wortart;
  merkmale: Merkmale;
  lex?: string;
  karte: number;
  bezug?: number;
  schreibung?: { muss: string; darf: string[] };
  extra?: Record<string, unknown>;
};
export type Karte = {
  rolle: Rolle;
  form: Form;
  pflicht: boolean;
  woerter: number[];
  fall?: Kasus;
  teilsatz: number;
  feld?: "vorfeld" | "linkeKlammer" | "mittelfeld" | "rechteKlammer" | "nachfeld";
  stellungen?: number[][];
  einschubBezug?: number;
  zeit?: { platz: number };
  extra?: Record<string, unknown>;
};
export type Teilsatz = {
  art: "haupt" | "neben";
  karten: number[];
  finit: number;
  einleitung?: number;
  bezug?: number;
};
export type Luecke = { nach: number; muss: string; darf: string[] };
export type Satz = {
  bauplan: string;
  seed: number;
  absurd: boolean;
  text: string;
  woerter: Wort[];
  karten: Karte[];
  teilsaetze: Teilsatz[];
  luecken: Luecke[];
  fassungen?: string[];
  extra?: Record<string, unknown>;
};

// ---------- Zufall ----------
export type Zufall = { zahl(): number; ganz(n: number): number; wahl<T>(xs: readonly T[]): T };
/** Ein Zufallsgenerator mit Seed (mulberry32), nie Math.random. */
export function zufall(seed: number): Zufall {
  let state = seed >>> 0;
  const zahl = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ganz = (n: number) => Math.floor(zahl() * n);
  return {
    zahl,
    ganz,
    wahl<T>(xs: readonly T[]): T {
      if (xs.length === 0) throw new Error("Satzbaukasten: leere Auswahl");
      return xs[ganz(xs.length)] as T;
    },
  };
}

// ---------- Hilfen ----------
/** Die Hauptform einer Angabe mit Varianten („Hundes|Hunds“ → „Hundes“). */
export const haupt = (form: string) => form.split("|")[0] ?? form;
/** Alle erlaubten Varianten. */
export const varianten = (form: string) => form.split("|");
const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type GN = Genus | "pl";
const gn = (genus: Genus, numerus: Numerus): GN => (numerus === "pl" ? "pl" : genus);
type Tabelle = Record<Kasus, Record<GN, string>>;
const tabelle = (zeilen: string[]): Tabelle => {
  const t = {} as Tabelle;
  KASUS.forEach((k, i) => {
    const [m, f, n, pl] = (zeilen[i] ?? "").split(" ");
    t[k] = { m: m ?? "", f: f ?? "", n: n ?? "", pl: pl ?? "" };
  });
  return t;
};
/** Endungen; „-“ steht für keine Endung. */
const endung = (e: string) => (e === "-" ? "" : e);

// ---------- Tabellen der Kernlogik ----------
/** Der bestimmte Artikel im Nominativ Singular je Genus. */
export const BESTIMMT_NOM: Record<Genus, string> = { m: "der", f: "die", n: "das" };
const BESTIMMT = tabelle(["der die das die", "des der des der", "dem der dem den", "den die das die"]);
const EIN = tabelle(["- e - e", "es er es er", "em er em en", "en e - e"]);
const DIES = tabelle(["er e es e", "es er es er", "em er em en", "en e es e"]);
const RELATIV = tabelle(["der die das die", "dessen deren dessen deren", "dem der dem denen", "den die das die"]);
const ADJ: Record<Beugung, Tabelle> = {
  schwach: tabelle(["e e e en", "en en en en", "en en en en", "en e e en"]),
  gemischt: tabelle(["er e es en", "en en en en", "en en en en", "en e es en"]),
  stark: tabelle(["er e es e", "en er en er", "em er em en", "en e es e"]),
};
/** Personalpronomen: Schlüssel Person.Numerus(.Genus), Werte nom, gen, dat, akk. */
const PERSONAL: Record<string, string[]> = {
  "1.sg": ["ich", "meiner", "mir", "mich"],
  "2.sg": ["du", "deiner", "dir", "dich"],
  "3.sg.m": ["er", "seiner", "ihm", "ihn"],
  "3.sg.f": ["sie", "ihrer", "ihr", "sie"],
  "3.sg.n": ["es", "seiner", "ihm", "es"],
  "1.pl": ["wir", "unser", "uns", "uns"],
  "2.pl": ["ihr", "euer", "euch", "euch"],
  "3.pl": ["sie", "ihrer", "ihnen", "sie"],
};
/** Possessivpronomen: Stamm je Besitzer. */
const POSSESSIV: Record<string, string> = {
  ich: "mein",
  du: "dein",
  er: "sein",
  sie: "ihr",
  es: "sein",
  wir: "unser",
  ihr: "euer",
  "sie (Plural)": "ihr",
};
const personalSchluessel = (person: Person, numerus: Numerus, genus: Genus = "m") =>
  person === 3 && numerus === "sg" ? `3.sg.${genus}` : `${person}.${numerus}`;
const personal = (person: Person, numerus: Numerus, genus: Genus, kasus: Kasus) =>
  PERSONAL[personalSchluessel(person, numerus, genus)]?.[KASUS.indexOf(kasus)] ?? "";
/** Possessivpronomen vor einem Nomen: Stamm plus Endung wie „ein“; „euer“ verliert das e vor einer Endung. */
function possessiv(besitzer: string, kasus: Kasus, g: GN): string {
  const stamm = POSSESSIV[besitzer] ?? "mein";
  const e = endung(EIN[kasus][g]);
  if (stamm === "euer" && e) return `eur${e}`;
  return stamm + e;
}

// ---------- Formen ----------
export function nomenForm(n: NomenEintrag, kasus: Kasus, numerus: Numerus): string {
  if (numerus === "pl") {
    const pl = n.plural ?? n.grund;
    return kasus === "dat" && !/[ns]$/.test(pl) ? `${pl}n` : pl;
  }
  if (kasus === "nom") return n.grund;
  if (kasus === "gen") return n.genSg;
  return n.obl ?? n.grund;
}
export function artikelForm(art: "bestimmt" | "unbestimmt", kasus: Kasus, genus: Genus, numerus: Numerus): string {
  const g = gn(genus, numerus);
  return art === "bestimmt" ? BESTIMMT[kasus][g] : `ein${endung(EIN[kasus][g])}`;
}
export function adjektivForm(a: AdjektivEintrag, beugung: Beugung, kasus: Kasus, genus: Genus, numerus: Numerus) {
  const stamm = a.attr ?? a.grund;
  const e = ADJ[beugung][kasus][gn(genus, numerus)];
  return stamm.endsWith("e") && e.startsWith("e") ? stamm + e.slice(1) : stamm + e;
}
const PERSONEN: [Person, Numerus][] = [
  [1, "sg"],
  [2, "sg"],
  [3, "sg"],
  [1, "pl"],
  [2, "pl"],
  [3, "pl"],
];
/** Präsens einer Person; Varianten mit | (ich lächle|lächele). */
export function praesens(v: VerbEintrag, person: Person, numerus: Numerus): string {
  const index = PERSONEN.findIndex(([p, n]) => p === person && n === numerus);
  if (v.praesens) return v.praesens[index] ?? v.inf;
  const inf = v.inf;
  if (numerus === "pl" && person !== 2) return inf;
  let stamm = inf.endsWith("en") ? inf.slice(0, -2) : inf.slice(0, -1);
  const eln = inf.endsWith("eln");
  const ern = inf.endsWith("ern");
  if (eln || ern) stamm = inf.slice(0, -1);
  const eEinschub = /[td]$/.test(stamm);
  const zischend = /(s|ß|x|z)$/.test(stamm);
  const t = eEinschub ? `${stamm}et` : `${stamm}t`;
  if (person === 1) {
    if (eln) return `${stamm.slice(0, -2)}le|${stamm}e`;
    if (ern) return `${stamm}e|${stamm.slice(0, -2)}re`;
    return `${stamm}e`;
  }
  if (person === 2 && numerus === "sg")
    return v.du ?? (eEinschub ? `${stamm}est` : zischend ? `${stamm}t` : `${stamm}st`);
  if (person === 3) return v.er ?? t;
  return t; // ihr
}

/**
 * Die Formen eines Wortes als flache Tabelle mit festen Schlüsseln. Neue Zeilen (Konjunktiv, Präteritum) kommen
 * als neue Schlüssel dazu.
 */
export function formen(wort: Wort, lex: Lexikon): Record<string, string> {
  const r: Record<string, string> = {};
  const m = wort.merkmale;
  if (wort.wortart === "nomen") {
    const n = lex.nomen.find((x) => x.id === wort.lex);
    if (!n) return r;
    const g = n.genus as Genus;
    r["genus"] = g;
    r["artikel"] = BESTIMMT.nom[g];
    for (const k of KASUS) {
      r[`${k}.sg`] = nomenForm(n, k, "sg");
      if (n.plural) r[`${k}.pl`] = nomenForm(n, k, "pl");
    }
    if (n.plural) r["plural"] = n.plural;
  } else if (wort.wortart === "verb") {
    const v = lex.verben.find((x) => x.id === wort.lex);
    if (!v) return r;
    r["inf"] = v.inf;
    for (const [p, n] of PERSONEN) r[`praesens.${p}.${n}`] = praesens(v, p, n);
  } else if (wort.wortart === "adjektiv") {
    const a = lex.adjektive.find((x) => x.id === wort.lex);
    if (!a) return r;
    r["positiv"] = a.grund;
    r["komparativ"] = a.komp;
    r["superlativ"] = a.sup;
    if (a.attributiv !== false)
      for (const b of ["stark", "schwach", "gemischt"] as Beugung[])
        for (const k of KASUS)
          for (const g of ["m", "f", "n", "pl"] as GN[])
            r[`attr.${b}.${k}.${g}`] = adjektivForm(a, b, k, g === "pl" ? "m" : g, g === "pl" ? "pl" : "sg");
  } else if (wort.wortart === "adverb") {
    const a = lex.adverbien.find((x) => x.id === wort.lex);
    if (!a) return r;
    r["wort"] = a.wort;
    if (a.komp) r["komparativ"] = a.komp;
    if (a.sup) r["superlativ"] = a.sup;
  } else if (wort.wortart === "artikel") {
    for (const k of KASUS)
      for (const g of ["m", "f", "n", "pl"] as GN[])
        r[`${k}.${g}`] = m.artikelart === "unbestimmt" ? (g === "pl" ? "" : `ein${endung(EIN[k][g])}`) : BESTIMMT[k][g];
  } else if (wort.wortart === "pronomen") {
    for (const k of KASUS)
      for (const g of ["m", "f", "n", "pl"] as GN[]) {
        if (m.pronomenart === "relativ" || (m.pronomenart === "demonstrativ" && !m.begleiter))
          r[`${k}.${g}`] = RELATIV[k][g];
        else if (m.pronomenart === "demonstrativ") r[`${k}.${g}`] = `dies${DIES[k][g]}`;
        else if (m.pronomenart === "possessiv") r[`${k}.${g}`] = possessiv(m.besitzer ?? "ich", k, g);
      }
    if (m.pronomenart === "personal")
      for (const [s, f] of Object.entries(PERSONAL)) KASUS.forEach((k, i) => (r[`${s}.${k}`] = f[i] ?? ""));
  } else if (wort.wortart === "praeposition") {
    r["wort"] = wort.grund;
    const p = lex.praepositionen.find((x) => x.id === wort.lex);
    if (p) r["fall"] = p.fall;
  } else r["wort"] = wort.grund;
  return r;
}

// ---------- Bauen ----------
type Entwurf = {
  text: string;
  grund: string;
  wortart: Wortart;
  merkmale: Merkmale;
  lex?: string;
  bezug?: Entwurf | undefined;
};
type KartenEntwurf = { rolle: Rolle; form: Form; pflicht: boolean; woerter: Entwurf[]; fall?: Kasus };
type Nomengruppe = { woerter: Entwurf[]; nomen: Entwurf; eintrag: NomenEintrag; genus: Genus; numerus: Numerus };
type TeilEntwurf = {
  karten: KartenEntwurf[];
  finit: Entwurf;
  einleitung?: Entwurf | undefined;
  bezug?: Entwurf | undefined;
  art: "haupt" | "neben";
  gruppen: Record<string, Nomengruppe>;
};

/** Fehler im Bauplan oder in den Daten: der Test findet ihn. */
const fehler = (plan: string, was: string) => new Error(`Satzbaukasten (${plan}): ${was}`);

class Bauer {
  absurd = false;
  /** Nomen, die im Satz schon vorkommen: kein Nomen zweimal. */
  benutzt: string[] = [];
  readonly lex: Lexikon;
  readonly z: Zufall;
  readonly plan: Bauplan;
  constructor(lex: Lexikon, z: Zufall, plan: Bauplan) {
    this.lex = lex;
    this.z = z;
    this.plan = plan;
  }

  nomen(
    gruppen: string[] | undefined,
    opt: { plural?: boolean; ohne?: string[] | undefined; genera?: string[] } = {},
  ): NomenEintrag {
    const kandidaten = this.lex.nomen.filter(
      (n) =>
        (!gruppen || gruppen.includes(n.gruppe)) &&
        (!opt.genera || opt.genera.includes(n.genus)) &&
        (!opt.plural || n.plural !== undefined) &&
        !(opt.ohne ?? []).includes(n.id),
    );
    if (kandidaten.length === 0) throw fehler(this.plan.id, `kein Nomen für ${gruppen?.join(", ")}`);
    return this.z.wahl(kandidaten);
  }

  /** Eine Nominalgruppe: Begleiter, vielleicht ein Adjektiv, das Nomen. */
  nominalgruppe(
    g: Glied,
    kasus: Kasus,
    gruppen: string[] | undefined,
    opt: { ohne?: string[]; begleiter?: string[]; numerus?: Numerus; praep?: PraepEintrag; genera?: string[] } = {},
  ): Nomengruppe {
    const nurPlural = opt.praep?.plural === true;
    const eintrag = this.nomen(gruppen, {
      plural: nurPlural || opt.numerus === "pl",
      ohne: opt.ohne,
      ...(opt.genera ? { genera: opt.genera } : {}),
    });
    const standard: Numerus[] = opt.praep ? ["sg", "sg", "sg", "sg", "pl"] : ["sg", "sg", "pl"];
    let numerus: Numerus =
      opt.numerus ?? (nurPlural ? "pl" : (this.z.wahl((g.numerus ?? standard) as Numerus[]) as Numerus));
    if (!eintrag.plural) numerus = "sg";
    // nach Genitivpräpositionen (wegen, trotz, während) nur Singular: „während der Sommer“ läse sich wie ein Nominativ
    if (opt.praep?.fall === "gen") numerus = "sg";
    const genus = eintrag.genus as Genus;
    let begleiter = this.z.wahl(opt.begleiter ?? g.begleiter ?? ["bestimmt", "unbestimmt"]);
    if (begleiter === "ohne" && numerus === "sg") begleiter = "bestimmt";
    // Nomen ohne Plural (Regen, Lärm) stehen mit dem bestimmten Artikel
    if (!eintrag.plural && begleiter === "unbestimmt") begleiter = "bestimmt";
    // Präpositionen, die mit dem bestimmten Artikel meist verschmelzen (im, zum), bekommen einen anderen Begleiter.
    if (
      begleiter === "bestimmt" &&
      opt.praep?.verschmilzt?.includes(artikelForm("bestimmt", kasus, genus, numerus)) &&
      numerus === "sg"
    )
      begleiter = "unbestimmt";
    // Plural ohne Artikel nur im Nominativ und Akkusativ („Giraffen putzen Klaviere“), nie im Dativ oder Genitiv
    if (begleiter === "unbestimmt" && numerus === "pl" && (kasus === "gen" || kasus === "dat" || opt.praep))
      begleiter = "bestimmt";
    const woerter: Entwurf[] = [];
    let beugung: Beugung = "stark";
    if (begleiter === "bestimmt" || (begleiter === "unbestimmt" && numerus === "sg")) {
      const art = begleiter as "bestimmt" | "unbestimmt";
      woerter.push({
        text: artikelForm(art, kasus, genus, numerus),
        grund: art === "bestimmt" ? "der" : "ein",
        wortart: "artikel",
        merkmale: { artikelart: art, genus, numerus, kasus },
      });
      beugung = art === "bestimmt" ? "schwach" : "gemischt";
    } else if (begleiter === "possessiv") {
      const besitzer = this.z.wahl(["ich", "du", "wir", "ihr"]);
      woerter.push({
        text: possessiv(besitzer, kasus, gn(genus, numerus)),
        grund: POSSESSIV[besitzer] ?? "mein",
        wortart: "pronomen",
        merkmale: { pronomenart: "possessiv", begleiter: true, besitzer, genus, numerus, kasus },
      });
      beugung = numerus === "pl" ? "schwach" : "gemischt";
    } else if (begleiter === "demonstrativ") {
      woerter.push({
        text: `dies${DIES[kasus][gn(genus, numerus)]}`,
        grund: "dieser",
        wortart: "pronomen",
        merkmale: { pronomenart: "demonstrativ", begleiter: true, genus, numerus, kasus },
      });
      beugung = "schwach";
    }
    if (g.adjektiv && this.z.zahl() < g.adjektiv) {
      const adj = this.lex.adjektive.filter((a) => a.attributiv !== false && a.gruppen.includes(eintrag.gruppe));
      if (adj.length > 0) {
        const a = this.z.wahl(adj);
        woerter.push({
          text: adjektivForm(a, beugung, kasus, genus, numerus),
          grund: a.grund,
          wortart: "adjektiv",
          lex: a.id,
          merkmale: { stufe: "positiv", beugung, genus, numerus, kasus },
        });
      }
    }
    const nomen: Entwurf = {
      text: haupt(nomenForm(eintrag, kasus, numerus)),
      grund: eintrag.grund,
      wortart: "nomen",
      lex: eintrag.id,
      merkmale: { genus, numerus, kasus },
    };
    for (const w of woerter) if (w.wortart === "pronomen") w.bezug = nomen;
    woerter.push(nomen);
    // Genitivattribut nur an einem Nomen im Singular („die Kiste des Bruders“, nicht „Elefanten des Pferdes“)
    if (g.genitiv && numerus === "sg" && this.z.zahl() < g.genitiv) {
      const attr = this.nominalgruppe({ rolle: "attribut", form: [] }, "gen", ["person", "tier"], {
        ohne: [...(opt.ohne ?? []), ...this.benutzt, eintrag.id],
        begleiter: ["bestimmt"],
        numerus: "sg",
        // nur „des …“: ein Genitiv mit „der“ ließe sich als Dativobjekt lesen („baut ein Bett der Maus“)
        genera: ["m", "n"],
      });
      woerter.push(...attr.woerter);
      // auch das Nomen des Attributs kommt im Satz kein zweites Mal vor
      this.benutzt.push(attr.eintrag.id);
    }
    return { woerter, nomen, eintrag, genus, numerus };
  }

  verbWaehlen(
    objekte: Kasus[],
    vorgabe: Bauplan["verb"],
    subjektGruppe?: string,
    objektGruppen: Partial<Record<Kasus, string>> = {},
    hatOrt = false,
  ): VerbEintrag {
    const passend = this.lex.verben.filter((v) => {
      if (vorgabe?.ids && !vorgabe.ids.includes(v.id)) return false;
      if ((vorgabe?.satz ?? undefined) !== (v.satz ?? undefined)) return false;
      if (vorgabe?.lage && v.lage !== vorgabe.lage) return false;
      const pflicht = v.valenz.filter((x) => !x.endsWith("?") && x !== "ort");
      const alle = v.valenz.map((x) => x.replace("?", ""));
      if (v.valenz.includes("ort") && !hatOrt) return false;
      if (!pflicht.every((x) => objekte.includes(x as Kasus))) return false;
      if (!objekte.every((x) => alle.includes(x))) return false;
      if (subjektGruppe && !v.subjekt.includes(subjektGruppe)) return false;
      if (objektGruppen.akk && !(v.akk ?? []).includes(objektGruppen.akk)) return false;
      if (objektGruppen.dat && !(v.dat ?? []).includes(objektGruppen.dat)) return false;
      return true;
    });
    if (passend.length === 0) {
      // Ausweg: Sachgruppen lockern (der Satz wird dann absurd, bleibt aber grammatisch richtig)
      if (Object.keys(objektGruppen).length > 0) return this.verbWaehlen(objekte, vorgabe, subjektGruppe, {}, hatOrt);
      if (subjektGruppe) {
        this.absurd = true;
        return this.verbWaehlen(objekte, vorgabe, undefined, {}, hatOrt);
      }
      throw fehler(this.plan.id, `kein Verb für ${objekte.join(", ")}`);
    }
    return this.z.wahl(passend);
  }
}

/** Baut einen Teilsatz nach einem Bauplan. */
function baueTeil(
  b: Bauer,
  plan: Bauplan,
  art: "haupt" | "neben",
  vorher?: TeilEntwurf,
  relativBezug?: Nomengruppe,
): TeilEntwurf {
  const z = b.z;
  const glieder = plan.glieder.filter((g) => g.vielleicht === undefined || z.zahl() < g.vielleicht);
  const subjektGlied = glieder.find((g) => g.rolle === "subjekt");
  const praedikatGlied = glieder.find((g) => g.rolle === "praedikat");
  const infinitiv = !!praedikatGlied?.infinitiv && z.zahl() < praedikatGlied.infinitiv;
  const objektGlieder = infinitiv ? [] : glieder.filter((g) => g.rolle === "objekt");
  const objektFaelle = objektGlieder.map((g) => g.fall as Kasus);
  const gruppen: Record<string, Nomengruppe> = {};

  // Subjekt: Form zuerst, dann das Verb, dann das Nomen, das zum Verb passt (oder absichtlich nicht).
  const subjektForm = subjektGlied ? z.wahl(subjektGlied.form) : "nominalgruppe";
  let person: Person = 3;
  let numerus: Numerus = "sg";
  let subjektGenus: Genus = "m";
  let bezugGruppe: Nomengruppe | undefined;
  let subjektArt = subjektGlied?.pronomen ?? "personal";
  if (subjektGlied?.bezug && vorher) bezugGruppe = vorher.gruppen[subjektGlied.bezug];
  if (subjektArt === "relativ") bezugGruppe = relativBezug;
  if (subjektForm === "pronomen") {
    if (bezugGruppe) {
      numerus = bezugGruppe.numerus;
      subjektGenus = bezugGruppe.genus;
    } else {
      person = z.wahl((subjektGlied?.person ?? [1, 2, 3]) as Person[]);
      numerus = z.wahl(["sg", "pl"] as Numerus[]);
      subjektGenus = z.wahl(["m", "f", "n"] as Genus[]);
      subjektArt = "personal";
    }
  }
  // Absurd zur Auflockerung: ein Subjekt, das zum Verb nicht passt (nie bei Pronomen mit Bezug).
  const absurd = !relativBezug && !subjektGlied?.bezug && z.zahl() < (b.plan.absurd ?? 0.15);
  let verb: VerbEintrag;
  const hatOrt = glieder.some((g) => g.rolle === "adverbiale" && (g.praep ?? []).includes("wechsel"));
  const gehen = b.lex.verben.find((v) => v.id === "gehen");
  if (infinitiv && gehen) {
    verb = gehen;
  } else {
    const subjektGruppeFest =
      subjektForm === "pronomen" ? (bezugGruppe ? bezugGruppe.eintrag.gruppe : "person") : undefined;
    // Objekte, die als Pronomen für ein Nomen stehen, legen ihre Sachgruppe fest.
    const objektGruppen: Partial<Record<Kasus, string>> = {};
    for (const g of objektGlieder) {
      const bezug = g.pronomen === "relativ" ? relativBezug : g.bezug && vorher ? vorher.gruppen[g.bezug] : undefined;
      if (bezug && g.form.includes("pronomen")) objektGruppen[g.fall as Kasus] = bezug.eintrag.gruppe;
    }
    verb = b.verbWaehlen(objektFaelle, plan.verb, absurd ? undefined : subjektGruppeFest, objektGruppen, hatOrt);
  }
  let subjekt: KartenEntwurf | undefined;
  if (subjektGlied) {
    if (subjektForm === "pronomen") {
      const text =
        subjektArt === "relativ" || subjektArt === "demonstrativ"
          ? RELATIV.nom[gn(subjektGenus, numerus)]
          : personal(person, numerus, subjektGenus, "nom");
      const pron: Entwurf = {
        text,
        grund: text,
        wortart: "pronomen",
        merkmale: {
          pronomenart: subjektArt as Pronomenart,
          begleiter: false,
          kasus: "nom",
          numerus,
          ...(person === 3 ? { genus: subjektGenus } : {}),
          ...(subjektArt === "personal" ? { person } : {}),
        },
        bezug: bezugGruppe?.nomen,
      };
      subjekt = { rolle: "subjekt", form: "pronomen", pflicht: true, woerter: [pron], fall: "nom" };
    } else {
      const erlaubt = subjektGlied.gruppe ?? undefined;
      const gruppenWahl = absurd
        ? ["ding", "essen", "moebel", "pflanze", "papier", "tier"].filter(
            (x) => !verb.subjekt.includes(x) && (!erlaubt || erlaubt.includes(x)),
          )
        : verb.subjekt.filter((x) => !erlaubt || erlaubt.includes(x));
      const wahl = gruppenWahl.length > 0 ? gruppenWahl : verb.subjekt;
      const ng = b.nominalgruppe(subjektGlied, "nom", wahl, { ohne: b.benutzt });
      numerus = ng.numerus;
      gruppen["subjekt"] = ng;
      subjekt = { rolle: "subjekt", form: "nominalgruppe", pflicht: true, woerter: ng.woerter, fall: "nom" };
    }
  }
  if (gruppen["subjekt"] && !verb.subjekt.includes(gruppen["subjekt"].eintrag.gruppe)) b.absurd = true;

  // Prädikat
  const finitText = praesens(verb, person, numerus);
  const finit: Entwurf = {
    text: haupt(finitText),
    grund: verb.inf,
    wortart: "verb",
    lex: verb.id,
    merkmale: { person, numerus, zeitform: "praesens", modus: "indikativ", finit: true },
  };
  const praedikat: KartenEntwurf = { rolle: "praedikat", form: "verb", pflicht: true, woerter: [finit] };
  let infinitivKarte: KartenEntwurf | undefined;
  if (infinitiv) {
    const ohneObjekt = b.lex.verben.filter((v) => v.valenz.length === 0 && !v.lage && !v.satz);
    const passend = ohneObjekt.filter((v) => v.subjekt.includes(gruppen["subjekt"]?.eintrag.gruppe ?? "person"));
    if (passend.length === 0) b.absurd = true;
    const inf = passend.length > 0 ? passend : ohneObjekt;
    {
      const v = z.wahl(inf);
      infinitivKarte = {
        rolle: "praedikat",
        form: "verb",
        pflicht: true,
        woerter: [{ text: v.inf, grund: v.inf, wortart: "verb", lex: v.id, merkmale: { finit: false } }],
      };
    }
  }

  // Die übrigen Glieder in der Reihenfolge des Bauplans
  const karten: KartenEntwurf[] = [];
  const benutzt = b.benutzt;
  if (gruppen["subjekt"]) benutzt.push(gruppen["subjekt"].eintrag.id);
  for (const g of glieder) {
    const form = g.form.length > 0 ? z.wahl(g.form) : "nominalgruppe";
    if (g.rolle === "subjekt") {
      if (subjekt) karten.push(subjekt);
    } else if (g.rolle === "praedikat") karten.push(praedikat);
    else if (g.rolle === "objekt") {
      if (infinitiv) continue;
      const kasus = g.fall as Kasus;
      const pflicht = verb.valenz.includes(kasus);
      if (form === "pronomen" && g.pronomen === "relativ" && relativBezug) {
        const w: Entwurf = {
          text: RELATIV[kasus][gn(relativBezug.genus, relativBezug.numerus)],
          grund: "der",
          wortart: "pronomen",
          merkmale: {
            pronomenart: "relativ",
            begleiter: false,
            kasus,
            genus: relativBezug.genus,
            numerus: relativBezug.numerus,
          },
          bezug: relativBezug.nomen,
        };
        karten.push({ rolle: "objekt", form: "pronomen", pflicht, woerter: [w], fall: kasus });
        continue;
      }
      const bezug = g.bezug && vorher ? vorher.gruppen[g.bezug] : undefined;
      if (form === "pronomen" && bezug) {
        const art = g.pronomen ?? "personal";
        const text =
          art === "demonstrativ"
            ? RELATIV[kasus][gn(bezug.genus, bezug.numerus)]
            : personal(3, bezug.numerus, bezug.genus, kasus);
        const w: Entwurf = {
          text,
          grund: art === "demonstrativ" ? "der" : personal(3, bezug.numerus, bezug.genus, "nom"),
          wortart: "pronomen",
          merkmale: {
            pronomenart: art as Pronomenart,
            begleiter: false,
            kasus,
            numerus: bezug.numerus,
            genus: bezug.genus,
            ...(art === "personal" ? { person: 3 as Person } : {}),
          },
          bezug: bezug.nomen,
        };
        karten.push({ rolle: "objekt", form: "pronomen", pflicht, woerter: [w], fall: kasus });
        continue;
      }
      const gruppenVerb = (kasus === "dat" ? verb.dat : verb.akk) ?? ["ding"];
      const schnitt = gruppenVerb.filter((x) => !g.gruppe || g.gruppe.includes(x));
      const ng = b.nominalgruppe(g, kasus, schnitt.length > 0 ? schnitt : gruppenVerb, { ohne: benutzt });
      benutzt.push(ng.eintrag.id);
      gruppen[`objekt.${kasus}`] = ng;
      gruppen["objekt"] = ng;
      karten.push({ rolle: "objekt", form: "nominalgruppe", pflicht, woerter: ng.woerter, fall: kasus });
    } else if (g.rolle === "adverbiale") {
      if (form === "adverb") {
        const adv = b.lex.adverbien.filter((a) => !g.adverbart || g.adverbart.includes(a.art));
        const a = z.wahl(adv);
        karten.push({
          rolle: "adverbiale",
          form: "adverb",
          pflicht: false,
          woerter: [{ text: a.wort, grund: a.wort, wortart: "adverb", lex: a.id, merkmale: { adverbart: a.art } }],
        });
      } else {
        // Präpositionalgruppe
        let fall = z.wahl(g.praep ?? ["dat"]);
        let lage: "wo" | "wohin" | undefined;
        if (fall === "wechsel") {
          lage = verb.lage === "wohin" ? "wohin" : "wo";
        }
        const praep = z.wahl(b.lex.praepositionen.filter((p) => p.fall === fall));
        if (fall === "wechsel") fall = lage === "wohin" ? "akk" : "dat";
        const kasus = fall as Kasus;
        const ng = b.nominalgruppe(g, kasus, praep.gruppen, {
          ohne: benutzt,
          praep,
          begleiter: g.begleiter ?? ["bestimmt", "unbestimmt"],
        });
        benutzt.push(ng.eintrag.id);
        const p: Entwurf = {
          text: praep.wort,
          grund: praep.wort,
          wortart: "praeposition",
          lex: praep.id,
          merkmale: { regiert: kasus, ...(lage ? { lage } : {}) },
        };
        karten.push({
          rolle: "adverbiale",
          form: "praepositionalgruppe",
          pflicht: !!lage && verb.lage !== undefined,
          woerter: [p, ...ng.woerter],
          fall: kasus,
        });
      }
    } else if (g.rolle === "praedikativ") {
      const gruppe = gruppen["subjekt"]?.eintrag.gruppe ?? "person";
      const stufe = z.wahl((g.stufe ?? ["positiv"]) as Stufe[]);
      const adj = b.lex.adjektive.filter((a) => a.gruppen.includes(gruppe) && (stufe === "positiv" || a.id !== "viel"));
      const a = z.wahl(adj.length > 0 ? adj : b.lex.adjektive.filter((x) => x.id !== "viel"));
      const form = stufe === "positiv" ? a.grund : stufe === "komparativ" ? a.komp : a.sup;
      const teile = haupt(form).split(" ");
      const woerter: Entwurf[] = [];
      if (teile.length === 2) {
        // „am gelbsten“: „am“ bleibt ohne Fach, die Karte ist das Adjektiv
        woerter.push({
          text: teile[0] ?? "am",
          grund: "am",
          wortart: "praeposition",
          merkmale: {},
        });
        (woerter[0] as Entwurf & { teilVon?: boolean }).teilVon = true;
      }
      woerter.push({
        text: teile[teile.length - 1] ?? form,
        grund: a.grund,
        wortart: "adjektiv",
        lex: a.id,
        merkmale: { stufe },
      });
      if (stufe === "komparativ" && g.vergleich && z.zahl() < g.vergleich && gruppen["subjekt"]) {
        const ng = b.nominalgruppe({ rolle: "objekt", form: [] }, "nom", [gruppe], {
          ohne: benutzt,
          begleiter: ["bestimmt"],
        });
        benutzt.push(ng.eintrag.id);
        woerter.push({ text: "als", grund: "als", wortart: "konjunktion", merkmale: {} });
        (woerter[woerter.length - 1] as Entwurf & { teilVon?: boolean }).teilVon = true;
        woerter.push(...ng.woerter);
      }
      karten.push({ rolle: "praedikativ", form: "adjektiv", pflicht: true, woerter });
    } else if (g.rolle === "konjunktion") {
      // wird beim Verbinden gesetzt
    }
  }
  if (infinitivKarte) karten.push(infinitivKarte);
  // Verbzweitstellung: Das finite Verb steht hinter dem ersten Glied, egal welche Glieder vorkommen.
  if (plan.verbstellung === "zweit") {
    const i = karten.indexOf(praedikat);
    if (i >= 0) {
      karten.splice(i, 1);
      karten.splice(Math.min(1, karten.length), 0, praedikat);
    }
  }
  return { karten, finit, art, gruppen, bezug: relativBezug?.nomen };
}

/** Stellt den Teilsatz auf Verbletzt um: das finite Verb ans Ende, hinter ein Verb im Infinitiv. */
function verbAnsEnde(t: TeilEntwurf): void {
  const i = t.karten.findIndex((k) => k.woerter.includes(t.finit));
  if (i < 0) return;
  const [k] = t.karten.splice(i, 1);
  if (k) t.karten.push(k);
}

/**
 * Mehrdeutig: zwei Pronomen mit gleicher Form stehen für verschiedene Nomen („Sie stellt sie.“), oder ein
 * Demonstrativpronomen könnte für zwei Nomen gleicher Form stehen.
 */
function mehrdeutig(satz: Satz): boolean {
  const pronomen = satz.woerter.filter(
    (w) => w.wortart === "pronomen" && w.bezug !== undefined && !w.merkmale.begleiter,
  );
  for (const a of pronomen)
    for (const b of pronomen)
      if (a !== b && a.bezug !== b.bezug && a.text.toLowerCase() === b.text.toLowerCase()) return true;
  for (const p of pronomen) {
    const ziel = satz.woerter[p.bezug ?? -1];
    const gleich = satz.woerter.filter(
      (w) =>
        w.wortart === "nomen" &&
        w.i < p.i &&
        w !== ziel &&
        w.merkmale.numerus === ziel?.merkmale.numerus &&
        (w.merkmale.numerus === "pl" || w.merkmale.genus === ziel?.merkmale.genus),
    );
    if (gleich.length > 0 && p.merkmale.pronomenart !== "relativ") return true;
  }
  return false;
}

/** Baut einen Satz nach dem Bauplan. `plaene` braucht es für Baupläne mit Teilen (verbunden, relativ). */
export function baue(plan: Bauplan, seed: number, lex: Lexikon, plaene: Bauplan[] = []): Satz {
  for (let versuch = 0; versuch < 20; versuch++) {
    const satz = baueEinmal(plan, seed, versuch, lex, plaene);
    if (!mehrdeutig(satz)) return satz;
  }
  throw fehler(plan.id, `kein eindeutiger Satz für Seed ${seed}`);
}

function baueEinmal(plan: Bauplan, seed: number, versuch: number, lex: Lexikon, plaene: Bauplan[]): Satz {
  const z = zufall(seed * 7919 + 17 + versuch * 104729);
  const b = new Bauer(lex, z, plan);
  const finde = (id: string) => {
    const p = plaene.find((x) => x.id === id);
    if (!p) throw fehler(plan.id, `Teil ${id} fehlt`);
    return p;
  };
  const teile: TeilEntwurf[] = [];
  const trenner: { muss: string; darf: string[] }[] = [];
  if (plan.verbunden) {
    const v = plan.verbunden;
    const a = baueTeil(b, finde(v.teile[0] ?? ""), "haupt");
    if (v.art === "punkt") {
      const c = baueTeil(b, finde(v.teile[1] ?? ""), "haupt", a);
      teile.push(a, c);
      trenner.push({ muss: ".", darf: [] });
    } else {
      const verbA = lex.verben.find((x) => x.id === a.finit.lex);
      const kandidaten = lex.konjunktionen.filter(
        (k) =>
          k.art === v.art &&
          !k.meiden &&
          (!v.bedeutung || v.bedeutung.includes(k.bedeutung)) &&
          (k.braucht ?? undefined) === (verbA?.satz && verbA.satz !== "kopula" ? verbA.satz : undefined),
      );
      if (kandidaten.length === 0) throw fehler(plan.id, "keine Konjunktion");
      const k = z.wahl(kandidaten);
      const c = baueTeil(b, finde(v.teile[1] ?? ""), v.art === "unterordnend" ? "neben" : "haupt");
      const konj: Entwurf = {
        text: k.wort,
        grund: k.wort,
        wortart: "konjunktion",
        lex: k.id,
        merkmale: { konjart: k.art as "nebenordnend" | "unterordnend", bedeutung: k.bedeutung },
      };
      c.karten.unshift({ rolle: "konjunktion", form: "konjunktion", pflicht: true, woerter: [konj] });
      c.einleitung = konj;
      if (v.art === "unterordnend") verbAnsEnde(c);
      teile.push(a, c);
      trenner.push(
        v.art === "unterordnend" || k.wort === "aber" || k.wort === "denn"
          ? { muss: ",", darf: [] }
          : { muss: "", darf: [","] },
      );
    }
  } else {
    const a = baueTeil(b, plan, "haupt");
    teile.push(a);
    if (plan.relativ) {
      const an = a.gruppen[plan.relativ.an];
      if (!an) throw fehler(plan.id, `keine Karte ${plan.relativ.an} für den Relativsatz`);
      const letzte = a.karten[a.karten.length - 1];
      if (!letzte || !letzte.woerter.includes(an.nomen)) throw fehler(plan.id, "Relativsatz nicht am Ende");
      const r = baueTeil(b, finde(plan.relativ.teil), "neben", undefined, an);
      const erstes = r.karten.findIndex((k) => k.woerter.some((w) => w.merkmale.pronomenart === "relativ"));
      if (erstes > 0) {
        const [k] = r.karten.splice(erstes, 1);
        if (k) r.karten.unshift(k);
      }
      r.einleitung = r.karten[0]?.woerter[0];
      verbAnsEnde(r);
      teile.push(r);
      trenner.push({ muss: ",", darf: [] });
    }
  }

  // Zusammensetzen: Wörter durchnummerieren, Karten und Teilsätze anlegen, Lücken setzen.
  const woerter: Wort[] = [];
  const karten: Karte[] = [];
  const teilsaetze: Teilsatz[] = [];
  const luecken: Luecke[] = [];
  const index = new Map<Entwurf, number>();
  const bezuege: [Wort, Entwurf][] = [];
  let satzAnfang = true;
  teile.forEach((t, ti) => {
    const kartenIndizes: number[] = [];
    for (const k of t.karten) {
      const ki = karten.length;
      const ws: number[] = [];
      for (const e of k.woerter) {
        const w: Wort = {
          i: woerter.length,
          text: satzAnfang ? gross(e.text) : e.text,
          grund: e.grund,
          wortart: e.wortart,
          merkmale: e.merkmale,
          karte: ki,
        };
        if (e.lex) w.lex = e.lex;
        if ((e as Entwurf & { teilVon?: boolean }).teilVon) w.extra = { ohneFach: true };
        if (e.bezug) bezuege.push([w, e.bezug]);
        satzAnfang = false;
        index.set(e, w.i);
        woerter.push(w);
        ws.push(w.i);
      }
      karten.push({
        rolle: k.rolle,
        form: k.form,
        pflicht: k.pflicht,
        woerter: ws,
        teilsatz: ti,
        ...(k.fall ? { fall: k.fall } : {}),
      });
      kartenIndizes.push(ki);
      luecken.push({ nach: ws[ws.length - 1] ?? 0, muss: "", darf: [] });
    }
    const ts: Teilsatz = { art: t.art, karten: kartenIndizes, finit: index.get(t.finit) ?? 0 };
    const einleitung = t.einleitung ? index.get(t.einleitung) : undefined;
    if (einleitung !== undefined) ts.einleitung = einleitung;
    const bezug = t.bezug ? index.get(t.bezug) : undefined;
    if (bezug !== undefined) ts.bezug = bezug;
    teilsaetze.push(ts);
    const letzte = luecken[luecken.length - 1];
    if (letzte) {
      const tr = trenner[ti];
      if (tr) {
        letzte.muss = tr.muss;
        letzte.darf = tr.darf;
        if (tr.muss === ".") satzAnfang = true;
      } else letzte.muss = ".";
    }
  });
  for (const [w, e] of bezuege) {
    const i = index.get(e);
    if (i !== undefined) w.bezug = i;
  }
  const nachLuecke = new Map(luecken.map((l) => [l.nach, l.muss]));
  const text = woerter
    .map((w) => w.text + (nachLuecke.get(w.i) ?? ""))
    .join(" ")
    .trim();
  return { bauplan: plan.id, seed, absurd: b.absurd, text, woerter, karten, teilsaetze, luecken };
}

// ---------- Ablenker ----------
export type Falsch = { wort: number; text: string; merkmal: string; wert: string };

/** Der Text einer Nominalgruppe (Karte) in einem anderen Fall, mit Begleiter und Adjektiv richtig gebeugt. */
export function gruppeInFall(satz: Satz, karte: number, kasus: Kasus, lex: Lexikon, numerusNeu?: Numerus): string {
  const k = satz.karten[karte];
  if (!k) return "";
  const ws = k.woerter.map((i) => satz.woerter[i]).filter((w): w is Wort => !!w);
  const nomen = ws.find((w) => w.wortart === "nomen");
  const n = lex.nomen.find((x) => x.id === nomen?.lex);
  if (!nomen || !n) return ws.map((w) => w.text).join(" ");
  const genus = n.genus as Genus;
  const numerus = numerusNeu ?? nomen.merkmale.numerus ?? "sg";
  const g = gn(genus, numerus);
  let beugung: Beugung = "stark";
  const teile: string[] = [];
  for (const w of ws) {
    const erstes = teile.length === 0 && w.i === satz.woerter[0]?.i;
    let t = w.text;
    if (w.wortart === "artikel") {
      if (w.merkmale.artikelart === "unbestimmt" && numerus === "pl") continue;
      t = artikelForm(w.merkmale.artikelart ?? "bestimmt", kasus, genus, numerus);
      beugung = w.merkmale.artikelart === "bestimmt" ? "schwach" : "gemischt";
    } else if (w.wortart === "pronomen" && w.merkmale.pronomenart === "possessiv") {
      t = possessiv(w.merkmale.besitzer ?? "ich", kasus, g);
      beugung = numerus === "pl" ? "schwach" : "gemischt";
    } else if (w.wortart === "pronomen" && w.merkmale.pronomenart === "demonstrativ") {
      t = `dies${DIES[kasus][g]}`;
      beugung = "schwach";
    } else if (w.wortart === "adjektiv") {
      const a = lex.adjektive.find((x) => x.id === w.lex);
      if (a) t = adjektivForm(a, beugung, kasus, genus, numerus);
    } else if (w.wortart === "nomen") t = haupt(nomenForm(n, kasus, numerus));
    else if (w.wortart === "praeposition") continue;
    teile.push(erstes ? gross(t) : t);
    // nur die Gruppe bis zum Nomen: ein Genitivattribut danach behält seinen Fall
    if (w === nomen) break;
  }
  return teile.join(" ");
}

/**
 * Plausible falsche Formen für ein Merkmal, für jedes Wort, an dem das Merkmal etwas entscheidet. Nie eine
 * erlaubte Form.
 */
export function falsch(satz: Satz, merkmal: string, seed: number, lex: Lexikon): Falsch[] {
  const z = zufall(seed * 31 + 5);
  const r: Falsch[] = [];
  for (const w of satz.woerter) {
    if (merkmal === "kasus" && w.wortart === "nomen" && w.merkmale.kasus) {
      const k = satz.karten[w.karte];
      if (!k || (k.form !== "nominalgruppe" && k.form !== "praepositionalgruppe")) continue;
      const richtig = gruppeInFall(satz, w.karte, w.merkmale.kasus, lex);
      for (const kasus of KASUS) {
        if (kasus === w.merkmale.kasus) continue;
        const t = gruppeInFall(satz, w.karte, kasus, lex);
        if (t !== richtig) r.push({ wort: w.i, text: t, merkmal, wert: kasus });
      }
    } else if (merkmal === "person" && w.wortart === "verb" && w.merkmale.finit) {
      const v = lex.verben.find((x) => x.id === w.lex);
      if (!v) continue;
      const richtig = varianten(praesens(v, w.merkmale.person ?? 3, w.merkmale.numerus ?? "sg"));
      const gesehen = new Set<string>();
      for (const [p, n] of PERSONEN) {
        const t = haupt(praesens(v, p, n));
        if (!richtig.includes(t) && !gesehen.has(t)) {
          gesehen.add(t);
          r.push({ wort: w.i, text: t, merkmal, wert: `${p}.${n}` });
        }
      }
    } else if (merkmal === "vokalwechsel" && w.wortart === "verb" && w.merkmale.finit) {
      const v = lex.verben.find((x) => x.id === w.lex);
      if (!v || (!v.du && !v.er)) continue;
      const p = w.merkmale.person ?? 3;
      const n = w.merkmale.numerus ?? "sg";
      if (n !== "sg" || p === 1) continue;
      const ohne = praesens({ id: v.id, inf: v.inf, valenz: v.valenz, subjekt: v.subjekt }, p, n);
      if (!varianten(praesens(v, p, n)).includes(haupt(ohne)))
        r.push({ wort: w.i, text: haupt(ohne), merkmal, wert: "ohne Vokalwechsel" });
    } else if ((merkmal === "numerus" || merkmal === "plural") && w.wortart === "nomen") {
      const n = lex.nomen.find((x) => x.id === w.lex);
      if (!n?.plural) continue;
      const richtig = n.plural;
      const ohneUmlaut = richtig.replace("ä", "a").replace("ö", "o").replace("ü", "u").replace("äu", "au");
      const endetE = n.grund.endsWith("e");
      const kandidaten = new Set([
        ohneUmlaut, // Baume, Stuhle: Umlaut vergessen
        `${n.grund}s`, // Bananes, Klaviers
        endetE ? `${n.grund}n` : `${n.grund}e`,
        endetE ? `${n.grund.slice(0, -1)}en` : `${n.grund}en`,
        n.grund,
      ]);
      for (const t of kandidaten)
        if (t !== richtig && !(merkmal === "numerus" && t === n.grund))
          r.push({ wort: w.i, text: t, merkmal, wert: "pl" });
    } else if (merkmal === "genus" && w.wortart === "nomen") {
      const g = w.merkmale.genus;
      for (const a of ["der", "die", "das"])
        if (a !== BESTIMMT.nom[g ?? "m"]) r.push({ wort: w.i, text: a, merkmal, wert: a });
    } else if (merkmal === "stufe" && (w.wortart === "adjektiv" || w.wortart === "adverb")) {
      const a = lex.adjektive.find((x) => x.id === w.lex);
      if (!a) continue;
      const regel = `${a.grund}er`;
      const regelSup = `am ${a.grund}${/(d|t|s|ß|x|z|sch)$/.test(a.grund) ? "esten" : "sten"}`;
      const kandidaten = [
        [regel, "komparativ"],
        [`${a.komp}er`, "komparativ"],
        [regelSup, "superlativ"],
        [`am ${haupt(a.komp)}sten`, "superlativ"],
      ];
      for (const [t, wert] of kandidaten)
        if (t && wert && !varianten(a.komp).includes(t) && !varianten(a.sup).includes(t))
          r.push({ wort: w.i, text: t, merkmal, wert });
    }
  }
  // Reihenfolge mischen, damit Ablenker nicht immer gleich stehen
  for (let i = r.length - 1; i > 0; i--) {
    const j = z.ganz(i + 1);
    const t = r[i] as Falsch;
    r[i] = r[j] as Falsch;
    r[j] = t;
  }
  return r;
}
