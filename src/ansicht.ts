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

/**
 * Gruppe aus Auswahlknöpfen mit Überschrift: Genau eine Antwort gilt, ein Tipp genügt.
 * `vorauswahl` ist der Wert, der anfangs gewählt ist.
 */
function auswahlgruppe(
  name: string,
  beschriftung: string,
  optionen: readonly { wert: string; text: string }[],
  vorauswahl: string,
): HTMLFieldSetElement {
  const segmente = element("div");
  segmente.className = "segmente";
  for (const { wert, text } of optionen) {
    const auswahlknopf = element("input");
    auswahlknopf.type = "radio";
    auswahlknopf.name = name;
    auswahlknopf.value = wert;
    auswahlknopf.checked = wert === vorauswahl;
    const label = element("label");
    label.append(auswahlknopf, element("span", text));
    segmente.append(label);
  }
  const gruppe = element("fieldset");
  gruppe.append(element("legend", beschriftung), segmente);
  return gruppe;
}

/** Baut das Formular. Die Vorauswahl ergibt sofort einen sinnvollen Plan für Einsteiger. */
export function baueFormular(): HTMLFormElement {
  const formular = element("form");

  const stufe = auswahlgruppe(
    "stufe",
    "Erfahrung",
    STUFEN.map((wert) => ({ wert, text: STUFEN_NAMEN[wert] })),
    "anfaenger",
  );

  const trainingstage = auswahlgruppe(
    "trainingstage",
    "Trainingstage pro Woche",
    TRAININGSTAGE.map((tage) => ({ wert: String(tage), text: String(tage) })),
    "3",
  );

  const kaestchen = element("div");
  kaestchen.className = "kaestchen";
  for (const geraet of GERAETE) {
    const ankreuzfeld = element("input");
    ankreuzfeld.type = "checkbox";
    ankreuzfeld.name = "geraete";
    ankreuzfeld.value = geraet;
    const label = element("label");
    label.append(ankreuzfeld, GERAETE_NAMEN[geraet]);
    kaestchen.append(label);
  }
  const geraete = element("fieldset");
  geraete.append(
    element("legend", "Vorhandene Geräte"),
    kaestchen,
    element(
      "small",
      "Nichts angekreuzt: Der Plan enthält nur Übungen ohne Gerät.",
    ),
  );

  const ziel = auswahlgruppe(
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
 * Tabellenzelle, wahlweise mit Kurztitel. Auf schmalen Bildschirmen blendet das Stylesheet die Kopfzeile aus
 * und zeigt stattdessen den Kurztitel vor dem Wert an. Ohne Kurztitel steht der Wert für sich.
 */
function zelle(text: string, kurztitel?: string): HTMLTableCellElement {
  const neu = element("td", text);
  if (kurztitel !== undefined) neu.dataset.titel = kurztitel;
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
      // „3 × 8–12 Wiederholungen“ erklärt sich selbst und braucht auf dem Handy keinen Kurztitel.
      zelle(umfangText(umfang)),
      zelle(pauseText(pause), "Pause"),
      zelle(uebung.leichtereVariante, "Leichter"),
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

  const angaben = element("p", eingabenText(eingaben));
  angaben.className = "angaben";

  // Der Weg: je Trainingstag eine Station mit Nummer am Weg und einem Schild daneben.
  const weg = element("div");
  weg.className = "weg";
  for (const [platz, tag] of plan.tage.entries()) {
    // Die Nummer steht schon im Titel des Schilds; Vorleseprogramme überspringen die Marke.
    const marke = element("span", String(tag.nummer));
    marke.className = "wegmarke";
    marke.setAttribute("aria-hidden", "true");

    const schild = element("div");
    schild.className = "schild";
    schild.append(element("h3", tagTitel(tag)), tagesTabelle(tag));

    const station = element("section");
    station.className = "station";
    // Platz in der Reihe: Das Stylesheet lässt die Stationen damit nacheinander erscheinen.
    station.style.setProperty("--platz", String(platz));
    station.append(marke, schild);
    weg.append(station);
  }

  bereich.replaceChildren(ueberschrift, angaben, hinweise, weg);
  return ueberschrift;
}
