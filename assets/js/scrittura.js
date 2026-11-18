/* ═══════════════════════════════════════════════════════════════
   SCRITTURA A INCHIOSTRO — L'albero della memoria
   ───────────────────────────────────────────────────────────────
   COSA FA
   Il titolo "L'albero della memoria" e il nome compaiono lettera per lettera,
   dall'alto in basso, come inchiostro che tocca la carta e si allarga:
   ogni lettera nasce sfocata con un alone scuro che si assorbe, poi diventa netta.
   L'animazione vera è in CSS (@keyframes inchiostro in stile.css):
   questo script decide solo l'ORDINE e il RITARDO di ogni lettera.

   ORDINE: colonna "L'albero" → "della" → "memori" → nome.
   È l'ordine di lettura italiano (sinistra → destra). In giapponese le colonne
   si leggono da destra a sinistra: per farlo metti ordineGiapponese: true.

   SE LO SCRIPT NON PARTE: le lettere restano visibili e ferme (sono nascoste
   solo quando lo script aggiunge la classe .scrittura-attiva).
   Se il sistema chiede meno animazioni, il testo compare subito.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const OPZIONI = {
    colonne: ".titolo .titolo-colonna",   // le colonne del titolo, nell'ordine della pagina
    nome: ".firma",                       // la colonna del nome (scritta per ultima)
    ordineGiapponese: false,              // true = colonne da destra a sinistra (nome per primo)

    attesaIniziale: 0.3,   // secondi prima della prima lettera (2026-11-15: 0.3, ora parte dopo l'intro)
    ritmo: 0.45,           // secondi tra una lettera e la successiva nel titolo
    ritmoNome: 0.2,        // secondi tra una lettera e la successiva nel nome (più piccolo, più veloce)
    pausaColonna: 1,       // pausa in più quando si passa a una nuova colonna (il pennello si sposta)
    durata: 2.4,           // secondi che impiega ogni lettera ad assorbirsi nella carta
    durataNome: 1.6,       // la stessa cosa per le lettere del nome
    rispettaRiduciMovimento: true
    // (2026-11-14) Tempi circa raddoppiati, chiesto da Davide: la frase si forma in circa 20 s
  };

  /* ─────────────── 2. PREPARAZIONE ─────────────── */
  const riduci = OPZIONI.rispettaRiduciMovimento &&
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (riduci) return;   // testo subito visibile, niente animazione

  // Le colonne in ordine di scrittura: prima il titolo, poi il nome
  const colonne = Array.prototype.slice.call(document.querySelectorAll(OPZIONI.colonne));
  const nome = document.querySelector(OPZIONI.nome);
  if (OPZIONI.ordineGiapponese) {
    colonne.reverse();
    if (nome) colonne.unshift(nome);   // il nome è la colonna più a destra
  } else if (nome) {
    colonne.push(nome);
  }

  // POSSIBILE BUG: se le colonne non ci sono (HTML cambiato), non succede nulla
  if (!colonne.length) {
    console.warn("scrittura.js: nessuna colonna trovata, il testo resta fermo.");
    return;
  }

  /* ─────────────── 3. RITARDO DI OGNI LETTERA ─────────────── */
  let tempo = OPZIONI.attesaIniziale;
  colonne.forEach(function (colonna, n) {
    const eNome = colonna === nome;
    const ritmo = eNome ? OPZIONI.ritmoNome : OPZIONI.ritmo;
    const durata = eNome ? OPZIONI.durataNome : OPZIONI.durata;
    if (n > 0) tempo += OPZIONI.pausaColonna;

    // Ogni figlio è una lettera (o l'apostrofo disegnato). Lo spazio vuoto del nome è solo una pausa.
    Array.prototype.forEach.call(colonna.children, function (lettera) {
      if (lettera.classList.contains("firma-vuoto")) { tempo += ritmo * 2; return; }
      lettera.classList.add("lettera-inchiostro");
      lettera.style.setProperty("--ritardo", tempo.toFixed(2) + "s");
      lettera.style.setProperty("--durata", durata + "s");
      tempo += ritmo;
    });
  });

  /* ─────────────── 4. AVVIO ─────────────── */
  // Aspetta il font, così le lettere non cambiano forma mentre si scrivono.
  // POSSIBILE BUG: su browser senza document.fonts parte subito.
  const pronto = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  document.documentElement.classList.add("scrittura-attiva");   // da qui le lettere sono nascoste
  function scrivi() {
    pronto.then(function () {
      document.documentElement.classList.add("scrittura-via");  // e qui parte l'animazione
    });
  }
  // (2026-11-15) Se c'è l'intro, la scrittura aspetta che la nebbia si sia diramata verso l'albero
  // (evento "intro:fine" mandato da intro.js). Senza intro parte subito come prima.
  // POSSIBILE BUG: se intro.js non parte ma il pulsante #intro c'è, il titolo resta nascosto.
  if (document.getElementById("intro")) {
    document.addEventListener("intro:fine", scrivi, { once: true });
  } else {
    scrivi();
  }
})();
