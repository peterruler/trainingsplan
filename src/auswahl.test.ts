import { describe, expect, test } from "vitest";
import { hoechsteStufeFuer, istErlaubt, waehleUebungen } from "./auswahl";
import { GERAETE } from "./typen";
import type { Bewegungsmuster, Geraet, Stufe, Uebung } from "./typen";

function uebung(
  id: string,
  muster: Bewegungsmuster,
  stufe: Stufe,
  geraete: readonly Geraet[] = [],
): Uebung {
  return {
    id,
    name: id,
    leichtereVariante: `${id} leichter`,
    muster,
    stufe,
    geraete,
    einheit: "wiederholungen",
  };
}

function ids(liste: readonly Uebung[]): string[] {
  return liste.map((u) => u.id);
}

// Kleine, feste Liste nur für diese Tests – unabhängig von der echten Übungsdatenbank.
const LISTE: readonly Uebung[] = [
  uebung("liegestuetze", "druecken", "anfaenger"),
  uebung("knie-liegestuetze", "druecken", "anfaenger"),
  uebung("pike-push-ups", "druecken", "fortgeschritten"),
  uebung("dips", "druecken", "fortgeschritten", ["dip-barren"]),
  uebung("ring-dips", "druecken", "profi", ["ringe"]),
  uebung("handstand-liegestuetze", "druecken", "profi"),
  uebung("tischrudern", "ziehen", "anfaenger"),
  uebung("klimmzuege", "ziehen", "fortgeschritten", ["klimmzugstange"]),
  uebung("band-klimmzuege", "ziehen", "anfaenger", [
    "klimmzugstange",
    "baender",
  ]),
  uebung("kniebeugen", "beine", "anfaenger"),
];

describe("istErlaubt: Geräte", () => {
  test("eine Übung ohne Gerät ist auch ohne Geräte erlaubt", () => {
    expect(
      istErlaubt(uebung("a", "druecken", "anfaenger"), {
        stufe: "anfaenger",
        geraete: [],
      }),
    ).toBe(true);
  });

  test("eine Übung ohne Gerät bleibt erlaubt, wenn Geräte vorhanden sind", () => {
    expect(
      istErlaubt(uebung("a", "druecken", "anfaenger"), {
        stufe: "anfaenger",
        geraete: GERAETE,
      }),
    ).toBe(true);
  });

  test("fehlt das nötige Gerät, ist die Übung nicht erlaubt", () => {
    const dips = uebung("dips", "druecken", "anfaenger", ["dip-barren"]);
    expect(istErlaubt(dips, { stufe: "profi", geraete: [] })).toBe(false);
    expect(
      istErlaubt(dips, {
        stufe: "profi",
        geraete: ["klimmzugstange", "ringe", "baender"],
      }),
    ).toBe(false);
  });

  test("ist das nötige Gerät vorhanden, ist die Übung erlaubt", () => {
    const dips = uebung("dips", "druecken", "anfaenger", ["dip-barren"]);
    expect(
      istErlaubt(dips, { stufe: "anfaenger", geraete: ["dip-barren"] }),
    ).toBe(true);
  });

  test("braucht eine Übung zwei Geräte, müssen beide vorhanden sein", () => {
    const mitBand = uebung("band-klimmzuege", "ziehen", "anfaenger", [
      "klimmzugstange",
      "baender",
    ]);
    expect(
      istErlaubt(mitBand, { stufe: "anfaenger", geraete: ["klimmzugstange"] }),
    ).toBe(false);
    expect(
      istErlaubt(mitBand, { stufe: "anfaenger", geraete: ["baender"] }),
    ).toBe(false);
    expect(
      istErlaubt(mitBand, {
        stufe: "anfaenger",
        geraete: ["baender", "klimmzugstange"],
      }),
    ).toBe(true);
  });
});

describe("istErlaubt: Erfahrungsstufe", () => {
  test.each<[Stufe, Stufe, boolean]>([
    ["anfaenger", "anfaenger", true],
    ["anfaenger", "fortgeschritten", false],
    ["anfaenger", "profi", false],
    ["fortgeschritten", "anfaenger", true],
    ["fortgeschritten", "fortgeschritten", true],
    ["fortgeschritten", "profi", false],
    ["profi", "anfaenger", true],
    ["profi", "fortgeschritten", true],
    ["profi", "profi", true],
  ])(
    "Nutzer %s, Übung ab %s → erlaubt: %s",
    (nutzer, mindeststufe, erwartet) => {
      expect(
        istErlaubt(uebung("a", "druecken", mindeststufe), {
          stufe: nutzer,
          geraete: [],
        }),
      ).toBe(erwartet);
    },
  );
});

describe("waehleUebungen", () => {
  test("liefert nur Übungen des gewünschten Bewegungsmusters", () => {
    const auswahl = waehleUebungen(LISTE, "beine", 3, {
      stufe: "profi",
      geraete: GERAETE,
    });
    expect(ids(auswahl)).toEqual(["kniebeugen"]);
  });

  test("Anfänger ohne Geräte bekommen nur Anfänger-Übungen ohne Gerät", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 3, {
      stufe: "anfaenger",
      geraete: [],
    });
    expect(ids(auswahl)).toEqual(["liegestuetze", "knie-liegestuetze"]);
  });

  test("die schwersten erlaubten Übungen kommen zuerst, leichtere füllen auf", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 3, {
      stufe: "fortgeschritten",
      geraete: [],
    });
    expect(ids(auswahl)).toEqual([
      "pike-push-ups",
      "liegestuetze",
      "knie-liegestuetze",
    ]);
  });

  test("bei gleicher Stufe entscheidet die Reihenfolge der Liste", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 2, {
      stufe: "fortgeschritten",
      geraete: ["dip-barren"],
    });
    expect(ids(auswahl)).toEqual(["pike-push-ups", "dips"]);
  });

  test("Profis mit Ringen bekommen die Profi-Übungen zuerst", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 3, {
      stufe: "profi",
      geraete: ["ringe"],
    });
    expect(ids(auswahl)).toEqual([
      "ring-dips",
      "handstand-liegestuetze",
      "pike-push-ups",
    ]);
  });

  test("ohne das passende Gerät fällt die Geräte-Übung weg", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 1, {
      stufe: "profi",
      geraete: [],
    });
    expect(ids(auswahl)).toEqual(["handstand-liegestuetze"]);
  });

  test("eine Übung mit zwei Geräten kommt nur, wenn beide vorhanden sind", () => {
    const nurStange = waehleUebungen(LISTE, "ziehen", 3, {
      stufe: "anfaenger",
      geraete: ["klimmzugstange"],
    });
    const beide = waehleUebungen(LISTE, "ziehen", 3, {
      stufe: "anfaenger",
      geraete: ["klimmzugstange", "baender"],
    });
    expect(ids(nurStange)).toEqual(["tischrudern"]);
    expect(ids(beide)).toEqual(["tischrudern", "band-klimmzuege"]);
  });

  test("liefert genau die gewünschte Anzahl, wenn genug Übungen passen", () => {
    const auswahl = waehleUebungen(LISTE, "druecken", 4, {
      stufe: "profi",
      geraete: GERAETE,
    });
    expect(auswahl).toHaveLength(4);
  });

  test("liefert weniger Übungen, wenn nicht genug passen", () => {
    const auswahl = waehleUebungen(LISTE, "ziehen", 3, {
      stufe: "anfaenger",
      geraete: [],
    });
    expect(ids(auswahl)).toEqual(["tischrudern"]);
  });

  test("liefert keine Übung doppelt", () => {
    const auswahl = ids(
      waehleUebungen(LISTE, "druecken", 6, {
        stufe: "profi",
        geraete: GERAETE,
      }),
    );
    expect(new Set(auswahl).size).toBe(auswahl.length);
  });

  test("Anzahl 0 ergibt eine leere Auswahl", () => {
    expect(
      waehleUebungen(LISTE, "druecken", 0, {
        stufe: "profi",
        geraete: GERAETE,
      }),
    ).toEqual([]);
  });

  test("eine leere Übungsliste ergibt eine leere Auswahl", () => {
    expect(
      waehleUebungen([], "druecken", 3, { stufe: "profi", geraete: GERAETE }),
    ).toEqual([]);
  });

  test("gleiche Eingaben ergeben dieselbe Auswahl", () => {
    const kriterien = {
      stufe: "profi",
      geraete: ["ringe", "dip-barren"],
    } as const;
    const erste = waehleUebungen(LISTE, "druecken", 3, kriterien);
    const zweite = waehleUebungen(LISTE, "druecken", 3, kriterien);
    expect(ids(zweite)).toEqual(ids(erste));
  });

  test("die Reihenfolge der angegebenen Geräte spielt keine Rolle", () => {
    const a = waehleUebungen(LISTE, "druecken", 4, {
      stufe: "profi",
      geraete: ["ringe", "dip-barren"],
    });
    const b = waehleUebungen(LISTE, "druecken", 4, {
      stufe: "profi",
      geraete: ["dip-barren", "ringe"],
    });
    expect(ids(b)).toEqual(ids(a));
  });

  test("verändert die übergebene Übungsliste nicht", () => {
    const eingefroren = Object.freeze([...LISTE]);
    const vorher = ids(eingefroren);
    waehleUebungen(eingefroren, "druecken", 3, {
      stufe: "profi",
      geraete: GERAETE,
    });
    expect(ids(eingefroren)).toEqual(vorher);
  });
});

describe("hoechsteStufeFuer: Ausdauer wählt leichtere Übungen", () => {
  test.each<[Stufe, Stufe]>([
    ["anfaenger", "anfaenger"],
    ["fortgeschritten", "anfaenger"],
    ["profi", "fortgeschritten"],
  ])("Ausdauer: %s wählt höchstens aus Stufe %s", (stufe, erwartet) => {
    expect(hoechsteStufeFuer(stufe, "ausdauer")).toBe(erwartet);
  });

  test.each<Stufe>(["anfaenger", "fortgeschritten", "profi"])(
    "Kraft und Muskelaufbau: %s wählt bis zur eigenen Stufe",
    (stufe) => {
      expect(hoechsteStufeFuer(stufe, "kraft")).toBe(stufe);
      expect(hoechsteStufeFuer(stufe, "muskelaufbau")).toBe(stufe);
    },
  );
});

describe("waehleUebungen: Wechsel über die Woche", () => {
  // Der Durchgang zählt, zum wievielten Mal das Bewegungsmuster in der Woche drankommt (ab 0).
  // Gewählt wird Stufe für Stufe, die schwerste zuerst. Gewechselt wird nur innerhalb einer Stufe,
  // und nur, wenn sie mehr Übungen hat als gebraucht werden. So wird kein Tag leichter als der erste.
  const profiMitAllem = { stufe: "profi", geraete: GERAETE } as const;
  const STUFENFOLGE = ["anfaenger", "fortgeschritten", "profi"];

  test("Durchgang 0 ergibt dieselbe Auswahl wie ohne Angabe", () => {
    const ohne = waehleUebungen(LISTE, "druecken", 3, profiMitAllem);
    const mit = waehleUebungen(LISTE, "druecken", 3, profiMitAllem, 0);
    expect(ids(mit)).toEqual(ids(ohne));
  });

  test("hat die schwerste Stufe mehr Übungen als gebraucht, wechseln sie reihum", () => {
    expect(ids(waehleUebungen(LISTE, "druecken", 1, profiMitAllem, 0))).toEqual(
      ["ring-dips"],
    );
    expect(ids(waehleUebungen(LISTE, "druecken", 1, profiMitAllem, 1))).toEqual(
      ["handstand-liegestuetze"],
    );
    expect(ids(waehleUebungen(LISTE, "druecken", 1, profiMitAllem, 2))).toEqual(
      ["ring-dips"],
    );
  });

  test("hat die schwerste Stufe genau so viele Übungen wie gebraucht, bleibt die Auswahl gleich", () => {
    for (let durchgang = 0; durchgang < 4; durchgang++) {
      expect(
        ids(waehleUebungen(LISTE, "druecken", 2, profiMitAllem, durchgang)),
      ).toEqual(["ring-dips", "handstand-liegestuetze"]);
    }
  });

  test("die schwersten Übungen bleiben jeden Tag, gewechselt wird nur beim Auffüllen", () => {
    expect(ids(waehleUebungen(LISTE, "druecken", 3, profiMitAllem, 0))).toEqual(
      ["ring-dips", "handstand-liegestuetze", "pike-push-ups"],
    );
    expect(ids(waehleUebungen(LISTE, "druecken", 3, profiMitAllem, 1))).toEqual(
      ["ring-dips", "handstand-liegestuetze", "dips"],
    );
    expect(ids(waehleUebungen(LISTE, "druecken", 3, profiMitAllem, 2))).toEqual(
      ["ring-dips", "handstand-liegestuetze", "pike-push-ups"],
    );
  });

  test("Fortgeschrittene ohne Geräte behalten ihre schwerste Übung und wechseln die leichtere", () => {
    const kriterien = { stufe: "fortgeschritten", geraete: [] } as const;
    expect(ids(waehleUebungen(LISTE, "druecken", 2, kriterien, 0))).toEqual([
      "pike-push-ups",
      "liegestuetze",
    ]);
    expect(ids(waehleUebungen(LISTE, "druecken", 2, kriterien, 1))).toEqual([
      "pike-push-ups",
      "knie-liegestuetze",
    ]);
    expect(ids(waehleUebungen(LISTE, "druecken", 2, kriterien, 2))).toEqual([
      "pike-push-ups",
      "liegestuetze",
    ]);
  });

  test("innerhalb einer Stufe rückt die Auswahl je Durchgang um eine Übung weiter", () => {
    const drei = [
      uebung("a", "beine", "anfaenger"),
      uebung("b", "beine", "anfaenger"),
      uebung("c", "beine", "anfaenger"),
    ];
    const kriterien = { stufe: "anfaenger", geraete: [] } as const;
    expect(ids(waehleUebungen(drei, "beine", 2, kriterien, 0))).toEqual([
      "a",
      "b",
    ]);
    expect(ids(waehleUebungen(drei, "beine", 2, kriterien, 1))).toEqual([
      "b",
      "c",
    ]);
    expect(ids(waehleUebungen(drei, "beine", 2, kriterien, 2))).toEqual([
      "a",
      "c",
    ]);
    expect(ids(waehleUebungen(drei, "beine", 2, kriterien, 3))).toEqual([
      "a",
      "b",
    ]);
  });

  test("passen nur so viele Übungen, wie der Tag braucht, bleibt die Auswahl in jedem Durchgang gleich", () => {
    const kriterien = { stufe: "anfaenger", geraete: [] } as const;
    for (let durchgang = 0; durchgang < 4; durchgang++) {
      expect(
        ids(waehleUebungen(LISTE, "druecken", 2, kriterien, durchgang)),
      ).toEqual(["liegestuetze", "knie-liegestuetze"]);
      expect(
        ids(waehleUebungen(LISTE, "ziehen", 3, kriterien, durchgang)),
      ).toEqual(["tischrudern"]);
    }
  });

  test.each([1, 2, 3, 4, 5])(
    "bei %i Übungen je Tag ist kein Durchgang leichter als der erste",
    (anzahl) => {
      const stufenIm = (durchgang: number) =>
        waehleUebungen(LISTE, "druecken", anzahl, profiMitAllem, durchgang).map(
          (u) => u.stufe,
        );
      for (let durchgang = 1; durchgang < 8; durchgang++) {
        expect(stufenIm(durchgang)).toEqual(stufenIm(0));
      }
    },
  );

  test("in jedem Durchgang: richtige Anzahl, keine Übung doppelt, die schwerste zuerst", () => {
    for (let durchgang = 0; durchgang < 8; durchgang++) {
      const auswahl = waehleUebungen(
        LISTE,
        "druecken",
        3,
        profiMitAllem,
        durchgang,
      );
      const rang = auswahl.map((u) => STUFENFOLGE.indexOf(u.stufe));
      expect(auswahl).toHaveLength(3);
      expect(new Set(ids(auswahl)).size).toBe(3);
      expect(rang).toEqual([...rang].sort((a, b) => b - a));
    }
  });

  test.each([-1, 1.5, Number.NaN])(
    "lehnt den ungültigen Durchgang %s mit einer Fehlermeldung ab",
    (durchgang) => {
      expect(() =>
        waehleUebungen(LISTE, "druecken", 2, profiMitAllem, durchgang),
      ).toThrow(/Durchgang/);
    },
  );
});
