import { describe, expect, test } from "vitest";
import { leseEingaben } from "./formular";

/** Baut Formulardaten wie der Browser: ein Eintrag je Feld, bei Geräten einer je angekreuztem Kästchen. */
function formulardaten(felder: Record<string, string | string[]>): FormData {
  const daten = new FormData();
  for (const [name, wert] of Object.entries(felder)) {
    for (const einzelwert of Array.isArray(wert) ? wert : [wert])
      daten.append(name, einzelwert);
  }
  return daten;
}

const GUELTIG = {
  stufe: "anfaenger",
  trainingstage: "3",
  ziel: "muskelaufbau",
};

describe("leseEingaben: gültige Angaben", () => {
  test("liest Stufe, Trainingstage, Geräte und Ziel", () => {
    const daten = formulardaten({
      stufe: "profi",
      trainingstage: "5",
      geraete: ["ringe", "baender"],
      ziel: "kraft",
    });
    expect(leseEingaben(daten)).toEqual({
      stufe: "profi",
      trainingstage: 5,
      geraete: ["ringe", "baender"],
      ziel: "kraft",
    });
  });

  test("ohne angekreuzte Geräte ist die Geräteliste leer", () => {
    expect(leseEingaben(formulardaten(GUELTIG)).geraete).toEqual([]);
  });

  test("die Trainingstage werden zur Zahl", () => {
    expect(
      leseEingaben(formulardaten({ ...GUELTIG, trainingstage: "6" }))
        .trainingstage,
    ).toBe(6);
  });

  test("Geräte stehen in fester Reihenfolge, egal wie sie ankommen", () => {
    const daten = formulardaten({
      ...GUELTIG,
      geraete: ["baender", "klimmzugstange", "dip-barren"],
    });
    expect(leseEingaben(daten).geraete).toEqual([
      "klimmzugstange",
      "dip-barren",
      "baender",
    ]);
  });

  test("ein doppelt gemeldetes Gerät zählt nur einmal", () => {
    const daten = formulardaten({ ...GUELTIG, geraete: ["ringe", "ringe"] });
    expect(leseEingaben(daten).geraete).toEqual(["ringe"]);
  });
});

describe("leseEingaben: ungültige Angaben", () => {
  test("fehlende Stufe", () => {
    expect(() =>
      leseEingaben(formulardaten({ trainingstage: "3", ziel: "kraft" })),
    ).toThrow(/Erfahrung/);
  });

  test("unbekannte Stufe", () => {
    expect(() =>
      leseEingaben(formulardaten({ ...GUELTIG, stufe: "weltmeister" })),
    ).toThrow(/Erfahrung/);
  });

  test.each(["", "1", "7", "2.5", "drei", " 3"])(
    "ungültige Trainingstage: „%s“",
    (trainingstage) => {
      expect(() =>
        leseEingaben(formulardaten({ ...GUELTIG, trainingstage })),
      ).toThrow(/Trainingstage/);
    },
  );

  test("fehlende Trainingstage", () => {
    expect(() =>
      leseEingaben(formulardaten({ stufe: "anfaenger", ziel: "kraft" })),
    ).toThrow(/Trainingstage/);
  });

  test("unbekanntes Gerät", () => {
    expect(() =>
      leseEingaben(
        formulardaten({ ...GUELTIG, geraete: ["ringe", "hantelbank"] }),
      ),
    ).toThrow(/Gerät/);
  });

  test("fehlendes Ziel", () => {
    expect(() =>
      leseEingaben(formulardaten({ stufe: "anfaenger", trainingstage: "3" })),
    ).toThrow(/Ziel/);
  });

  test("unbekanntes Ziel", () => {
    expect(() =>
      leseEingaben(formulardaten({ ...GUELTIG, ziel: "abnehmen" })),
    ).toThrow(/Ziel/);
  });

  test("eine Datei statt Text wird abgelehnt", () => {
    const daten = formulardaten({ trainingstage: "3", ziel: "kraft" });
    daten.append("stufe", new Blob(["anfaenger"]));
    expect(() => leseEingaben(daten)).toThrow(/Erfahrung/);
  });
});
