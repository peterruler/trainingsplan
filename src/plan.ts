// Plan-Erstellung: setzt Aufteilung, Übungsauswahl, Umfang und Pause zusammen
import { bedarfFuer, tagestypenFuer } from "./aufteilung";
import { waehleUebungen } from "./auswahl";
import { pauseFuer } from "./pause";
import { BEWEGUNGSMUSTER } from "./typen";
import type {
  Bedarf,
  Eingaben,
  Plan,
  PlanUebung,
  Trainingstag,
  Uebung,
} from "./typen";
import { UEBUNGEN } from "./uebungen";
import { umfangFuer } from "./umfang";

/** Erstellt den Wochenplan. Gleiche Eingaben ergeben immer denselben Plan. */
export function erstellePlan(
  eingaben: Eingaben,
  uebungen: readonly Uebung[] = UEBUNGEN,
): Plan {
  // Zählt je Bewegungsmuster, zum wievielten Mal es in der Woche drankommt – daraus ergibt sich der Wechsel.
  const durchgaenge: Bedarf = { druecken: 0, ziehen: 0, beine: 0, rumpf: 0 };

  const tage = tagestypenFuer(eingaben.trainingstage).map(
    (typ, index): Trainingstag => {
      const bedarf = bedarfFuer(typ);
      const planUebungen = BEWEGUNGSMUSTER.flatMap((muster) => {
        if (bedarf[muster] === 0) return [];
        const gewaehlt = waehleUebungen(
          uebungen,
          muster,
          bedarf[muster],
          eingaben,
          durchgaenge[muster],
        );
        durchgaenge[muster] += 1;
        return gewaehlt.map((uebung): PlanUebung => ({
          uebung,
          umfang: umfangFuer(eingaben.ziel, eingaben.stufe, uebung.einheit),
          pause: pauseFuer(eingaben.ziel),
        }));
      });
      return { nummer: index + 1, typ, uebungen: planUebungen };
    },
  );
  return { tage };
}
