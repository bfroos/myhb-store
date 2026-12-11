---
name: praxissoftware-texte
description: Alle Texte der Praxissoftware-Seiten (/praxissoftware-aesthetische-medizin, shared/praxissoftware.ts, Vergleichsrechner) gegen den Auftritt prüfen und korrigieren. Nutzen, bevor ein Text für die Praxissoftware live geht, wenn Benjamin einen Satz „Mist“ nennt, oder auf Zuruf „prüf alle Texte“.
---

# Texte der Praxissoftware prüfen

Maßstab ist `docs/praxissoftware-auftritt.md`. Erst lesen, dann prüfen.

## Ablauf

1. `docs/praxissoftware-auftritt.md` lesen.
2. Jeden sichtbaren Text holen: alle Felder in `shared/praxissoftware.ts`
   (h1, einleitung, vorteile, abschnitte, ehrlich, spotlights, warum, fragen,
   fakten, STECKBRIEF, BILDSCHIRME), dazu feste Texte in
   `app/components/software/*.vue` und `shared/praxissoftwareVergleich.ts`.
3. Jeden Satz gegen diese Fragen halten. Ein Treffer = Fundstelle:
   - Redet der Satz uns klein (Schwäche-Abschnitt, „haben wir nicht“, „geht noch
     nicht“ in einer Überschrift oder als eigener Punkt)? → umdrehen: was bieten
     wir stattdessen? Steht es nur bei der Funktion als „in Arbeit“, ist es ok.
   - Spricht der Satz über uns oder unsere Arbeit statt über den Nutzen für die
     Praxis („Wir haben gelesen…“, „steht das auch da“)? → streichen oder Nutzen.
   - Ist er schwer zu verstehen, zu lang (über ~20 Wörter), Fachjargon,
     Englisch ohne Not? → einfacher.
   - Fehlt der Beleg für eine Behauptung (Zahl, Ablauf)? → Beleg oder weg.
   - Gendern, „Botox“, „MYH&B“, Heilversprechen? → korrigieren.
   - Wettbewerber: Zahl ohne Quelle, Abwertung, „kann X nicht“ ohne Beleg? → raus.
   - Preis von Hand getippt statt über `PREIS`? → umstellen.
4. Fundstellen als Liste ausgeben: Datei:Zeile, alter Satz, Grund, neuer Satz.
5. Lautet der Auftrag „korrigieren“: Änderungen direkt einbauen, dann
   `node --experimental-strip-types --test shared/praxissoftware.test.ts
   shared/praxissoftwareVergleich.test.ts` und die Seiten im Dev-Server ansehen.

## Gute Muster

- Kein Portal → „Neue Kunden finden dich über deine eigene Website mit SEO und
  Google-Profil. Die bauen wir dir auf Wunsch mit.“
- Keine Testphase → „Klick dich durch eine fertige Demo-Praxis, ohne Anmeldung.“
- Bargeld → bei der Kasse: „Kartenzahlung über SumUp. Bargeld mit TSE ist in Arbeit.“
