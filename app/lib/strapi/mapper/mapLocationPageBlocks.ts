import {
  ColorTheme,
  LocationOpenStatus,
  SharedButtonAction,
  SharedButtonMethod,
  LocationType,
  MediaBentoMediaItemAlignment,
  MediaBentoLayout,
} from "../dto/enums";
import type { SharedButtonDto } from "../dto/components";
import { bookingUrlsOf } from "~/lib/strapi/bookingUrls";
import { eroeffnungKnopfZeigen } from "#shared/eroeffnungKnopf";
import type { LocationDto, TreatmentPageDto } from "../dto/collections";
import { DEFAULT_TIMEZONE } from "../config";
import { formatDate } from "~/utils/date";
import {
  replacePlaceholderString,
  replacePlaceholderRichtext,
} from "~/utils/placeholder";

/** Reihenfolge der Kategorien auf Standortseiten, Rest alphabetisch dahinter. */
const KATEGORIE_REIHENFOLGE = [
  "botox",
  "hyaluron",
  "skinbooster",
  "fettwegspritze",
  "infusion",
  "haar",
];

export function kategorieRang(kategorie: string): number {
  const k = kategorie.toLowerCase();
  const i = KATEGORIE_REIHENFOLGE.findIndex((teil) => k.includes(teil));
  return i === -1 ? KATEGORIE_REIHENFOLGE.length : i;
}

function istKategorieUebersicht(
  name: string | null | undefined,
  kategorie: string,
): boolean {
  return (name ?? "").trim().toLowerCase() === kategorie.trim().toLowerCase();
}

export function mapLocationFixedBlocks(
  location: LocationDto,
  locationOpenStatus: LocationOpenStatus,
  brandName: string,
  treatmentPages: TreatmentPageDto[] = [],
  t: ReturnType<typeof useI18n>["t"],
  dateLocale: string,
  sortLocale: string,
  isAdsMode = false,
) {
  /**
   * #141: Standort nimmt gerade keine Termine an — voruebergehend geschlossen,
   * noch nicht eroeffnet, kein Personal. Die Redaktion schaltet das ueber
   * `isBookingAllowed`.
   */
  const buchungGesperrt = location?.isBookingAllowed === false;
  // #1411: Noch nicht eröffnet und Buchung aus -> Newsletter-Knopf
  // „Eröffnung nicht verpassen“ statt keinem Knopf (Hero) bzw. statt
  // „Newsletter abonnieren“ (Über-uns-Block).
  const eroeffnungKnopf: SharedButtonDto | undefined = eroeffnungKnopfZeigen(
    location?.isBookingAllowed,
    locationOpenStatus,
  )
    ? {
        label: t("cta.openingNotify"),
        method: SharedButtonMethod.ACTION,
        action: SharedButtonAction.NEWSLETTER_SIGN_UP,
        data: { eroeffnung: true, stadt: location?.city?.name },
      }
    : undefined;

  const fixed = {
    hero: buildTreatmentHeroBlockModel(),
    reviews: buildReviewsBlockModel(),
    locationContact: buildLocationContactBlockModel(),
    locationDirections: buildLocationDirectionsBlockModel(),
    about: buildAboutBlockModel(),
    treatmentTeasers: buildTreatmentTeasersBlockModel(),
    jobTeasers: buildJobTeasersBlockModel(),
  };

  function buildTreatmentHeroBlockModel() {
    const cta = eroeffnungKnopf ?? (location?.isBookingAllowed
      ? ({
          label: t("blocks.treatmentHero.ctaActionLabel"),
          method: SharedButtonMethod.ACTION,
          action: SharedButtonAction.APPOINTMENT_BOOKING,
        } as SharedButtonDto)
      : undefined);

    // Steht als Etikett über der H1 (announcementBadge), nicht als
    // Laufband: deshalb ein ganzer Satz statt nur „ab 15.12.2026“.
    const announcementText = {
      [LocationOpenStatus.OPEN]: undefined,
      [LocationOpenStatus.OPEN_NEW_TODAY]: t(
        "locations.location.openingBadgeOpenNewToday",
      ),
      [LocationOpenStatus.OPEN_SOON]: t(
        "locations.location.openingBadgeOpenSoon",
        {
          date: formatDate(location?.newOpeningDate, dateLocale),
        },
      ),
      [LocationOpenStatus.COMING_SOON]: t(
        "locations.location.openingHoursComingSoon",
        {
          date: formatDate(location?.newOpeningDate, dateLocale),
        },
      ),
    };

    // Kein "Vorübergehend geschlossen" mehr, wenn nur die Online-Buchung
    // gesperrt ist (#141 hatte das eingeführt): Der Standort ist geöffnet,
    // für die MediaPark-Klinik ist das vertraglich zugesichert. Die Sperre
    // betrifft nur den Buchungsknopf.
    return {
      announcementText: announcementText[locationOpenStatus],
      announcementBadge: true,
      headline: location?.name,
      headlinePrefix: `${brandName} · ${location?.city?.name}`,
      cover: location?.buildingImage,
      text: location?.description,
      cta,
      showGlobalDiscount: location?.showDiscount ?? true,
      showBookingButton: location?.showBookingButton ?? true,
      showCompanyLogos: true,
      showReviews: true,
      // #141: Gesperrte Standorte geben keine URL heraus — sonst nimmt der
      // Knopf Termine an, die niemand bedient.
      ...bookingUrlsOf(location),
      locationSlug: location?.slug,
      googlePlaceId: location?.googlePlaceId ?? undefined,
    };
  }

  function buildReviewsBlockModel() {
    // go.: Der Proxy liefert nur Bewertungen ohne Markennamen
    // (shared/adsLocationTreatments.ts).
    if (
      !location?.reviews ||
      location?.reviews?.length === 0
    ) {
      return;
    }

    return {
      googlePlaceId: location?.googlePlaceId ?? undefined,
      oddItemsTheme: ColorTheme.NEUTRAL,
      evenItemsTheme: ColorTheme.SOFT,
      reviews: location?.reviews,
    };
  }

  function buildLocationContactBlockModel() {
    if (
      !location?.address &&
      !location?.coordinates &&
      !location?.contact &&
      !location?.openingHours &&
      !location?.newOpeningDate
    ) {
      return;
    }

    return {
      address: location?.address,
      coordinates: location?.coordinates,
      contact: location?.contact,
      openingHours: location?.openingHours,
      newOpeningDate: location?.newOpeningDate,
      timezone: location?.timezone ?? DEFAULT_TIMEZONE,
      cardSettings: {
        colorTheme: ColorTheme.STRONG,
      },
    };
  }

  function buildAboutBlockModel() {
    // go.: Der Standorttext nennt den Markennamen und verlinkt www - weg.
    if (isAdsMode || !location?.about) {
      return;
    }

    const aboutItemMap = {
      [LocationOpenStatus.OPEN_NEW_TODAY]: location?.about?.open,
      [LocationOpenStatus.OPEN]: location?.about?.open,
      [LocationOpenStatus.OPEN_SOON]: location?.about?.openSoon,
      [LocationOpenStatus.COMING_SOON]: location?.about?.comingSoon,
    };

    const aboutItem = aboutItemMap[locationOpenStatus];

    if (!aboutItem?.headline || !aboutItem?.content) {
      return;
    }

    // #141: Der Knopf war fest auf Buchung verdrahtet und ignorierte die
    // Sperre — auf den Seiten von Wuppertal und Magdeburg stand er direkt
    // neben "Coming Soon". Wer nicht buchen kann, soll wenigstens erfahren,
    // wann es losgeht.
    const link = eroeffnungKnopf ?? (buchungGesperrt
      ? {
          label: t("cta.newsletterSignUp"),
          method: SharedButtonMethod.ACTION,
          action: SharedButtonAction.NEWSLETTER_SIGN_UP,
        }
      : {
          label: t("cta.bookAppointment"),
          method: SharedButtonMethod.ACTION,
          action: SharedButtonAction.APPOINTMENT_BOOKING,
        });

    const replacements = [
      {
        placeholder: "{{ date }}",
        replacement: formatDate(location?.newOpeningDate, dateLocale),
      },
      {
        placeholder: "{{ city }}",
        replacement: location?.city?.name ?? "",
      },
    ];

    const headline = replacePlaceholderString(
      aboutItem?.headline,
      replacements,
    );
    const intro = replacePlaceholderString(aboutItem?.intro, replacements);
    const content = replacePlaceholderRichtext(
      aboutItem?.content,
      replacements,
    );

    return {
      headline,
      intro,
      content,
      mediaItems: aboutItem?.media ? [aboutItem.media] : [],
      poster: aboutItem?.poster,
      mediaItemAlignment: MediaBentoMediaItemAlignment.HORIZONTAL,
      links: [link],
      layout: MediaBentoLayout.MEDIA_LEFT,
      // Google-Siegel steht schon im Hero und in der Leiste; ein drittes
      // Mal wirkt billig (München, 11.12.2026).
      showReviewsBadge: false,
    };
  }

  function buildJobTeasersBlockModel() {
    // go.: keine Links auf Karriere.
    if (
      isAdsMode ||
      !location?.jobs ||
      location?.jobs?.length === 0
    ) {
      return;
    }

    const jobs = location?.jobs;

    return {
      headline: t("location.jobTeasers.headline", {
        city: location?.city?.name ?? "",
      }),
      showFilters: false,
      jobs,
      cardSettings: {
        colorTheme: ColorTheme.NEUTRAL,
      },
    };
  }

  function buildTreatmentTeasersBlockModel() {
    // go.: treatmentPages sind hier Seiten des Ads-Baums, die es am Standort
    // gibt (Proxy, shared/adsLocationTreatments.ts).
    if (
      !treatmentPages ||
      treatmentPages.length === 0
    ) {
      return;
    }

    const isNotYetOpen =
      locationOpenStatus === LocationOpenStatus.OPEN_SOON ||
      locationOpenStatus === LocationOpenStatus.COMING_SOON;

    const headlineKeySuffix = isNotYetOpen ? "Future" : "";

    const headlines = {
      [LocationType.LOUNGE]: t(
        `location.treatmentTeasers.headline.lounge${headlineKeySuffix}`,
        { city: location?.city?.name },
      ),
      [LocationType.CENTER]: t(
        `location.treatmentTeasers.headline.center${headlineKeySuffix}`,
        { city: location?.city?.name },
      ),
      [LocationType.CLINIC]: t(
        `location.treatmentTeasers.headline.clinic${headlineKeySuffix}`,
        { city: location?.city?.name },
      ),
    };

    const headline = headlines[location?.type as LocationType];

    const collator = new Intl.Collator(sortLocale);
    const topCategoryOf = (page: TreatmentPageDto) =>
      page.topCategory?.name ??
      page.topCategory?.slug ??
      page.ancestorSlugs?.[0] ??
      page.slug ??
      "";
    // Falten und Hyaluron zuerst (das, wonach gesucht und wofür geworben
    // wird), nicht alphabetisch mit Anti-Haarausfall vorn; innerhalb einer
    // Kategorie die Übersichtsseite der Kategorie zuerst.
    const sortedTreatmentPages = [...treatmentPages].sort((a, b) => {
      const aTopCategory = topCategoryOf(a);
      const bTopCategory = topCategoryOf(b);
      const rankCompare =
        kategorieRang(aTopCategory) - kategorieRang(bTopCategory);
      if (rankCompare !== 0) return rankCompare;

      const categoryCompare = collator.compare(aTopCategory, bTopCategory);
      if (categoryCompare !== 0) {
        return categoryCompare;
      }

      const aIsOverview = istKategorieUebersicht(a.name, aTopCategory);
      const bIsOverview = istKategorieUebersicht(b.name, bTopCategory);
      if (aIsOverview !== bIsOverview) return aIsOverview ? -1 : 1;

      return collator.compare(a.name ?? "", b.name ?? "");
    });

    return {
      headline,
      showShortDescriptions: true,
      showPrices: true,
      // go.: wenig Text (Inhaber) - nur Titel, Kurzzeile, Preis.
      showDescriptions: !isAdsMode,
      showTopCategoryFilters: true,
      keepCategoryOrder: true,
      ...(isAdsMode
        ? {
            treatmentAdsPages: sortedTreatmentPages as any,
            // Fussnote steht am Seitenende.
            hideNewCustomerFootnote: true,
          }
        : { treatmentPages: sortedTreatmentPages }),
      locationPathKey: `${location?.city?.slug}/${location?.slug}`,
      cardSettings: {
        colorTheme: ColorTheme.STRONG,
      },
    };
  }

  function buildLocationDirectionsBlockModel() {
    if (!location?.directions) {
      return;
    }

    return {
      headline: location?.directions?.headline,
      content: location?.directions?.content,
      walkDirections: location?.directions?.walkDirections,
      publicTransportDirections:
        location?.directions?.publicTransportDirections,
      carDirections: location?.directions?.carDirections,
      image: location?.directions?.image,
      fixedImageAspectRatio: true,
      cardSettings: {
        colorTheme: ColorTheme.SOFT,
      },
    };
  }

  return fixed;
}
