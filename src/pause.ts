// Pause: Erholung zwischen den Sätzen je Ziel
import type { Pause, Ziel } from "./typen";

// Richtwerte in Sekunden: Je schwerer die Sätze, desto länger die Erholung.
const RICHTWERTE: Record<Ziel, Pause> = {
  kraft: { von: 120, bis: 180 },
  muskelaufbau: { von: 60, bis: 90 },
  ausdauer: { von: 30, bis: 45 },
};

/** Liefert die Pause zwischen den Sätzen in Sekunden. Sie hängt nur vom Ziel ab. */
export function pauseFuer(ziel: Ziel): Pause {
  const { von, bis } = RICHTWERTE[ziel];
  return { von, bis };
}
