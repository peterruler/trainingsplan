import { describe, expect, test } from "vitest";
import { EINHEITEN, STUFEN, ZIELE } from "./typen";
import type { Einheit, Stufe, Ziel } from "./typen";
import { umfangFuer } from "./umfang";

describe("umfangFuer: Wiederholungen", () => {
  // Anfänger bekommen die untere Satzzahl des Richtwerts, alle anderen die obere.
  test.each<[Ziel, Stufe, number, number, number]>([
    ["kraft", "anfaenger", 4, 3, 6],
    ["kraft", "fortgeschritten", 5, 3, 6],
    ["kraft", "profi", 5, 3, 6],
    ["muskelaufbau", "anfaenger", 3, 8, 12],
    ["muskelaufbau", "fortgeschritten", 4, 8, 12],
    ["muskelaufbau", "profi", 4, 8, 12],
    ["ausdauer", "anfaenger", 2, 15, 20],
    ["ausdauer", "fortgeschritten", 3, 15, 20],
    ["ausdauer", "profi", 3, 15, 20],
  ])(
    "%s, %s: %i Sätze mit %i bis %i Wiederholungen",
    (ziel, stufe, saetze, von, bis) => {
      expect(umfangFuer(ziel, stufe, "wiederholungen")).toEqual({
        saetze,
        von,
        bis,
        einheit: "wiederholungen",
      });
    },
  );
});

describe("umfangFuer: Halteübungen in Sekunden", () => {
  test.each<[Ziel, Stufe, number, number, number]>([
    ["kraft", "anfaenger", 4, 10, 20],
    ["kraft", "fortgeschritten", 5, 10, 20],
    ["kraft", "profi", 5, 10, 20],
    ["muskelaufbau", "anfaenger", 3, 20, 40],
    ["muskelaufbau", "fortgeschritten", 4, 20, 40],
    ["muskelaufbau", "profi", 4, 20, 40],
    ["ausdauer", "anfaenger", 2, 40, 60],
    ["ausdauer", "fortgeschritten", 3, 40, 60],
    ["ausdauer", "profi", 3, 40, 60],
  ])(
    "%s, %s: %i Sätze mit %i bis %i Sekunden",
    (ziel, stufe, saetze, von, bis) => {
      expect(umfangFuer(ziel, stufe, "sekunden")).toEqual({
        saetze,
        von,
        bis,
        einheit: "sekunden",
      });
    },
  );
});

describe("umfangFuer: Grundregeln für jede Kombination", () => {
  const kombinationen: [Ziel, Stufe, Einheit][] = ZIELE.flatMap((ziel) =>
    STUFEN.flatMap((stufe) =>
      EINHEITEN.map((einheit): [Ziel, Stufe, Einheit] => [
        ziel,
        stufe,
        einheit,
      ]),
    ),
  );

  test.each(kombinationen)(
    "%s, %s, %s: ganze, positive Zahlen und von ≤ bis",
    (ziel, stufe, einheit) => {
      const umfang = umfangFuer(ziel, stufe, einheit);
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
        expect(
          umfangFuer(ziel, "anfaenger", einheit).saetze,
        ).toBeLessThanOrEqual(umfangFuer(ziel, "profi", einheit).saetze);
      }
    },
  );

  test("liefert bei jedem Aufruf ein eigenes Objekt, das sich gefahrlos ändern lässt", () => {
    const erster = umfangFuer("kraft", "profi", "wiederholungen");
    erster.saetze = 99;
    expect(umfangFuer("kraft", "profi", "wiederholungen").saetze).toBe(5);
  });
});
