import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import bezuege from "../data/bezuege.yaml?raw";
import erlaeuterungen from "../data/erlaeuterungen.yaml?raw";
import nachbarn from "../data/nachbarn.yaml?raw";
import rahmen from "../data/rahmen.yaml?raw";
import { zufall } from "./Satzbaukasten.ts";
import { apposition, einschubSatz, type EinschubVorrat } from "./SatzbaukastenEinschub.ts";
import { luckeRichtig, satzMitZeichen } from "./SatzbaukastenZeichen.ts";

const v: EinschubVorrat = {
  rahmen: parse(rahmen),
  bezuege: parse(bezuege),
  erlaeuterungen: parse(erlaeuterungen),
  nachbarn: parse(nachbarn),
};
const seeds = Array.from({ length: 600 }, (_, i) => i + 1);

test("Apposition: in der Mitte zwei Kommas, am Ende eines davor", () => {
  const gesehen = new Set<string>();
  for (const seed of seeds) {
    const s = apposition("p", zufall(seed), v);
    const kommas = s.luecken.filter((l) => l.muss === ",").length;
    const i = s.karten.findIndex((k) => k.rolle === "einschub");
    const ende = i === s.karten.length - 1;
    expect(kommas).toBe(ende ? 1 : 2);
    expect(s.luecken[s.luecken.length - 1]?.muss).toBe(".");
    const text = satzMitZeichen(
      s,
      s.luecken.map((l) => l.muss),
    );
    expect(text).toMatch(/^[A-ZÄÖÜ].*\.$/);
    gesehen.add(ende ? "ende" : "mitte");
  }
  expect(gesehen.size).toBe(2);
});

test("jede Form baut Sätze, die ihre eigene Lösung annehmen", () => {
  for (const form of ["apposition", "erlaeuterung", "eng", "zwei"])
    for (const seed of seeds) {
      const s = einschubSatz("p", [form], zufall(seed), v);
      expect(s.karten.length).toBeGreaterThan(2);
      for (const l of s.luecken) expect(luckeRichtig(l, l.muss)).toBe(true);
    }
});

test("Erläuterung in der Mitte: das schließende Komma darf entfallen", () => {
  for (const seed of seeds) {
    const s = einschubSatz("p", ["erlaeuterung"], zufall(seed), v);
    const nach = s.luecken.find((l) => l.art === "erl-nach");
    if (!nach) continue;
    expect(luckeRichtig(nach, ",")).toBe(true);
    expect(luckeRichtig(nach, "")).toBe(true);
    const vor = s.luecken.find((l) => l.art === "erl-vor");
    expect(vor && luckeRichtig(vor, "")).toBe(false);
  }
});

test("ohne Einschub steht zwischen den Nominalgruppen nichts", () => {
  for (const form of ["eng", "zwei"])
    for (const seed of seeds) {
      const s = einschubSatz("p", [form], zufall(seed), v);
      expect(s.luecken.filter((l) => l.muss === ",")).toHaveLength(0);
    }
});
