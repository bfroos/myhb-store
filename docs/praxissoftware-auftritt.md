# Wie MYHB sich als Praxissoftware darstellt

Gilt für alle Texte unter `/praxissoftware-aesthetische-medizin` (Inhalte in
`shared/praxissoftware.ts`), für Anzeigen, Mails an Praxen und die Demo.
Geprüft wird mit dem Skill `praxissoftware-texte` (`.claude/skills/`).
Festgelegt am 11.12.2026 nach Benjamins Rückmeldung zur Vergleichsseite.

## Die Kernbotschaft

**Mehr Leistung für weniger Geld, gebaut von einer Praxis für Praxen.**

1. **Aus dem eigenen Betrieb.** Wir betreiben selbst 9 Standorte für ästhetische
   Medizin und arbeiten dort jeden Tag mit der Software. Das ist unser
   stärkster Beweis und gehört auf jede Seite.
2. **Alles hängt zusammen.** Termin, Fragebogen, Einwilligung, Fotos mit Zonen
   und Einheiten, Chargen, Rechnung, Kasse, Team: eine App, keine Insellösungen.
3. **Weniger Geld.** Keine Einrichtungsgebühr, kein Datenimport-Aufpreis,
   monatlich kündbar möglich, Preise offen auf der Seite. Wer vergleicht, rechnet
   mit seiner eigenen Aufstellung (Ärzte, Arzthelfer, Bürokräfte) im Rechner.
4. **Mehr als Software.** Wo andere aufhören, haben wir ein Paket: Praxis-Website
   mit SEO und Google-Unternehmensprofil, WhatsApp, KI-Telefon, Schulungen.

## Ton

- Selbstbewusst und konkret. Nutzen zuerst, dann der Beleg (Zahl, Ablauf, Bild).
- Du-Form, kurze Sätze, einfache Wörter. Ein Gedanke pro Satz.
- „Kunden“, „Ärzte“, „Arzthelfer“, „Kundenberater“, nie die weibliche Form.
  „MYHB“, nie „MYH&B“. „Botulinumtoxin“ statt „Botox“.

## Was wir nicht schreiben

- **Keine Abschnitte über eigene Schwächen.** Kein „Wo andere weiter sind“,
  kein „Was X hat und wir nicht“, kein „Was es nicht gibt“ als eigene Liste.
- **Lücken umdrehen statt ausbreiten.** Fehlt etwas, sagen wir, was wir
  stattdessen bieten. Beispiel: kein Portal wie Doctolib → „Neue Kunden finden
  dich über deine eigene Website mit SEO und Google-Profil, die wir dir auf Wunsch
  bauen.“ Keine Testphase → „Du klickst dich durch eine fertige Demo-Praxis.“
- **Kein Stand auf der Website.** Kein „fertig“, „in Arbeit“, „geplant“, kein
  „Stand: Dezember 2026“. Auf der Seite ist alles fertig: Was es noch nicht gibt
  (z. B. Bargeld mit TSE, KI-Chat), steht gar nicht da, auch nicht als Hinweis.
  So bleibt es wahr, ohne dass wir Baustellen zeigen (Benjamin 11.12.2026).
- **Nur Anbieter mit Zahlen vergleichen.** Wer keine Preise nennt (Pabau), kommt
  nicht in den Rechner; „Preis auf Anfrage“ hilft niemandem.
- **Pro ist die Empfehlung, Basis ist vollständig.** Pro trägt das Etikett
  „Empfohlen“ und ist im Rechner vorausgewählt. Basis wird nie als abgespeckt
  beschrieben, sondern als „alles für den Praxisalltag“ (mit GOÄ-Rechnung).
- **Keine Sätze über uns und unsere Recherche.** Kein „Wir haben am … die
  Preisseiten gelesen“, kein „steht das auch da“. Datum und Quellen gehören in
  die Fußnote „Quellen“, nicht in Einleitung oder Fließtext.
- **Wettbewerber nicht herabsetzen** (vergleichende Werbung, § 6 UWG): nur Zahlen
  von deren Preisseite, mit Quelle und Abrufdatum, sachlich nebeneinander.
  Nicht behaupten, dass ein Anbieter etwas nicht kann, wenn seine Seite es nur
  nicht nennt.
- Keine Heilversprechen, keine Vorher-Nachher-Bilder, keine echten Kundendaten.
- KI-Telefon immer mit dem Hinweis, dass Anrufer wissen, dass sie mit einer KI
  sprechen.

## Preise und Vergleich

- Preise nie von Hand tippen: `shared/praxissoftwarePreise.json` über `PREIS`.
- Wettbewerberpreise nur in `WETTBEWERB` (`shared/praxissoftwareVergleich.ts`),
  jede Zahl mit Quelle. Der Vergleichsrechner rechnet daraus.
- Ist ein Teilpreis beim Anbieter nicht genannt, zeigt der Rechner „ab“, nie eine
  geschätzte Zahl.
- Ist MYHB für eine Aufstellung teurer, zeigt der Rechner das ehrlich. Die
  Botschaft „weniger Geld“ steht nur da, wo die Rechnung sie trägt.
- Keine pauschale Preisbehauptung in Überschriften oder Texten („weniger Geld“,
  „immer günstiger“, „günstiger als …“): MYHB berechnet jede Person, AesthOS nur
  Ärzte. Ab etwa 6 Personen ist Pro teurer. Die Ersparnis nennt nur der Rechner,
  passend zur eingegebenen Aufstellung (Benjamin 11.12.2026: Preise bleiben so).
