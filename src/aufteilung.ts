// Aufteilung der Woche: welcher Trainingstag trainiert was
import type { Bedarf, Tagestyp, Trainingstage } from "./typen";

// 2–3 Tage Ganzkörper, 4 Tage Oberkörper/Unterkörper, 5–6 Tage Push/Pull/Beine
const WOCHEN: Record<Trainingstage, readonly Tagestyp[]> = {
  2: ["ganzkoerper", "ganzkoerper"],
  3: ["ganzkoerper", "ganzkoerper", "ganzkoerper"],
  4: ["oberkoerper", "unterkoerper", "oberkoerper", "unterkoerper"],
  5: ["push", "pull", "beine", "push", "pull"],
  6: ["push", "pull", "beine", "push", "pull", "beine"],
};

// Kein Tag braucht mehr als 3 Übungen eines Bewegungsmusters – darauf verlässt sich die Übungsdatenbank.
const BEDARF: Record<Tagestyp, Bedarf> = {
  ganzkoerper: { druecken: 2, ziehen: 2, beine: 1, rumpf: 1 },
  oberkoerper: { druecken: 3, ziehen: 3, beine: 0, rumpf: 0 },
  unterkoerper: { druecken: 0, ziehen: 0, beine: 3, rumpf: 2 },
  push: { druecken: 3, ziehen: 0, beine: 0, rumpf: 1 },
  pull: { druecken: 0, ziehen: 3, beine: 0, rumpf: 1 },
  beine: { druecken: 0, ziehen: 0, beine: 3, rumpf: 1 },
};

/** Liefert die Tagestypen der Woche in Reihenfolge, z. B. 4 Tage → Ober-, Unter-, Ober-, Unterkörper. */
export function tagestypenFuer(trainingstage: Trainingstage): Tagestyp[] {
  // Zur Laufzeit kann trotz Typ ein ungültiger Wert ankommen, etwa aus dem Formular.
  const woche: readonly Tagestyp[] | undefined = WOCHEN[trainingstage];
  if (!woche) {
    throw new Error(
      `Ungültige Anzahl Trainingstage: ${trainingstage}. Möglich sind 2 bis 6.`,
    );
  }
  return [...woche];
}

/** Liefert, wie viele Übungen je Bewegungsmuster ein Tag dieses Typs enthält. */
export function bedarfFuer(typ: Tagestyp): Bedarf {
  const bedarf: Bedarf | undefined = BEDARF[typ];
  if (!bedarf) {
    throw new Error(`Unbekannter Tagestyp: ${typ}`);
  }
  return { ...bedarf };
}
