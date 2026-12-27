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

// Fehlermeldungen und der Plan werden von Vorleseprogrammen angesagt, sobald sie erscheinen.
const fehlermeldung = document.createElement("p");
fehlermeldung.className = "fehler";
fehlermeldung.setAttribute("role", "alert");

const planbereich = document.createElement("section");
planbereich.id = "plan";
planbereich.setAttribute("aria-live", "polite");

formular.addEventListener("submit", (ereignis) => {
  ereignis.preventDefault();
  try {
    const eingaben = leseEingaben(new FormData(formular));
    zeigePlan(planbereich, eingaben, erstellePlan(eingaben));
    fehlermeldung.textContent = "";
  } catch (fehler) {
    planbereich.replaceChildren();
    fehlermeldung.textContent =
      fehler instanceof Error
        ? fehler.message
        : "Der Plan konnte nicht erstellt werden.";
  }
});

app.append(ueberschrift, formular, fehlermeldung, planbereich);
