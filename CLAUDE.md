# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projekt

Trainingsplan-Generator: eine kleine Web-App ohne Server, die aus vier Angaben (Erfahrung, Trainingstage, Geräte, Ziel) einen Calisthenics-Wochenplan erstellt. Vite + Vanilla TypeScript + Vitest, kein UI-Framework. Kursprojekt aus „Claude Code in der Praxis“.

- `AUFTRAG.md` – Ziel, Nicht-Ziele und Erfolgskriterien.
- `PLAN.md` – getroffene Entscheidungen, Annahmen (alle Zahlenwerte der Trainingslogik), offene Befunde und was bewusst nicht in dieser Version steckt. Vor fachlichen Änderungen lesen und danach aktuell halten.

## Befehle

Voraussetzung: Node.js 22.12 oder neuer.

```bash
npm run dev          # Entwicklungsserver (meist http://localhost:5173)
npm test             # alle Tests einmal (vitest run)
npm run test:watch   # Tests im Beobachtungsmodus
npm run typecheck    # tsc --noEmit
npm run build        # tsc && vite build → dist/

npx vitest run src/auswahl.test.ts                 # eine Testdatei
npx vitest run src/auswahl.test.ts -t "Durchgang"  # einzelne Tests nach Namen
npx prettier --check src index.html vite.config.ts # Format prüfen (--write zum Beheben)
```

Es gibt keinen Linter; Prettier läuft mit Standardeinstellungen (keine Konfigurationsdatei). Die Markdown-Dateien sind nicht Prettier-formatiert – `prettier --write .` würde sie umschreiben.

## Regeln

- **Sprache:** Bezeichner, Kommentare, UI-Texte, Fehlermeldungen, Testbeschreibungen und Commit-Nachrichten auf Deutsch. In Bezeichnern und IDs Umlaute ausschreiben (`uebung`, `anfaenger`, `geraete`); in Texten für Menschen echte Umlaute.
- **Kein Server:** kein Login, keine Datenbank, keine Netzwerkaufrufe. Die App läuft vollständig im Browser und auch ohne Netz – Schriften sind deshalb lokal über `@fontsource-variable` eingebunden.
- **Kein Zufall:** Gleiche Eingaben ergeben immer denselben Plan. Kein `Math.random` und kein Datum in der Plan-Logik.
- **Kernzusagen des Plans:** nur Übungen für die angekreuzten Geräte, keine Übung über der gewählten Erfahrungsstufe.
- **Logik und Oberfläche getrennt:** Plan-Logik sind reine Funktionen ohne DOM-Zugriff. Nur `main.ts` und `ansicht.ts` fassen das DOM an.
- **Kein `innerHTML`:** Texte gehen über `textContent` ins Dokument.
- **Tests zuerst:** Die Kernlogik entstand testgetrieben; neue Logik bekommt ihre Tests in `*.test.ts` neben der Datei. Reine Funktionen direkt aufrufen, ohne DOM und ohne Mocks.

## Architektur

Alles liegt flach in `src/`. `typen.ts` ist die gemeinsame Grundlage: Jede Aufzählung ist ein `as const`-Array (`STUFEN`, `ZIELE`, `GERAETE`, `BEWEGUNGSMUSTER`, `TRAININGSTAGE`, …) mit daraus abgeleitetem Typ. Formular, Validierung, Beschriftungen und die Tests über alle Eingaben laufen über diese Arrays – ein neuer Wert dort zieht sich durch alle `Record<…>`-Tabellen und der Typecheck zeigt, wo etwas fehlt. `STUFEN` ist aufsteigend sortiert; die Reihenfolge definiert „schwerer“.

Ablauf von der Eingabe zum Plan:

1. `formular.ts` – `leseEingaben(FormData)` prüft die Formularwerte gegen die Arrays aus `typen.ts` und wirft Fehler mit deutscher Meldung, die `main.ts` anzeigt.
2. `plan.ts` – `erstellePlan(eingaben, uebungen = UEBUNGEN)` setzt die Bausteine zusammen:
   - `aufteilung.ts`: Trainingstage → Tagestypen der Woche, Tagestyp → Bedarf je Bewegungsmuster.
   - `auswahl.ts`: `waehleUebungen` filtert nach Geräten und Stufe und wählt Stufe für Stufe, die schwerste zuerst.
   - `umfang.ts`, `pause.ts`: Sätze, Wiederholungen/Sekunden und Pause aus Richtwert-Tabellen je Ziel.
3. `ansicht.ts` – baut Formular und Plananzeige als DOM auf; `beschriftung.ts` liefert die deutschen Texte, `hinweise.ts` die Ratschläge über dem Plan.
4. `main.ts` – verdrahtet alles: Absenden erstellt den Plan und setzt den Fokus auf dessen Überschrift; steht schon ein Plan da, folgt er jeder Änderung im Formular.

Zusammenhänge, die man nicht aus einer einzelnen Datei sieht:

- **Die Reihenfolge in `uebungen.ts` ist Logik.** Innerhalb einer Stufe wählt der Plan die Übung, die weiter oben steht. Umsortieren ändert Pläne.
- **Wechsel über die Woche:** `plan.ts` zählt je Bewegungsmuster, zum wievielten Mal es in der Woche drankommt, und gibt das als `durchgang` an `waehleUebungen`. Hat eine Stufe mehr Übungen als gebraucht, rückt ein Fenster je Durchgang um eine Übung weiter. Gewechselt wird nur innerhalb einer Stufe, damit kein Tag leichter wird als der erste (`wechsel.test.ts`).
- **Ausdauer senkt die Auswahlstufe, nicht den Umfang:** `hoechsteStufeFuer` wählt Übungen eine Stufe unter der eigenen; Sätze und Umfang richten sich weiter nach der eigenen Stufe.
- **Pläne sind nie lückenhaft, weil die Übungsdatenbank es garantiert:** Kein Tagestyp braucht mehr als 3 Übungen eines Bewegungsmusters (`aufteilung.ts`), und je Muster gibt es mindestens 3 Anfänger-Übungen ohne Gerät (`uebungen.test.ts`). Wer den Bedarf erhöht oder Übungen entfernt, muss beide Seiten zusammen ändern.
- **`leichtereVariante` ist freier Text, keine Übungs-ID,** und darf kein Gerät voraussetzen, das die Übung selbst nicht braucht. `uebungen.test.ts` prüft das über Stichwörter – bei neuen Übungen auf Fehltreffer achten.
- **Tests über alle 720 Eingaben** (3 Stufen × 5 Trainingstage × 3 Ziele × 16 Gerätekombinationen) in `plan.test.ts` und `wechsel.test.ts` sichern die Kernzusagen. Die Zahl ändert sich, sobald ein Wert in `typen.ts` dazukommt.
- **Design „Parcours-Schild“** (`style.css`): Farben und Schriften stehen als CSS-Variablen in `:root`. Unter schmalen Breiten wird jede Tabellenzeile zur Karte; die Kurztitel dafür kommen aus `data-titel` in `ansicht.ts`. Das Symbol in `index.html` wiederholt die Farben von Hand.

## Claude-Code-Umgebung

- Agents `code-reviewer` (nur lesend, nach jeder Code-Änderung) und `test-writer` (ändert nur Testdateien) liegen in `.claude/agents/`; der Skill `/nachbohren` klärt eine Idee durch Rückfragen und schreibt erst danach `PLAN.md`.
- Worktrees der Helfer liegen unter `.claude/worktrees/`. `vite.config.ts` schließt `.claude/**` vom Testlauf aus, sonst liefen deren Testkopien mit.
- `.claude/settings.json` schaltet das Plugin `replog-toolkit@kurs` über einen lokalen Verzeichnispfad ein. Die App braucht es nicht; auf anderen Rechnern fehlen ohne es nur die Kurs-Helfer.
