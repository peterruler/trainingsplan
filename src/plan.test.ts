import { describe, expect, test } from "vitest";
import { bedarfFuer, tagestypenFuer } from "./aufteilung";
import { pauseFuer } from "./pause";
import { erstellePlan } from "./plan";
import {
  BEWEGUNGSMUSTER,
  GERAETE,
  STUFEN,
  TRAININGSTAGE,
  ZIELE,
} from "./typen";
import type { Eingaben, Geraet, Plan, Uebung, Ziel } from "./typen";
import { UEBUNGEN } from "./uebungen";
import { umfangFuer } from "./umfang";

// Kleine, feste Liste: je Bewegungsmuster 3 Anfänger-Übungen ohne Gerät, dazu einige schwerere.
const LISTE: readonly Uebung[] = [
  ...BEWEGUNGSMUSTER.flatMap((muster) =>
    [1, 2, 3].map((nr): Uebung => ({
      id: `${muster}-${nr}`,
      name: `${muster} ${nr}`,
      leichtereVariante: `${muster} ${nr} leichter`,
      muster,
      stufe: "anfaenger",
      geraete: [],
      einheit: muster === "rumpf" && nr === 1 ? "sekunden" : "wiederholungen",
    })),
  ),
  {
    id: "dips",
    name: "Dips",
    leichtereVariante: "Negativ-Dips",
    muster: "druecken",
    stufe: "fortgeschritten",
    geraete: ["dip-barren"],
    einheit: "wiederholungen",
  },
  {
    id: "klimmzuege",
    name: "Klimmzüge",
    leichtereVariante: "Negativ-Klimmzüge",
    muster: "ziehen",
    stufe: "fortgeschritten",
    geraete: ["klimmzugstange"],
    einheit: "wiederholungen",
  },
  {
    id: "muscle-up",
    name: "Muscle-up",
    leichtereVariante: "Hohe Klimmzüge",
    muster: "ziehen",
    stufe: "profi",
    geraete: ["klimmzugstange"],
    einheit: "wiederholungen",
  },
];

/** Alle 16 Kombinationen aus den 4 Geräten, von „keine“ bis „alle“. */
function alleGeraeteKombinationen(): Geraet[][] {
  const kombinationen: Geraet[][] = [];
  for (let maske = 0; maske < 2 ** GERAETE.length; maske++) {
    kombinationen.push(
      GERAETE.filter((_, index) => (maske & (1 << index)) !== 0),
    );
  }
  return kombinationen;
}

/** Alle 720 möglichen Eingaben: 3 Stufen × 5 Tageszahlen × 16 Gerätekombinationen × 3 Ziele. */
function alleEingaben(): Eingaben[] {
  const alle: Eingaben[] = [];
  for (const stufe of STUFEN)
    for (const trainingstage of TRAININGSTAGE)
      for (const geraete of alleGeraeteKombinationen())
        for (const ziel of ZIELE)
          alle.push({ stufe, trainingstage, geraete, ziel });
  return alle;
}

function beschreibe(eingaben: Eingaben): string {
  const geraete =
    eingaben.geraete.length > 0 ? eingaben.geraete.join("+") : "ohne Geräte";
  return `${eingaben.stufe}, ${eingaben.trainingstage} Tage, ${geraete}, ${eingaben.ziel}`;
}

/** Prüft einen Plan gegen alle Regeln und liefert die Verstöße als lesbare Sätze. */
function verstoesse(eingaben: Eingaben, plan: Plan): string[] {
  const wo = beschreibe(eingaben);
  const gefunden: string[] = [];
  const erwarteteTypen = tagestypenFuer(eingaben.trainingstage);

  if (plan.tage.length !== eingaben.trainingstage) {
    gefunden.push(
      `${wo}: ${plan.tage.length} statt ${eingaben.trainingstage} Trainingstage`,
    );
  }

  plan.tage.forEach((tag, index) => {
    const tagName = `${wo}, Tag ${index + 1}`;
    if (tag.nummer !== index + 1)
      gefunden.push(`${tagName}: trägt die Nummer ${tag.nummer}`);
    if (tag.typ !== erwarteteTypen[index])
      gefunden.push(
        `${tagName}: Typ ${tag.typ} statt ${erwarteteTypen[index]}`,
      );

    const bedarf = bedarfFuer(tag.typ);
    for (const muster of BEWEGUNGSMUSTER) {
      const anzahl = tag.uebungen.filter(
        (eintrag) => eintrag.uebung.muster === muster,
      ).length;
      if (anzahl !== bedarf[muster]) {
        gefunden.push(
          `${tagName}: ${anzahl} statt ${bedarf[muster]} Übungen für ${muster}`,
        );
      }
    }

    const ids = tag.uebungen.map((eintrag) => eintrag.uebung.id);
    if (new Set(ids).size !== ids.length)
      gefunden.push(`${tagName}: eine Übung kommt doppelt vor`);

    for (const { uebung, umfang, pause } of tag.uebungen) {
      const fehlend = uebung.geraete.filter(
        (geraet) => !eingaben.geraete.includes(geraet),
      );
      if (fehlend.length > 0)
        gefunden.push(`${tagName}: ${uebung.id} braucht ${fehlend.join(", ")}`);

      if (STUFEN.indexOf(uebung.stufe) > STUFEN.indexOf(eingaben.stufe)) {
        gefunden.push(
          `${tagName}: ${uebung.id} (ab ${uebung.stufe}) ist zu schwer für ${eingaben.stufe}`,
        );
      }

      const erwartet = umfangFuer(
        eingaben.ziel,
        eingaben.stufe,
        uebung.einheit,
      );
      if (JSON.stringify(umfang) !== JSON.stringify(erwartet)) {
        gefunden.push(`${tagName}: ${uebung.id} hat einen falschen Umfang`);
      }

      if (JSON.stringify(pause) !== JSON.stringify(pauseFuer(eingaben.ziel))) {
        gefunden.push(`${tagName}: ${uebung.id} hat eine falsche Pause`);
      }
    }
  });

  return gefunden;
}

describe("erstellePlan mit fester Testliste", () => {
  const anfaenger: Eingaben = {
    stufe: "anfaenger",
    trainingstage: 3,
    geraete: [],
    ziel: "muskelaufbau",
  };

  test("3 Tage: drei Ganzkörper-Tage, nummeriert von 1 bis 3", () => {
    const plan = erstellePlan(anfaenger, LISTE);
    expect(plan.tage.map((tag) => tag.nummer)).toEqual([1, 2, 3]);
    expect(plan.tage.map((tag) => tag.typ)).toEqual([
      "ganzkoerper",
      "ganzkoerper",
      "ganzkoerper",
    ]);
  });

  test("ein Ganzkörper-Tag enthält 2 Drücken, 2 Ziehen, 1 Beine, 1 Rumpf", () => {
    const tag = erstellePlan(anfaenger, LISTE).tage[0];
    const muster = tag?.uebungen.map((eintrag) => eintrag.uebung.muster).sort();
    expect(muster).toEqual([
      "beine",
      "druecken",
      "druecken",
      "rumpf",
      "ziehen",
      "ziehen",
    ]);
  });

  test("4 Tage: Oberkörper-Tage ohne Beine, Unterkörper-Tage ohne Drücken und Ziehen", () => {
    const plan = erstellePlan({ ...anfaenger, trainingstage: 4 }, LISTE);
    const musterJeTag = plan.tage.map(
      (tag) => new Set(tag.uebungen.map((eintrag) => eintrag.uebung.muster)),
    );
    expect(plan.tage.map((tag) => tag.typ)).toEqual([
      "oberkoerper",
      "unterkoerper",
      "oberkoerper",
      "unterkoerper",
    ]);
    expect([...(musterJeTag[0] ?? [])].sort()).toEqual(["druecken", "ziehen"]);
    expect([...(musterJeTag[1] ?? [])].sort()).toEqual(["beine", "rumpf"]);
  });

  test("Muskelaufbau für Anfänger: 3 Sätze mit 8 bis 12 Wiederholungen", () => {
    const eintraege = erstellePlan(anfaenger, LISTE).tage.flatMap(
      (tag) => tag.uebungen,
    );
    const dynamisch = eintraege.filter(
      (eintrag) => eintrag.uebung.einheit === "wiederholungen",
    );
    expect(dynamisch.length).toBeGreaterThan(0);
    for (const eintrag of dynamisch) {
      expect(eintrag.umfang).toEqual({
        saetze: 3,
        von: 8,
        bis: 12,
        einheit: "wiederholungen",
      });
    }
  });

  test("Halteübungen stehen in Sekunden im Plan", () => {
    // Unterkörper-Tag: 2 Rumpf-Übungen, darunter die Halteübung "rumpf-1".
    const plan = erstellePlan({ ...anfaenger, trainingstage: 4 }, LISTE);
    const halten = plan.tage
      .flatMap((tag) => tag.uebungen)
      .filter((eintrag) => eintrag.uebung.id === "rumpf-1");
    expect(halten.length).toBeGreaterThan(0);
    for (const eintrag of halten) {
      expect(eintrag.umfang).toEqual({
        saetze: 3,
        von: 20,
        bis: 40,
        einheit: "sekunden",
      });
    }
  });

  test.each<[Ziel, number, number]>([
    ["kraft", 120, 180],
    ["muskelaufbau", 60, 90],
    ["ausdauer", 30, 45],
  ])(
    "%s: jede Übung hat %i bis %i Sekunden Pause zwischen den Sätzen",
    (ziel, von, bis) => {
      // 4 Tage: Der Plan enthält dynamische Übungen und die Halteübung "rumpf-1".
      const eintraege = erstellePlan(
        { ...anfaenger, trainingstage: 4, ziel },
        LISTE,
      ).tage.flatMap((tag) => tag.uebungen);
      expect(eintraege.length).toBeGreaterThan(0);
      for (const eintrag of eintraege) {
        expect(eintrag.pause).toEqual({ von, bis });
      }
    },
  );

  test("die Pause hängt nicht von Stufe oder Geräten ab", () => {
    for (const stufe of STUFEN) {
      for (const geraete of [[], GERAETE]) {
        const eintraege = erstellePlan(
          { ...anfaenger, stufe, geraete, ziel: "kraft" },
          LISTE,
        ).tage.flatMap((tag) => tag.uebungen);
        expect(eintraege.length).toBeGreaterThan(0);
        for (const eintrag of eintraege) {
          expect(eintrag.pause).toEqual({ von: 120, bis: 180 });
        }
      }
    }
  });

  test("Anfänger bekommen keine Übung über ihrer Stufe, auch mit allen Geräten", () => {
    const plan = erstellePlan({ ...anfaenger, geraete: GERAETE }, LISTE);
    const stufen = new Set(
      plan.tage
        .flatMap((tag) => tag.uebungen)
        .map((eintrag) => eintrag.uebung.stufe),
    );
    expect([...stufen]).toEqual(["anfaenger"]);
  });

  test("ohne Geräte kommt keine Geräte-Übung in den Plan, auch nicht für Profis", () => {
    const plan = erstellePlan({ ...anfaenger, stufe: "profi" }, LISTE);
    const mitGeraet = plan.tage
      .flatMap((tag) => tag.uebungen)
      .filter((eintrag) => eintrag.uebung.geraete.length > 0);
    expect(mitGeraet).toEqual([]);
  });

  test("Profis mit Klimmzugstange bekommen die schwerste Zug-Übung", () => {
    const plan = erstellePlan(
      { ...anfaenger, stufe: "profi", geraete: ["klimmzugstange"] },
      LISTE,
    );
    const ids =
      plan.tage[0]?.uebungen.map((eintrag) => eintrag.uebung.id) ?? [];
    expect(ids).toContain("muscle-up");
    expect(ids).toContain("klimmzuege");
    expect(ids).not.toContain("dips");
  });

  test("gleiche Eingaben ergeben denselben Plan", () => {
    expect(erstellePlan(anfaenger, LISTE)).toEqual(
      erstellePlan(anfaenger, LISTE),
    );
  });

  test("die Reihenfolge der angegebenen Geräte ändert den Plan nicht", () => {
    const a = erstellePlan(
      {
        ...anfaenger,
        stufe: "profi",
        geraete: ["klimmzugstange", "dip-barren"],
      },
      LISTE,
    );
    const b = erstellePlan(
      {
        ...anfaenger,
        stufe: "profi",
        geraete: ["dip-barren", "klimmzugstange"],
      },
      LISTE,
    );
    expect(b).toEqual(a);
  });

  test("verändert weder die Eingaben noch die Übungsliste", () => {
    const eingaben: Eingaben = {
      stufe: "profi",
      trainingstage: 5,
      geraete: ["ringe", "klimmzugstange"],
      ziel: "kraft",
    };
    const eingabenVorher = structuredClone(eingaben);
    const liste = Object.freeze([...LISTE]);
    erstellePlan(eingaben, liste);
    expect(eingaben).toEqual(eingabenVorher);
    expect(liste).toEqual(LISTE);
  });

  test("lehnt eine ungültige Zahl von Trainingstagen mit einer Fehlermeldung ab", () => {
    expect(() =>
      erstellePlan({ ...anfaenger, trainingstage: 7 as never }, LISTE),
    ).toThrow(/Trainingstage/);
  });
});

describe("erstellePlan mit der echten Übungsdatenbank", () => {
  test("es gibt 720 verschiedene Eingaben", () => {
    expect(alleEingaben()).toHaveLength(720);
  });

  test("jede der 720 Eingaben ergibt einen vollständigen Plan, der zu Geräten, Stufe und Ziel passt", () => {
    const gefunden = alleEingaben().flatMap((eingaben) =>
      verstoesse(eingaben, erstellePlan(eingaben)),
    );
    // Nur die ersten Verstöße zeigen, damit die Meldung lesbar bleibt.
    expect(gefunden.slice(0, 10)).toEqual([]);
  });

  test("jede der 720 Eingaben ergibt bei zwei Aufrufen denselben Plan", () => {
    const abweichend = alleEingaben()
      .filter(
        (eingaben) =>
          JSON.stringify(erstellePlan(eingaben)) !==
          JSON.stringify(erstellePlan(eingaben)),
      )
      .map(beschreibe);
    expect(abweichend.slice(0, 10)).toEqual([]);
  });

  test("ohne Übungsliste nutzt erstellePlan die echte Übungsdatenbank", () => {
    const eingaben: Eingaben = {
      stufe: "fortgeschritten",
      trainingstage: 4,
      geraete: ["ringe"],
      ziel: "ausdauer",
    };
    expect(erstellePlan(eingaben)).toEqual(erstellePlan(eingaben, UEBUNGEN));
  });

  test("Profis mit allen Geräten bekommen mindestens eine Profi-Übung", () => {
    const plan = erstellePlan({
      stufe: "profi",
      trainingstage: 3,
      geraete: GERAETE,
      ziel: "kraft",
    });
    const stufen = plan.tage
      .flatMap((tag) => tag.uebungen)
      .map((eintrag) => eintrag.uebung.stufe);
    expect(stufen).toContain("profi");
  });

  test("jede Übung in jedem der 720 Pläne trägt eine ausgefüllte leichtere Variante", () => {
    const ohneVariante = new Set(
      alleEingaben()
        .flatMap((eingaben) => erstellePlan(eingaben).tage)
        .flatMap((tag) => tag.uebungen)
        .filter((eintrag) => eintrag.uebung.leichtereVariante.trim() === "")
        .map((eintrag) => eintrag.uebung.id),
    );
    expect([...ohneVariante]).toEqual([]);
  });
});
