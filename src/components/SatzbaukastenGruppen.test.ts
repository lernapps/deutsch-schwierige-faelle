// Gruppen (E18): Pflicht- und Kann-Komma an der richtigen Stelle, über viele Seeds.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import bauplaeneRaw from "../data/bauplaene.yaml?raw";
import gruppenRaw from "../data/gruppen.yaml?raw";
import { zufall } from "./Satzbaukasten.ts";
import { GRUPPENFORMEN, type Gruppe, gruppenSatz } from "./SatzbaukastenGruppen.ts";
import { check, solution } from "./SatzKartenZeichen.ts";

const gruppen = parse(gruppenRaw) as Gruppe[];

test.each(GRUPPENFORMEN)("Form %s: eigene Lösung richtig, Kann-Komma beides", (form) => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = gruppenSatz("p", zufall(seed), gruppen, form);
    const task = { ...s, modus: "zeichen", auftrag: "" } as never as Parameters<typeof check>[0];
    const sol = solution(task);
    expect(check(task, sol)).toBe(true);
    const kommas = s.luecken.filter((l) => l.muss === "," || l.darf.includes(",")).length;
    if (form === "nie") {
      expect(kommas).toBe(0);
      expect(
        check(
          task,
          sol.map((x, j) => (j === 1 ? "," : x)),
        ),
      ).toBe(false);
    } else expect(kommas).toBeGreaterThanOrEqual(1);
    for (const [i, l] of s.luecken.entries()) {
      if (l.darf.includes(","))
        expect(
          check(
            task,
            sol.map((x, j) => (j === i ? "," : x)),
          ),
        ).toBe(true);
      else if (l.muss === ",")
        expect(
          check(
            task,
            sol.map((x, j) => (j === i ? "" : x)),
          ),
        ).toBe(false);
    }
  }
});

const plaene = parse(bauplaeneRaw) as { id: string; extra: { zeichen: { formen: string[] } } }[];

test.each(["inf-einstieg", "inf-uebung"])("%s: ein Komma vor der letzten Karte zu raten, lohnt sich nicht", (id) => {
  const formen = plaene.find((p) => p.id === id)?.extra.zeichen.formen ?? [];
  const n = 2000;
  // zwei Kniffe: immer vor die letzte Karte; nur bei mehr als drei Karten, sonst keines
  const treffer = [0, 0];
  for (let seed = 1; seed <= n; seed++) {
    const z = zufall(seed * 131 + 7);
    z.zahl();
    const s = gruppenSatz("p", z, gruppen, z.wahl(formen));
    const task = { ...s, modus: "zeichen", auftrag: "" } as never as Parameters<typeof check>[0];
    const ende = solution(task).at(-1) as string;
    [true, s.karten.length > 3].forEach((komma, k) => {
      const a = s.luecken.map(() => "");
      a[a.length - 1] = ende;
      if (komma) a[a.length - 2] = ",";
      if (check(task, a)) treffer[k] = (treffer[k] ?? 0) + 1;
    });
  }
  for (const t of treffer) expect(t / n).toBeLessThan(0.25);
});
