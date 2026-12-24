<!-- Herkunft: Kopie aus lernapps/deutsch-saetze-bauen, Branch work, Commit a0e0225, src/components/SatzKarten.vue. Erweiterung dieser App (E04): Modus zeichen (Lücken mit Zeichen). -->
<script setup lang="ts">
// K-04 Satzglied-Karten: SatzKarten. Zuerst gebaut in lernapps/deutsch-saetze-bauen (src/components/SatzKarten.vue),
// nach docs/konzepte/K-04-satzkarten.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese
// Herkunft. Ein Satz liegt als Kartenfolge da, das gebeugte Verb ist ein fester Pfosten. Bedienung für alle Modi:
// antippen, dann die Stelle antippen; Knöpfe „nach vorn“ und „nach hinten“; Tab und Pfeiltasten. Die Logik ist in
// SatzKarten.ts; „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.
import { computed, nextTick, ref, watch } from "vue";
import { generate, type Answer, type AnswerZeichen, type TaskZeichen, type TaskPfosten } from "./SatzKarten.ts";
import { satzText } from "./SatzKartenKern.ts";
import { zeichenName } from "./SatzKartenZeichen.ts";
import { satzMitZeichen } from "./SatzbaukastenZeichen.ts";

const props = defineProps<{
  /** Der Modus: umstellen, schneiden, zeichen. @verbatim */
  modus: string;
  /** Was das Kind bewegt: wort oder karte (Standard). @verbatim */
  einheit?: string;
  /** Die Rollen, die in diesem Kapitel zur Wahl stehen. @verbatim */
  rollen?: string[];
  /** Modus zeichen: die Zeichen, die zur Wahl stehen (Standard: . ? ! , : „ “). @verbatim */
  zeichen?: string[];
  /** Die Karten ohne den dicken Rahmen am Pfosten: Das Kind findet die Verben selbst. */
  ohneRahmen?: boolean;
  /** Sinnvolle Satzpaare für Satzreihe und Satzgefüge (src/data/satzpaare.yaml). */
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
  /** Gegensätze zwischen zwei Wörtern (src/data/gegensaetze.yaml). */
  gegensaetze?: { id: string; s: string; v: string; a: string; b: string }[];
  /** Modus zeichen, wörtliche Rede: die Redeverben für den Begleitsatz (src/data/redeverben.yaml). */
  redeverben?: { id: string; er: string; art: string[] }[];
  /** Die ids der Baupläne, aus denen die Sätze kommen. @verbatim */
  plaene: string[];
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
  /** E18: Rahmen, Bezugswörter, Erläuterungen und Nachbarpaare für die Sätze mit Einschüben. */
  rahmen?: { id: string; fall: string; gruppen: string[]; vor: string[]; nach: string[] }[];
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
  erlaeuterungen?: { id: string; vor: string[]; zusatz: string[]; nach: string[]; kein?: boolean; absurd?: boolean }[];
  nachbarn?: { id: string; art: string; vor: string[]; a: string; b: string; nach: string[]; absurd?: boolean }[];
  /** Infinitiv- und Partizipgruppen (src/data/gruppen.yaml). */
  gruppen?: { id: string; form: string; vor: string[]; gruppe: string; nach: string[]; absurd?: boolean }[];
  /** Die Texte der App für Kinder (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | AnswerZeichen | undefined] }>();

const task = computed(() => generate(props.seed, props));
const t = (key: string, werte: Record<string, string> = {}) =>
  (props.texte.find((x) => x.id === key)?.text ?? key).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? "");

// ---------- umstellen: Reihenfolge und Auswahl ----------
const reihe = ref<number[]>([]);
const auswahl = ref<number[]>([]);
const ansage = ref("");
const wurzel = ref<HTMLElement | null>(null);

// ---------- schneiden: gesetzte Grenzen ----------
const grenzen = ref<number[]>([]);

// ---------- pfosten: die angetippten Karten (E04) ----------
const pt = computed(() => (props.modus === "pfosten" ? (task.value as unknown as TaskPfosten) : undefined));
const getippt = ref<number[]>([]);
function tippe(i: number): void {
  getippt.value = getippt.value.includes(i) ? getippt.value.filter((x) => x !== i) : [...getippt.value, i];
  emit("answer", getippt.value.length > 0 ? [...getippt.value].sort((a, b) => a - b) : undefined);
}

// ---------- zeichen: je Lücke eine Zeichenfolge (E04) ----------
const zt = computed(() => (props.modus === "zeichen" ? (task.value as unknown as TaskZeichen) : undefined));
const werte = ref<string[]>([]);
const offen = ref<number | null>(null);
const palette = computed(() => props.zeichen ?? [".", "?", "!", ",", ":", "„", "“"]);
const inhalt = (i: number) =>
  werte.value[i] ? [...(werte.value[i] ?? "")].map((c) => zeichenName(props, c)).join(" ") : t("sk.luecke.leer");
function lueckenName(i: number): string {
  const l = zt.value?.luecken[i];
  if (!l) return "";
  const id =
    l.nach === -1
      ? "sk.luecke.anfang"
      : l.nach === (zt.value?.karten.length ?? 0) - 1 || !l.b
        ? "sk.luecke.ende"
        : "sk.luecke";
  return t(id, { nr: String(i + 1), m: String(zt.value?.luecken.length ?? 0), a: l.a, b: l.b, inhalt: inhalt(i) });
}
function oeffne(i: number): void {
  offen.value = offen.value === i ? null : i;
  // Für die Tastatur: Nach dem Wählen einer Lücke liegt der Fokus auf dem ersten Zeichen.
  if (offen.value !== null) void nextTick(() => wurzel.value?.querySelector<HTMLElement>(".sk-zeichen")?.focus());
}
function meldeZeichen(): void {
  emit("answer", [...werte.value]);
  ansage.value = t("sk.zeichen.ansage", { satz: zt.value ? satzMitZeichen(zt.value, werte.value) : "" });
}
function setze(z: string): void {
  if (offen.value === null) return;
  werte.value[offen.value] = (werte.value[offen.value] ?? "") + z;
  meldeZeichen();
}
function loescheLetztes(): void {
  if (offen.value === null) return;
  const w = [...(werte.value[offen.value] ?? "")];
  w.pop();
  werte.value[offen.value] = w.join("");
  meldeZeichen();
}
function leere(): void {
  if (offen.value === null) return;
  werte.value[offen.value] = "";
  meldeZeichen();
}

function zuruecksetzen(): void {
  getippt.value = [];
  if (pt.value) return;
  if (zt.value) {
    werte.value = zt.value.luecken.map(() => "");
    offen.value = null;
    ansage.value = "";
    return;
  }
  reihe.value = task.value.einheiten.map((_, i) => i);
  auswahl.value = [];
  grenzen.value = [];
  ansage.value = "";
}
zuruecksetzen();
// Nur eine neue Aufgabennummer setzt die Eingaben zurück: Ein neu berechnetes `task` (etwa weil die Runtime Props neu
// übergibt) darf die Wahl des Kindes nicht löschen.
watch(
  () => props.seed,
  () => {
    zuruecksetzen();
    emit("answer", undefined);
  },
);

// E18: Den Einschub benennt die Karte erst, wenn alles stimmt; vorher verriete die Marke die Lösung.
const einschubZeigen = computed(
  () =>
    props.checked &&
    !!zt.value &&
    werte.value.every(
      (w, i) => w === (zt.value?.luecken[i]?.muss ?? "") || (zt.value?.luecken[i]?.darf ?? []).includes(w),
    ),
);

const anzeige = (id: number, pos: number) => {
  const e = task.value.einheiten[id];
  return e ? (pos === 0 ? e.gross : e.text) : "";
};
const stelle = (pos: number) =>
  t(task.value.einheit === "wort" ? "sk.stelle.wort" : "sk.stelle.karte", {
    n: String(pos + 1),
    m: String(reihe.value.length),
  });

function waehle(id: number): void {
  if (id === task.value.pfosten) return;
  auswahl.value = auswahl.value.includes(id) ? auswahl.value.filter((x) => x !== id) : [...auswahl.value, id];
}

/** Legt die gewählten Einheiten (in ihrer Reihenfolge im Satz) so, dass `vorPos` Einheiten des Rests davor stehen. */
function lege(vorPos: number): void {
  const gewaehlt = reihe.value.filter((x) => auswahl.value.includes(x));
  if (gewaehlt.length === 0) return;
  const rest = reihe.value.filter((x) => !auswahl.value.includes(x));
  const p = Math.max(0, Math.min(rest.length, vorPos));
  reihe.value = [...rest.slice(0, p), ...gewaehlt, ...rest.slice(p)];
  ansage.value = t("sk.ansage", { satz: satzText(task.value, reihe.value) });
  emit("answer", [...reihe.value]);
  const erster = gewaehlt[0];
  void nextTick(() => wurzel.value?.querySelector<HTMLElement>(`[data-einheit="${erster}"]`)?.focus());
}

/** Ablegen vor der Einheit an Position `pos` der Anzeige (oder am Ende). */
function ablegen(pos: number): void {
  const davor = reihe.value.slice(0, pos).filter((x) => !auswahl.value.includes(x)).length;
  lege(davor);
  // Nach dem Ablegen ist nichts mehr gewählt: Ein neues Antippen beginnt eine neue Wahl.
  auswahl.value = [];
}

function schiebe(richtung: -1 | 1): void {
  const erste = reihe.value.findIndex((x) => auswahl.value.includes(x));
  if (erste < 0) return;
  const davor = reihe.value.slice(0, erste).filter((x) => !auswahl.value.includes(x)).length;
  lege(davor + richtung);
}

function taste(e: KeyboardEvent, id: number): void {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    if (!auswahl.value.includes(id)) auswahl.value = [id];
    schiebe(e.key === "ArrowLeft" ? -1 : 1);
  } else if (e.key === "Escape") {
    auswahl.value = [];
  }
}

function schalte(i: number): void {
  grenzen.value = grenzen.value.includes(i)
    ? grenzen.value.filter((x) => x !== i)
    : [...grenzen.value, i].sort((a, b) => a - b);
  emit("answer", [...grenzen.value]);
}
const grenzeName = (i: number) =>
  t("sk.grenze", { a: task.value.einheiten[i]?.text ?? "", b: task.value.einheiten[i + 1]?.text ?? "" });
const festeGrenze = (i: number) => i === task.value.pfosten || i + 1 === task.value.pfosten;
</script>

<template>
  <div ref="wurzel" class="satzkarten">
    <p class="sk-auftrag">{{ task.auftrag }}</p>

    <template v-if="pt">
      <p class="sk-hilfe">{{ t("sk.hilfe.pfosten") }}</p>
      <div class="sk-zeile" role="group" :aria-label="t('sk.liste.pfosten')">
        <button
          v-for="(k, i) in pt.karten"
          :key="i"
          type="button"
          class="sk-karte"
          :class="{ 'sk-gewaehlt': getippt.includes(i) }"
          :aria-pressed="getippt.includes(i)"
          @click="tippe(i)"
        >
          <span v-if="getippt.includes(i)" aria-hidden="true">➜ </span>{{ k }}
        </button>
      </div>
    </template>

    <template v-else-if="zt">
      <p v-if="zt.vorher" class="sk-vorher">{{ t("sk.vorher", { satz: zt.vorher }) }}</p>
      <details class="sk-hilfe">
        <summary>{{ t("sk.hilfe.zeichen.titel") }}</summary>
        {{ t("sk.hilfe.zeichen") }}
      </details>
      <ol class="sk-zeile" :aria-label="t('sk.liste.zeichen')">
        <template v-for="(l, i) in zt.luecken" :key="i">
          <li v-if="l.nach === -1" class="sk-platz">
            <button
              type="button"
              class="sk-luecke"
              :class="{ 'sk-offen': offen === i }"
              :aria-pressed="offen === i"
              :aria-label="lueckenName(i)"
              @click="oeffne(i)"
            >
              <span class="sk-nr" aria-hidden="true">{{ i + 1 }}</span
              ><span v-if="offen === i" aria-hidden="true">➜</span>{{ werte[i] || " " }}
            </button>
          </li>
        </template>
        <template v-for="(k, ki) in zt.karten" :key="`k${ki}`">
          <li class="sk-platz">
            <!-- E18: Die Einschub-Karte zeigt sich erst nach „Prüfen“, sonst verrät sie die Lösung. -->
            <span
              class="sk-karte"
              :class="{
                'sk-pfosten': k.pfosten && !ohneRahmen,
                'sk-einschub': einschubZeigen && k.rolle === 'einschub',
              }"
              ><span v-if="einschubZeigen && k.rolle === 'einschub'" class="sk-marke">{{ t("sk.einschub") }}: </span
              >{{ k.text }}<span v-if="k.pfosten && !ohneRahmen" class="sk-sr">, {{ t("sk.pfosten") }}</span></span
            >
            <template v-for="(l, i) in zt.luecken" :key="i">
              <button
                v-if="l.nach === ki"
                type="button"
                class="sk-luecke"
                :class="{ 'sk-offen': offen === i }"
                :aria-pressed="offen === i"
                :aria-label="lueckenName(i)"
                @click="oeffne(i)"
              >
                <span class="sk-nr" aria-hidden="true">{{ i + 1 }}</span
                ><span v-if="offen === i" aria-hidden="true">➜</span>{{ werte[i] || " " }}
              </button>
            </template>
          </li>
        </template>
      </ol>
      <div class="sk-knoepfe" role="group" :aria-label="t('sk.zeichen.liste')">
        <button
          v-for="z in palette"
          :key="z"
          type="button"
          class="sk-knopf sk-zeichen"
          :disabled="offen === null"
          :aria-label="
            offen === null
              ? zeichenName(props, z)
              : t('sk.zeichen.ablegen', { zeichen: zeichenName(props, z), nr: String(offen + 1) })
          "
          @click="setze(z)"
        >
          {{ z
          }}<small v-if="z === '„' || z === '“'" class="sk-sub" aria-hidden="true">{{
            z === "„" ? " unten" : " oben"
          }}</small>
        </button>
        <button type="button" class="sk-knopf" :disabled="offen === null" @click="loescheLetztes">
          ⌫ {{ t("sk.zeichen.zurueck") }}
        </button>
        <button type="button" class="sk-knopf" :disabled="offen === null" @click="leere">
          {{ t("sk.zeichen.leeren") }}
        </button>
        <button
          type="button"
          class="sk-knopf"
          @click="
            zuruecksetzen();
            emit('answer', undefined);
          "
        >
          {{ t("sk.zeichen.alles") }}
        </button>
      </div>
    </template>

    <template v-else-if="task.modus === 'umstellen'">
      <p class="sk-hilfe">{{ t(task.einheit === "wort" ? "sk.hilfe.umstellen.wort" : "sk.hilfe.umstellen.karte") }}</p>
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(id, pos) in reihe" :key="id" class="sk-platz">
          <button
            v-if="auswahl.length > 0 && !auswahl.includes(id)"
            type="button"
            class="sk-ablage"
            :aria-label="t('sk.ablegen.vor', { wort: anzeige(id, pos) })"
            @click="ablegen(pos)"
          >
            <span aria-hidden="true">▾</span>
          </button>
          <span
            v-if="id === task.pfosten"
            class="sk-karte sk-pfosten"
            :data-einheit="id"
            tabindex="-1"
            :aria-label="`${anzeige(id, pos)}, ${stelle(pos)}, ${t('sk.pfosten')}`"
            >{{ anzeige(id, pos) }}</span
          >
          <button
            v-else
            type="button"
            class="sk-karte"
            :class="{ 'sk-gewaehlt': auswahl.includes(id) }"
            :data-einheit="id"
            :aria-pressed="auswahl.includes(id)"
            :aria-label="`${anzeige(id, pos)}, ${stelle(pos)}`"
            @click="waehle(id)"
            @keydown="taste($event, id)"
          >
            <span v-if="auswahl.includes(id)" aria-hidden="true">➜ </span>{{ anzeige(id, pos) }}
          </button>
          <span v-if="pos === reihe.length - 1" class="sk-ende">{{ task.ende }}</span>
        </li>
        <li v-if="auswahl.length > 0" class="sk-platz">
          <button type="button" class="sk-ablage" :aria-label="t('sk.ablegen.ende')" @click="ablegen(reihe.length)">
            <span aria-hidden="true">▾</span>
          </button>
        </li>
      </ol>
      <div class="sk-knoepfe">
        <button type="button" class="sk-knopf" :disabled="auswahl.length === 0" @click="schiebe(-1)">
          ◀ {{ t("sk.nach-vorn") }}
        </button>
        <button type="button" class="sk-knopf" :disabled="auswahl.length === 0" @click="schiebe(1)">
          {{ t("sk.nach-hinten") }} ▶
        </button>
        <button
          type="button"
          class="sk-knopf"
          @click="
            zuruecksetzen();
            emit('answer', undefined);
          "
        >
          {{ t("sk.zuruecksetzen") }}
        </button>
      </div>
    </template>

    <template v-else-if="task.modus === 'schneiden'">
      <p class="sk-hilfe">{{ t("sk.hilfe.schneiden") }}</p>
      <div class="sk-schnitt" role="group" :aria-label="t('sk.schnitt')">
        <template v-for="(e, i) in task.einheiten" :key="i">
          <span class="sk-wort" :class="{ 'sk-pfosten': i === task.pfosten }"
            >{{ i === 0 ? e.gross : e.text
            }}<span v-if="i === task.pfosten" class="sk-sr">, {{ t("sk.pfosten") }}</span></span
          >
          <template v-if="i < task.einheiten.length - 1">
            <span v-if="festeGrenze(i)" class="sk-grenze sk-grenze-fest"
              ><span aria-hidden="true">|</span><span class="sk-sr">{{ t("sk.grenze.fest") }}</span></span
            >
            <button
              v-else
              type="button"
              class="sk-grenze"
              :class="{ 'sk-grenze-an': grenzen.includes(i) }"
              :aria-pressed="grenzen.includes(i)"
              :aria-label="grenzeName(i)"
              @click="schalte(i)"
            >
              <span aria-hidden="true">{{ grenzen.includes(i) ? "|" : "·" }}</span>
            </button>
          </template>
          <span v-else class="sk-ende">{{ task.ende }}</span>
        </template>
      </div>
    </template>

    <p class="sk-sr" aria-live="polite">{{ ansage }}</p>
  </div>
</template>

<style scoped>
.sk-auftrag {
  font-weight: 700;
}
.sk-hilfe {
  color: var(--page-muted);
  margin-top: 0;
}
.sk-hilfe summary {
  cursor: pointer;
  padding: 0.6rem 0;
}
.sk-vorher {
  font-size: 1.1rem;
  padding: 0.4rem 0.6rem;
  border-left: 3px solid var(--page-border);
}
.sk-zeile,
.sk-reihe {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  margin: 0.5rem 0;
}
.sk-platz {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
.sk-karte {
  min-height: 44px;
  padding: 0.3rem 0.7rem;
  font: inherit;
  font-size: 1.1rem;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}
.sk-pfosten {
  border: 4px solid var(--page-text);
  font-weight: 700;
  cursor: default;
}
.sk-gewaehlt {
  color: var(--page-on-accent);
  background: var(--page-accent);
  border: 3px solid var(--page-text);
  font-weight: 700;
}
.sk-karte:focus-visible,
.sk-knopf:focus-visible,
.sk-ablage:focus-visible,
.sk-grenze:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.sk-ablage {
  min-height: 44px;
  min-width: 1.6rem;
  font: inherit;
  color: var(--page-accent);
  background: transparent;
  border: 2px dashed var(--page-accent);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sk-ende {
  font-size: 1.1rem;
}
.sk-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.sk-knopf {
  min-height: 44px;
  padding: 0 0.8rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sk-knopf:disabled {
  color: var(--page-muted);
  cursor: default;
}
.sk-schnitt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem;
  font-size: 1.1rem;
  margin: 0.5rem 0;
}
.sk-wort {
  padding: 0.2rem 0.3rem;
}
.sk-wort.sk-pfosten {
  border-width: 3px;
  border-style: solid;
  border-radius: 0.4rem;
}
.sk-grenze {
  min-height: 44px;
  min-width: 1.75rem;
  font: inherit;
  font-weight: 700;
  color: var(--page-muted);
  background: transparent;
  border: 2px dotted var(--page-border);
  border-radius: 0.3rem;
  cursor: pointer;
}
.sk-grenze-an {
  color: var(--page-text);
  border: 2px solid var(--page-accent);
}
.sk-grenze-fest {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  color: var(--page-text);
  cursor: default;
}
.sk-einschub {
  border: 2px dashed var(--page-accent);
}
.sk-marke {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
}
.sk-luecke {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  min-width: 2.2rem;
  padding: 0 0.4rem;
  font: inherit;
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px dashed var(--page-border);
  border-radius: 0.3rem;
  cursor: pointer;
}
.sk-luecke.sk-offen {
  border: 3px solid var(--page-accent);
}
.sk-luecke:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.sk-sub {
  font-size: 0.7rem;
  font-weight: 400;
}
.sk-nr {
  display: block;
  font-size: 0.7rem;
  font-weight: 400;
  color: var(--page-muted);
  line-height: 1;
}
.sk-zeichen {
  min-width: 2.75rem;
  font-size: 1.2rem;
  font-weight: 700;
}
.sk-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
