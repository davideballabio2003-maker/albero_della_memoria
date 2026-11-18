/* ═══════════════════════════════════════════════════════════════
   RAMI MOSSI DAL VENTO — L'albero della memoria
   ───────────────────────────────────────────────────────────────
   COSA FA
   Ridisegna l'albero su un canvas tagliandolo in strisce orizzontali sottili.
   Ogni striscia viene spostata un poco di lato: le radici e il tronco restano fermi,
   più si sale verso le chiome più lo spostamento cresce. Il risultato è l'albero
   che si piega e ondeggia leggermente col vento.

   IL VENTO È LO STESSO DELLA NEBBIA: direzione e folate arrivano da nebbia.js
   (window.nebbia.forzaVento() e window.nebbia.opzioni.ventoDirezione).
   Se nebbia.js non c'è, usa i valori di riserva qui sotto.

   COME SI USA
   Parte da sola. Dalla console del browser:
     albero.imposta({ ampiezza: 12 })   → cambia al volo
     albero.ferma() / albero.avvia()    → pausa / riprende

   L'immagine <img id="albero"> resta nella pagina (testo alternativo e sagoma per la nebbia):
   viene solo resa invisibile quando il canvas è pronto.
   Se lo script non parte, si vede l'immagine ferma come prima.

   LIMITE: le strisce si spostano solo in orizzontale, quindi le chiome si piegano
   di lato ma non salgono o scendono.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const PREDEFINITE = {
    albero: "#albero",          // l'immagine dell'albero
    tela: "#alberoTela",        // il canvas su cui viene ridisegnato
    larghezzaDesign: 824,       // larghezza dell'albero in Figma (per le misure in px del design)

    /* MOVIMENTO */
    ampiezza: 2,        // spostamento massimo in cima, in px del design (più alto = rami più mossi)
                        // (2026-11-14) abbassata da 7 a 2: movimento quasi impercettibile, chiesto da Davide
    fermoDa: 0.62,      // da dove in giù l'albero è fermo (0 = cima, 1 = fondo). 0.62 ≈ dove finiscono le chiome
    curva: 1.6,         // come cresce lo spostamento salendo (1 = in modo uniforme, 2 = quasi solo in cima)
    piega: 0.6,         // quanto si piega nella direzione del vento (parte dell'ampiezza)
    oscilla: 0.5,       // quanto ondeggia avanti e indietro (parte dell'ampiezza)
    velocita: 0.4,      // oscillazioni al secondo
    sfasamento: 2.4,    // ritardo tra cima e parte bassa: l'onda "scende" lungo l'albero
    morbidezza: 1.5,    // quanto in fretta l'albero segue le folate (più basso = più lento e pesante)

    /* VENTO DI RISERVA (usato solo se nebbia.js non c'è o seguiNebbia è false) */
    seguiNebbia: true,
    ventoDirezione: -1,           // 1 = verso destra, -1 = verso sinistra
    ventoRaffiche: 0.6,
    ventoRafficheVelocita: 0.3,

    /* QUALITÀ E PRESTAZIONI */
    striscia: 2,        // altezza di ogni striscia in px (più basso = più liscio ma più pesante)
    maxDpr: 2,          // risoluzione massima su schermi retina
    rispettaRiduciMovimento: true   // se il sistema chiede meno animazioni: albero fermo
  };

  /* ─────────────── 2. FUNZIONE PRINCIPALE ─────────────── */
  function creaAlbero(opzioniUtente) {
    const o = Object.assign({}, PREDEFINITE, opzioniUtente || {});
    const img = document.querySelector(o.albero);
    const tela = document.querySelector(o.tela);

    // POSSIBILE BUG: se manca l'immagine o il canvas, resta l'immagine ferma
    if (!img || !tela) {
      console.warn("albero.js: manca l'immagine o il canvas, i rami restano fermi.");
      return null;
    }
    const ctx = tela.getContext("2d");

    let l = 0, a = 0, dpr = 1;      // misura del canvas in px CSS e densità dello schermo
    const fonte = document.createElement("canvas");   // l'albero alla misura del canvas (vedi misura)
    let idAnimazione = 0;
    let ultimoTempo = 0;
    let tempo = 0;
    let forzaLiscia = 1;            // forza del vento ammorbidita (l'albero è più "pesante" della nebbia)
    let distrutto = false;

    const riduci = o.rispettaRiduciMovimento &&
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── 2a. Misura: il canvas prende la stessa misura dell'immagine ── */
    function misura() {
      const r = img.getBoundingClientRect();
      l = r.width;
      a = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
      tela.width = Math.max(1, Math.round(l * dpr));
      tela.height = Math.max(1, Math.round(a * dpr));

      // Copia dell'albero già alla misura del canvas: così le strisce si copiano pixel per pixel,
      // senza ridimensionare. Evita le righine tra una striscia e l'altra.
      fonte.width = tela.width;
      fonte.height = tela.height;
      const fctx = fonte.getContext("2d");
      fctx.clearRect(0, 0, fonte.width, fonte.height);
      fctx.drawImage(img, 0, 0, fonte.width, fonte.height);
    }

    /* ── 2b. Vento: forza (1 = medio) e direzione, presi dalla nebbia se c'è ── */
    function vento() {
      const n = window.nebbia;
      if (o.seguiNebbia && n && typeof n.forzaVento === "function") {
        return { forza: n.forzaVento(), direzione: n.opzioni.ventoDirezione };
      }
      // Riserva: stessa formula a folate di nebbia.js
      const f = 0.6 * Math.sin(tempo * o.ventoRafficheVelocita * Math.PI * 2) +
                0.4 * Math.sin(tempo * o.ventoRafficheVelocita * 2.3 * Math.PI * 2 + 1.7);
      return { forza: Math.max(0, 1 + o.ventoRaffiche * f), direzione: o.ventoDirezione };
    }

    /* ── 2c. Disegna l'albero a strisce ──
       POSSIBILE BUG (peso): con striscia = 2 sono circa 200 drawImage a fotogramma.
       Se va a scatti alza "striscia" a 3 o 4. */
    function disegna() {
      ctx.clearRect(0, 0, tela.width, tela.height);
      if (!l || !a) return;

      const v = vento();
      const scala = l / o.larghezzaDesign;             // px CSS per px del design
      const W = tela.width, H = tela.height;           // misure in pixel veri del canvas
      const passo = Math.max(1, Math.round(o.striscia * dpr));   // altezza striscia in pixel veri (intera)
      const confine = Math.round(o.fermoDa * H);       // sotto questa riga niente si muove

      // Le righe sono numeri interi e le strisce non si sovrappongono:
      // ogni pixel dell'albero viene copiato una volta sola.
      for (let y = 0; y < confine; y += passo) {
        const h = Math.min(passo, confine - y);
        const yn = (y + h / 2) / H;                    // posizione della striscia (0 = cima, 1 = fondo)

        // Quanto si muove questa striscia: 1 in cima, 0 alla riga "fermoDa"
        const quanto = Math.pow((o.fermoDa - yn) / o.fermoDa, o.curva);

        // Piega nella direzione del vento + oscillazione che scende lungo l'albero
        const onda = Math.sin(tempo * o.velocita * Math.PI * 2 - yn * o.sfasamento);
        const dx = (v.direzione * o.piega * forzaLiscia + o.oscilla * onda * (0.6 + 0.4 * forzaLiscia))
                   * o.ampiezza * scala * quanto;

        // Striscia della copia → stessa riga del canvas, spostata di lato
        ctx.drawImage(fonte, 0, y, W, h, dx * dpr, y, W, h);
      }

      // Tronco e radici: un solo pezzo fermo
      if (confine < H) ctx.drawImage(fonte, 0, confine, W, H - confine, 0, confine, W, H - confine);
    }

    /* ── 2d. Ciclo di animazione ── */
    function fotogramma(adesso) {
      if (!idAnimazione) return;
      const dt = Math.min(0.033, (adesso - ultimoTempo) / 1000 || 0.016);
      ultimoTempo = adesso;
      tempo += dt;
      // L'albero segue le folate con un po' di ritardo (è più pesante della nebbia)
      forzaLiscia += (vento().forza - forzaLiscia) * Math.min(1, dt * o.morbidezza);
      disegna();
      idAnimazione = requestAnimationFrame(fotogramma);
    }

    function avvia() {
      if (idAnimazione || distrutto || riduci) return;
      ultimoTempo = performance.now();
      idAnimazione = requestAnimationFrame(fotogramma);
    }

    function ferma() {
      if (idAnimazione) cancelAnimationFrame(idAnimazione);
      idAnimazione = 0;
    }

    /* ── 2e. Eventi ── */
    let attesa = 0;
    function alRidimensiona() {
      clearTimeout(attesa);
      attesa = setTimeout(function () { if (!distrutto) { misura(); disegna(); } }, 150);
    }
    function allaVisibilita() { if (document.hidden) ferma(); else avvia(); }

    /* ── 2f. Avvio: aspetta che l'immagine sia caricata ── */
    function parti() {
      if (distrutto) return;
      misura();
      disegna();
      img.classList.add("scena-albero-nascosto");   // da qui si vede il canvas, non l'immagine
      window.addEventListener("resize", alRidimensiona);
      if (riduci) return;                            // albero fermo
      document.addEventListener("visibilitychange", allaVisibilita);
      avvia();
    }
    if (img.complete && img.naturalWidth) parti();
    else img.addEventListener("load", parti, { once: true });

    /* ── 2g. Comandi restituiti ── */
    return {
      opzioni: o,
      avvia: avvia,
      ferma: ferma,
      imposta: function (nuove) { Object.assign(o, nuove || {}); disegna(); },
      distruggi: function () {
        distrutto = true;
        ferma();
        clearTimeout(attesa);
        window.removeEventListener("resize", alRidimensiona);
        document.removeEventListener("visibilitychange", allaVisibilita);
        img.classList.remove("scena-albero-nascosto");   // torna l'immagine ferma
        ctx.clearRect(0, 0, tela.width, tela.height);
      }
    };
  }

  /* ─────────────── 3. AVVIO ─────────────── */
  window.creaAlbero = creaAlbero;
  window.creaAlbero.PREDEFINITE = PREDEFINITE;
  window.albero = creaAlbero();
})();
