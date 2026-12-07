<template>
  <UiLayoutSectionBlock>
    <UiLayoutCardSurface :card-settings="cardSettings">
      <article class="plan">
        <div class="plan__body">
          <h2 v-if="headline" class="plan__title">{{ headline }}</h2>
          <div v-if="hasContent" class="plan__content">
            <UiLayoutRichText :blocks="content!" />
          </div>
          <div v-if="hasAdditionalInfos" class="plan__collapsibles">
            <UiMoleculeCollabsibleItem
              v-for="item in additionalInfos"
              :key="item.id"
              :id="item.id"
              :title="item.title"
              :content="item.content"
              :default-open="item.isOpenByDefault"
              tight-spacing
            />
          </div>
          <div v-if="hasLinks" class="plan__links">
            <UiMoleculeButtonGroup>
              <SharedButton
                v-for="link in links"
                :key="link.id"
                :button="link"
              />
            </UiMoleculeButtonGroup>
          </div>
        </div>
        <aside v-if="hasSteps" class="plan__example">
          <div class="plan__example-inner">
            <!-- Store#79: nicht noch einmal die H2 wiederholen -->
            <h3 v-if="headline" class="plan__example-title">
              {{ t("blocks.treatmentPlan.exampleTitle") }}
            </h3>
            <div v-if="hasPersona" class="plan__persona">
              <UiAtomMediaPicture
                v-if="personaPhoto"
                :media="personaPhoto"
                :sources="personaImageSources"
              />
              <dl
                v-if="personaAge ?? personaTreatmentGoal"
                class="plan__persona-dl"
              >
                <template v-if="personaAge">
                  <dt>{{ t("blocks.treatmentPlan.age") }}</dt>
                  <dd>{{ personaAge }}</dd>
                </template>
                <template v-if="personaTreatmentGoal">
                  <dt>{{ t("blocks.treatmentPlan.treatmentGoal") }}</dt>
                  <dd>{{ personaTreatmentGoal }}</dd>
                </template>
              </dl>
            </div>
          </div>
          <!-- Store#79: Zeitleiste mit Nummern-Punkten und Schritt-Karten
               statt schwarzer „Woche“-Balken (gilt für alle Behandlungen). -->
          <ol
            class="plan__steps"
            role="list"
            :aria-label="t('blocks.treatmentPlan.stepsAriaLabel')"
          >
            <li
              v-for="(step, index) in steps"
              :key="step.week ?? index"
              class="plan__step"
              :class="{
                'plan__step--end': !isStepType(step),
                'plan__step--last': isLastStep(index),
              }"
            >
              <div class="plan__step-rail" aria-hidden="true">
                <span class="plan__step-dot">
                  <template v-if="isStepType(step)">{{ stepNumber(index) }}</template>
                  <IconCheck
                    v-else-if="step.type === TreatmentPlanStepType.END_OF_PLAN"
                    size="1em"
                  />
                  <IconReload v-else size="1em" />
                </span>
              </div>
              <div class="plan__step-card">
                <p v-if="isStepType(step) && step.week != null" class="plan__step-week">
                  <IconCalendarEvent size="1em" aria-hidden="true" />
                  {{ t("blocks.treatmentPlan.week") }} {{ step.week }}
                </p>
                <h4
                  v-if="step.type === TreatmentPlanStepType.END_OF_PLAN"
                  class="plan__step-heading"
                >
                  {{
                    step.endOfPlanText ??
                    t("blocks.treatmentPlan.endOfPlanText")
                  }}
                </h4>
                <h4
                  v-else-if="step.type === TreatmentPlanStepType.FOLLOW_UP_PLAN"
                  class="plan__step-heading"
                >
                  {{
                    step.followUpPlanText ??
                    t("blocks.treatmentPlan.followUpPlanText")
                  }}
                </h4>
                <ul
                  v-if="hasTreatments(step)"
                  class="plan__treatments"
                  role="list"
                >
                  <li
                    v-for="(treatment, ti) in step.treatments"
                    :key="treatment.label"
                  >
                    <NuxtLinkLocale
                      v-if="getTreatmentLinkPath(treatment)"
                      :to="getTreatmentLinkPath(treatment)"
                    >
                      {{ treatment.label }}
                    </NuxtLinkLocale>
                    <template v-else>{{ treatment.label }}</template>
                    <template v-if="!isLastTreatment(step, ti)">
                      +&nbsp;</template
                    >
                  </li>
                </ul>
                <p v-if="step.description" class="plan__step-desc">
                  {{ step.description }}
                </p>
              </div>
            </li>
          </ol>
        </aside>
      </article>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { IconCalendarEvent, IconCheck, IconReload } from "@tabler/icons-vue";
import type {
  BlockTreatmentPlanDto,
  TreatmentPlanStepDto,
} from "~/lib/strapi/dto/components";
import {
  TreatmentPlanStepType,
  ImageFormat,
  ImageBreakpoint,
} from "~/lib/strapi/dto/enums";
import { resolveTreatmentTilePath } from "#shared/locationTreatmentLinks";
import { TREATMENT_LINK_CONTEXT } from "~/lib/treatmentLinkContext";

const props = defineProps<BlockTreatmentPlanDto>();
const { t } = useI18n();
const { isAdsMode } = useSiteModeFlags();
const linkContext = inject(TREATMENT_LINK_CONTEXT, undefined);

const hasContent = computed(() => (props.content?.length ?? 0) > 0);

const hasAdditionalInfos = computed(
  () => (props.additionalInfos?.length ?? 0) > 0,
);

const hasLinks = computed(() => (props.links?.length ?? 0) > 0);

const hasSteps = computed(() => (props.steps?.length ?? 0) > 0);

const hasPersona = computed(
  () => props.personaAge != null && !!props.personaTreatmentGoal,
);

const personaImageSources = {
  [ImageBreakpoint.MEDIUM]: ImageFormat.MEDIUM,
  [ImageBreakpoint.LARGE]: ImageFormat.LARGE,
};

function isStepType(step: TreatmentPlanStepDto): boolean {
  return step.type === TreatmentPlanStepType.STEP;
}

// Laufende Nummer nur über echte Schritte (Abschluss/Wiederholen zählen nicht).
function stepNumber(index: number): number {
  return (props.steps ?? []).slice(0, index + 1).filter(isStepType).length;
}

function isLastStep(index: number): boolean {
  return index === (props.steps?.length ?? 0) - 1;
}

function isLastTreatment(step: TreatmentPlanStepDto, index: number): boolean {
  return index === (step.treatments?.length ?? 0) - 1;
}

function hasTreatments(step: TreatmentPlanStepDto): boolean {
  return (step.treatments?.length ?? 0) > 0;
}

// Nur der pathKey des aktiven Baums loest auf: im SEO-Modus die
// treatment-page, im Ads-Modus die treatment-ads-page. Vorher gewann immer
// die Ads-Seite, sofern gesetzt - im SEO-Modus zeigte der Link damit auf
// /behandlungen/{ads-pathKey} und lief in einen 404. Ohne passende Seite im
// aktiven Baum bleibt der Schritt unverlinkter Text.
function getTreatmentLinkPath(
  treatment: NonNullable<TreatmentPlanStepDto["treatments"]>[number],
): string | undefined {
  const pathKey = isAdsMode.value
    ? treatment.treatmentAdsPage?.pathKey
    : treatment.treatmentPage?.pathKey;

  if (!pathKey) return undefined;
  // Standort-Behandlungsseite (www): erst lokal, dann Geschwister-Standort,
  // dann national, wie die Kacheln (lib/treatmentLinkContext).
  return resolveTreatmentTilePath({ ...linkContext?.value, pathKey });
}
</script>

<style scoped>
.plan__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-500);
  padding: var(--space-card-pad);
}

.plan__title {
  margin: 0;
}

.plan__example {
  padding: var(--space-card-pad);
  margin-bottom: var(--space-card-figure-pad);
  margin-left: var(--space-card-figure-pad);
  margin-right: var(--space-card-figure-pad);
  background-color: var(--color-gray-50);
  border-radius: var(--border-radius-card-figure);
}

.theme-strong .plan__example,
.theme-neutral .plan__example {
  background-color: var(--color-gray-900);
}

.theme-soft .plan__example {
  background-color: var(--color-gray-50);
}

.plan__example-title {
  font-size: var(--font-2xl);
  line-height: var(--line-2xl);
  font-weight: var(--font-bold);
  margin: 0 0 var(--space-600);
}

.plan__persona {
  display: flex;
  gap: var(--space-500);
  font-size: var(--font-sm);
  line-height: var(--line-sm);
  margin-top: var(--space-600);
  margin-bottom: var(--space-600);
  padding-bottom: var(--space-600);
  border-bottom: 1px solid var(--color-border-light);
}

.plan__persona-dl {
  display: flex;
  flex-direction: column;
  gap: var(--space-200);
}

.plan__persona-dl dt {
  font-weight: var(--font-bold);
  color: var(--color-text-light);
}

.plan__persona-dl dd:not(:last-of-type) {
  margin-bottom: var(--space-200);
}

.plan__persona :deep(picture),
.plan__persona :deep(picture) > img {
  width: 88px;
  height: 88px;
  border-radius: var(--border-radius-300);
  object-fit: cover;
}

.plan__steps {
  list-style: none;
  margin: 0;
  padding: 0;
}

/* Store#79: Zeitleiste. Links Punkt mit Nummer an einer durchgehenden Linie,
   rechts je Schritt eine weiße Karte mit Woche, Titel und Text. */
.plan__step {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: var(--space-400);
}
@media (min-width: 480px) {
  .plan__step {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: var(--space-500);
  }
}

.plan__step-rail {
  --dot-half: 16px;
  position: relative;
  display: flex;
  justify-content: center;
}

/* Linie vom Punkt bis zum nächsten Punkt (über den Kartenabstand hinweg). */
.plan__step-rail::after {
  content: "";
  position: absolute;
  /* von der Mitte dieses Punkts bis zur Mitte des nächsten */
  top: calc(var(--space-500) + var(--dot-half));
  bottom: calc(-1 * (var(--space-400) + var(--space-500) + var(--dot-half)));
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: var(--color-border-light);
}
.plan__step--last .plan__step-rail::after {
  display: none;
}

.plan__step-dot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-top: var(--space-500);
  border-radius: 50%;
  background: var(--color-black);
  color: var(--color-white);
  font-size: var(--font-sm);
  font-weight: var(--font-bold);
  box-shadow: 0 0 0 4px var(--color-gray-50);
}
@media (min-width: 480px) {
  .plan__step-rail {
    --dot-half: 20px;
  }
  .plan__step-dot {
    width: 40px;
    height: 40px;
    font-size: var(--font-md);
  }
}

.plan__step--end .plan__step-dot {
  background: var(--color-white);
  color: var(--color-black);
  border: 2px solid var(--color-black);
}

.plan__step-card {
  margin-bottom: var(--space-400);
  padding: var(--space-500);
  background: var(--color-white);
  border-radius: var(--border-radius-card-sm);
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
}
.plan__step--last .plan__step-card {
  margin-bottom: 0;
}

.plan__step-week {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 var(--space-200);
  padding: 2px var(--space-300);
  border-radius: 999px;
  background: var(--color-gray-100);
  color: var(--color-text-light);
  font-size: var(--font-xs);
  line-height: var(--line-xs);
  font-weight: var(--font-bold);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.plan__step-heading {
  hyphens: auto;
  overflow-wrap: break-word;
  font-size: var(--font-lg);
  line-height: var(--line-lg);
  font-weight: var(--font-bold);
  margin: 0;
}

.plan__treatments {
  display: flex;
  flex-wrap: wrap;
  font-size: var(--font-lg);
  line-height: var(--line-lg);
  font-weight: var(--font-bold);
  margin: 0;
  list-style: none;
  padding: 0;
}

.plan__treatments > li {
  min-width: 0;
  max-width: 100%;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.plan__treatments a {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.plan__treatments a:hover {
  text-decoration: none;
}

.plan__step-desc {
  hyphens: auto;
  font-size: var(--font-sm);
  line-height: var(--line-sm);
  color: var(--color-text-light);
  margin: var(--space-200) 0 0;
}

/* Dunkle Kartenthemen: Karten und Linie mitziehen */
.theme-strong .plan__step-card,
.theme-neutral .plan__step-card {
  background: var(--color-gray-800, #2a2a2a);
}
.theme-strong .plan__step-dot,
.theme-neutral .plan__step-dot {
  box-shadow: 0 0 0 4px var(--color-gray-900);
}

@media (min-width: 900px) {
  .plan {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .plan__example {
    margin: var(--space-card-figure-pad);
    margin-right: 0;
  }
}
</style>
