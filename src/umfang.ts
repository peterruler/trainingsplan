// Umfang: Sätze und Wiederholungen bzw. Sekunden je Ziel
import type { Einheit, Stufe, Uebung, Umfang, Ziel } from "./typen";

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

// Kraft mit leichten Übungen: Der niedrige Bereich lohnt sich nur bei schweren Übungen.
// Übungen der Anfänger-Stufe bekommen deshalb etwas mehr Wiederholungen bzw. längeres Halten.
const KRAFT_LEICHT: Record<Einheit, Bereich> = {
  wiederholungen: { von: 5, bis: 8 },
  sekunden: { von: 15, bis: 30 },
};

/** Liefert Sätze und Bereich für eine Übung, abhängig von Ziel, Stufe des Sportlers und der Übung selbst. */
export function umfangFuer(
  ziel: Ziel,
  stufe: Stufe,
  uebung: Pick<Uebung, "einheit" | "stufe">,
): Umfang {
  const richtwert = RICHTWERTE[ziel];
  // Anfänger bekommen die untere Satzzahl des Richtwerts, alle anderen die obere.
  const saetze =
    stufe === "anfaenger" ? richtwert.saetze.von : richtwert.saetze.bis;
  const leichteKraftuebung = ziel === "kraft" && uebung.stufe === "anfaenger";
  const { von, bis } = leichteKraftuebung
    ? KRAFT_LEICHT[uebung.einheit]
    : richtwert[uebung.einheit];
  return { saetze, von, bis, einheit: uebung.einheit };
}
