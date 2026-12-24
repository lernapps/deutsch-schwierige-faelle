<!-- Schreibweise (eigene Komponente, E18, lernapps/deutsch-schwierige-faelle). Modus antippen: Wörter antippen, die groß
werden müssen. Modus wahl: je Satz eine Schreibung wählen. „Prüfen“ und Rückmeldung zeichnet die Runtime. -->
<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { type Answer, generate } from "./Schreibweise.ts";

const props = defineProps<{
  /** antippen oder wahl. @verbatim */
  modus: string;
  /** Sätze mit Nominalisierungen (src/data/nominalisierungen.yaml). */
  nominalisierungen?: { id: string; text: string; absurd?: boolean }[];
  /** Fälle mit Lücke (src/data/schreibfaelle.yaml). */
  schreibfaelle?: { id: string; kapitel: number; satz: string; warum: string; teil?: string; absurd?: boolean }[];
  /** Modus wahl: Kapitel der Fälle. */
  kapitel?: number;
  /** Modus wahl: nur Fälle dieses Teilthemas, etwa verb oder nomen. @verbatim */
  teil?: string;
  /** Wie viele Sätze, Standard 3. */
  anzahl?: number;
  /** Die Texte der App für Kinder (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const t = (key: string, werte: Record<string, string> = {}) =>
  (props.texte.find((x) => x.id === key)?.text ?? key).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? "");
const id = useId();
const gross = ref<number[]>([]);
const wahl = ref<string[]>([]);
const ansage = ref("");

watch(
  () => props.seed,
  () => {
    gross.value = [];
    wahl.value = [];
    ansage.value = "";
    emit("answer", undefined);
  },
);

function tippe(i: number): void {
  const an = !gross.value.includes(i);
  gross.value = an ? [...gross.value, i].sort((a, b) => a - b) : gross.value.filter((x) => x !== i);
  ansage.value = t(an ? "nw.gross.ansage" : "nw.klein.ansage", { wort: anzeige(i) });
  emit("answer", gross.value.length > 0 ? [...gross.value] : undefined);
}
const anzeige = (i: number) => {
  const w = task.value.woerter[i];
  if (!w) return "";
  return gross.value.includes(i) ? w.zeigen.charAt(0).toUpperCase() + w.zeigen.slice(1) : w.zeigen;
};
function waehle(i: number, o: string): void {
  wahl.value[i] = o;
  const alle = task.value.stellen.map((_, k) => wahl.value[k] ?? "");
  emit("answer", alle.every((x) => x !== "") ? alle : undefined);
}
</script>

<template>
  <div class="sw">
    <template v-if="task.modus === 'antippen'">
      <p class="sw-auftrag">{{ t("nw.auftrag.antippen") }}</p>
      <p class="sw-text" role="group" :aria-label="t('nw.liste')">
        <template v-for="(w, i) in task.woerter" :key="i"
          ><button v-if="w.antippbar" type="button" class="sw-wort" :aria-pressed="gross.includes(i)" @click="tippe(i)">
            <span v-if="gross.includes(i)" aria-hidden="true">▲ </span>{{ anzeige(i) }}</button
          ><span v-else>{{ w.zeigen }}</span
          >{{ w.zeichen }}{{ " " }}</template
        >
      </p>
      <p class="sw-sr" aria-live="polite">{{ ansage }}</p>
    </template>
    <template v-else>
      <p class="sw-auftrag">{{ t("nw.auftrag.wahl") }}</p>
      <fieldset v-for="(s, i) in task.stellen" :key="i" class="sw-stelle">
        <legend>{{ i + 1 }}. {{ s.vor }}<span class="sw-luecke">___</span>{{ s.nach }}</legend>
        <label v-for="o in s.optionen" :key="o" class="sw-option">
          <input type="radio" :name="`${id}-${i}`" :value="o" :checked="wahl[i] === o" @change="waehle(i, o)" />
          {{ o }}
        </label>
      </fieldset>
    </template>
  </div>
</template>

<style scoped>
.sw {
  display: grid;
  gap: 0.75rem;
}
.sw-auftrag {
  margin: 0;
}
.sw-text {
  margin: 0;
  font-size: 1.1rem;
  line-height: 3;
}
.sw-wort {
  min-height: 2.75rem;
  min-width: 2.75rem;
  padding: 0.2rem 0.35rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sw-wort[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  border: 3px solid var(--page-text);
}
.sw-stelle {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
}
.sw-luecke {
  font-weight: 700;
}
.sw-option {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  padding: 0 0.5rem;
}
.sw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
