# Plan: Trainingsplan-Generator

## Ziel
Eine kleine Web-App ohne Server, die aus Erfahrung, Trainingstagen, Geräten und Ziel einen Calisthenics-Wochenplan mit Übungen, Sätzen und Wiederholungen erstellt.

## Entscheidungen
- **Ziele:** Muskelaufbau, Kraft, Ausdauer – sie unterscheiden sich über Sätze und Wiederholungen.
- **Aufteilung:** 2–3 Tage Ganzkörper, 4 Tage Oberkörper/Unterkörper, 5–6 Tage Push/Pull/Beine.
- **Geräte:** Klimmzugstange, Dip-Barren, Ringe, Widerstandsbänder; Übungen ohne Gerät gehen immer.
- **Technik:** Vite + TypeScript + Vitest, ohne UI-Framework.
- **Planauswahl:** Gleiche Eingaben ergeben immer denselben Plan, kein Zufall.
- **Lücken:** Für jedes Bewegungsmuster gibt es mindestens eine Anfänger-Übung ohne Gerät; ein Test sichert das ab.
- **Übungen:** Claude legt rund 40 Übungen an, du prüfst die Liste, bevor die Logik darauf aufbaut.
- **Plan nutzen:** Nur anzeigen; Sichern über die Druckfunktion des Browsers.
- **Reihenfolge:** Erst Tests und Logik, dann die Oberfläche.

## Annahmen
- Drei Erfahrungsstufen: Anfänger, Fortgeschritten, Profi. Jede Übung hat eine Mindeststufe; gewählt wird die schwerste passende.
- Trainingstage: 2 bis 6 pro Woche.
- Richtwerte: Kraft 4–5 × 3–6, Muskelaufbau 3–4 × 8–12, Ausdauer 2–3 × 15–20; Halteübungen in Sekunden.
- Bewegungsmuster: Drücken, Ziehen, Beine, Rumpf.
- Oberfläche auf Deutsch, eine Seite: Formular oben, Plan darunter.
- Die App läuft lokal (`npm run dev`); der statische Build lässt sich später veröffentlichen.
- Das Projekt bekommt ein Git-Repository.

## Schritte
1. Gerüst anlegen: Vite, TypeScript, Vitest, Git. Prüfen: `npm run dev` und `npm test` laufen.
2. Datentypen für Eingaben, Übung und Plan festlegen.
3. Übungsdatenbank mit rund 40 Übungen anlegen, dazu Tests (gültige Felder, keine Lücken je Bewegungsmuster). **Du prüfst die Liste.**
4. Tests für die Aufteilung nach Trainingstagen schreiben, dann umsetzen.
5. Tests für die Übungsauswahl schreiben (nur vorhandene Geräte, nie über der Stufe, immer gleiches Ergebnis), dann umsetzen.
6. Tests für Sätze und Wiederholungen je Ziel schreiben, dann umsetzen.
7. Alles zu `erstellePlan(eingaben)` zusammensetzen. Ein Test läuft über alle Eingabekombinationen und prüft: Plan vollständig, passt zu Geräten und Stufe.
8. Formular und Plananzeige bauen und mit der Logik verbinden.
9. Im Browser prüfen: Plan in unter einer Minute ohne Anleitung, auch mit „keine Geräte“ und 6 Tagen.

## Nicht in dieser Version
- Login, Konten, Server, Ernährungspläne (laut Auftrag)
- Skill-Ziele wie Handstand oder Muscle-up, Progression über mehrere Wochen
- Speichern, Teilen per Link, Zufallsvarianten
- Design-Feinschliff, Veröffentlichung im Netz
