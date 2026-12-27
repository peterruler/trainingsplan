// Übungsauswahl: was passt zu Geräten und Erfahrungsstufe
import type { Bewegungsmuster, Eingaben, Uebung } from "./typen";

export type Auswahlkriterien = Pick<Eingaben, "stufe" | "geraete">;

/** Prüft, ob alle nötigen Geräte vorhanden sind und die Übung nicht über der Stufe liegt. */
export function istErlaubt(
  _uebung: Uebung,
  _kriterien: Auswahlkriterien,
): boolean {
  throw new Error("Noch nicht umgesetzt");
}

/**
 * Wählt bis zu `anzahl` erlaubte Übungen eines Bewegungsmusters: die schwersten zuerst,
 * bei gleicher Stufe in der Reihenfolge der Liste. Ohne Zufall.
 */
export function waehleUebungen(
  _uebungen: readonly Uebung[],
  _muster: Bewegungsmuster,
  _anzahl: number,
  _kriterien: Auswahlkriterien,
): Uebung[] {
  throw new Error("Noch nicht umgesetzt");
}
