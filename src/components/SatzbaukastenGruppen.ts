// K-15 Satzbaukasten, Erweiterung von E18 (lernapps/deutsch-schwierige-faelle): Sätze mit Infinitiv- und
// Partizipgruppen. Die Gruppen stehen ausgeschrieben in src/data/gruppen.yaml.
// Amtliches Regelwerk 2024: Jede erweiterte Infinitivgruppe wird mit Komma abgegrenzt (§ 73 E1: um, nomen, verweis,
// verb). Frei ist es bei Verben wie versuchen, versprechen, wagen (Abschnitt 2.5.5: frei). Bildet die Gruppe mit dem
// Verb ein mehrteiliges Prädikat (§ 73 E4: scheinen, brauchen, pflegen, drohen), steht keines (nie). Ein bloßer Infinitiv mit „zu“ ohne weitere Wörter darf ein Komma haben (§ 73 E2: bloss). Partizipgruppen
// § 72 E3: am Satzanfang freiwillig (vorn), als Nachtrag mit Kommas (einschub).
import type { Zufall } from "./Satzbaukasten.ts";
import { namen, waehle, zsatz, type Luecke } from "./SatzbaukastenEinschub.ts";
import type { ZSatz } from "./SatzbaukastenZeichen.ts";

export interface Gruppe {
  id: string;
  form: string;
  vor: string[];
  gruppe: string;
  nach: string[];
  absurd?: boolean;
}

export const GRUPPENFORMEN = [
  "um",
  "nomen",
  "verweis",
  "verb",
  "frei",
  "bloss",
  "nie",
  "vorn",
  "einschub",
  "lage-vorn",
  "lage-mitte",
  "lage-ende",
];

/** Pflichtkomma nach der Lage der Gruppe wählen: Sonst steht sie fast immer am Ende und man rät die Stelle. */
const LAGEN: Record<string, (g: Gruppe) => boolean> = {
  "lage-vorn": (g) => g.vor.length === 0,
  "lage-mitte": (g) => g.vor.length > 0 && g.nach.length > 0,
  "lage-ende": (g) => g.nach.length === 0,
};
const PFLICHT = ["um", "nomen", "verweis", "verb"];

export function gruppenSatz(plan: string, z: Zufall, gruppen: Gruppe[], wunsch: string): ZSatz {
  const lage = LAGEN[wunsch];
  const g = waehle(
    z,
    gruppen.filter((x) => (lage ? PFLICHT.includes(x.form) && lage(x) : x.form === wunsch)),
  );
  const form = lage ? g.form : wunsch;
  const karten = namen(z, [...g.vor, g.gruppe, ...g.nach]).map((text) => ({ text, rolle: "rest" }));
  const i = g.vor.length;
  const frei = form === "frei" || form === "bloss" || form === "vorn";
  const art = form === "vorn" ? "pz-vorn" : form === "einschub" ? "pz-einschub" : `inf-${form}`;
  const l: Luecke = frei ? { muss: "", darf: [","], art } : { muss: form === "nie" ? "" : ",", art };
  const arten = new Map<number, Luecke>();
  // Alle anderen Lücken: keine Grenze einer Gruppe.
  for (let k = 0; k < karten.length - 1; k++) arten.set(k, { muss: "", art: "inf" });
  if (i > 0) arten.set(i - 1, l);
  if (g.nach.length > 0) arten.set(i, { ...l, art: i > 0 ? `${art}-nach` : art });
  return zsatz(plan, karten, arten, !!g.absurd);
}
