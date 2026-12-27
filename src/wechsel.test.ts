import { describe, expect, test } from "vitest";
import { hoechsteStufeFuer } from "./auswahl";
import { erstellePlan } from "./plan";
import {
  BEWEGUNGSMUSTER,
  GERAETE,
  STUFEN,
  TRAININGSTAGE,
  ZIELE,
} from "./typen";
import type { Bewegungsmuster, Eingaben, Geraet, Plan, Uebung } from "./typen";

/** Übungen eines Bewegungsmusters je Trainingstag; Tage ohne dieses Muster fehlen. */
function uebungenJeTag(plan: Plan, muster: Bewegungsmuster): Uebung[][] {
  return plan.tage
    .map((tag) =>
      tag.uebungen
        .map((eintrag) => eintrag.uebung)
        .filter((uebung) => uebung.muster === muster),
    )
    .filter((uebungen) => uebungen.length > 0);
}

function idsJeTag(plan: Plan, muster: Bewegungsmuster): string[][] {
  return uebungenJeTag(plan, muster).map((uebungen) =>
    uebungen.map((uebung) => uebung.id),
  );
}

/** Alle 720 möglichen Eingaben. */
function alleEingaben(): Eingaben[] {
  const alle: Eingaben[] = [];
  for (const stufe of STUFEN)
    for (const trainingstage of TRAININGSTAGE)
      for (const ziel of ZIELE)
        for (let maske = 0; maske < 2 ** GERAETE.length; maske++) {
          const geraete: Geraet[] = GERAETE.filter(
            (_, index) => (maske & (1 << index)) !== 0,
          );
          alle.push({ stufe, trainingstage, geraete, ziel });
        }
  return alle;
}

function beschreibe(eingaben: Eingaben): string {
  const geraete =
    eingaben.geraete.length > 0 ? eingaben.geraete.join("+") : "ohne Geräte";
  return `${eingaben.stufe}, ${eingaben.trainingstage} Tage, ${geraete}, ${eingaben.ziel}`;
}

describe("Wechsel der Übungen über die Woche", () => {
  test("Profi mit allen Geräten, 6 Tage: die Rumpfübung wechselt von Tag zu Tag", () => {
    const plan = erstellePlan({
      stufe: "profi",
      trainingstage: 6,
      geraete: GERAETE,
      ziel: "kraft",
    });
    const rumpf = idsJeTag(plan, "rumpf").map((ids) => ids.join());
    expect(rumpf).toEqual([
      "beinheben-im-hang",
      "dragon-flag",
      "beinheben-im-hang",
      "dragon-flag",
      "beinheben-im-hang",
      "dragon-flag",
    ]);
  });

  test("Anfänger ohne Geräte, 3 Tage: kein Ganzkörper-Tag gleicht dem vorigen", () => {
    const plan = erstellePlan({
      stufe: "anfaenger",
      trainingstage: 3,
      geraete: [],
      ziel: "muskelaufbau",
    });
    const tage = plan.tage.map((tag) =>
      tag.uebungen.map((eintrag) => eintrag.uebung.id).join(),
    );
    expect(tage[1]).not.toBe(tage[0]);
    expect(tage[2]).not.toBe(tage[1]);
  });

  test("der erste Tag eines Bewegungsmusters enthält die schwersten erlaubten Übungen", () => {
    const plan = erstellePlan({
      stufe: "profi",
      trainingstage: 3,
      geraete: GERAETE,
      ziel: "kraft",
    });
    expect(idsJeTag(plan, "ziehen")[0]).toEqual([
      "muscle-up",
      "front-lever-tuck",
    ]);
  });

  test("Fortgeschritten mit Stange und Barren, 4 Tage: auch der zweite Oberkörper-Tag enthält Dips und Klimmzüge", () => {
    const plan = erstellePlan({
      stufe: "fortgeschritten",
      trainingstage: 4,
      geraete: ["klimmzugstange", "dip-barren"],
      ziel: "muskelaufbau",
    });
    const zweiterOberkoerperTag =
      plan.tage[2]?.uebungen.map((eintrag) => eintrag.uebung.id) ?? [];
    expect(zweiterOberkoerperTag).toContain("dips");
    expect(zweiterOberkoerperTag).toContain("klimmzuege");
  });

  test("bei jeder der 720 Eingaben ist kein Tag leichter als der erste Tag mit demselben Bewegungsmuster", () => {
    const leichter: string[] = [];
    for (const eingaben of alleEingaben()) {
      const plan = erstellePlan(eingaben);
      for (const muster of BEWEGUNGSMUSTER) {
        const stufenJeTag = uebungenJeTag(plan, muster).map((uebungen) =>
          uebungen.map((uebung) => uebung.stufe).join(),
        );
        if (stufenJeTag.some((stufen) => stufen !== stufenJeTag[0])) {
          leichter.push(`${beschreibe(eingaben)}: ${muster}`);
        }
      }
    }
    expect(leichter.slice(0, 10)).toEqual([]);
  });
});

describe("Ziel Ausdauer: leichtere Übungen für viele Wiederholungen", () => {
  test("Profi mit allen Geräten bekommt keine Profi-Übung wie Muscle-up oder Pistol Squats", () => {
    const plan = erstellePlan({
      stufe: "profi",
      trainingstage: 6,
      geraete: GERAETE,
      ziel: "ausdauer",
    });
    const ids = plan.tage
      .flatMap((tag) => tag.uebungen)
      .map((eintrag) => eintrag.uebung.id);
    for (const zuSchwer of [
      "muscle-up",
      "handstand-liegestuetze",
      "pistol-squats",
      "dragon-flag",
      "front-lever-tuck",
    ]) {
      expect(ids).not.toContain(zuSchwer);
    }
    expect(ids).toContain("klimmzuege");
  });

  test("bei jeder Eingabe mit Ziel Ausdauer liegt keine Übung über der Stufe für Ausdauer", () => {
    const zuSchwer: string[] = [];
    for (const eingaben of alleEingaben().filter(
      (e) => e.ziel === "ausdauer",
    )) {
      const grenze = STUFEN.indexOf(
        hoechsteStufeFuer(eingaben.stufe, "ausdauer"),
      );
      for (const { uebung } of erstellePlan(eingaben).tage.flatMap(
        (tag) => tag.uebungen,
      )) {
        if (STUFEN.indexOf(uebung.stufe) > grenze)
          zuSchwer.push(`${beschreibe(eingaben)}: ${uebung.id}`);
      }
    }
    expect(zuSchwer.slice(0, 10)).toEqual([]);
  });

  test("Kraft und Muskelaufbau ergeben dieselben Übungen", () => {
    const eingaben = {
      stufe: "profi",
      trainingstage: 4,
      geraete: GERAETE,
    } as const;
    const ids = (plan: Plan) =>
      plan.tage.map((tag) => tag.uebungen.map((eintrag) => eintrag.uebung.id));
    expect(ids(erstellePlan({ ...eingaben, ziel: "kraft" }))).toEqual(
      ids(erstellePlan({ ...eingaben, ziel: "muskelaufbau" })),
    );
  });
});

describe("Beintraining für Anfänger", () => {
  const anfaenger = alleEingaben().filter(
    (eingaben) => eingaben.stufe === "anfaenger",
  );

  test("jeder Bein- und Unterkörper-Tag enthält Kniebeugen oder Ausfallschritte", () => {
    const ohne: string[] = [];
    for (const eingaben of anfaenger) {
      for (const tag of erstellePlan(eingaben).tage) {
        if (tag.typ !== "beine" && tag.typ !== "unterkoerper") continue;
        const ids = tag.uebungen.map((eintrag) => eintrag.uebung.id);
        if (!ids.includes("kniebeugen") && !ids.includes("ausfallschritte")) {
          ohne.push(`${beschreibe(eingaben)}, Tag ${tag.nummer}`);
        }
      }
    }
    expect(ohne.slice(0, 10)).toEqual([]);
  });

  test("am ersten Ganzkörper-Tag stehen Kniebeugen im Plan, auch wenn Bänder vorhanden sind", () => {
    for (const geraete of [[], ["baender"], GERAETE] as const) {
      const plan = erstellePlan({
        stufe: "anfaenger",
        trainingstage: 3,
        geraete,
        ziel: "muskelaufbau",
      });
      expect(idsJeTag(plan, "beine")[0]).toEqual(["kniebeugen"]);
    }
  });
});
