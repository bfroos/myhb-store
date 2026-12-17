import { test } from "node:test";
import assert from "node:assert/strict";
import { arztVideo, arztVideoLinks } from "./arztVideos.ts";

test("Arzt mit Video bekommt den Link, alle anderen nichts", () => {
  assert.match(arztVideo("dr-gero-ruppert")!, /^https:\/\/www\.youtube\.com\/shorts\//);
  for (const slug of ["unbekannt", "", undefined, "constructor"]) {
    assert.equal(arztVideo(slug), null);
  }
});

test("jeder Eintrag ist ein gültiger Short-Link", () => {
  for (const link of arztVideoLinks) {
    assert.match(link, /^https:\/\/www\.youtube\.com\/shorts\/[A-Za-z0-9_-]{11}$/);
  }
});
