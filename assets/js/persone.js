/* ═══════════════════════════════════════════════════════════════
   PERSONE DELL'ALBERO — L'albero della memoria  (2026-11-16)
   ───────────────────────────────────────────────────────────────
   I dati delle 31 persone del ramo: li scrivi tu, famiglia.js li mette nella pagina della persona.

   NUMERAZIONE (la stessa degli anelli in famiglia.js):
     1 = tu
     il papà di una persona n è 2n, la mamma è 2n + 1
     → 2 papà, 3 mamma
     → 4-7 nonni (4-5 genitori del papà, 6-7 genitori della mamma)
     → 8-15 bisnonni, 16-31 trisnonni

   CAMPI (tutti facoltativi):
     nome  = nome e cognome, es. "Mario Rossi". Ogni spazio diventa una riga vuota nel nome verticale.
             Vuoto → per il n. 1 si usano nome e cognome scritti in "tu chi sei?",
                     per gli altri il ruolo ("Papà", "Nonna", "Trisnonno"...).
     testo = il breve riassunto della vita (a destra, font Anuphan).
     foto  = percorso dell'immagine, es. "assets/img/persone/02.webp".
             Vuoto → sul rotolo compare "La foto del tuo antenato non è stata trovata".

   (2026-11-18) VERSIONE GENERICA — QUESTO FILE VA SU GITHUB.
   Qui NON vanno dati veri: resta tutto vuoto (si vedono i ruoli e il testo base qui sotto).
   I DATI VERI della tua famiglia vanno in assets/js/persone_locale.js: quel file vale solo sul tuo Mac,
   sostituisce i campi di questo e git non lo carica mai su GitHub (vedi .gitignore).
   POSSIBILE BUG: le virgolette " dentro un testo vanno scritte \" (oppure usa le ’ tipografiche).
   ═══════════════════════════════════════════════════════════════ */

/* TESTO BASE: compare a destra per ogni persona che ha il campo "testo" vuoto.
   (2026-11-18) Prima era il segnaposto di Figma con la biografia di Davide: tolto (critica ipercritica, punto 2).
   Ora dice che il parente è ancora da inserire, e avvisa che è un segnaposto (scelta di Davide).
   PERSONALIZZABILE: cambia la frase; lascia "" per non mostrare niente. */
window.TESTO_BASE =
  "Parente ancora da inserire. (Testo segnaposto solo per mostrare l'effetto.)";

window.PERSONE = {
  // ── Generazione 1: tu ──
  1:  { nome: "", testo: "", foto: "" },

  // ── Generazione 2: genitori ──
  2:  { nome: "", testo: "", foto: "" },   // papà
  3:  { nome: "", testo: "", foto: "" },   // mamma

  // ── Generazione 3: nonni ──
  4:  { nome: "", testo: "", foto: "" },   // nonno (papà del papà)
  5:  { nome: "", testo: "", foto: "" },   // nonna (mamma del papà)
  6:  { nome: "", testo: "", foto: "" },   // nonno (papà della mamma)
  7:  { nome: "", testo: "", foto: "" },   // nonna (mamma della mamma)

  // ── Generazione 4: bisnonni (genitori dei nonni 4, 5, 6, 7) ──
  8:  { nome: "", testo: "", foto: "" },   // bisnonno, papà del 4
  9:  { nome: "", testo: "", foto: "" },   // bisnonna, mamma del 4
  10: { nome: "", testo: "", foto: "" },   // bisnonno, papà del 5
  11: { nome: "", testo: "", foto: "" },   // bisnonna, mamma del 5
  12: { nome: "", testo: "", foto: "" },   // bisnonno, papà del 6
  13: { nome: "", testo: "", foto: "" },   // bisnonna, mamma del 6
  14: { nome: "", testo: "", foto: "" },   // bisnonno, papà del 7
  15: { nome: "", testo: "", foto: "" },   // bisnonna, mamma del 7

  // ── Generazione 5: trisnonni (genitori dei bisnonni 8-15) ──
  16: { nome: "", testo: "", foto: "" },   // trisnonno, papà dell'8
  17: { nome: "", testo: "", foto: "" },   // trisnonna, mamma dell'8
  18: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 9
  19: { nome: "", testo: "", foto: "" },   // trisnonna, mamma del 9
  20: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 10
  21: { nome: "", testo: "", foto: "" },   // trisnonna, mamma del 10
  22: { nome: "", testo: "", foto: "" },   // trisnonno, papà dell'11
  23: { nome: "", testo: "", foto: "" },   // trisnonna, mamma dell'11
  24: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 12
  25: { nome: "", testo: "", foto: "" },   // trisnonna, mamma del 12
  26: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 13
  27: { nome: "", testo: "", foto: "" },   // trisnonna, mamma del 13
  28: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 14
  29: { nome: "", testo: "", foto: "" },   // trisnonna, mamma del 14
  30: { nome: "", testo: "", foto: "" },   // trisnonno, papà del 15
  31: { nome: "", testo: "", foto: "" }    // trisnonna, mamma del 15
};
