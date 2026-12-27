import { describe, expect, test } from "vitest";
import { BEWEGUNGSMUSTER, EINHEITEN, GERAETE, STUFEN } from "./typen";
import type { Geraet } from "./typen";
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

// Stichwörter, an denen der Test ein Gerät im Variantentext erkennt (Groß-/Kleinschreibung egal).
// Eine Variante darf ein Stichwort nur nennen, wenn die Übung mindestens eines der zugehörigen Geräte braucht.
// Die Liste ist bewusst weit gefasst: Ein falscher Treffer fällt im Test auf, ein übersehenes Gerät nicht.
// - „Ring“ zählt nur am Wortanfang (oder als „Turnring“), damit „geringer“ und „springen“ keine Ringe sind.
// - Hängen, Klimmzüge und Dips gehen nicht nur an Stange bzw. Barren, sondern auch an den Ringen.
const GERAETE_STICHWOERTER: readonly {
  wort: string;
  muster: RegExp;
  geraete: readonly Geraet[];
}[] = [
  { wort: "Band", muster: /band|bänder/i, geraete: ["baender"] },
  { wort: "Ring", muster: /(?<![a-zäöüß])ring|turnring/i, geraete: ["ringe"] },
  { wort: "Stange", muster: /stange/i, geraete: ["klimmzugstange"] },
  { wort: "Hang", muster: /hang|häng/i, geraete: ["klimmzugstange", "ringe"] },
  { wort: "Klimmzug", muster: /klimmz/i, geraete: ["klimmzugstange", "ringe"] },
  { wort: "Barren", muster: /barren/i, geraete: ["dip-barren"] },
  { wort: "Dip", muster: /dip/i, geraete: ["dip-barren", "ringe"] },
];

/** Liefert die Stichwörter aus dem Text, für die keines der zugehörigen Geräte vorhanden ist. */
function fremdeGeraete(text: string, vorhanden: readonly Geraet[]): string[] {
  return GERAETE_STICHWOERTER.filter(
    (stichwort) =>
      stichwort.muster.test(text) &&
      !stichwort.geraete.some((geraet) => vorhanden.includes(geraet)),
  ).map((stichwort) => stichwort.wort);
}

describe("Übungsdatenbank: leichtere Variante", () => {
  // Richtwert: Die Variante ist ein kurzer Name oder eine knappe Beschreibung, kein Absatz.
  const MAX_LAENGE = 60;

  test("jede Übung hat eine ausgefüllte leichtere Variante", () => {
    const leer = UEBUNGEN.filter((u) => u.leichtereVariante.trim() === "").map(
      (u) => u.id,
    );
    expect(leer).toEqual([]);
  });

  test("keine Variante ist einfach der Name der eigenen Übung", () => {
    const gleich = UEBUNGEN.filter(
      (u) =>
        u.leichtereVariante.trim().toLowerCase() ===
        u.name.trim().toLowerCase(),
    ).map((u) => u.id);
    expect(gleich).toEqual([]);
  });

  test(`jede Variante ist höchstens ${MAX_LAENGE} Zeichen lang`, () => {
    const zuLang = UEBUNGEN.filter(
      (u) => u.leichtereVariante.length > MAX_LAENGE,
    ).map((u) => `${u.id} (${u.leichtereVariante.length} Zeichen)`);
    expect(zuLang).toEqual([]);
  });

  test.each<[string, readonly Geraet[], string[]]>([
    ["Klimmzüge mit Band", ["klimmzugstange"], ["Band"]],
    ["Klimmzüge mit Bändern", ["klimmzugstange", "baender"], []],
    ["Negativ-Klimmzüge", ["klimmzugstange"], []],
    ["Negativ-Klimmzüge", [], ["Klimmzug"]],
    ["Negative Ring-Dips", ["ringe"], []],
    ["Stütz am Barren halten", ["ringe"], ["Barren"]],
    ["Knieheben im Hang an der Stange", ["dip-barren"], ["Stange", "Hang"]],
    ["Springen mit geringerer Höhe an der Wand", [], []],
  ])(
    "Geräteprüfung: „%s“ mit Geräten %j → fremde Stichwörter %j",
    (text, vorhanden, erwartet) => {
      expect(fremdeGeraete(text, vorhanden)).toEqual(erwartet);
    },
  );

  test("keine Variante nennt ein Gerät, das die Übung nicht braucht", () => {
    const ungueltig = UEBUNGEN.flatMap((u) =>
      fremdeGeraete(u.leichtereVariante, u.geraete).map(
        (wort) => `${u.id}: nennt „${wort}“`,
      ),
    );
    expect(ungueltig).toEqual([]);
  });

  test("heißt eine Variante wie eine andere Übung, ist diese nicht schwerer und braucht kein weiteres Gerät", () => {
    const ungueltig = UEBUNGEN.filter((u) => {
      const andere = UEBUNGEN.find(
        (kandidat) =>
          kandidat.id !== u.id &&
          kandidat.name.trim().toLowerCase() ===
            u.leichtereVariante.trim().toLowerCase(),
      );
      return (
        andere !== undefined &&
        (STUFEN.indexOf(andere.stufe) > STUFEN.indexOf(u.stufe) ||
          andere.geraete.some((geraet) => !u.geraete.includes(geraet)))
      );
    }).map((u) => u.id);
    expect(ungueltig).toEqual([]);
  });
});
