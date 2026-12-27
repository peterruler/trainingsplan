// Hinweise: kurze Ratschläge zum Plan, abhängig von den Angaben
import type { Eingaben } from "./typen";

/** Hinweis zu Ruhetagen, passend zur Zahl der Trainingstage. */
function ruhetagHinweis(trainingstage: number): string {
  if (trainingstage <= 3)
    return "Lege zwischen zwei Trainingstage mindestens einen Ruhetag.";
  if (trainingstage === 4) {
    return "Lege nach zwei Trainingstagen einen Ruhetag ein, zum Beispiel Montag, Dienstag, Donnerstag und Freitag.";
  }
  return "Plane mindestens einen Ruhetag pro Woche ein.";
}

/** Liefert die Hinweise, die über dem Plan stehen, z. B. zu Ruhetagen oder fehlenden Geräten. */
export function hinweiseFuer(eingaben: Eingaben): string[] {
  const hinweise = [ruhetagHinweis(eingaben.trainingstage)];

  if (eingaben.stufe === "anfaenger" && eingaben.trainingstage >= 5) {
    hinweise.push(
      `Für Anfänger sind ${eingaben.trainingstage} Trainingstage viel. Mit 2 bis 4 Tagen bleibt mehr Zeit zur Erholung.`,
    );
  }

  if (
    !eingaben.geraete.includes("klimmzugstange") &&
    !eingaben.geraete.includes("ringe")
  ) {
    hinweise.push(
      "Ohne Klimmzugstange oder Ringe sind nur leichte Zugübungen möglich. Schon eines der beiden Geräte macht das Zugtraining deutlich wirksamer.",
    );
  }

  if (eingaben.ziel === "ausdauer" && eingaben.stufe !== "anfaenger") {
    hinweise.push(
      "Für das Ziel Ausdauer wählt der Plan leichtere Übungen, damit viele Wiederholungen möglich sind.",
    );
  }

  return hinweise;
}
