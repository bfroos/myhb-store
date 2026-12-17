import { test } from "node:test";
import assert from "node:assert/strict";
import qs from "qs";
import { STORIES_QUERY } from "./storyVideos.ts";
import {
  matchStrapiProxyRoute,
  normalizeStrapiQuery,
  strapiQueryCacheKey,
  STRAPI_PROXY_MAX_PAGE_SIZE,
} from "./strapiProxyPolicy.ts";

// So baut app/composables/useStrapiFetch.ts die URL.
const frontendQuery = (query: Record<string, unknown>) =>
  new URLSearchParams(qs.stringify(query, { encodeValuesOnly: true }));

const norm = (path: string, query: Record<string, unknown> | string) => {
  const route = matchStrapiProxyRoute(path);
  assert.ok(route, `Pfad sollte erlaubt sein: ${path}`);
  const search = typeof query === "string" ? new URLSearchParams(query) : frontendQuery(query);
  return normalizeStrapiQuery(route, search);
};

test("alle Pfade, die das Frontend abfragt, sind erlaubt", () => {
  for (const path of [
    "/global",
    "/homepage",
    "/menu",
    "/about-us-page",
    "/career-page",
    "/doctors-page",
    "/blog-page",
    "/locations-page/with-locations",
    "/prices-page/with-product-categories",
    "/stories",
    "/locations",
    "/locations/counts",
    "/locations/bookable",
    "/locations/muenchen/douglas-flagship/with-treatments",
    "/locations/Wuppertal/city-arkaden-wuppertal/with-treatments-ads",
    "/city-page/koeln/with-locations",
    "/treatment-pages/listed-grouped",
    "/treatment-pages/by-path/botox",
    "/treatment-pages/by-path/botox/zornesfalte",
    "/treatment-pages/muenchen/douglas-flagship/botox",
    "/treatment-pages/muenchen/douglas-flagship/botox/zornesfalte-rabatt",
    "/pages/by-slug/botox-kosten",
    "/landing-pages/by-slug/haartransplantation",
    "/blog-articles/by-slug/was-ist-botox",
    "/employees/by-slug/dr-muster",
    "/job-pages/arzt-koeln",
    "/product-pages/skinbooster",
  ]) {
    assert.ok(matchStrapiProxyRoute(path), path);
  }
});

test("unbekannte Pfade werden abgelehnt", () => {
  for (const path of [
    "/users",
    "/users/me",
    "/upload/files",
    "/treatment-ads-pages",
    "/pages",
    "/blog-articles",
    "/employees",
    "/global/extra",
    "/homepage/",
    "/pages/by-slug/a/b",
    "/pages/by-slug/../users",
    "/pages/by-slug/%2e%2e",
    "/locations/a/b/c",
    "/i18n/locales",
    "",
    "/",
  ]) {
    assert.equal(matchStrapiProxyRoute(path), null, path);
  }
});

test("Frontend-Queries kommen unveraendert durch", () => {
  const map = {
    locale: "de",
    fields: ["name", "slug", "newOpeningDate"],
    populate: { coordinates: { fields: ["lat", "long"] } },
    pagination: { page: 1, pageSize: 500 },
  };
  assert.equal(norm("/locations", map).toString(), frontendQuery(map).toString());

  const form = { locale: "en", fields: ["name"], sort: ["name:asc"], pagination: { page: 1, pageSize: 100 } };
  assert.equal(norm("/locations", form).toString(), frontendQuery(form).toString());

  const globals = {
    locale: "de",
    populate: {
      marketing: { populate: "*" },
      brand: { populate: "*" },
      seo: { populate: "*" },
      ecommerce: { populate: "*" },
    },
  };
  assert.equal(norm("/global", globals).toString(), frontendQuery(globals).toString());

  const stories = { ...STORIES_QUERY };
  assert.equal(norm("/stories", stories).toString(), frontendQuery(stories).toString());

  const menu = { locale: "de", types: "treatment-pages,product-categories" };
  assert.equal(norm("/menu", menu).toString(), frontendQuery(menu).toString());

  const blog = { locale: "de", page: 3, categorySlug: "botox" };
  assert.equal(norm("/blog-page", blog).toString(), frontendQuery(blog).toString());

  const bookable = { locale: "de", treatmentType: "minimally-invasive", pathKey: "botox/zornesfalte" };
  assert.equal(norm("/locations/bookable", bookable).toString(), frontendQuery(bookable).toString());

  assert.equal(norm("/homepage", { locale: "fr" }).toString(), "locale=fr");
});

test("unbekannte Parameter werden verworfen, auch status=draft", () => {
  assert.equal(
    norm("/homepage", "locale=de&status=draft&cachebuster=123&populate=*&filters[x][$eq]=1").toString(),
    "locale=de",
  );
  // populate/fields nur, wo das Frontend sie nutzt
  assert.equal(norm("/treatment-pages/by-path/botox", "locale=de&populate[blocks]=*").toString(), "locale=de");
  assert.equal(norm("/treatment-pages/by-path/botox", "locale=de&listenpreis=1").toString(), "locale=de&listenpreis=1");
  assert.equal(norm("/treatment-pages/by-path/botox", "locale=de&listenpreis=x").toString(), "locale=de");
  assert.equal(
    norm("/locations", "pagination[limit]=-1&pagination[start]=0&pagination[withCount]=true").toString(),
    "",
  );
  // ungueltige Werte fallen weg
  assert.equal(norm("/homepage", "locale=de<script>").toString(), "");
  assert.equal(norm("/blog-page", "page=abc").toString(), "");
});

test("Seitengroesse ist gedeckelt", () => {
  assert.equal(
    norm("/locations", "pagination[pageSize]=100000&pagination[page]=99999999").toString(),
    `pagination%5BpageSize%5D=${STRAPI_PROXY_MAX_PAGE_SIZE}`,
  );
  assert.equal(norm("/locations", "pagination[pageSize]=1000").get("pagination[pageSize]"), "500");
  assert.equal(norm("/blog-page", "page=5000").get("page"), "1000");
});

test("Cache-Key: Reihenfolge und Fremdparameter aendern ihn nicht", () => {
  const a = strapiQueryCacheKey(norm("/global", "locale=de&populate[seo][populate]=*&x=1"));
  const b = strapiQueryCacheKey(norm("/global", "populate[seo][populate]=*&locale=de&y=2&locale=en"));
  assert.equal(a, b);
});
