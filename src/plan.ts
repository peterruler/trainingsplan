// Plan-Erstellung: setzt Aufteilung, Übungsauswahl und Umfang zusammen
import type { Eingaben, Plan, Uebung } from "./typen";
import { UEBUNGEN } from "./uebungen";

/** Erstellt den Wochenplan. Gleiche Eingaben ergeben immer denselben Plan. */
export function erstellePlan(
  _eingaben: Eingaben,
  _uebungen: readonly Uebung[] = UEBUNGEN,
): Plan {
  throw new Error("Noch nicht umgesetzt");
}
