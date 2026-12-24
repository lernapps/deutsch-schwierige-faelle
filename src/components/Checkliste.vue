<!-- E18 (lernapps/deutsch-schwierige-faelle): Kopie aus deutsch-satzzeichen@work, Commit 4377148; Daten für Einschübe ergänzt. -->
<!-- K-02 Wachsende Checkliste. Zuerst gebaut in lernapps/deutsch-satzzeichen (src/components/Checkliste.vue), nach
docs/konzepte/K-02-checkliste.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft. -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { type Antwort, generate, type Urteil } from "./Checkliste.ts";

const props = defineProps<{
  /** Die Fragen der Liste (src/data/checkfragen.yaml). */
  fragen: { id: string; nr: number; text: string; kapitel: number; hinweis: string }[];
  /** Welche Lücken einen Mangel zu welcher Frage bilden (src/data/checkmaengel.yaml). */
  maengel: { art: string; frage: string; wie: string }[];
  /** Die Liste gilt bis zu diesem Kapitel; die Fragen des Kapitels sind „neu“. */
  bisKapitel: number;
  /** Modus pruefen: Zahl der Sätze des Textes (Standard 4). */
  anzahl?: number;
  /** Modus pruefen: die Redeverben für Sätze mit wörtlicher Rede. */
  redeverben?: { id: string; er: string; art: string[] }[];
  /** Modus pruefen: die ids der Baupläne, aus denen die Sätze kommen. @verbatim */
  plaene: string[];
  /** Sinnvolle Satzpaare (src/data/satzpaare.yaml). */
  satzpaare?: {
    id: string;
    absurd?: boolean;
    v: string;
    rest: string;
    neben: { s: string; rest?: string; v: string };
    trotz: { v: string; rest: string };
    zweit: { s: string; v: string; rest: string };
    auch: { v: string; rest: string };
  }[];
  /** Gegensätze (src/data/gegensaetze.yaml). */
  gegensaetze?: { id: string; s: string; v: string; a: string; b: string }[];
  /** Rahmen für Appositionen (src/data/rahmen.yaml). */
  rahmen?: { id: string; fall: string; gruppen: string[]; vor: string[]; nach: string[] }[];
  /** Infinitiv- und Partizipgruppen (src/data/gruppen.yaml). */
  gruppen?: { id: string; form: string; vor: string[]; gruppe: string; nach: string[]; absurd?: boolean }[];
  /** Bezugswörter mit Apposition (src/data/bezuege.yaml). */
  bezuege?: {
    id: string;
    gruppe: string;
    nom: string;
    akk: string;
    dat: string;
    appoNom: string;
    appoAkk: string;
    appoDat: string;
    absurd?: boolean;
  }[];
  /** Sätze mit nachgestellter Erläuterung (src/data/erlaeuterungen.yaml). */
  erlaeuterungen?: { id: string; vor: string[]; zusatz: string[]; nach: string[]; kein?: boolean; absurd?: boolean }[];
  /** Nominalgruppen ohne Komma (src/data/nachbarn.yaml). */
  nachbarn?: { id: string; art: string; vor: string[]; a: string; b: string; nach: string[]; absurd?: boolean }[];
  /** Wortlisten und Baupläne des Satzbaukastens (src/data/). */
  nomen: { id: string; grund: string; genus: string; plural?: string; genSg: string; obl?: string; gruppe: string }[];
  verben: {
    id: string;
    inf: string;
    du?: string;
    imperativ?: string;
    er?: string;
    praesens?: string[];
    valenz: string[];
    subjekt: string[];
    akk?: string[];
    dat?: string[];
    lage?: string;
    satz?: string;
  }[];
  adjektive: {
    id: string;
    grund: string;
    komp: string;
    sup: string;
    attr?: string;
    attributiv?: boolean;
    gruppen: string[];
  }[];
  adverbien: { id: string; wort: string; art: string; komp?: string; sup?: string; verwandt?: boolean }[];
  praepositionen: {
    id: string;
    wort: string;
    fall: string;
    gruppen: string[];
    verschmilzt?: string[];
    plural?: boolean;
  }[];
  konjunktionen: { id: string; wort: string; art: string; bedeutung: string; meiden?: boolean; braucht?: string }[];
  bauplaene: {
    id: string;
    satzart: string;
    verbstellung: string;
    zeitform: string;
    verb?: { ids?: string[]; lage?: string; satz?: string };
    verbunden?: { art: string; bedeutung?: string[]; teile: string[] };
    relativ?: { an: string; teil: string };
    absurd?: number;
    extra?: {
      zeichen?: {
        art: string;
        anzahl?: number[];
        stil?: string[];
        konj?: string[];
        stellung?: string[];
        satzart?: string[];
        orte?: string[];
        formen?: string[];
        verben?: string[];
        umbau?: boolean;
      };
    };
    glieder: {
      rolle: string;
      form: string[];
      fall?: string;
      praep?: string[];
      genitiv?: number;
      begleiter?: string[];
      adjektiv?: number;
      numerus?: string[];
      person?: number[];
      gruppe?: string[];
      adverbart?: string[];
      vielleicht?: number;
      stufe?: string[];
      vergleich?: number;
      pronomen?: string;
      bezug?: string;
      infinitiv?: number;
    }[];
  }[];
  /** Die Texte der App für Kinder (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Antwort | undefined] }>();

const t = (key: string, werte: Record<string, string> = {}) =>
  (props.texte.find((x) => x.id === key)?.text ?? key).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? "");
const task = computed(() => generate(props.seed, props));
const urteile = ref<Record<string, Urteil>>({});

function melde(): void {
  const alle = task.value.fragen.every((f) => {
    const u = urteile.value[f.id];
    return !!u && (u.urteil === "erfuellt" || typeof u.stelle === "number");
  });
  emit("answer", alle ? { ...urteile.value } : undefined);
}
function waehle(id: string, urteil: "erfuellt" | "nicht-erfuellt"): void {
  urteile.value = {
    ...urteile.value,
    [id]: urteil === "erfuellt" ? { urteil } : { urteil, stelle: urteile.value[id]?.stelle },
  };
  melde();
}
function zeige(id: string, satz: number): void {
  urteile.value = { ...urteile.value, [id]: { urteil: "nicht-erfuellt", stelle: satz } };
  melde();
}
// Nur eine neue Aufgabennummer setzt die Eingaben zurück: Ein neu berechnetes `task` (etwa weil die Runtime Props neu
// übergibt) darf die Wahl des Kindes nicht löschen.
watch(
  () => props.seed,
  () => {
    urteile.value = {};
    emit("answer", undefined);
  },
);
</script>

<template>
  <div class="checkliste">
    <p class="cl-auftrag">{{ t("chk.auftrag") }}</p>
    <ol class="cl-saetze" :aria-label="t('chk.saetze')">
      <li v-for="(s, i) in task.saetze" :key="i" class="cl-satz">
        <span class="cl-nr">{{ t("chk.satz", { satz: String(i + 1) }) }}</span> {{ s }}
      </li>
    </ol>
    <fieldset v-for="f in task.fragen" :key="f.id" class="cl-pruefen">
      <legend>
        <span class="cl-nr">{{ f.nr }}.</span> {{ f.text }}
      </legend>
      <div class="cl-urteile" role="group">
        <label class="cl-urteil" :class="{ 'cl-gewaehlt': urteile[f.id]?.urteil === 'erfuellt' }">
          <input
            type="radio"
            :name="`urteil-${f.id}`"
            :checked="urteile[f.id]?.urteil === 'erfuellt'"
            @change="waehle(f.id, 'erfuellt')"
          />
          {{ t("chk.erfuellt") }}
        </label>
        <label class="cl-urteil" :class="{ 'cl-gewaehlt': urteile[f.id]?.urteil === 'nicht-erfuellt' }">
          <input
            type="radio"
            :name="`urteil-${f.id}`"
            :checked="urteile[f.id]?.urteil === 'nicht-erfuellt'"
            @change="waehle(f.id, 'nicht-erfuellt')"
          />
          {{ t("chk.nicht-erfuellt") }}
        </label>
      </div>
      <div v-if="urteile[f.id]?.urteil === 'nicht-erfuellt'" class="cl-stelle">
        <span>{{ t("chk.stelle.zeigen") }}</span>
        <button
          v-for="(s, i) in task.saetze"
          :key="i"
          type="button"
          class="cl-knopf"
          :class="{ 'cl-gewaehlt': urteile[f.id]?.stelle === i + 1 }"
          :aria-pressed="urteile[f.id]?.stelle === i + 1"
          :aria-label="`${t('chk.satz', { satz: String(i + 1) })}: ${s}`"
          @click="zeige(f.id, i + 1)"
        >
          <span v-if="urteile[f.id]?.stelle === i + 1" aria-hidden="true">➜ </span
          >{{ t("chk.satz", { satz: String(i + 1) }) }}
        </button>
        <p v-if="urteile[f.id]?.stelle" class="cl-text">
          {{ t("chk.stelle.text", { satz: String(urteile[f.id]?.stelle ?? "") }) }}
        </p>
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.cl-liste,
.cl-saetze {
  padding-left: 1.5rem;
}
.cl-frage {
  margin: 0.5rem 0;
  padding: 0.3rem 0.5rem;
  border-left: 3px solid var(--page-border);
}
.cl-neu {
  border: 3px solid var(--page-accent);
  border-radius: 0.3rem;
}
.cl-etikett {
  display: inline-block;
  margin-right: 0.4rem;
  padding: 0 0.4rem;
  font-weight: 700;
  color: var(--page-on-accent);
  background: var(--page-accent);
  border-radius: 0.3rem;
}
.cl-auftrag {
  font-weight: 700;
}
.cl-satz {
  margin: 0.3rem 0;
  font-size: 1.1rem;
}
.cl-nr {
  font-weight: 700;
}
.cl-pruefen {
  margin: 0.75rem 0;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-left: 4px solid var(--page-border);
}
.cl-pruefen legend {
  padding: 0;
}
.cl-urteile,
.cl-stelle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.4rem;
}
.cl-urteil,
.cl-knopf {
  min-height: 44px;
  padding: 0 0.8rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.cl-gewaehlt {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.cl-urteil:focus-within,
.cl-knopf:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.cl-text {
  margin: 0;
}
</style>
