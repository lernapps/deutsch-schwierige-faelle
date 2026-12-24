// K-15 Satzbaukasten, Erweiterung von E18 (lernapps/deutsch-schwierige-faelle): Sätze mit Infinitiv- und
// Partizipgruppen. Die Gruppen stehen ausgeschrieben in src/data/gruppen.yaml.
// Amtliches Regelwerk 2024: Infinitivgruppen § 73 (Pflicht bei um, ohne, statt, anstatt, außer, als; bei Bezug auf
// ein Nomen oder Verweiswort; sonst freiwillig), Partizipgruppen § 72 E3 (am Satzanfang freiwillig, als Zusatz mit
// Kommas).
import type { Zufall } from "./Satzbaukasten.ts";
import { waehle, zsatz, type Luecke } from "./SatzbaukastenEinschub.ts";
import type { ZSatz } from "./SatzbaukastenZeichen.ts";

export interface Gruppe {
  id: string;
  form: string;
  vor: string[];
  gruppe: string;
  nach: string[];
  absurd?: boolean;
}

export const GRUPPENFORMEN = ["um", "nomen", "verweis", "frei", "vorn", "einschub"];

export function gruppenSatz(plan: string, z: Zufall, gruppen: Gruppe[], form: string): ZSatz {
  const g = waehle(
    z,
    gruppen.filter((x) => x.form === form),
  );
  const karten = [...g.vor, g.gruppe, ...g.nach].map((text) => ({ text, rolle: "rest" }));
  const i = g.vor.length;
  const frei = form === "frei" || form === "vorn";
  const art = form === "vorn" ? "pz-vorn" : form === "einschub" ? "pz-einschub" : `inf-${form}`;
  const l: Luecke = frei ? { muss: "", darf: [","], art } : { muss: ",", art };
  const arten = new Map<number, Luecke>();
  if (i > 0) arten.set(i - 1, l);
  if (g.nach.length > 0) arten.set(i, { ...l, art: i > 0 ? `${art}-nach` : art });
  return zsatz(plan, karten, arten, !!g.absurd);
}
