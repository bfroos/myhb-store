import { test } from "node:test";
import assert from "node:assert/strict";
import { startguthabenDeep, startguthabenText } from "./startguthabenText.ts";

test("Saetze, die am 16.12.2026 live standen", () => {
  const faelle: [string, string][] = [
    ["Jetzt 20 % Neukundenrabatt sichern!", "Jetzt 25 € Startguthaben sichern!"],
    ["Du bekommst 20 % Rabatt auf deine erste Behandlung und erfährst", "Du bekommst 25 € Startguthaben für deine erste Behandlung und erfährst"],
    ["kostenlose Beratung. 20% Rabatt für Neukunden.", "kostenlose Beratung. 25 € Startguthaben für Neukunden."],
    ["treatment at MY. 20% discount for new customers.", "treatment at MY. €25 welcome credit for new customers."],
    ["3 Zonen ab 299,99 mit 20% Rabatt für neue Kunden", "3 Zonen ab 299,99 mit 25 € Startguthaben für Neukunden"],
    ["{{ newsletterDiscountPercentage }} Rabatt sichern", "25 € Startguthaben sichern"],
    ["Get 20% off!", "Get €25 welcome credit!"],
    ["Secure 20% off!", "Secure €25 welcome credit!"],
    ["Profitez de 20 % de réduction", "Profitez de 25 € de crédit de bienvenue"],
    ["Nu 20% korting", "Nu € 25 welkomsttegoed"],
    ["%20 indirim", "25 € hoş geldin bakiyesi"],
    ["خصم 20%", "رصيد ترحيبي 25 €"],
  ];
  for (const [vorher, nachher] of faelle) assert.equal(startguthabenText(vorher), nachher, vorher);
});

test("fertig gerechneter 20-%-Preis wird neu gerechnet", () => {
  assert.equal(
    startguthabenText("kostet regulär 399,99 €, als Neukunde zahlst Du dank 20 % Neukundenrabatt nur 319,99 €."),
    "kostet regulär 399,99 €, als Neukunde zahlst Du mit 25 € Startguthaben nur 374,99 €.",
  );
  assert.equal(startguthabenText("Neukunden ab 239,99 € statt regulär 299,99 €"), "Neukunden ab 274,99 € statt regulär 299,99 €");
});

test("andere Prozente und Preise bleiben", () => {
  for (const t of ["20 % der Frauen kennen das", "erhaltet beide 15% Rabatt", "1 Zone 149,99 €, 2 Zonen 199,99 €", "20 % Hyaluronsäure", "/pfad%20mit%20leerzeichen", "20% of patients"]) {
    assert.equal(startguthabenText(t), t);
  }
});

test("Bewertungen, Links und Dateinamen bleiben Wort fuer Wort", () => {
  const input = {
    text: "20 % Rabatt",
    url: "/20 % Rabatt",
    reviews: [{ text: "Ich bekam 20 % Rabatt" }],
    item: { rating: 5, author: "A.", text: "mit 20 % Rabatt" },
    anzahl: 3,
    leer: null,
  };
  assert.deepEqual(startguthabenDeep(input), { ...input, text: "25 € Startguthaben" });
});
