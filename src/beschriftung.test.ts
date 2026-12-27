import { describe, expect, test } from "vitest";
import {
  GERAETE_NAMEN,
  STUFEN_NAMEN,
  TAGESTYP_NAMEN,
  ZIEL_NAMEN,
  eingabenText,
  pauseText,
  tagTitel,
  umfangText,
} from "./beschriftung";
import { GERAETE, STUFEN, TAGESTYPEN, ZIELE } from "./typen";

describe("Namen für die Auswahlfelder", () => {
  test("jede Stufe, jedes Ziel, jedes Gerät und jeder Tagestyp hat einen Namen", () => {
    for (const stufe of STUFEN) expect(STUFEN_NAMEN[stufe], stufe).toBeTruthy();
    for (const ziel of ZIELE) expect(ZIEL_NAMEN[ziel], ziel).toBeTruthy();
    for (const geraet of GERAETE)
      expect(GERAETE_NAMEN[geraet], geraet).toBeTruthy();
    for (const typ of TAGESTYPEN) expect(TAGESTYP_NAMEN[typ], typ).toBeTruthy();
  });

  test("die Namen sind ausgeschrieben und mit Umlauten", () => {
    expect(STUFEN_NAMEN.anfaenger).toBe("Anfänger");
    expect(GERAETE_NAMEN.baender).toBe("Widerstandsbänder");
    expect(TAGESTYP_NAMEN.ganzkoerper).toBe("Ganzkörper");
  });
});

describe("tagTitel", () => {
  test("nennt Nummer und Art des Trainingstags", () => {
    expect(tagTitel({ nummer: 1, typ: "ganzkoerper" })).toBe(
      "Tag 1: Ganzkörper",
    );
    expect(tagTitel({ nummer: 4, typ: "unterkoerper" })).toBe(
      "Tag 4: Unterkörper",
    );
    expect(tagTitel({ nummer: 2, typ: "pull" })).toBe("Tag 2: Pull (Ziehen)");
  });
});

describe("umfangText", () => {
  test("Wiederholungen: Sätze × Bereich", () => {
    expect(
      umfangText({ saetze: 3, von: 8, bis: 12, einheit: "wiederholungen" }),
    ).toBe("3 × 8–12 Wiederholungen");
  });

  test("Halteübungen: Sätze × Bereich in Sekunden", () => {
    expect(
      umfangText({ saetze: 4, von: 10, bis: 20, einheit: "sekunden" }),
    ).toBe("4 × 10–20 Sekunden");
  });

  test("sind von und bis gleich, steht nur eine Zahl da", () => {
    expect(
      umfangText({ saetze: 5, von: 5, bis: 5, einheit: "wiederholungen" }),
    ).toBe("5 × 5 Wiederholungen");
  });
});

describe("pauseText", () => {
  test("nennt den Bereich in Sekunden", () => {
    expect(pauseText({ von: 60, bis: 90 })).toBe("60–90 Sekunden");
    expect(pauseText({ von: 120, bis: 180 })).toBe("120–180 Sekunden");
  });

  test("sind von und bis gleich, steht nur eine Zahl da", () => {
    expect(pauseText({ von: 60, bis: 60 })).toBe("60 Sekunden");
  });
});

describe("eingabenText", () => {
  test("fasst die Angaben in einer Zeile zusammen", () => {
    expect(
      eingabenText({
        stufe: "fortgeschritten",
        trainingstage: 4,
        geraete: ["klimmzugstange", "baender"],
        ziel: "kraft",
      }),
    ).toBe(
      "Fortgeschritten · 4 Tage pro Woche · Klimmzugstange, Widerstandsbänder · Ziel: Kraft",
    );
  });

  test("ohne Geräte steht „ohne Geräte“ da", () => {
    expect(
      eingabenText({
        stufe: "anfaenger",
        trainingstage: 3,
        geraete: [],
        ziel: "muskelaufbau",
      }),
    ).toBe("Anfänger · 3 Tage pro Woche · ohne Geräte · Ziel: Muskelaufbau");
  });
});
