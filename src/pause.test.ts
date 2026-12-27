import { describe, expect, test } from "vitest";
import { pauseFuer } from "./pause";
import { ZIELE } from "./typen";
import type { Ziel } from "./typen";

describe("pauseFuer: Pause zwischen den Sätzen je Ziel", () => {
  test.each<[Ziel, number, number]>([
    ["kraft", 120, 180],
    ["muskelaufbau", 60, 90],
    ["ausdauer", 30, 45],
  ])("%s: %i bis %i Sekunden", (ziel, von, bis) => {
    expect(pauseFuer(ziel)).toEqual({ von, bis });
  });
});

describe("pauseFuer: Grundregeln für jedes Ziel", () => {
  test.each(ZIELE)("%s: ganze, positive Zahlen und von ≤ bis", (ziel) => {
    const pause = pauseFuer(ziel);
    for (const wert of [pause.von, pause.bis]) {
      expect(Number.isInteger(wert)).toBe(true);
      expect(wert).toBeGreaterThan(0);
    }
    expect(pause.von).toBeLessThanOrEqual(pause.bis);
  });

  test("Kraft braucht längere Pausen als Muskelaufbau, Muskelaufbau längere als Ausdauer", () => {
    const kraft = pauseFuer("kraft");
    const muskelaufbau = pauseFuer("muskelaufbau");
    const ausdauer = pauseFuer("ausdauer");
    expect(kraft.von).toBeGreaterThan(muskelaufbau.von);
    expect(kraft.bis).toBeGreaterThan(muskelaufbau.bis);
    expect(muskelaufbau.von).toBeGreaterThan(ausdauer.von);
    expect(muskelaufbau.bis).toBeGreaterThan(ausdauer.bis);
  });

  test("liefert bei jedem Aufruf ein eigenes Objekt, das sich gefahrlos ändern lässt", () => {
    const erste = pauseFuer("kraft");
    erste.von = 999;
    erste.bis = 999;
    expect(pauseFuer("kraft")).toEqual({ von: 120, bis: 180 });
  });
});
