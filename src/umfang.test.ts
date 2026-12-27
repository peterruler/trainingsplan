import { describe, expect, test } from "vitest";
import { EINHEITEN, STUFEN, ZIELE } from "./typen";
import type { Einheit, Stufe, Ziel } from "./typen";
import { umfangFuer } from "./umfang";

// Spalten: Ziel, Stufe des Sportlers, Stufe der Übung, Sätze, von, bis.
// Die Satzzahl hängt vom Sportler ab: Anfänger bekommen die untere Zahl des Richtwerts, alle anderen die obere.
type Zeile = [Ziel, Stufe, Stufe, number, number, number];

describe("umfangFuer: Wiederholungen", () => {
  test.each<Zeile>([
    // Kraft: Der niedrige Bereich 3–6 gilt nur für schwere Übungen. Übungen der Anfänger-Stufe
    // sind dafür zu leicht und bekommen 5–8.
    ["kraft", "anfaenger", "anfaenger", 4, 5, 8],
    ["kraft", "fortgeschritten", "fortgeschritten", 5, 3, 6],
    ["kraft", "fortgeschritten", "anfaenger", 5, 5, 8],
    ["kraft", "profi", "profi", 5, 3, 6],
    ["kraft", "profi", "fortgeschritten", 5, 3, 6],
    ["kraft", "profi", "anfaenger", 5, 5, 8],
    ["muskelaufbau", "anfaenger", "anfaenger", 3, 8, 12],
    ["muskelaufbau", "fortgeschritten", "fortgeschritten", 4, 8, 12],
    ["muskelaufbau", "fortgeschritten", "anfaenger", 4, 8, 12],
    ["muskelaufbau", "profi", "profi", 4, 8, 12],
    ["ausdauer", "anfaenger", "anfaenger", 2, 15, 20],
    ["ausdauer", "fortgeschritten", "anfaenger", 3, 15, 20],
    ["ausdauer", "profi", "fortgeschritten", 3, 15, 20],
    ["ausdauer", "profi", "anfaenger", 3, 15, 20],
  ])(
    "%s, Sportler %s, Übung ab %s: %i Sätze mit %i bis %i Wiederholungen",
    (ziel, stufe, uebungsStufe, saetze, von, bis) => {
      expect(
        umfangFuer(ziel, stufe, {
          einheit: "wiederholungen",
          stufe: uebungsStufe,
        }),
      ).toEqual({
        saetze,
        von,
        bis,
        einheit: "wiederholungen",
      });
    },
  );
});

describe("umfangFuer: Halteübungen in Sekunden", () => {
  test.each<Zeile>([
    ["kraft", "anfaenger", "anfaenger", 4, 15, 30],
    ["kraft", "fortgeschritten", "fortgeschritten", 5, 10, 20],
    ["kraft", "profi", "profi", 5, 10, 20],
    ["kraft", "profi", "anfaenger", 5, 15, 30],
    ["muskelaufbau", "anfaenger", "anfaenger", 3, 20, 40],
    ["muskelaufbau", "profi", "profi", 4, 20, 40],
    ["ausdauer", "anfaenger", "anfaenger", 2, 40, 60],
    ["ausdauer", "profi", "fortgeschritten", 3, 40, 60],
  ])(
    "%s, Sportler %s, Übung ab %s: %i Sätze mit %i bis %i Sekunden",
    (ziel, stufe, uebungsStufe, saetze, von, bis) => {
      expect(
        umfangFuer(ziel, stufe, { einheit: "sekunden", stufe: uebungsStufe }),
      ).toEqual({
        saetze,
        von,
        bis,
        einheit: "sekunden",
      });
    },
  );
});

describe("umfangFuer: Grundregeln für jede Kombination", () => {
  const kombinationen: [Ziel, Stufe, Stufe, Einheit][] = ZIELE.flatMap((ziel) =>
    STUFEN.flatMap((stufe) =>
      STUFEN.flatMap((uebungsStufe) =>
        EINHEITEN.map((einheit): [Ziel, Stufe, Stufe, Einheit] => [
          ziel,
          stufe,
          uebungsStufe,
          einheit,
        ]),
      ),
    ),
  );

  test.each(kombinationen)(
    "%s, Sportler %s, Übung ab %s, %s: ganze, positive Zahlen und von ≤ bis",
    (ziel, stufe, uebungsStufe, einheit) => {
      const umfang = umfangFuer(ziel, stufe, { einheit, stufe: uebungsStufe });
      for (const wert of [umfang.saetze, umfang.von, umfang.bis]) {
        expect(Number.isInteger(wert)).toBe(true);
        expect(wert).toBeGreaterThan(0);
      }
      expect(umfang.von).toBeLessThanOrEqual(umfang.bis);
    },
  );

  test.each(ZIELE)(
    "%s: Anfänger bekommen nie mehr Sätze als Profis",
    (ziel) => {
      for (const einheit of EINHEITEN) {
        const uebung = { einheit, stufe: "anfaenger" } as const;
        expect(
          umfangFuer(ziel, "anfaenger", uebung).saetze,
        ).toBeLessThanOrEqual(umfangFuer(ziel, "profi", uebung).saetze);
      }
    },
  );

  test.each(EINHEITEN)(
    "Kraft, %s: leichte Übungen bekommen nie weniger Umfang als schwere",
    (einheit) => {
      const leicht = umfangFuer("kraft", "profi", {
        einheit,
        stufe: "anfaenger",
      });
      const schwer = umfangFuer("kraft", "profi", { einheit, stufe: "profi" });
      expect(leicht.von).toBeGreaterThan(schwer.von);
      expect(leicht.bis).toBeGreaterThan(schwer.bis);
    },
  );

  test("liefert bei jedem Aufruf ein eigenes Objekt, das sich gefahrlos ändern lässt", () => {
    const uebung = { einheit: "wiederholungen", stufe: "profi" } as const;
    const erster = umfangFuer("kraft", "profi", uebung);
    erster.saetze = 99;
    expect(umfangFuer("kraft", "profi", uebung).saetze).toBe(5);
  });
});
