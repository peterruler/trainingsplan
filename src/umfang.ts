// Umfang: Sätze und Wiederholungen bzw. Sekunden je Ziel
import type { Einheit, Stufe, Umfang, Ziel } from "./typen";

interface Bereich {
  von: number;
  bis: number;
}

// Richtwerte je Ziel. Halteübungen zählen Sekunden statt Wiederholungen.
const RICHTWERTE: Record<Ziel, { saetze: Bereich } & Record<Einheit, Bereich>> =
  {
    kraft: {
      saetze: { von: 4, bis: 5 },
      wiederholungen: { von: 3, bis: 6 },
      sekunden: { von: 10, bis: 20 },
    },
    muskelaufbau: {
      saetze: { von: 3, bis: 4 },
      wiederholungen: { von: 8, bis: 12 },
      sekunden: { von: 20, bis: 40 },
    },
    ausdauer: {
      saetze: { von: 2, bis: 3 },
      wiederholungen: { von: 15, bis: 20 },
      sekunden: { von: 40, bis: 60 },
    },
  };

/** Liefert Sätze und Bereich für eine Übung, abhängig von Ziel, Stufe und Einheit. */
export function umfangFuer(ziel: Ziel, stufe: Stufe, einheit: Einheit): Umfang {
  const richtwert = RICHTWERTE[ziel];
  // Anfänger bekommen die untere Satzzahl des Richtwerts, alle anderen die obere.
  const saetze =
    stufe === "anfaenger" ? richtwert.saetze.von : richtwert.saetze.bis;
  const { von, bis } = richtwert[einheit];
  return { saetze, von, bis, einheit };
}
