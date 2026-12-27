// Plan-Erstellung: setzt Aufteilung, Übungsauswahl, Umfang und Pause zusammen
import { bedarfFuer, tagestypenFuer } from "./aufteilung";
import { waehleUebungen } from "./auswahl";
import { pauseFuer } from "./pause";
import { BEWEGUNGSMUSTER } from "./typen";
import type { Eingaben, Plan, PlanUebung, Trainingstag, Uebung } from "./typen";
import { UEBUNGEN } from "./uebungen";
import { umfangFuer } from "./umfang";

/** Erstellt den Wochenplan. Gleiche Eingaben ergeben immer denselben Plan. */
export function erstellePlan(
  eingaben: Eingaben,
  uebungen: readonly Uebung[] = UEBUNGEN,
): Plan {
  const tage = tagestypenFuer(eingaben.trainingstage).map(
    (typ, index): Trainingstag => {
      const bedarf = bedarfFuer(typ);
      const planUebungen = BEWEGUNGSMUSTER.flatMap((muster) =>
        waehleUebungen(uebungen, muster, bedarf[muster], eingaben).map(
          (uebung): PlanUebung => ({
            uebung,
            umfang: umfangFuer(eingaben.ziel, eingaben.stufe, uebung.einheit),
            pause: pauseFuer(eingaben.ziel),
          }),
        ),
      );
      return { nummer: index + 1, typ, uebungen: planUebungen };
    },
  );
  return { tage };
}
