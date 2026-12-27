// Gemeinsame Datentypen für Eingaben, Übungen und Plan

/** Erfahrungsstufen, aufsteigend sortiert: Die Reihenfolge legt fest, was „schwerer“ heißt. */
export const STUFEN = ["anfaenger", "fortgeschritten", "profi"] as const;
export type Stufe = (typeof STUFEN)[number];

export const ZIELE = ["muskelaufbau", "kraft", "ausdauer"] as const;
export type Ziel = (typeof ZIELE)[number];

/** Geräte, die man im Formular ankreuzen kann. Übungen ohne Gerät gehen immer. */
export const GERAETE = [
  "klimmzugstange",
  "dip-barren",
  "ringe",
  "baender",
] as const;
export type Geraet = (typeof GERAETE)[number];

export const BEWEGUNGSMUSTER = [
  "druecken",
  "ziehen",
  "beine",
  "rumpf",
] as const;
export type Bewegungsmuster = (typeof BEWEGUNGSMUSTER)[number];

export const TRAININGSTAGE = [2, 3, 4, 5, 6] as const;
export type Trainingstage = (typeof TRAININGSTAGE)[number];

export const TAGESTYPEN = [
  "ganzkoerper",
  "oberkoerper",
  "unterkoerper",
  "push",
  "pull",
  "beine",
] as const;
export type Tagestyp = (typeof TAGESTYPEN)[number];

/** Dynamische Übungen zählen Wiederholungen, Halteübungen Sekunden. */
export const EINHEITEN = ["wiederholungen", "sekunden"] as const;
export type Einheit = (typeof EINHEITEN)[number];

/** Die Angaben aus dem Formular. */
export interface Eingaben {
  stufe: Stufe;
  trainingstage: Trainingstage;
  geraete: readonly Geraet[];
  ziel: Ziel;
}

export interface Uebung {
  /** Eindeutig, Kleinbuchstaben mit Bindestrichen, z. B. "australian-rows". */
  id: string;
  name: string;
  /** Leichtere Ausführung, falls die Übung zu schwer ist. Kurzer Text, keine Übungs-ID; braucht kein zusätzliches Gerät. */
  leichtereVariante: string;
  muster: Bewegungsmuster;
  /** Mindeststufe: Wer darunter liegt, bekommt die Übung nicht. */
  stufe: Stufe;
  /** Alle hier genannten Geräte müssen vorhanden sein. Leer = ohne Gerät. */
  geraete: readonly Geraet[];
  einheit: Einheit;
}

/** Wie viele Übungen je Bewegungsmuster ein Trainingstag braucht. */
export type Bedarf = Record<Bewegungsmuster, number>;

/** Sätze und Bereich je Satz, z. B. 4 Sätze mit 8 bis 12 Wiederholungen. */
export interface Umfang {
  saetze: number;
  von: number;
  bis: number;
  einheit: Einheit;
}

/** Pause zwischen den Sätzen in Sekunden, z. B. 60 bis 90. */
export interface Pause {
  von: number;
  bis: number;
}

export interface PlanUebung {
  uebung: Uebung;
  umfang: Umfang;
  pause: Pause;
}

export interface Trainingstag {
  /** Laufende Nummer in der Woche, beginnend bei 1. */
  nummer: number;
  typ: Tagestyp;
  uebungen: readonly PlanUebung[];
}

export interface Plan {
  tage: readonly Trainingstag[];
}
