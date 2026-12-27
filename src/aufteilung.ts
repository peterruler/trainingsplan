// Aufteilung der Woche: welcher Trainingstag trainiert was
import type { Bedarf, Tagestyp, Trainingstage } from "./typen";

/** Liefert die Tagestypen der Woche in Reihenfolge, z. B. 4 Tage → Ober-, Unter-, Ober-, Unterkörper. */
export function tagestypenFuer(_trainingstage: Trainingstage): Tagestyp[] {
  throw new Error("Noch nicht umgesetzt");
}

/** Liefert, wie viele Übungen je Bewegungsmuster ein Tag dieses Typs enthält. */
export function bedarfFuer(_typ: Tagestyp): Bedarf {
  throw new Error("Noch nicht umgesetzt");
}
