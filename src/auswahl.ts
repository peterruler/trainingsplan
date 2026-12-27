// Übungsauswahl: was passt zu Geräten und Erfahrungsstufe
import { STUFEN } from "./typen";
import type { Bewegungsmuster, Eingaben, Stufe, Uebung, Ziel } from "./typen";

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
 * Liefert die höchste Stufe, aus der Übungen gewählt werden. Für das Ziel Ausdauer liegt sie
 * eine Stufe unter der eigenen, damit viele Wiederholungen möglich sind.
 */
export function hoechsteStufeFuer(stufe: Stufe, ziel: Ziel): Stufe {
  if (ziel !== "ausdauer") return stufe;
  return STUFEN[Math.max(0, STUFEN.indexOf(stufe) - 1)] ?? stufe;
}

/**
 * Wählt bis zu `anzahl` erlaubte Übungen eines Bewegungsmusters. Ohne Zufall.
 *
 * Gewählt wird Stufe für Stufe, die schwerste zuerst; innerhalb einer Stufe gilt die Reihenfolge
 * der Liste. Der `durchgang` zählt, zum wievielten Mal das Bewegungsmuster in der Woche drankommt
 * (ab 0). Hat eine Stufe mehr Übungen, als noch gebraucht werden, rückt die Auswahl je Durchgang
 * um eine Übung weiter. So wechseln die Übungen über die Woche, ohne dass ein Tag leichter wird.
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
  const erlaubt = uebungen.filter(
    (uebung) => uebung.muster === muster && istErlaubt(uebung, kriterien),
  );

  const gewaehlt: Uebung[] = [];
  for (const stufe of [...STUFEN].reverse()) {
    const fehlen = anzahl - gewaehlt.length;
    if (fehlen <= 0) break;

    const gruppe = erlaubt.filter((uebung) => uebung.stufe === stufe);
    if (gruppe.length <= fehlen) {
      gewaehlt.push(...gruppe);
      continue;
    }
    // Fenster von `fehlen` Übungen, das je Durchgang um eine Übung weiterrückt und am Ende umbricht.
    const start = durchgang % gruppe.length;
    const imFenster = (index: number) =>
      (index - start + gruppe.length) % gruppe.length < fehlen;
    // Die Reihenfolge der Liste bleibt erhalten.
    gewaehlt.push(...gruppe.filter((_, index) => imFenster(index)));
  }
  return gewaehlt;
}
