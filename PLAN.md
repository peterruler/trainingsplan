# Plan: Trainingsplan-Generator

## Ziel

Eine kleine Web-App ohne Server, die aus Erfahrung, Trainingstagen, Geräten und Ziel einen Calisthenics-Wochenplan erstellt: je Tag Übungen mit Sätzen, Umfang, Pause und leichterer Variante.

## Entscheidungen

- **Ziele:** Muskelaufbau, Kraft, Ausdauer.
- **Aufteilung:** 2–3 Tage Ganzkörper, 4 Tage Oberkörper/Unterkörper, 5–6 Tage Push/Pull/Beine.
- **Geräte:** Klimmzugstange, Dip-Barren, Ringe, Widerstandsbänder; Übungen ohne Gerät gehen immer.
- **Technik:** Vite + TypeScript + Vitest, ohne UI-Framework.
- **Planauswahl:** Gleiche Eingaben ergeben immer denselben Plan, kein Zufall.
- **Lücken:** Je Bewegungsmuster gibt es mindestens 3 Anfänger-Übungen ohne Gerät (so viele braucht der größte Tag); ein Test sichert das ab.
- **Übungen:** Claude hat 42 Übungen angelegt. Die Prüfung der Liste durch dich steht noch aus.
- **Pause:** Bei jeder Übung steht die Pause zwischen den Sätzen, abhängig nur vom Ziel.
- **Leichtere Variante:** Jede Übung hat eine, die kein zusätzliches Gerät braucht.
- **Plan nutzen:** Nur anzeigen; Sichern über die Druckfunktion des Browsers.
- **Reihenfolge:** Erst Tests und Logik, dann die Oberfläche.
- **Design:** „Parcours-Schild“ – blaue Starttafel mit dem Formular, darunter ein Weg mit einem Schild je Trainingstag. Schrift Sofia Sans, lokal eingebunden (läuft ohne Netz).

## Annahmen

- Drei Erfahrungsstufen: Anfänger, Fortgeschritten, Profi. Jede Übung hat eine Mindeststufe.
- Auswahl: Stufe für Stufe, die schwerste zuerst. Über die Woche wechseln die Übungen nur innerhalb einer Stufe, damit kein Tag leichter wird als der erste.
- Ausdauer wählt Übungen höchstens eine Stufe unter der eigenen.
- Übungen je Tag: Ganzkörper 2 Drücken, 2 Ziehen, 1 Beine, 1 Rumpf; Oberkörper 3 Drücken, 3 Ziehen; Unterkörper 3 Beine, 2 Rumpf; Push, Pull und Beine je 3 plus 1 Rumpf.
- Umfang: Kraft 4–5 × 3–6, Muskelaufbau 3–4 × 8–12, Ausdauer 2–3 × 15–20. Anfänger bekommen die untere Satzzahl. Bei Kraft bekommen Übungen der Anfänger-Stufe 5–8.
- Halteübungen in Sekunden: Kraft 10–20 (Anfänger-Stufe 15–30), Muskelaufbau 20–40, Ausdauer 40–60.
- Pause: Kraft 120–180 s, Muskelaufbau 60–90 s, Ausdauer 30–45 s.
- Hinweise über dem Plan: Ruhetage, 5–6 Tage für Anfänger, Zugübungen ohne Stange und Ringe, leichtere Übungen bei Ausdauer.
- Oberfläche auf Deutsch, eine Seite. Auf dem Handy wird jede Übung zur Karte; der Plan folgt geänderten Angaben.
- Die App läuft lokal (`npm run dev`); der statische Build lässt sich später veröffentlichen.

## Schritte

1. ✅ Gerüst: Vite, TypeScript, Vitest, Prettier, Git.
2. ✅ Datentypen für Eingaben, Übung und Plan.
3. ✅ Übungsdatenbank mit Tests. **Offen: Du prüfst die Liste in `src/uebungen.ts`.**
4. ✅ Aufteilung nach Trainingstagen.
5. ✅ Übungsauswahl nach Geräten und Stufe.
6. ✅ Sätze und Umfang je Ziel.
7. ✅ `erstellePlan(eingaben)` mit Test über alle 720 Eingaben.
8. ✅ Formular und Plananzeige.
9. ✅ Browser-Check als Tester; hohe und die meisten mittleren Befunde behoben.
10. ✅ Zusätzlich: Pause und leichtere Variante je Übung, Wechsel der Übungen über die Woche.
11. ✅ Design „Parcours-Schild“ mit dem frontend-design-Plugin; Auswahlknöpfe statt Auswahllisten.

## Offen aus dem Browser-Check

- Anfänger ohne Geräte bekommen drei Liegestütz-Varianten an einem Tag; es fehlen andere Drück-Übungen.
- Fachbegriffe und die drei Stufen sind nicht erklärt.
- Bei Kraft bleiben sehr leichte Übungen (Beckenheben, Wadenheben) und Sprungkniebeugen mit 3–6 fragwürdig.
- Tage desselben Typs gleichen sich, wo eine Stufe nur so viele Übungen hat, wie der Tag braucht.
- Druck: kein Datum. „Sätze × Umfang“ ist als Spaltentitel sperrig.

## Nicht in dieser Version

- Login, Konten, Server, Ernährungspläne (laut Auftrag)
- Skill-Ziele wie Handstand oder Muscle-up, Progression über mehrere Wochen
- Speichern, Teilen per Link, Zufallsvarianten
- Veröffentlichung im Netz
