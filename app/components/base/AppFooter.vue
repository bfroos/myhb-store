<template>
  <footer class="appFooter">
    <!-- go.-Vorlage v2 (Vorschau): Minimal-Footer ohne Querlinks -->
    <UiLayoutSectionBlock v-if="!isAdsTemplateV2">
      <UiLayoutCardSurface>
        <div class="appFooter__inner">
          <aside class="appFooter__newsletter">
            <h2>{{ $t("newsletter.marketingText.headline") }}</h2>
            <UiMoleculeNewsletterSubscriptionForm />
          </aside>
          <div class="appFooter__content theme-soft">
            <div class="appFooter__brand">
              <ImageAppLogo width="140" />
            </div>
            <div class="appFooter__navs">
              <!-- go.: Behandlungen nur mit go.-internen Zielen (useAdsNav) -->
              <nav
                v-if="isAdsMode && adsCategories.length > 0"
                :aria-label="$t('navigation.footer.treatments')"
              >
                <h2 class="appFooter__navTitle">
                  {{ $t("navigation.footer.treatments") }}
                </h2>
                <ul>
                  <li v-for="category in adsCategories" :key="category.id">
                    <NuxtLinkLocale :to="category.href">
                      {{ category.name }}
                    </NuxtLinkLocale>
                  </li>
                </ul>
              </nav>
              <nav
                v-if="isAdsMode && adsOverviewLinks.length > 0"
                :aria-label="$t('navigation.footer.company')"
              >
                <h2 class="appFooter__navTitle">
                  {{ $t("navigation.footer.company") }}
                </h2>
                <ul>
                  <li v-for="link in adsOverviewLinks" :key="link.slug">
                    <NuxtLinkLocale :to="`/${link.slug}`">
                      {{ link.name }}
                    </NuxtLinkLocale>
                  </li>
                </ul>
              </nav>
              <nav
                v-if="!isAdsMode && treatmentPages.length > 0"
                :aria-label="$t('navigation.footer.treatments')"
              >
                <h2 class="appFooter__navTitle">
                  {{ $t("navigation.footer.treatments") }}
                </h2>
                <ul>
                  <li v-for="category in treatmentPages" :key="category.id">
                    <NuxtLinkLocale :to="`/behandlungen/${category.slug}`">
                      {{ category.name }}
                    </NuxtLinkLocale>
                  </li>
                </ul>
              </nav>
              <nav
                v-if="!isAdsMode"
                :aria-label="$t('navigation.footer.company')"
              >
                <h2 class="appFooter__navTitle">
                  {{ $t("navigation.footer.company") }}
                </h2>
                <ul>
                  <li>
                    <NuxtLinkLocale to="/ueber-uns">
                      {{ $t("navigation.secondary.aboutUs") }}
                    </NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/standorte">
                      {{ $t("navigation.secondary.locations") }}
                    </NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/kontakt">Hilfe &amp; Kontakt</NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/karriere">
                      {{ $t("navigation.secondary.careers") }}
                    </NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/aerzte">
                      {{ $t("navigation.secondary.doctors") }}
                    </NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/blog">
                      {{ $t("navigation.secondary.blog") }}
                    </NuxtLinkLocale>
                  </li>
                  <!-- Beauty-Sparbuch: Teil des Treueprogramms, Link steht auf /club (17.12.2026) -->
                  <template v-if="clubSeiten.enabled.value">
                    <li>
                      <NuxtLinkLocale
                        to="/club"
                        @click="clubSeiten.trackClick('footer', 'club')"
                      >
                        {{ $t("navigation.secondary.myClub") }}
                      </NuxtLinkLocale>
                    </li>
                  </template>
                  <li v-else-if="clubUrl">
                    <a
                      :href="clubUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {{ $t("navigation.secondary.myClub") }}
                    </a>
                  </li>
                  <li v-if="kontoLink.enabled.value">
                    <a
                      :href="kontoLink.href('footer')"
                      @click="kontoLink.trackClick('footer')"
                    >
                      {{ $t("navigation.footer.myAccount") }}
                    </a>
                  </li>
                  <li v-if="locale === 'de'">
                    <NuxtLinkLocale to="/p/kunden-erfahrungen">
                      Kunden Erfahrungen
                    </NuxtLinkLocale>
                  </li>
                  <li v-if="locale === 'de'">
                    <NuxtLink :to="isAdsMode ? 'https://www.myhealthandbeauty.com/partnerpraxis' : '/partnerpraxis'">Partnerpraxis für Ärzte</NuxtLink>
                  </li>
                  <li v-if="locale === 'de'">
                    <NuxtLink :to="isAdsMode ? 'https://www.myhealthandbeauty.com/praxissoftware-aesthetische-medizin' : '/praxissoftware-aesthetische-medizin'">Praxissoftware für Ärzte</NuxtLink>
                  </li>
                </ul>
              </nav>
              <nav
                v-if="!isAdsMode && productCategories.length > 0"
                :aria-label="$t('navigation.footer.prices')"
              >
                <h2 class="appFooter__navTitle">
                  {{ $t("navigation.footer.prices") }}
                </h2>
                <ul>
                  <li v-for="category in footerPriceCategories" :key="category.id">
                    <NuxtLinkLocale :to="priceCategoryLink(category)">
                      {{ category.name }}
                    </NuxtLinkLocale>
                  </li>
                  <li>
                    <NuxtLinkLocale to="/preise">Alle Preise</NuxtLinkLocale>
                  </li>
                </ul>
              </nav>
              <nav
                v-if="!isAdsMode"
                class="appFooter__preferredSourceNav"
                :aria-label="$t('navigation.footer.preferredSourceTitle')"
              >
                <a
                  class="appFooter__preferredSource"
                  href="https://www.google.com/preferences/source?q=myhealthandbeauty.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>{{ $t("navigation.footer.preferredSource") }}</span>
                </a>
                <!-- Trustpilot-Profil (beansprucht, Domain .com): der Link hilft Google,
                     dieses Profil statt des alten myhealthandbeauty.app zu zeigen. -->
                <a
                  class="appFooter__preferredSource"
                  href="https://de.trustpilot.com/review/myhealthandbeauty.com"
                  target="_blank"
                  rel="noopener"
                >
                  <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
                    <path fill="#00B67A" d="M12 1.5l3.09 7.26 7.91.68-6 5.2 1.8 7.73L12 18.27l-6.8 4.1 1.8-7.73-6-5.2 7.91-.68z" />
                  </svg>
                  <span>{{ $t("navigation.footer.trustpilot") }}</span>
                </a>
              </nav>
            </div>
            <!-- E24 #395: je Stadt die gefragtesten Behandlungen (shared/cityLinks.ts) -->
            <nav
              v-if="!isAdsMode && locale === 'de' && footerCities.length"
              class="appFooter__cities"
              aria-label="Behandlungen in deiner Stadt"
            >
              <h2 class="appFooter__navTitle">Behandlungen in deiner Stadt</h2>
              <ul class="appFooter__citiesGrid">
                <li v-for="c in footerCities" :key="c.href">
                  <!-- Startseite: die Standortkacheln verlinken die Standorte schon -->
                  <span v-if="istStartseite" class="appFooter__city">{{ c.city }}</span>
                  <NuxtLink v-else :to="c.href" class="appFooter__city">{{ c.city }}</NuxtLink>
                  <ul>
                    <li v-for="l in c.links" :key="l.href">
                      <NuxtLink :to="l.href">{{ l.label }}</NuxtLink>
                    </li>
                  </ul>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </UiLayoutCardSurface>
    </UiLayoutSectionBlock>
    <div class="appFooter__outer">
      <nav class="appFooter__legal">
        <ul>
          <!-- www: steht schon in der Spalte "Unternehmen" -->
          <li v-if="isAdsMode">
            <NuxtLinkLocale to="/kontakt">Hilfe &amp; Kontakt</NuxtLinkLocale>
          </li>
          <li>
            <NuxtLinkLocale to="/p/impressum">
              {{ $t("navigation.meta.imprint") }}
            </NuxtLinkLocale>
          </li>
          <li>
            <NuxtLinkLocale to="/p/datenschutz">
              {{ $t("navigation.meta.privacyPolicy") }}
            </NuxtLinkLocale>
          </li>
          <li>
            <NuxtLinkLocale to="/p/agb">
              {{ $t("navigation.meta.terms") }}
            </NuxtLinkLocale>
          </li>
          <li>
            <UiAtomBaseButton
              type="button"
              variant="text"
              @click="openCookieSettings"
            >
              {{ $t("navigation.meta.cookieSettings") }}
            </UiAtomBaseButton>
          </li>
        </ul>
      </nav>
      <ul class="appFooter__paymentTypes">
        <li>
          <ImagePaymentTypesPaymentCash />
        </li>
        <li>
          <ImagePaymentTypesPaymentVisa />
        </li>
        <li>
          <ImagePaymentTypesPaymentAmex />
        </li>
        <li>
          <ImagePaymentTypesPaymentApplePay />
        </li>
        <li>
          <ImagePaymentTypesPaymentMastercard />
        </li>
        <li>
          <ImagePaymentTypesPaymentGooglePay />
        </li>
        <li>
          <ImagePaymentTypesPaymentKlarna />
        </li>
        <li>
          <ImagePaymentTypesPaymentMaestro />
        </li>
        <li>
          <ImagePaymentTypesPaymentPaypal />
        </li>
      </ul>
      <nav class="appFooter__socialNetworks theme-soft">
        <ul>
          <li>
            <UiAtomBaseButton
              as="a"
              icon-only
              variant="quaternary"
              href="https://www.facebook.com/myhealthbeautylounge"
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label="Facebook"
            >
              <IconBrandFacebook />
            </UiAtomBaseButton>
          </li>
          <li>
            <UiAtomBaseButton
              as="a"
              icon-only
              variant="quaternary"
              href="https://de.linkedin.com/company/my-health-beauty"
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label="Linkedin"
            >
              <IconBrandLinkedin />
            </UiAtomBaseButton>
          </li>
          <li>
            <UiAtomBaseButton
              as="a"
              icon-only
              variant="quaternary"
              href="https://www.instagram.com/myhealthandbeauty.app/"
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label="Instagram"
            >
              <IconBrandInstagram />
            </UiAtomBaseButton>
          </li>
          <li>
            <UiAtomBaseButton
              as="a"
              icon-only
              variant="quaternary"
              href="https://www.tiktok.com/@myhealthandbeauty.com"
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label="Tiktok"
            >
              <IconBrandTiktok />
            </UiAtomBaseButton>
          </li>
          <li>
            <UiAtomBaseButton
              as="a"
              icon-only
              variant="quaternary"
              href="https://www.youtube.com/@myhealthandbeautyoffical"
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label="YouTube"
            >
              <IconBrandYoutube />
            </UiAtomBaseButton>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>
<script setup lang="ts">
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandYoutube,
} from "@tabler/icons-vue";
import { footerCityLinks, type BookableLocation } from "#shared/cityLinks";

const { isAdsMode } = useSiteModeFlags();
const isAdsTemplateV2 = useAdsTemplateV2();
const { locale } = useI18n();
const { treatmentPages, productCategories } = useMenu(() =>
  isAdsMode.value ? "treatment-pages" : "treatment-pages,product-categories",
);
const { categories: adsCategories, overviewLinks: adsOverviewLinks } =
  await useAdsNav();
const { openCookieSettings } = useCookiebot();
// E24 #395: Stadt-Links im Footer (www, Deutsch).
const { data: footerLocations } = await useAsyncData("footer-city-locations", () =>
  isAdsMode.value || locale.value !== "de"
    ? Promise.resolve([] as BookableLocation[])
    : strapiFetch<{ data: BookableLocation[] }>("/locations/bookable", { query: { locale: "de" } })
        .then((r) => r?.data ?? [])
        .catch(() => [] as BookableLocation[]),
);
const route = useRoute();
const istStartseite = computed(() => route.path === "/");
const footerCities = computed(() => footerCityLinks(footerLocations.value));
const globals = useGlobals();
const clubUrl = computed(() => globals.value?.ecommerce?.clubUrl ?? null);
// #282: "Mein Konto" zur Kunden-App, hinter NUXT_PUBLIC_KONTO_LINK.
const kontoLink = useKontoLink();
// Seiten /club und /beauty-sparbuch, hinter NUXT_PUBLIC_CLUB_SEITEN.
const clubSeiten = useClubSeiten();

// Overrides for specific price categories that should link to a dedicated
// page instead of the default /preise#<slug> anchor.
const PRICE_LINK_OVERRIDES: Record<string, string> = {
  botox: "/p/botox-kosten",
  skinbooster: "/p/skinbooster-preise",
  "hyaluron-und-filler": "/p/hyaluron-spritzen-kosten",
};

function priceCategoryLink(category: { slug: string }) {
  return PRICE_LINK_OVERRIDES[category.slug] ?? `/preise#${category.slug}`;
}

// Linkkraft: Kategorien ohne eigene Kostenseite zeigten alle auf /preise#<slug>,
// fuer Google also fuenfmal derselbe Link (plus "RABATT", Werbe-Stopp 08.12.).
// Im Footer nur die eigenen Kostenseiten, dazu einmal "Alle Preise".
const footerPriceCategories = computed(() =>
  (productCategories.value ?? []).filter((c: { slug: string }) => PRICE_LINK_OVERRIDES[c.slug]),
);
</script>
<style scoped>
.appFooter a:not(.button) {
  display: inline-block;
  padding: var(--space-200) 0;
  text-decoration: none;
}

.appFooter a:not(.button):hover {
  text-decoration: underline;
}

.appFooter__inner {
  overflow: hidden;
  border-radius: var(--border-radius-card);
}

.appFooter__newsletter {
  padding: var(--space-card-pad);
  background: var(--color-card-bg-strong);
  color: var(--color-white);
}

.appFooter__newsletter > h2 {
  font-size: var(--font-2xl);
  line-height: var(--line-2xl);
  font-weight: var(--font-bold);
  margin-bottom: var(--space-400);
}

.appFooter__content {
  display: flex;
  flex-direction: column;
}

.appFooter__brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-card-pad);
  border-bottom: 1px solid var(--color-border-mute);
}

.appFooter__navs {
  padding: var(--space-card-pad);
  display: flex;
  flex-direction: column;
  gap: var(--space-600);
}

.appFooter__cities {
  grid-column: 1 / -1;
  padding: var(--space-card-pad);
  border-top: 1px solid var(--color-border-mute);
}
.appFooter__citiesGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-500) var(--space-400);
}
@media (min-width: 768px) {
  .appFooter__citiesGrid {
    grid-template-columns: repeat(auto-fill, minmax(16ch, 1fr));
  }
}
.appFooter__citiesGrid ul {
  margin-top: var(--space-200);
  font-size: var(--font-sm);
  line-height: var(--line-sm);
}
.appFooter__city {
  font-weight: var(--font-bold);
  /* „Mönchengladbach“ ist fett breiter als die halbe Spalte bei 360 px. */
  hyphens: auto;
  overflow-wrap: break-word;
}

.appFooter__navTitle {
  font-size: var(--font-md);
  line-height: var(--line-md);
  font-weight: var(--font-bold);
  margin-bottom: var(--space-300);
}

.appFooter__preferredSourceNav {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: center;
  gap: var(--space-400);
}

.appFooter a.appFooter__preferredSource {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-300);
  padding: var(--space-500);
  max-width: 24ch;
  text-align: center;
  font-weight: var(--font-bold);
  background: var(--color-white);
  border: 1px solid var(--color-border-mute);
  border-radius: var(--border-radius-card);
  transition: box-shadow 0.2s;
}

.appFooter a.appFooter__preferredSource:hover {
  text-decoration: none;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.08);
}

.appFooter__outer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-600);
  padding: 0 var(--container-pad);
  margin: var(--space-900) 0;
}

.appFooter__socialNetworks {
  display: inline-block;
  padding: var(--space-200);
  border-radius: 999px;
}

.appFooter__legal ul,
.appFooter__socialNetworks ul,
.appFooter__paymentTypes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-400);
  row-gap: var(--space-300);
}

@media screen and (min-width: 900px) {
  .appFooter__content {
    display: grid;
    grid-template-columns: 1fr 4fr;
  }
  .appFooter__brand {
    border-bottom: none;
    border-right: 1px solid var(--color-border-mute);
  }
  .appFooter__navs {
    flex-direction: row;
  }
  .appFooter__navs > nav {
    flex: 0 1 20ch;
    max-width: 33%;
  }
  .appFooter__navs > nav.appFooter__preferredSourceNav {
    flex: 1 1 auto;
  }
  .appFooter__newsletter {
    display: grid;
    gap: var(--space-900);
    grid-template-columns: 2fr 4fr;
  }
  .appFooter__newsletter > h2 {
    font-size: var(--font-2xl);
    line-height: var(--line-2xl);
  }
  .appFooter__outer {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
