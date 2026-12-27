// Ansicht: baut Formular und Plananzeige im Browser auf.
// Alle Texte gehen über textContent ins Dokument, nie über innerHTML.
import {
  GERAETE_NAMEN,
  STUFEN_NAMEN,
  ZIEL_NAMEN,
  eingabenText,
  pauseText,
  tagTitel,
  umfangText,
} from "./beschriftung";
import { hinweiseFuer } from "./hinweise";
import { GERAETE, STUFEN, TRAININGSTAGE, ZIELE } from "./typen";
import type { Eingaben, Plan, Trainingstag } from "./typen";

/** Legt ein Element an und setzt optional seinen Text. */
function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
): HTMLElementTagNameMap[K] {
  const neu = document.createElement(tag);
  if (text !== undefined) neu.textContent = text;
  return neu;
}

/** Auswahlfeld mit Beschriftung. `vorauswahl` ist der Wert, der anfangs gewählt ist. */
function auswahlfeld(
  name: string,
  beschriftung: string,
  optionen: readonly { wert: string; text: string }[],
  vorauswahl: string,
): HTMLLabelElement {
  const auswahl = element("select");
  auswahl.name = name;
  for (const { wert, text } of optionen) {
    const option = element("option", text);
    option.value = wert;
    option.selected = wert === vorauswahl;
    auswahl.append(option);
  }
  const label = element("label", beschriftung);
  label.append(auswahl);
  return label;
}

/** Baut das Formular. Die Vorauswahl ergibt sofort einen sinnvollen Plan für Einsteiger. */
export function baueFormular(): HTMLFormElement {
  const formular = element("form");

  const stufe = auswahlfeld(
    "stufe",
    "Erfahrung",
    STUFEN.map((wert) => ({ wert, text: STUFEN_NAMEN[wert] })),
    "anfaenger",
  );

  const trainingstage = auswahlfeld(
    "trainingstage",
    "Trainingstage pro Woche",
    TRAININGSTAGE.map((tage) => ({ wert: String(tage), text: String(tage) })),
    "3",
  );

  const geraete = element("fieldset");
  geraete.append(element("legend", "Vorhandene Geräte"));
  for (const geraet of GERAETE) {
    const kaestchen = element("input");
    kaestchen.type = "checkbox";
    kaestchen.name = "geraete";
    kaestchen.value = geraet;
    const label = element("label");
    label.append(kaestchen, ` ${GERAETE_NAMEN[geraet]}`);
    geraete.append(label);
  }
  geraete.append(
    element(
      "small",
      "Nichts angekreuzt: Der Plan enthält nur Übungen ohne Gerät.",
    ),
  );

  const ziel = auswahlfeld(
    "ziel",
    "Ziel",
    ZIELE.map((wert) => ({ wert, text: ZIEL_NAMEN[wert] })),
    "muskelaufbau",
  );

  const knopf = element("button", "Plan erstellen");
  knopf.type = "submit";

  formular.append(stufe, trainingstage, geraete, ziel, knopf);
  return formular;
}

/**
 * Tabellenzelle mit Kurztitel. Auf schmalen Bildschirmen blendet das Stylesheet die Kopfzeile aus
 * und zeigt stattdessen diesen Kurztitel vor dem Wert an.
 */
function zelle(kurztitel: string, text: string): HTMLTableCellElement {
  const neu = element("td", text);
  neu.dataset.titel = kurztitel;
  return neu;
}

/** Baut die Tabelle eines Trainingstags: Übung, Sätze und Umfang, Pause, leichtere Variante. */
function tagesTabelle(tag: Trainingstag): HTMLTableElement {
  const tabelle = element("table");

  const kopfzeile = element("tr");
  for (const titel of [
    "Übung",
    "Sätze × Umfang",
    "Pause zwischen den Sätzen",
    "Leichtere Variante",
  ]) {
    const zelle = element("th", titel);
    zelle.scope = "col";
    kopfzeile.append(zelle);
  }
  const kopf = element("thead");
  kopf.append(kopfzeile);

  const rumpf = element("tbody");
  for (const { uebung, umfang, pause } of tag.uebungen) {
    const zeile = element("tr");
    const name = element("th", uebung.name);
    name.scope = "row";
    zeile.append(
      name,
      zelle("Sätze × Umfang", umfangText(umfang)),
      zelle("Pause", pauseText(pause)),
      zelle("Leichter", uebung.leichtereVariante),
    );
    rumpf.append(zeile);
  }

  tabelle.append(kopf, rumpf);
  return tabelle;
}

/**
 * Zeigt den Plan im Zielbereich an und ersetzt dabei einen früheren Plan.
 * Liefert die Überschrift des Plans, damit der Aufrufer dorthin springen kann.
 */
export function zeigePlan(
  bereich: HTMLElement,
  eingaben: Eingaben,
  plan: Plan,
): HTMLHeadingElement {
  const ueberschrift = element("h2", "Dein Wochenplan");
  // Erlaubt, den Fokus per Programm auf die Überschrift zu setzen, ohne sie in die Tab-Reihenfolge aufzunehmen.
  ueberschrift.tabIndex = -1;

  const hinweise = element("ul");
  hinweise.className = "hinweise";
  for (const hinweis of hinweiseFuer(eingaben))
    hinweise.append(element("li", hinweis));

  const abschnitte = plan.tage.map((tag) => {
    const abschnitt = element("section");
    abschnitt.append(element("h3", tagTitel(tag)), tagesTabelle(tag));
    return abschnitt;
  });

  bereich.replaceChildren(
    ueberschrift,
    element("p", eingabenText(eingaben)),
    hinweise,
    ...abschnitte,
  );
  return ueberschrift;
}
