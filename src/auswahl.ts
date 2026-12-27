// Übungsauswahl: was passt zu Geräten und Erfahrungsstufe
import { STUFEN } from "./typen";
import type { Bewegungsmuster, Eingaben, Uebung } from "./typen";

export type Auswahlkriterien = Pick<Eingaben, "stufe" | "geraete">;

/** Prüft, ob alle nötigen Geräte vorhanden sind und die Übung nicht über der Stufe liegt. */
export function istErlaubt(
  uebung: Uebung,
  kriterien: Auswahlkriterien,
): boolean {
  const alleGeraeteVorhanden = uebung.geraete.every((geraet) =>
    kriterien.geraete.includes(geraet),
  );
  const nichtZuSchwer =
    STUFEN.indexOf(uebung.stufe) <= STUFEN.indexOf(kriterien.stufe);
  return alleGeraeteVorhanden && nichtZuSchwer;
}

/**
 * Wählt bis zu `anzahl` erlaubte Übungen eines Bewegungsmusters: die schwersten zuerst,
 * bei gleicher Stufe in der Reihenfolge der Liste. Ohne Zufall.
 */
export function waehleUebungen(
  uebungen: readonly Uebung[],
  muster: Bewegungsmuster,
  anzahl: number,
  kriterien: Auswahlkriterien,
): Uebung[] {
  return (
    uebungen
      .filter(
        (uebung) => uebung.muster === muster && istErlaubt(uebung, kriterien),
      )
      // sort ist stabil: Bei gleicher Stufe bleibt die Reihenfolge der Liste erhalten.
      .sort((a, b) => STUFEN.indexOf(b.stufe) - STUFEN.indexOf(a.stufe))
      .slice(0, Math.max(0, anzahl))
  );
}
