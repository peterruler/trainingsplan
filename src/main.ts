import "./style.css";
import { baueFormular, zeigePlan } from "./ansicht";
import { leseEingaben } from "./formular";
import { erstellePlan } from "./plan";
import { APP_TITEL } from "./titel";

const app = document.querySelector<HTMLElement>("#app");
if (!app) {
  throw new Error("Element #app fehlt in index.html");
}

const ueberschrift = document.createElement("h1");
ueberschrift.textContent = APP_TITEL;

const formular = baueFormular();

// Fehlermeldungen werden von Vorleseprogrammen angesagt, sobald sie erscheinen.
const fehlermeldung = document.createElement("p");
fehlermeldung.className = "fehler";
fehlermeldung.setAttribute("role", "alert");

// Der Plan wird nicht automatisch vorgelesen: Nach dem Erstellen springt der Fokus auf seine Überschrift.
const planbereich = document.createElement("section");
planbereich.id = "plan";

/** Erstellt den Plan aus dem Formular und zeigt ihn an. Liefert die Überschrift des Plans oder nichts bei einem Fehler. */
function aktualisierePlan(): HTMLHeadingElement | undefined {
  try {
    const eingaben = leseEingaben(new FormData(formular));
    const ueberschrift = zeigePlan(
      planbereich,
      eingaben,
      erstellePlan(eingaben),
    );
    fehlermeldung.textContent = "";
    return ueberschrift;
  } catch (fehler) {
    planbereich.replaceChildren();
    fehlermeldung.textContent =
      fehler instanceof Error
        ? fehler.message
        : "Der Plan konnte nicht erstellt werden.";
    return undefined;
  }
}

formular.addEventListener("submit", (ereignis) => {
  ereignis.preventDefault();
  // Zum Plan springen: Auf dem Handy liegt er sonst unter dem sichtbaren Bereich.
  const ueberschrift = aktualisierePlan();
  ueberschrift?.focus({ preventScroll: true });
  ueberschrift?.scrollIntoView({ block: "start" });
});

// Steht schon ein Plan da, folgt er geänderten Angaben sofort – so passen Formular und Plan immer zusammen.
formular.addEventListener("change", () => {
  if (planbereich.childElementCount > 0) aktualisierePlan();
});

app.append(ueberschrift, formular, fehlermeldung, planbereich);
