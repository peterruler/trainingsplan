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
 * Wählt bis zu `anzahl` erlaubte Übungen eines Bewegungsmusters. Ohne Zufall.
 *
 * Zur Wahl stehen die schwersten erlaubten Übungen – doppelt so viele, wie ein Tag braucht
 * (bei gleicher Stufe in der Reihenfolge der Liste). Der `durchgang` zählt, zum wievielten Mal
 * das Bewegungsmuster in der Woche drankommt (ab 0): Durchgang 0 nimmt die schwersten, der
 * nächste die folgenden, danach geht es von vorn los. So wechseln die Übungen über die Woche.
 */
export function waehleUebungen(
  uebungen: readonly Uebung[],
  muster: Bewegungsmuster,
  anzahl: number,
  kriterien: Auswahlkriterien,
  durchgang = 0,
): Uebung[] {
  if (!Number.isInteger(durchgang) || durchgang < 0) {
    throw new Error(
      `Ungültiger Durchgang: ${durchgang}. Erwartet wird eine ganze Zahl ab 0.`,
    );
  }
  const menge = Math.max(0, anzahl);

  const auswahl = uebungen
    .filter(
      (uebung) => uebung.muster === muster && istErlaubt(uebung, kriterien),
    )
    // sort ist stabil: Bei gleicher Stufe bleibt die Reihenfolge der Liste erhalten.
    .sort((a, b) => STUFEN.indexOf(b.stufe) - STUFEN.indexOf(a.stufe))
    .slice(0, 2 * menge);

  // Nichts zu wechseln: Es passen höchstens so viele Übungen, wie der Tag braucht.
  if (auswahl.length <= menge) return auswahl;

  // Fenster von `menge` Übungen, das je Durchgang um `menge` weiterrückt und am Ende umbricht.
  const start = (durchgang * menge) % auswahl.length;
  const gewaehlt = new Set<number>();
  for (let schritt = 0; schritt < menge; schritt++) {
    gewaehlt.add((start + schritt) % auswahl.length);
  }
  // Die Reihenfolge der Auswahl bleibt erhalten: die schwerste Übung zuerst.
  return auswahl.filter((_, index) => gewaehlt.has(index));
}
