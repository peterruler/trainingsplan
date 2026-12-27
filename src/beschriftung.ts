// Beschriftungen: deutsche Texte für Formular und Plananzeige
import type {
  Eingaben,
  Geraet,
  Pause,
  Stufe,
  Tagestyp,
  Trainingstag,
  Umfang,
  Ziel,
} from "./typen";

export const STUFEN_NAMEN: Record<Stufe, string> = {
  anfaenger: "Anfänger",
  fortgeschritten: "Fortgeschritten",
  profi: "Profi",
};

export const ZIEL_NAMEN: Record<Ziel, string> = {
  muskelaufbau: "Muskelaufbau",
  kraft: "Kraft",
  ausdauer: "Ausdauer",
};

export const GERAETE_NAMEN: Record<Geraet, string> = {
  klimmzugstange: "Klimmzugstange",
  "dip-barren": "Dip-Barren",
  ringe: "Ringe",
  baender: "Widerstandsbänder",
};

export const TAGESTYP_NAMEN: Record<Tagestyp, string> = {
  ganzkoerper: "Ganzkörper",
  oberkoerper: "Oberkörper",
  unterkoerper: "Unterkörper",
  push: "Push (Drücken)",
  pull: "Pull (Ziehen)",
  beine: "Beine",
};

/** „8–12“ oder, wenn beide Werte gleich sind, nur „8“. */
function bereichText(von: number, bis: number): string {
  return von === bis ? `${von}` : `${von}–${bis}`;
}

/** Überschrift eines Trainingstags, z. B. „Tag 1: Ganzkörper“. */
export function tagTitel(tag: Pick<Trainingstag, "nummer" | "typ">): string {
  return `Tag ${tag.nummer}: ${TAGESTYP_NAMEN[tag.typ]}`;
}

/** Sätze und Bereich, z. B. „3 × 8–12 Wiederholungen“. */
export function umfangText(umfang: Umfang): string {
  const einheit = umfang.einheit === "sekunden" ? "Sekunden" : "Wiederholungen";
  return `${umfang.saetze} × ${bereichText(umfang.von, umfang.bis)} ${einheit}`;
}

/** Pause zwischen den Sätzen, z. B. „60–90 Sekunden“. */
export function pauseText(pause: Pause): string {
  return `${bereichText(pause.von, pause.bis)} Sekunden`;
}

/** Zusammenfassung der Angaben, z. B. „Anfänger · 3 Tage pro Woche · ohne Geräte · Ziel: Muskelaufbau“. */
export function eingabenText(eingaben: Eingaben): string {
  const geraete =
    eingaben.geraete.length > 0
      ? eingaben.geraete.map((geraet) => GERAETE_NAMEN[geraet]).join(", ")
      : "ohne Geräte";
  return [
    STUFEN_NAMEN[eingaben.stufe],
    `${eingaben.trainingstage} Tage pro Woche`,
    geraete,
    `Ziel: ${ZIEL_NAMEN[eingaben.ziel]}`,
  ].join(" · ");
}
