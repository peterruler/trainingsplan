// Formular einlesen: macht aus den Formulardaten geprüfte Eingaben
import { GERAETE, STUFEN, TRAININGSTAGE, ZIELE } from "./typen";
import type { Eingaben, Trainingstage } from "./typen";

/** Prüft, ob ein Formularwert einer der erlaubten Texte ist. Dateien und fehlende Werte fallen durch. */
function istEinerVon<T extends string>(
  erlaubt: readonly T[],
  wert: FormDataEntryValue | null,
): wert is T {
  return (
    typeof wert === "string" && erlaubt.some((eintrag) => eintrag === wert)
  );
}

/**
 * Liest die Angaben aus den Formulardaten und prüft sie.
 * Wirft bei fehlenden oder unbekannten Werten einen Fehler mit deutscher Meldung.
 */
export function leseEingaben(daten: FormData): Eingaben {
  const stufe = daten.get("stufe");
  if (!istEinerVon(STUFEN, stufe)) {
    throw new Error("Bitte wähle deine Erfahrung aus.");
  }

  // Nur die exakten Texte "2" bis "6" gelten – so fallen "", " 3" und "2.5" durch.
  const tageText = daten.get("trainingstage");
  const trainingstage = TRAININGSTAGE.find((tage) => String(tage) === tageText);
  if (trainingstage === undefined) {
    const von = Math.min(...TRAININGSTAGE);
    const bis = Math.max(...TRAININGSTAGE);
    throw new Error(`Bitte wähle ${von} bis ${bis} Trainingstage pro Woche.`);
  }

  const gemeldet = daten.getAll("geraete");
  const unbekannt = gemeldet.find((wert) => !istEinerVon(GERAETE, wert));
  if (unbekannt !== undefined) {
    throw new Error(
      `Unbekanntes Gerät: ${typeof unbekannt === "string" ? unbekannt : "Datei"}`,
    );
  }
  // Feste Reihenfolge und keine Doppelten, egal wie die Kästchen ankommen.
  const geraete = GERAETE.filter((geraet) => gemeldet.includes(geraet));

  const ziel = daten.get("ziel");
  if (!istEinerVon(ZIELE, ziel)) {
    throw new Error("Bitte wähle ein Ziel aus.");
  }

  return {
    stufe,
    trainingstage: trainingstage satisfies Trainingstage,
    geraete,
    ziel,
  };
}
