# Adcell-Banner erzeugen (myhb-os#835)

`gen.mjs` baut alle 20 Banner unter `public/partner/adcell/` neu (Playwright, HTML → PNG).

1. Die drei Fotos aus dem Shooting 2026 in diesen Ordner holen:
   `curl -s "https://media.myhealthandbeauty.app/cdn-cgi/image/width=1200,format=jpeg,quality=85,fit=scale-down/<name>.webp" -o <name>.jpg`
   für `2026_MYHB_Tag1_78_4436aca9ab`, `2026_MYHB_Tag2_31_f4737c5d02`, `2026_MYHB_Tag2_05_6b1d220536`.
2. Den Playwright-Pfad in Zeile 1 auf ein vorhandenes `node_modules/playwright` setzen.
3. `node gen.mjs` (meldet `UEBERLAUF`, wenn Text abgeschnitten wird), dann `out/*.png` nach `public/partner/adcell/` kopieren.

Texte stehen oben in `copy`/`specs`. Werberecht: keine Erfolgsversprechen, kein Botox, keine Preise, kein Vorher-Nachher.
