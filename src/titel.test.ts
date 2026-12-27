import { expect, test } from "vitest";
import { APP_TITEL } from "./titel";

// Platzhalter-Test: zeigt nur, dass Vitest und TypeScript zusammenspielen.
// Wird in Schritt 3 durch die Tests der Übungsdatenbank ersetzt.
test("Testumgebung läuft", () => {
  expect(APP_TITEL).toBe("Trainingsplan-Generator");
});
