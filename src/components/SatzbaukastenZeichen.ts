// K-15 Satzbaukasten, Erweiterung von E04 (lernapps/deutsch-satzzeichen, src/components/SatzbaukastenZeichen.ts):
// Sätze mit Lücken für Satzzeichen. Das Modul baut auf den Ergebnissen von `baue` (Satzbaukasten.ts, Kern
// unverändert) und kennt deshalb die Lösung jeder Lücke: Zeichen muss, darf, keins.
//
// Ein `ZSatz` ist eine Kartenfolge. Nach jeder Karte liegt eine Lücke (`nach` = Index der Karte); bei wörtlicher Rede
// liegt eine Lücke vor der ersten Karte (`nach` = -1). Der Bauplan nennt die Art im Feld `extra.zeichen`.
import { inSatzart, type Satzart } from "./SatzbaukastenSatzarten.ts";
import {
  adjektivForm,
  artikelForm,
  baue,
  type AdjektivEintrag,
  type Bauplan,
  type Genus,
  type Lexikon,
  type NomenEintrag,
  nomenForm,
  type Satz,
  zufall,
} from "./Satzbaukasten.ts";
import { einschubSatz, type EinschubVorrat } from "./SatzbaukastenEinschub.ts";

/** Was ein Bauplan im Feld `extra.zeichen` festlegt. */
export interface ZeichenPlan {
  /** reihe (Aufzählung), sondern (Gegensatz), paare (Satzreihe und Satzgefüge aus satzpaare.yaml), ende, text, rede. */
  art: string;
  /** Zahl der gleichrangigen Glieder (von, bis). */
  anzahl?: number[];
  /** Form der Glieder: plural (ohne Artikel), ein (unbestimmter Artikel), adj (mit Adjektiv), bestimmt. */
  stil?: string[];
  /** Verbindung des letzten Gliedes: und, oder, keine. */
  konj?: string[];
  /** rede: Stellung des Begleitsatzes (vorn, hinten, mitte). */
  stellung?: string[];
  /** reihe: wo die Aufzählung steht (objekt, subjekt). */
  orte?: string[];
  /** paare: die Formen (ohne, und, oder, aber, denn, einsubjekt, weil, wenn, obwohl, dass, ob); sondern: sondern, aber, doch, jedoch. */
  formen?: string[];
  /** paare, dass und ob: die Verben des Hauptsatzes. */
  verben?: string[];
  /** rede und paare: Der Satz stand vorher an anderer Stelle; das Kind setzt die Zeichen neu. */
  umbau?: boolean;
  /** ende, text, rede: die Satzarten, aus denen gewählt wird (aussage, entscheidungsfrage, ergaenzungsfrage, aufforderung). */
  satzart?: string[];
}

/** Ein Redeverb (src/data/redeverben.yaml): er = dritte Person Singular im Präsens, art = Satzarten der Rede, zu denen es passt. */
export interface Redeverb {
  id: string;
  er: string;
  art: string[];
}

export interface ZKarte {
  text: string;
  pfosten: boolean;
  /** subjekt, pfosten, glied (Teil einer Reihe), konjunktion, rest. */
  rolle: string;
}

/** Eine Lücke: das Zeichen, das stehen muss (leer: keins), und die Zeichenfolgen, die auch richtig sind. */
export interface ZLuecke {
  /** Index der Karte, nach der die Lücke liegt (-1: vor der ersten Karte). */
  nach: number;
  muss: string;
  darf: string[];
  /** Art der Lücke: Schlüssel der Meldung (glied, reihe, vorkonj, nachkonj, sondern, ende). */
  art: string;
  /** Text der Karte davor und danach, für die Meldung. */
  a: string;
  b: string;
}

export interface ZSatz {
  plan: string;
  karten: ZKarte[];
  luecken: ZLuecke[];
  absurd: boolean;
  /** Umbau: derselbe Satz, wie er vorher stand, mit allen Zeichen. */
  vorher?: string;
}

/** Ein Thema aus src/data/satzpaare.yaml. */
export interface Satzpaar {
  id: string;
  absurd?: boolean;
  v: string;
  rest: string;
  neben: { s: string; rest?: string; v: string };
  trotz: { v: string; rest: string };
  zweit: { s: string; v: string; rest: string };
  auch: { v: string; rest: string };
}
/** Ein Gegensatz aus src/data/gegensaetze.yaml. */
export interface Gegensatz {
  id: string;
  s: string;
  v: string;
  a: string;
  b: string;
}
export interface Vorrat extends EinschubVorrat {
  redeverben?: Redeverb[] | undefined;
  satzpaare?: Satzpaar[] | undefined;
  gegensaetze?: Gegensatz[] | undefined;
}

const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Ist `antwort` für die Lücke richtig? */
export const luckeRichtig = (l: ZLuecke, antwort: string): boolean => antwort === l.muss || l.darf.includes(antwort);

const kartenText = (satz: Satz, karte: number) =>
  (satz.karten[karte]?.woerter ?? []).map((i) => satz.woerter[i]?.text ?? "").join(" ");

/** Baut aus den Karten und den Arten der Lücken die Lücken. */
function luecken(karten: ZKarte[], arten: { muss: string; darf?: string[]; art: string }[]): ZLuecke[] {
  return arten.map((x, i) => ({
    nach: i,
    muss: x.muss,
    darf: x.darf ?? [],
    art: x.art,
    a: karten[i]?.text ?? "",
    b: karten[i + 1]?.text ?? "",
  }));
}

interface Glied {
  text: string;
  nomen: NomenEintrag;
}

/** Eine Nominalgruppe im Akkusativ nach dem Stil. */
function gruppe(stil: string, n: NomenEintrag, lex: Lexikon, z: ReturnType<typeof zufall>): string {
  const genus = n.genus as Genus;
  const pl = stil === "plural" || (stil === "adj-plural" && !!n.plural);
  const adjektive = lex.adjektive.filter((a) => a.attributiv !== false && a.gruppen.includes(n.gruppe));
  const mitAdj = (stil === "adj" || stil === "adj-plural") && adjektive.length > 0;
  const adj: AdjektivEintrag | undefined = mitAdj ? z.wahl(adjektive) : undefined;
  if (pl) {
    const nom = nomenForm(n, "akk", "pl");
    return adj ? `${adjektivForm(adj, "stark", "akk", genus, "pl")} ${nom}` : nom;
  }
  const art = stil === "bestimmt" ? "bestimmt" : "unbestimmt";
  const a = artikelForm(art, "akk", genus, "sg");
  const nom = nomenForm(n, "akk", "sg");
  const aform = adj ? adjektivForm(adj, art === "bestimmt" ? "schwach" : "gemischt", "akk", genus, "sg") : "";
  return [a, aform, nom].filter(Boolean).join(" ");
}

/**
 * Aufzählung und Gegensatz: Subjekt, Prädikat und Objekt kommen aus `baue`; das Objekt wird durch zwei bis fünf
 * gleichrangige Glieder ersetzt (aus den Sachgruppen, die das Verb als Akkusativobjekt nimmt).
 */
function reihe(
  plan: Bauplan,
  zp: ZeichenPlan,
  seed: number,
  lex: Lexikon,
  plaene: Bauplan[],
  gegensaetze: Gegensatz[],
): ZSatz {
  if (zp.art === "sondern") {
    const w = zufall(seed * 1117 + 3);
    w.zahl();
    w.zahl();
    const form = w.wahl(zp.formen ?? ["sondern"]);
    if (form !== "sondern") {
      const g = w.wahl(gegensaetze);
      const karten: ZKarte[] = [
        { text: gross(g.s), pfosten: false, rolle: "subjekt" },
        { text: g.v, pfosten: true, rolle: "pfosten" },
        { text: g.a, pfosten: false, rolle: "glied" },
        { text: form, pfosten: false, rolle: "konjunktion" },
        { text: g.b, pfosten: false, rolle: "glied" },
      ];
      const arten = [
        { muss: "", art: "glied" },
        { muss: "", art: "glied" },
        { muss: ",", art: "sondern" },
        { muss: "", art: "nachkonj" },
        { muss: ".", darf: ["!"], art: "ende" },
      ];
      return { plan: plan.id, karten, luecken: luecken(karten, arten), absurd: false };
    }
  }
  const satz = baue(plan, seed, lex, plaene);
  const z = zufall(seed * 6151 + 29);
  const teil = satz.teilsaetze[0];
  if (!teil) throw new Error(`Bauplan ${plan.id}: kein Teilsatz`);
  const finit = satz.woerter[teil.finit];
  const verb = lex.verben.find((v) => v.id === finit?.lex);
  const subjektKarte = satz.karten.findIndex((k) => k.rolle === "subjekt");
  const pfostenKarte = finit?.karte ?? 1;
  const objektKarte = satz.karten.findIndex((k) => k.rolle === "objekt");
  if (!verb || subjektKarte < 0 || objektKarte < 0) throw new Error(`Bauplan ${plan.id}: Subjekt, Verb, Objekt fehlen`);
  const subjektNomen = satz.woerter.filter((w) => w.karte === subjektKarte && w.wortart === "nomen").map((w) => w.lex);

  const stil = z.wahl(zp.stil ?? ["plural"]);
  const [von, bis] = [zp.anzahl?.[0] ?? 2, zp.anzahl?.[1] ?? 4];
  z.zahl();
  z.zahl();
  const absurd = z.zahl() < (plan.absurd ?? 0.15);
  const wunsch = zp.art === "sondern" ? 2 : von + z.ganz(bis - von + 1);
  const gruppenDesVerbs = verb.akk ?? [];
  const braucheMehrzahl = stil === "plural" || stil === "adj-plural";
  let pool = lex.nomen.filter(
    (n) =>
      !subjektNomen.includes(n.id) &&
      (absurd ? n.gruppe !== "person" : gruppenDesVerbs.includes(n.gruppe)) &&
      (!braucheMehrzahl || !!n.plural),
  );
  // Hat das Verb nur wenige passende Nomen, sind es weniger Glieder (mindestens zwei).
  const anzahl = Math.max(2, Math.min(wunsch, pool.length));
  if (pool.length < 2) throw new Error(`Bauplan ${plan.id}: zu wenige Nomen für ${verb.id}`);
  const glieder: Glied[] = [];
  const grundGenutzt = new Set<string>();
  for (let k = 0; k < anzahl; k++) {
    const frei = pool.filter((n) => !glieder.some((g) => g.nomen.id === n.id) && !grundGenutzt.has(n.grund));
    const n = z.wahl(frei.length > 0 ? frei : pool);
    grundGenutzt.add(n.grund);
    glieder.push({ nomen: n, text: gruppe(stil, n, lex, z) });
  }

  const karten: ZKarte[] = [
    { text: kartenText(satz, subjektKarte), pfosten: false, rolle: "subjekt" },
    { text: kartenText(satz, pfostenKarte), pfosten: true, rolle: "pfosten" },
  ];
  const arten: { muss: string; darf?: string[]; art: string }[] = [
    { muss: "", art: "glied" },
    { muss: "", art: "glied" },
  ];
  // Aufzählung im Subjekt: mehrere Tiere oder Personen, das Verb in der Mehrzahl (wie der Infinitiv).
  if (zp.art === "reihe" && z.wahl(zp.orte ?? ["objekt"]) === "subjekt" && verb.inf !== "sein") {
    const wer = lex.nomen.filter(
      (n) =>
        (n.gruppe === "tier" || n.gruppe === "person") &&
        verb.subjekt.includes(n.gruppe) &&
        !satz.woerter.some((w) => w.karte === objektKarte && w.lex === n.id),
    );
    if (wer.length >= 3) {
      const gewaehlt: NomenEintrag[] = [];
      const wieViele = 2 + z.ganz(3);
      while (gewaehlt.length < Math.min(wieViele, wer.length)) {
        const n = z.wahl(wer.filter((x) => !gewaehlt.includes(x)));
        gewaehlt.push(n);
      }
      const k: ZKarte[] = [];
      const a: { muss: string; darf?: string[]; art: string }[] = [];
      gewaehlt.forEach((n, i) => {
        const letzte = i === gewaehlt.length - 1;
        const t = `${artikelForm("bestimmt", "nom", n.genus as Genus, "sg")} ${nomenForm(n, "nom", "sg")}`;
        if (letzte) {
          a[a.length - 1] = { muss: "", art: "vorkonj" };
          k.push({ text: "und", pfosten: false, rolle: "konjunktion" });
          a.push({ muss: "", art: "nachkonj" });
        }
        k.push({ text: i === 0 ? gross(t) : t, pfosten: false, rolle: "glied" });
        a.push(letzte ? { muss: "", art: "glied" } : { muss: ",", art: "reihe" });
      });
      k.push({ text: verb.inf, pfosten: true, rolle: "pfosten" });
      a.push({ muss: "", art: "glied" });
      k.push({ text: kartenText(satz, objektKarte), pfosten: false, rolle: "rest" });
      a.push({ muss: ".", darf: ["!"], art: "ende" });
      return { plan: plan.id, karten: k, luecken: luecken(k, a), absurd: satz.absurd };
    }
  }
  if (zp.art === "sondern") {
    const nicht = (t: string) =>
      /^eine[nm]? /.test(t) || t.startsWith("ein ")
        ? `k${t}`
        : glieder[0]?.nomen.plural === t
          ? `keine ${t}`
          : `nicht ${t}`;
    karten.push({ text: nicht(glieder[0]?.text ?? ""), pfosten: false, rolle: "glied" });
    arten.push({ muss: ",", art: "sondern" });
    karten.push({ text: "sondern", pfosten: false, rolle: "konjunktion" });
    arten.push({ muss: "", art: "nachkonj" });
    karten.push({ text: glieder[1]?.text ?? "", pfosten: false, rolle: "glied" });
    arten.push({ muss: ".", darf: ["!"], art: "ende" });
  } else {
    arten[1] = { muss: "", art: "glied-nachpfosten" };
    let konj = z.wahl(zp.konj ?? ["und"]);
    // Ohne Konjunktion erst ab drei Gliedern: Zwei allein wirken wie ein abgebrochener Satz.
    if (konj === "keine" && glieder.length < 3) konj = "und";
    glieder.forEach((g, i) => {
      const letzte = i === glieder.length - 1;
      if (letzte && konj !== "keine") {
        // Die Karte davor liegt vor der Konjunktion: dort steht kein Komma.
        arten[arten.length - 1] = { muss: "", art: "vorkonj" };
        karten.push({ text: konj, pfosten: false, rolle: "konjunktion" });
        arten.push({ muss: "", art: "nachkonj" });
      }
      karten.push({ text: g.text, pfosten: false, rolle: "glied" });
      arten.push(letzte ? { muss: ".", darf: ["!"], art: "ende" } : { muss: ",", art: "reihe" });
    });
  }
  return { plan: plan.id, karten, luecken: luecken(karten, arten), absurd: satz.absurd || absurd };
}

/**
 * Ein Satz aus `baue` in einer Satzart. Nicht jeder Satz geht in jede Satzart (Aufforderungen brauchen eine Befehlsform):
 * dann wird ein verwandter Seed versucht.
 */
function satzInArt(plan: Bauplan, art: string, seed: number, lex: Lexikon, plaene: Bauplan[]): Satz {
  for (let k = 0; k < 60; k++) {
    const satz = baue(plan, seed + k * 7919, lex, plaene);
    const neu = inSatzart(satz, art as Satzart, seed + k, lex);
    if (!neu) continue;
    // „Mal den Elefanten!“ wirkt wie das Adverb „mal“, nicht wie die Befehlsform von „malen“: überspringen.
    if (neu.woerter[0]?.text.toLowerCase() === "mal") continue;
    // „Wasch Kaninchen!“ wirkt fehlerhaft: keine Aufforderung mit einem Objekt ohne Artikel.
    if (art === "aufforderung" && neu.karten.some((c) => c.rolle === "objekt" && c.woerter.length === 1)) continue;
    return neu;
  }
  throw new Error(`Bauplan ${plan.id}: kein Satz in der Satzart ${art}`);
}

/** Das Zeichen am Ende eines Satzes und die auch richtigen: Aufforderung mit Ausrufezeichen oder Punkt (§ 68 E1). */
function endeZeichen(satz: Satz): { muss: string; darf: string[] } {
  const muss = satz.luecken[satz.luecken.length - 1]?.muss || ".";
  // Aufforderung: Ausrufezeichen oder Punkt (§ 68 E1, § 67 E1). Aussage: Punkt; mit besonderem Nachdruck darf ein
  // Ausrufezeichen stehen (§ 68 E1).
  return { muss, darf: muss === "!" ? ["."] : muss === "." ? ["!"] : [] };
}

/** Ein oder mehrere Sätze, nur am Satzende liegen Lücken (Satzschlusszeichen). */
function endeSatz(plan: Bauplan, zp: ZeichenPlan, seed: number, lex: Lexikon, plaene: Bauplan[], text: boolean): ZSatz {
  const z = zufall(seed * 3331 + 17);
  z.zahl();
  z.zahl();
  const arten = zp.satzart ?? ["aussage"];
  const n = text ? (zp.anzahl?.[0] ?? 2) + z.ganz((zp.anzahl?.[1] ?? 3) - (zp.anzahl?.[0] ?? 2) + 1) : 1;
  const karten: ZKarte[] = [];
  const luecken: ZLuecke[] = [];
  let absurd = false;
  for (let i = 0; i < n; i++) {
    const art = z.wahl(arten);
    const satz = satzInArt(plan, art, seed * 31 + i * 101, lex, plaene);
    absurd = absurd || satz.absurd;
    const e = endeZeichen(satz);
    const teilKarten = satz.karten.map((_, ki) => kartenText(satz, ki));
    const t0 = satz.teilsaetze[0];
    const pfostenKarte = satz.karten.findIndex((k) => t0 && k.woerter.includes(t0.finit));
    teilKarten.forEach((t, ki) => {
      karten.push({ text: t, pfosten: ki === pfostenKarte, rolle: ki === pfostenKarte ? "pfosten" : "glied" });
      // Im Text ohne Zeichen liegt nach jeder Karte eine Lücke: Das Kind sucht selbst, wo ein Satz endet.
      if (text && ki < teilKarten.length - 1) {
        luecken.push({
          nach: karten.length - 1,
          muss: "",
          darf: [],
          art: "satzmitte",
          a: t,
          b: teilKarten[ki + 1] ?? "",
        });
      }
    });
    const nach = karten.length - 1;
    luecken.push({ nach, muss: e.muss, darf: e.darf, art: `ende-${art}`, a: karten[nach]?.text ?? "", b: "" });
  }
  return { plan: plan.id, karten, luecken, absurd };
}

/**
 * Wörtliche Rede (§ 79 E1 des Amtlichen Regelwerks): Eine Rede (ein Satz aus `baue`) und ein Begleitsatz mit Redeverb,
 * vorn, hinten oder in der Mitte. Jedes Satzglied der Rede ist eine Karte, die Lücke vor der ersten Karte gibt es immer:
 * So liegen auch Lücken da, die leer bleiben. Der Punkt der Rede entfällt vor dem Begleitsatz, Frage- und
 * Ausrufezeichen bleiben. Jede Lücke trägt die ganze Zeichenfolge (zum Beispiel `“,`).
 */
function rede(
  plan: Bauplan,
  zp: ZeichenPlan,
  seed: number,
  lex: Lexikon,
  plaene: Bauplan[],
  verben: Redeverb[],
): ZSatz {
  const z = zufall(seed * 4909 + 131);
  z.zahl();
  z.zahl();
  const stellung = z.wahl(zp.stellung ?? ["hinten"]);
  const satz = satzInArt(plan, z.wahl(zp.satzart ?? ["aussage"]), seed, lex, plaene);
  const texte = satz.karten.map((_, i) => kartenText(satz, i));
  const ende = satz.luecken[satz.luecken.length - 1];
  const endeMuss = ende?.muss || ".";
  const endeVarianten = endeMuss === "." ? [".", "!"] : endeMuss === "!" ? ["!", "."] : [endeMuss];
  const art = endeMuss === "?" ? "frage" : endeMuss === "!" ? "aufforderung" : "aussage";
  const passend = verben.filter((v) => v.art.includes(art));
  if (passend.length === 0) throw new Error(`Bauplan ${plan.id}: kein Redeverb für ${art}`);
  const verb = z.wahl(passend);
  const subjektNomen = satz.woerter.filter((w) => w.wortart === "nomen").map((w) => w.lex);
  const sprecher = z.wahl(
    lex.nomen.filter((n) => (n.gruppe === "tier" || n.gruppe === "person") && !subjektNomen.includes(n.id)),
  );
  const wer = `${artikelForm("bestimmt", "nom", sprecher.genus as Genus, "sg")} ${nomenForm(sprecher, "nom", "sg")}`;
  // Teilung in der Mitte: lieber nach dem Pfosten („Du siehst“, sagt die Mutter, „gut aus.“).
  const teilung = texte.length > 2 && z.zahl() < 0.7 ? 2 : 1;
  const mitSchluss = (zeichen: string) => `${zeichen}“`;
  const komma = (e: string) => (e === "." ? "“," : `${e}“,`);

  const bau = (st: string): Pick<ZSatz, "karten" | "luecken"> => {
    const karten: ZKarte[] = [];
    const arten: { muss: string; darf?: string[]; art: string }[] = [];
    const redeKarte = (text: string, muss = "", darf: string[] = [], lueckenArt = "rede-innen") => {
      karten.push({ text, pfosten: false, rolle: "rede" });
      arten.push({ muss, darf, art: lueckenArt });
    };
    let anfang = "„";
    if (st === "vorn") {
      anfang = "";
      karten.push({ text: gross(`${wer} ${verb.er}`), pfosten: false, rolle: "begleit" });
      arten.push({ muss: ":„", art: "rede-doppelpunkt" });
      texte.forEach((t, i) =>
        i === texte.length - 1
          ? redeKarte(t, mitSchluss(endeMuss), endeVarianten.slice(1).map(mitSchluss), "rede-schluss-vorn")
          : redeKarte(t),
      );
    } else if (st === "hinten") {
      texte.forEach((t, i) =>
        i === texte.length - 1
          ? redeKarte(t, komma(endeMuss), endeVarianten.slice(1).map(komma), "rede-schluss-komma")
          : redeKarte(t),
      );
      karten.push({ text: `${verb.er} ${wer}`, pfosten: false, rolle: "begleit" });
      arten.push({ muss: ".", darf: [], art: "rede-ende" });
    } else {
      texte
        .slice(0, teilung)
        .forEach((t, i) => (i === teilung - 1 ? redeKarte(t, "“,", [], "rede-schluss-komma") : redeKarte(t)));
      karten.push({ text: `${verb.er} ${wer}`, pfosten: false, rolle: "begleit" });
      arten.push({ muss: ",„", art: "rede-mitte-komma" });
      const rest = texte.slice(teilung);
      rest.forEach((t, i) =>
        i === rest.length - 1
          ? redeKarte(t, mitSchluss(endeMuss), endeVarianten.slice(1).map(mitSchluss), "rede-schluss-vorn")
          : redeKarte(t),
      );
    }
    const l = luecken(karten, arten);
    return {
      karten,
      luecken: [{ nach: -1, muss: anfang, darf: [], art: "rede-anfang", a: "", b: karten[0]?.text ?? "" }, ...l],
    };
  };
  const ergebnis: ZSatz = { plan: plan.id, ...bau(stellung), absurd: satz.absurd };
  if (zp.umbau) {
    const alt = z.wahl(["vorn", "hinten", "mitte"].filter((x) => x !== stellung));
    const v = bau(alt);
    ergebnis.vorher = satzMitZeichen(
      v,
      v.luecken.map((x) => x.muss),
    );
  }
  return ergebnis;
}

/**
 * Satzreihe und Satzgefüge (§ 70, § 71 E2/E3, § 73 des Amtlichen Regelwerks) aus sinnvollen Satzpaaren. Zwischen zwei
 * Hauptsätzen ohne Konjunktion oder mit „aber“ und „denn“ steht ein Komma; vor „und“ und „oder“ darf es stehen, muss
 * aber nicht (Kann-Komma, § 71 E3). Hat der zweite Teil kein eigenes Subjekt, ist er kein eigener Satz: kein Komma. Der
 * Nebensatz steht vorn, hinten oder in der Mitte und bekommt das Komma auf jeder Seite, auf der der Hauptsatz
 * weitergeht (§ 73 E1). Jede Karte hat eine Lücke dahinter.
 */
function paare(plan: Bauplan, zp: ZeichenPlan, seed: number, lex: Lexikon, themen: Satzpaar[]): ZSatz {
  const z = zufall(seed * 2503 + 41);
  z.zahl();
  z.zahl();
  if (themen.length === 0) throw new Error(`Bauplan ${plan.id}: satzpaare fehlt in den Daten`);
  // Aufeinanderfolgende Aufgabennummern bekommen verschiedene Themen.
  const thema = themen[(seed * 7 + 3) % themen.length] as Satzpaar;
  const form = z.wahl(zp.formen ?? ["ohne"]);
  const stellung = z.wahl(zp.stellung ?? ["hinten"]);
  const wer = z.wahl(
    lex.nomen.filter(
      (n) => (n.gruppe === "tier" || n.gruppe === "person") && !thema.zweit.s.endsWith(` ${nomenForm(n, "nom", "sg")}`),
    ),
  );
  const subjekt = `${artikelForm("bestimmt", "nom", wer.genus as Genus, "sg")} ${nomenForm(wer, "nom", "sg")}`;
  const meinen = z.wahl(zp.verben ?? ["glaubt"]);
  const gefuege = ["weil", "wenn", "obwohl", "dass", "ob"].includes(form);

  interface Teil {
    karte: ZKarte;
    teil: number;
  }
  const karte = (text: string, rolle: string, teil: number): Teil => ({
    karte: { text, pfosten: rolle === "pfosten", rolle },
    teil,
  });
  const haupt = (s: string, v: string, rest: string, teil: number): Teil[] => [
    karte(s, "subjekt", teil),
    karte(v, "pfosten", teil),
    ...(rest ? [karte(rest, "glied", teil)] : []),
  ];

  const bau = (st: string): Pick<ZSatz, "karten" | "luecken"> => {
    let folge: Teil[] = [];
    if (gefuege) {
      const [s, v, rest] =
        form === "dass" || form === "ob"
          ? [form === "ob" ? subjekt : subjekt, form === "ob" ? "fragt" : meinen, ""]
          : form === "obwohl"
            ? [subjekt, thema.trotz.v, thema.trotz.rest]
            : [subjekt, thema.v, thema.rest];
      const neben = [
        karte(form, "konjunktion", 1),
        karte(thema.neben.s, "subjekt", 1),
        ...(thema.neben.rest ? [karte(thema.neben.rest, "glied", 1)] : []),
        karte(thema.neben.v, "pfosten", 1),
      ];
      if (st === "vorn")
        folge = [...neben, karte(v, "pfosten", 0), karte(s, "subjekt", 0), ...(rest ? [karte(rest, "glied", 0)] : [])];
      else if (st === "mitte" && rest)
        folge = [karte(s, "subjekt", 0), karte(v, "pfosten", 0), ...neben, karte(rest, "glied", 2)];
      else folge = [...haupt(s, v, rest, 0), ...neben];
    } else if (form === "einsubjekt") {
      folge = [
        ...haupt(subjekt, thema.v, thema.rest, 0),
        karte("und", "konjunktion", 0),
        karte(thema.auch.v, "pfosten", 0),
        karte(thema.auch.rest, "glied", 0),
      ];
    } else {
      const n = thema.neben;
      const erster = form === "aber" ? haupt(n.s, n.v, n.rest ?? "", 0) : haupt(subjekt, thema.v, thema.rest, 0);
      const zweiter =
        form === "aber"
          ? haupt(subjekt, thema.trotz.v, thema.trotz.rest, 1)
          : form === "denn"
            ? haupt(n.s, n.v, n.rest ?? "", 1)
            : haupt(thema.zweit.s, thema.zweit.v, thema.zweit.rest, 1);
      folge = [...erster, ...(form === "ohne" ? [] : [karte(form, "konjunktion", 1)]), ...zweiter];
    }
    const karten = folge.map((f, i) => (i === 0 ? { ...f.karte, text: gross(f.karte.text) } : f.karte));
    const arten = folge.map((f, i) => {
      const danach = folge[i + 1];
      if (!danach) return { muss: ".", darf: ["!"], art: "ende" };
      if (f.karte.rolle === "konjunktion" && !(form === "einsubjekt")) return { muss: "", art: "nachkonj-satz" };
      if (form === "einsubjekt" && danach.karte.rolle === "konjunktion") return { muss: "", art: "einsubjekt" };
      if (f.teil === danach.teil) return { muss: "", art: "teilglied" };
      if (gefuege) return { muss: ",", art: "gefuege-komma" };
      if (form === "und" || form === "oder") return { muss: "", darf: [","], art: "satzreihe-kann" };
      return { muss: ",", art: "satzreihe-komma" };
    });
    return { karten, luecken: luecken(karten, arten) };
  };
  const ergebnis: ZSatz = { plan: plan.id, ...bau(stellung), absurd: thema.absurd === true };
  if (zp.umbau && gefuege) {
    const moeglich = form === "dass" || form === "ob" ? ["vorn", "hinten"] : ["vorn", "hinten", "mitte"];
    const v = bau(z.wahl(moeglich.filter((x) => x !== stellung)));
    ergebnis.vorher = satzMitZeichen(
      v,
      v.luecken.map((x) => x.muss),
    );
  }
  return ergebnis;
}

/** Der Satz mit Lücken für einen Bauplan, der `extra.zeichen` trägt. */
export function zeichenSatz(
  plan: Bauplan,
  seed: number,
  lex: Lexikon,
  plaene: Bauplan[] = [],
  vorrat: Vorrat = {},
): ZSatz {
  const zp = (plan.extra as { zeichen?: ZeichenPlan } | undefined)?.zeichen;
  if (!zp) throw new Error(`Bauplan ${plan.id} hat kein extra.zeichen`);
  if (zp.art === "reihe" || zp.art === "sondern") return reihe(plan, zp, seed, lex, plaene, vorrat.gegensaetze ?? []);
  if (zp.art === "paare") return paare(plan, zp, seed, lex, vorrat.satzpaare ?? []);
  if (zp.art === "ende") return endeSatz(plan, zp, seed, lex, plaene, false);
  if (zp.art === "text") return endeSatz(plan, zp, seed, lex, plaene, true);
  if (zp.art === "rede") return rede(plan, zp, seed, lex, plaene, vorrat.redeverben ?? []);
  if (zp.art === "einschub") return einschubSatz(plan.id, zp.formen ?? ["apposition"], zufall(seed * 7907 + 3), vorrat);
  throw new Error(`Bauplan ${plan.id}: unbekannte Art ${zp.art}`);
}

/**
 * Der Satz als Text mit den Zeichen einer Antwort (je Lücke eine Zeichenfolge). Ein öffnendes „ steht mit einem
 * Leerzeichen davor und hängt am nächsten Wort.
 */
export function satzMitZeichen(satz: Pick<ZSatz, "karten" | "luecken">, antwort: string[]): string {
  const anfang = satz.luecken.findIndex((l) => l.nach === -1);
  let s = anfang >= 0 ? (antwort[anfang] ?? "") : "";
  let klebt = s.endsWith("„");
  satz.karten.forEach((k, i) => {
    const li = satz.luecken.findIndex((x) => x.nach === i);
    const g = li >= 0 ? (antwort[li] ?? "") : "";
    s += (s && !klebt ? " " : "") + k.text;
    klebt = false;
    if (g.endsWith("„")) {
      s += `${g.slice(0, -1)} „`;
      klebt = true;
    } else s += g;
  });
  return s.trim();
}
