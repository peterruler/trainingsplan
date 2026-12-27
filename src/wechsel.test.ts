import { describe, expect, test } from "vitest";
import { bedarfFuer } from "./aufteilung";
import { istErlaubt } from "./auswahl";
import { erstellePlan } from "./plan";
import {
  BEWEGUNGSMUSTER,
  GERAETE,
  STUFEN,
  TRAININGSTAGE,
  ZIELE,
} from "./typen";
import type { Bewegungsmuster, Eingaben, Geraet, Plan } from "./typen";
import { UEBUNGEN } from "./uebungen";

/** IDs der Übungen eines Bewegungsmusters je Trainingstag; Tage ohne dieses Muster fehlen. */
function idsJeTag(plan: Plan, muster: Bewegungsmuster): string[][] {
  return plan.tage
    .map((tag) =>
      tag.uebungen
        .filter((eintrag) => eintrag.uebung.muster === muster)
        .map((eintrag) => eintrag.uebung.id),
    )
    .filter((ids) => ids.length > 0);
}

/** Alle 240 Eingaben ohne das Ziel – das Ziel ändert die Übungsauswahl nicht. */
function alleEingaben(): Eingaben[] {
  const alle: Eingaben[] = [];
  for (const stufe of STUFEN)
    for (const trainingstage of TRAININGSTAGE)
      for (let maske = 0; maske < 2 ** GERAETE.length; maske++) {
        const geraete: Geraet[] = GERAETE.filter(
          (_, index) => (maske & (1 << index)) !== 0,
        );
        alle.push({ stufe, trainingstage, geraete, ziel: ZIELE[0] });
      }
  return alle;
}

function beschreibe(eingaben: Eingaben): string {
  const geraete =
    eingaben.geraete.length > 0 ? eingaben.geraete.join("+") : "ohne Geräte";
  return `${eingaben.stufe}, ${eingaben.trainingstage} Tage, ${geraete}`;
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

  test("Profi mit allen Geräten, 6 Tage: der zweite Push-Tag hat andere Übungen als der erste", () => {
    const plan = erstellePlan({
      stufe: "profi",
      trainingstage: 6,
      geraete: GERAETE,
      ziel: "kraft",
    });
    const [ersterTag, zweiterTag] = idsJeTag(plan, "druecken");
    expect(ersterTag).toEqual([
      "ring-dips",
      "handstand-liegestuetze",
      "archer-liegestuetze",
    ]);
    expect(zweiterTag).toEqual(["dips", "ring-liegestuetze", "pike-push-ups"]);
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

  test("bei jeder Eingabe: Gibt es mehr passende Übungen, als ein Tag braucht, wechseln sie", () => {
    const ohneWechsel: string[] = [];
    for (const eingaben of alleEingaben()) {
      const plan = erstellePlan(eingaben);
      for (const muster of BEWEGUNGSMUSTER) {
        const passend = UEBUNGEN.filter(
          (u) => u.muster === muster && istErlaubt(u, eingaben),
        ).length;
        const brauchtJeTag = Math.max(
          ...plan.tage.map((tag) => bedarfFuer(tag.typ)[muster]),
        );
        const [erster, zweiter] = idsJeTag(plan, muster);
        if (
          passend > brauchtJeTag &&
          erster &&
          zweiter &&
          erster.join() === zweiter.join()
        ) {
          ohneWechsel.push(`${beschreibe(eingaben)}: ${muster}`);
        }
      }
    }
    expect(ohneWechsel.slice(0, 10)).toEqual([]);
  });
});
