import { test } from "node:test";
import assert from "node:assert/strict";
import { arztVideos, arztVideoLinks } from "./arztVideos.ts";

test("Vorstellung zuerst, dann die Erklärvideos", () => {
  const titel = arztVideos("burhan", "Arzt Burhan").map((v) => v.titel);
  assert.equal(titel[0], "Arzt Burhan stellt sich vor");
  assert.ok(titel.length > 1);
});

test("Arzt nur mit Erklärvideo bekommt keine Vorstellung", () => {
  const videos = arztVideos("noura", "Ärztin Noura");
  assert.ok(videos.length > 0);
  assert.ok(videos.every((v) => !v.titel.includes("stellt sich vor")));
});

test("unbekannte Ärzte bekommen nichts", () => {
  for (const slug of ["unbekannt", "", undefined, "constructor"]) {
    assert.deepEqual(arztVideos(slug, "X"), []);
  }
});

test("jeder Eintrag ist ein gültiger Short-Link und kommt nur einmal vor", () => {
  for (const link of arztVideoLinks) {
    assert.match(link, /^https:\/\/www\.youtube\.com\/shorts\/[A-Za-z0-9_-]{11}$/);
  }
  assert.equal(new Set(arztVideoLinks).size, arztVideoLinks.length);
});
