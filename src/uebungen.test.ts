import { describe, expect, test } from "vitest";
import { BEWEGUNGSMUSTER, EINHEITEN, GERAETE, STUFEN } from "./typen";
import { UEBUNGEN } from "./uebungen";

describe("Übungsdatenbank: Umfang und gültige Felder", () => {
  test("enthält rund 40 Übungen (35 bis 50)", () => {
    expect(UEBUNGEN.length).toBeGreaterThanOrEqual(35);
    expect(UEBUNGEN.length).toBeLessThanOrEqual(50);
  });

  test("jede ID besteht aus Kleinbuchstaben, Ziffern und Bindestrichen", () => {
    const ungueltig = UEBUNGEN.filter(
      (u) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u.id),
    ).map((u) => u.id);
    expect(ungueltig).toEqual([]);
  });

  test("jede ID kommt nur einmal vor", () => {
    const ids = UEBUNGEN.map((u) => u.id);
    const doppelt = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(doppelt).toEqual([]);
  });

  test("jeder Name ist ausgefüllt und kommt nur einmal vor", () => {
    const namen = UEBUNGEN.map((u) => u.name.trim());
    const leer = UEBUNGEN.filter((u) => u.name.trim() === "").map((u) => u.id);
    const doppelt = namen.filter(
      (name, index) => namen.indexOf(name) !== index,
    );
    expect(leer).toEqual([]);
    expect(doppelt).toEqual([]);
  });

  test("jede Übung hat ein bekanntes Bewegungsmuster, eine bekannte Stufe und Einheit", () => {
    const ungueltig = UEBUNGEN.filter(
      (u) =>
        !BEWEGUNGSMUSTER.includes(u.muster) ||
        !STUFEN.includes(u.stufe) ||
        !EINHEITEN.includes(u.einheit),
    ).map((u) => u.id);
    expect(ungueltig).toEqual([]);
  });

  test("jede Übung nennt nur bekannte Geräte und keines doppelt", () => {
    const ungueltig = UEBUNGEN.filter(
      (u) =>
        u.geraete.some((g) => !GERAETE.includes(g)) ||
        new Set(u.geraete).size !== u.geraete.length,
    ).map((u) => u.id);
    expect(ungueltig).toEqual([]);
  });
});

describe("Übungsdatenbank: keine Lücken", () => {
  // Kein Trainingstag braucht mehr als 3 Übungen eines Bewegungsmusters (siehe aufteilung.test.ts).
  // Mit 3 Anfänger-Übungen ohne Gerät je Muster ist deshalb jeder Plan vollständig.
  test.each(BEWEGUNGSMUSTER)(
    "%s: mindestens 3 Anfänger-Übungen ohne Gerät",
    (muster) => {
      const basis = UEBUNGEN.filter(
        (u) =>
          u.muster === muster &&
          u.stufe === "anfaenger" &&
          u.geraete.length === 0,
      );
      expect(basis.length).toBeGreaterThanOrEqual(3);
    },
  );

  test.each(BEWEGUNGSMUSTER)(
    "%s: jede Erfahrungsstufe ist vertreten",
    (muster) => {
      const stufen = new Set(
        UEBUNGEN.filter((u) => u.muster === muster).map((u) => u.stufe),
      );
      expect([...stufen].sort()).toEqual([...STUFEN].sort());
    },
  );

  test.each(GERAETE)("%s wird von mindestens einer Übung genutzt", (geraet) => {
    expect(UEBUNGEN.some((u) => u.geraete.includes(geraet))).toBe(true);
  });
});
