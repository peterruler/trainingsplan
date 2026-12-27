import { describe, expect, test } from "vitest";
import { bedarfFuer, tagestypenFuer } from "./aufteilung";
import { BEWEGUNGSMUSTER, TAGESTYPEN, TRAININGSTAGE } from "./typen";
import type { Trainingstage } from "./typen";

describe("tagestypenFuer: Aufteilung nach Trainingstagen", () => {
  test("2 Tage: zweimal Ganzkörper", () => {
    expect(tagestypenFuer(2)).toEqual(["ganzkoerper", "ganzkoerper"]);
  });

  test("3 Tage: dreimal Ganzkörper", () => {
    expect(tagestypenFuer(3)).toEqual([
      "ganzkoerper",
      "ganzkoerper",
      "ganzkoerper",
    ]);
  });

  test("4 Tage: Oberkörper und Unterkörper im Wechsel", () => {
    expect(tagestypenFuer(4)).toEqual([
      "oberkoerper",
      "unterkoerper",
      "oberkoerper",
      "unterkoerper",
    ]);
  });

  test("5 Tage: Push, Pull, Beine, dann wieder Push und Pull", () => {
    expect(tagestypenFuer(5)).toEqual([
      "push",
      "pull",
      "beine",
      "push",
      "pull",
    ]);
  });

  test("6 Tage: zweimal Push, Pull, Beine", () => {
    expect(tagestypenFuer(6)).toEqual([
      "push",
      "pull",
      "beine",
      "push",
      "pull",
      "beine",
    ]);
  });

  test.each(TRAININGSTAGE)(
    "%i Tage ergeben genau so viele Trainingstage",
    (tage) => {
      expect(tagestypenFuer(tage)).toHaveLength(tage);
    },
  );

  test.each([0, 1, 7, 2.5, Number.NaN])(
    "lehnt %s Trainingstage mit einer Fehlermeldung ab",
    (tage) => {
      expect(() => tagestypenFuer(tage as Trainingstage)).toThrow(
        /Trainingstage/,
      );
    },
  );
});

describe("bedarfFuer: Übungen je Bewegungsmuster", () => {
  test("Ganzkörper: 2 Drücken, 2 Ziehen, 1 Beine, 1 Rumpf", () => {
    expect(bedarfFuer("ganzkoerper")).toEqual({
      druecken: 2,
      ziehen: 2,
      beine: 1,
      rumpf: 1,
    });
  });

  test("Oberkörper: 3 Drücken, 3 Ziehen", () => {
    expect(bedarfFuer("oberkoerper")).toEqual({
      druecken: 3,
      ziehen: 3,
      beine: 0,
      rumpf: 0,
    });
  });

  test("Unterkörper: 3 Beine, 2 Rumpf", () => {
    expect(bedarfFuer("unterkoerper")).toEqual({
      druecken: 0,
      ziehen: 0,
      beine: 3,
      rumpf: 2,
    });
  });

  test("Push: 3 Drücken, 1 Rumpf", () => {
    expect(bedarfFuer("push")).toEqual({
      druecken: 3,
      ziehen: 0,
      beine: 0,
      rumpf: 1,
    });
  });

  test("Pull: 3 Ziehen, 1 Rumpf", () => {
    expect(bedarfFuer("pull")).toEqual({
      druecken: 0,
      ziehen: 3,
      beine: 0,
      rumpf: 1,
    });
  });

  test("Beine: 3 Beine, 1 Rumpf", () => {
    expect(bedarfFuer("beine")).toEqual({
      druecken: 0,
      ziehen: 0,
      beine: 3,
      rumpf: 1,
    });
  });

  test.each(TAGESTYPEN)(
    "%s: braucht höchstens 3 Übungen je Bewegungsmuster",
    (typ) => {
      // Darauf verlässt sich die Übungsdatenbank: 3 Anfänger-Übungen ohne Gerät je Muster reichen.
      const bedarf = bedarfFuer(typ);
      for (const muster of BEWEGUNGSMUSTER) {
        expect(bedarf[muster]).toBeGreaterThanOrEqual(0);
        expect(bedarf[muster]).toBeLessThanOrEqual(3);
      }
    },
  );

  test("liefert bei jedem Aufruf ein eigenes Objekt, das sich gefahrlos ändern lässt", () => {
    const erster = bedarfFuer("ganzkoerper");
    erster.druecken = 99;
    expect(bedarfFuer("ganzkoerper").druecken).toBe(2);
  });
});

describe("Wochenaufteilung insgesamt", () => {
  test.each(TRAININGSTAGE)(
    "%i Tage: jedes Bewegungsmuster kommt in der Woche vor",
    (tage) => {
      const woche = tagestypenFuer(tage).map(bedarfFuer);
      for (const muster of BEWEGUNGSMUSTER) {
        const summe = woche.reduce(
          (bisher, bedarf) => bisher + bedarf[muster],
          0,
        );
        expect(summe, muster).toBeGreaterThan(0);
      }
    },
  );
});
