---
name: nachbohren
description: Klärt eine Idee oder einen Projektauftrag durch gezielte Rückfragen mit Antwortvorschlägen und schreibt erst danach einen kurzen Plan in PLAN.md. Verwenden, wenn der Nutzer /nachbohren aufruft oder eine Idee vor der Umsetzung durchfragen lassen will.
argument-hint: "[Idee oder Pfad zur Auftragsdatei]"
---

# Nachbohren

Auftrag: $ARGUMENTS

Ist das ein Dateipfad, lies die Datei. Ist nichts angegeben, suche im Projekt nach einem Auftrag (z. B. `SPEC.md`, `AUFTRAG.md`) und frage sonst nach der Idee.

## 1. Verstehen

Lies den Auftrag und, soweit vorhanden, `CLAUDE.md` und den bestehenden Code. Frage nichts, was dort schon beantwortet ist.

## 2. Fragen

Stelle Fragen mit dem Werkzeug AskUserQuestion, auf Deutsch:

- Pro Runde höchstens 3 Fragen, die wichtigsten zuerst.
- Jede Frage hat 2 bis 4 konkrete Antwortvorschläge. Deine Empfehlung steht an erster Stelle, mit einem Satz Begründung.
- Frage nur nach Entscheidungen, die den Plan verändern: Umfang der ersten Version, Technik, Daten, Bedienung, Grenzfälle, Tests, Reihenfolge. Was sich später leicht ändern lässt, entscheidest du selbst und hältst es als Annahme fest.
- Baue auf den Antworten auf. Ist eine Antwort unklar oder widerspricht sie dem Auftrag, hake nach, statt zu raten.

Wiederhole die Runden, bis keine Entscheidung mehr offen ist, die den Plan verändern würde. Schreibe vorher weder Plan noch Code.

## 3. Plan schreiben

Schreibe `PLAN.md` ins Projektverzeichnis. Gibt es die Datei schon, frage vor dem Überschreiben. Höchstens eine Bildschirmseite:

- **Ziel** – ein bis zwei Sätze
- **Entscheidungen** – was geklärt wurde, je eine Zeile
- **Annahmen** – was du selbst festgelegt hast
- **Schritte** – nummeriert, klein genug, um einzeln umgesetzt und geprüft zu werden
- **Nicht in dieser Version** – was bewusst wegbleibt

Zeige danach eine kurze Zusammenfassung und setze nichts um, bevor der Nutzer den Plan freigibt.
