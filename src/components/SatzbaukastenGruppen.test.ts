// Gruppen (E18): Pflicht- und Kann-Komma an der richtigen Stelle, über viele Seeds.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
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
