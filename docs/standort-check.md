# Standort-Check für die Praxissoftware (E34)

Stand 17.12.2026, von Benjamin am selben Tag freigegeben. Live, in der Sitemap, verlinkt von der Praxissoftware-Seite und vom Ratgeber „Privatpraxis eröffnen“.

- Seite: `/praxissoftware-aesthetische-medizin/standort-check`
- PDF: `/standort-check/myhb-mini-marktanalyse-2026.pdf`
- Modell: `shared/standortCheck.ts`, Daten: `shared/standortCheckDaten.json`

## Daten

| Wert | Gebiet | Jahr | Quelle | Lizenz |
|---|---|---|---|---|
| Google-Suchen, Praxen | 30 größte Städte | 12/2025–11/2026 | `shared/studie2026.json` | eigene Erhebung |
| Verfügbares Einkommen je Einwohner | Kreis, kreisfreie Stadt | 2024 | Arbeitskreis VGR der Länder, Reihe 2 Band 3 (11/2026) | mit Quellenangabe frei |
| Einwohner, Durchschnittsalter, Anteil 25 bis 64, Arbeitslose | Gemeinde | 2024 | Statistische Ämter, Bundesagentur für Arbeit, über wegweiser-kommune.de | CC0 |

Amtliche Werte gibt es für alle 760 Orte ab 20.000 Einwohnern, einen Score nur für die 30 größten
Städte. Für alle anderen fehlen Suchen und Praxiszahlen. Dort steht „kein Score“ statt einer Schätzung.

Statt des Medianeinkommens steht das verfügbare Einkommen je Einwohner da. Das Medianentgelt der
Bundesagentur gilt nur für Vollzeitbeschäftigte und vor Steuern. Das verfügbare Einkommen ist ein
Durchschnitt, einzelne sehr hohe Einkommen ziehen ihn nach oben.

## Score

| Faktor | Gewicht |
|---|---:|
| Google-Suchen je Praxis | 40 % |
| Google-Suchen je 100.000 Einwohner | 25 % |
| Verfügbares Einkommen je Einwohner | 20 % |
| Anteil der 25- bis 64-Jährigen | 15 % |

Je Faktor: 0 Punkte am 10-%-Quantil der 30 Städte, 100 Punkte am 90-%-Quantil, dazwischen linear.
Der Score ist auf 5 Punkte gerundet. Die Gewichte sind eine Setzung, nicht aus Umsätzen abgeleitet.

**Spanne und Gruppen:** 2.000 Durchläufe. Die Praxisliste deckt je Stadt zufällig 55 bis 85 % ab, die
Suchen liegen bis 15 % daneben, jedes Gewicht bis 50 %. Die Spanne enthält die mittleren 80 %. „Vorn“
(„hinten“) ist eine Stadt, wenn sie in mindestens 80 % der Durchläufe unter den ersten (letzten) zehn liegt.

**Nicht im Score, nur angezeigt:** Arbeitslose (hängen eng mit dem Einkommen zusammen und ändern die
Rangfolge nicht), Durchschnittsalter (steckt im Anteil der 25- bis 64-Jährigen), Einwohnerzahl (sagt
ohne die Zahl der Praxen nichts über die Lücke).

## Zahlen erneuern

Nach jeder Änderung an `glowIndex` oder `praxisdichte` in `studie2026.json`:

```
node scripts/standort-check/daten.mjs --spannen
node scripts/standort-check/pdf.mjs
```

Ohne `--spannen` werden auch die amtlichen Werte neu geladen. Der Unit-Test meldet, wenn die Spannen
nicht mehr zur Studie passen. Das Einkommen liegt als CSV in `scripts/standort-check/`.

## Livegang (erledigt am 17.12.2026)

1. Freigabe durch Benjamin: erledigt am 17.12.2026.
2. `noindex` entfernt (bleibt auf go. für Ads), Pfad in `server/utils/sitemap.ts` ergänzt.
3. Verlinkt von der Praxissoftware-Seite und vom Ratgeber „Privatpraxis eröffnen“.
4. Für Suchmaschinen nachgebessert: Titel und H1 mit „Standortanalyse“, Tabelle aller 30 Städte und Fragen im HTML,
   Strukturdaten (FAQPage, BreadcrumbList, Dataset), Zeile in `llms.txt`, Links aus Studie und drei Ratgebern.
   Keine eigenen Seiten je Stadt: zu wenig Suchvolumen, die Seiten wären fast gleich.
