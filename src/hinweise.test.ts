import { describe, expect, test } from "vitest";
import { hinweiseFuer } from "./hinweise";
import { GERAETE, STUFEN, TRAININGSTAGE, ZIELE } from "./typen";
import type { Eingaben } from "./typen";

const BASIS: Eingaben = {
  stufe: "fortgeschritten",
  trainingstage: 3,
  geraete: ["klimmzugstange"],
  ziel: "muskelaufbau",
};

/** Prüft, ob einer der Hinweise zum Muster passt. */
function enthaelt(hinweise: string[], muster: RegExp): boolean {
  return hinweise.some((hinweis) => muster.test(hinweis));
}

describe("hinweiseFuer: Ruhetage", () => {
  test.each([2, 3] as const)(
    "%i Tage: zwischen zwei Trainingstagen ein Ruhetag",
    (trainingstage) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, trainingstage }),
          /zwischen zwei Trainingstage.*Ruhetag/,
        ),
      ).toBe(true);
    },
  );

  test("4 Tage: nach zwei Trainingstagen ein Ruhetag", () => {
    expect(
      enthaelt(
        hinweiseFuer({ ...BASIS, trainingstage: 4 }),
        /nach zwei Trainingstagen.*Ruhetag/,
      ),
    ).toBe(true);
  });

  test.each([5, 6] as const)(
    "%i Tage: mindestens ein Ruhetag pro Woche",
    (trainingstage) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, trainingstage }),
          /mindestens einen Ruhetag pro Woche/,
        ),
      ).toBe(true);
    },
  );
});

describe("hinweiseFuer: viele Trainingstage für Anfänger", () => {
  test.each([5, 6] as const)(
    "Anfänger mit %i Tagen bekommen einen Hinweis",
    (trainingstage) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, stufe: "anfaenger", trainingstage }),
          /Anfänger.*2 bis 4/,
        ),
      ).toBe(true);
    },
  );

  test.each([2, 3, 4] as const)(
    "Anfänger mit %i Tagen bekommen keinen Hinweis dazu",
    (trainingstage) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, stufe: "anfaenger", trainingstage }),
          /2 bis 4/,
        ),
      ).toBe(false);
    },
  );

  test("Fortgeschrittene und Profis bekommen den Hinweis auch bei 6 Tagen nicht", () => {
    expect(
      enthaelt(hinweiseFuer({ ...BASIS, trainingstage: 6 }), /2 bis 4/),
    ).toBe(false);
    expect(
      enthaelt(
        hinweiseFuer({ ...BASIS, stufe: "profi", trainingstage: 6 }),
        /2 bis 4/,
      ),
    ).toBe(false);
  });
});

describe("hinweiseFuer: Zugübungen ohne Stange und Ringe", () => {
  test.each([
    [[]],
    [["baender"]],
    [["dip-barren"]],
    [["dip-barren", "baender"]],
  ] as const)(
    "mit Geräten %j gibt es den Hinweis auf Klimmzugstange oder Ringe",
    (geraete) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, geraete }),
          /Klimmzugstange oder Ringe/,
        ),
      ).toBe(true);
    },
  );

  test.each([[["klimmzugstange"]], [["ringe"]], [GERAETE]] as const)(
    "mit Geräten %j gibt es ihn nicht",
    (geraete) => {
      expect(
        enthaelt(
          hinweiseFuer({ ...BASIS, geraete }),
          /Klimmzugstange oder Ringe/,
        ),
      ).toBe(false);
    },
  );
});

describe("hinweiseFuer: Ziel Ausdauer", () => {
  test("Fortgeschrittene und Profis erfahren, dass der Plan leichtere Übungen wählt", () => {
    expect(
      enthaelt(
        hinweiseFuer({ ...BASIS, ziel: "ausdauer" }),
        /Ausdauer.*leichtere Übungen/,
      ),
    ).toBe(true);
    expect(
      enthaelt(
        hinweiseFuer({ ...BASIS, stufe: "profi", ziel: "ausdauer" }),
        /Ausdauer.*leichtere Übungen/,
      ),
    ).toBe(true);
  });

  test("Anfänger bekommen den Hinweis nicht, weil sich für sie nichts ändert", () => {
    expect(
      enthaelt(
        hinweiseFuer({ ...BASIS, stufe: "anfaenger", ziel: "ausdauer" }),
        /leichtere Übungen/,
      ),
    ).toBe(false);
  });

  test("bei Kraft und Muskelaufbau gibt es den Hinweis nicht", () => {
    expect(
      enthaelt(hinweiseFuer({ ...BASIS, ziel: "kraft" }), /leichtere Übungen/),
    ).toBe(false);
    expect(enthaelt(hinweiseFuer(BASIS), /leichtere Übungen/)).toBe(false);
  });
});

describe("hinweiseFuer: Grundregeln", () => {
  test("jede Eingabe ergibt mindestens den Ruhetag-Hinweis, ganze Sätze und nichts doppelt", () => {
    for (const stufe of STUFEN)
      for (const trainingstage of TRAININGSTAGE)
        for (const ziel of ZIELE)
          for (const geraete of [[], GERAETE]) {
            const hinweise = hinweiseFuer({
              stufe,
              trainingstage,
              geraete,
              ziel,
            });
            expect(hinweise.length).toBeGreaterThanOrEqual(1);
            expect(new Set(hinweise).size).toBe(hinweise.length);
            for (const hinweis of hinweise)
              expect(hinweis).toMatch(/^[A-ZÄÖÜ].*\.$/);
          }
  });

  test("gleiche Eingaben ergeben dieselben Hinweise", () => {
    expect(hinweiseFuer(BASIS)).toEqual(hinweiseFuer(BASIS));
  });
});
