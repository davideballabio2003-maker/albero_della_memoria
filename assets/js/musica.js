/* ═══════════════════════════════════════════════════════════════
   MUSICA DI SOTTOFONDO — L'albero della memoria
   ───────────────────────────────────────────────────────────────
   COSA FA
   Suona assets/audio/musica.mp3 in loop, con una dissolvenza in entrata.

   ATTENZIONE, REGOLA DEI BROWSER (non aggirabile):
   Chrome, Safari e Firefox NON lasciano partire l'audio da solo all'apertura della pagina:
   serve prima un gesto del visitatore (click, tasto, tocco). Muovere il mouse NON basta.
   (2026-11-14) Quindi la musica parte al primo click in qualsiasi punto della pagina.
   Quando ci sarà l'intro del progetto, la partenza andrà spostata sul click dell'intro.

   COME SI USA dalla console del browser:
     musica.volume(0.3)   → cambia il volume (0-1)
     musica.ferma()       → pausa con dissolvenza
     musica.avvia()       → riprende
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const OPZIONI = {
    attiva: true,                      // INTERRUTTORE: true = musica accesa (2026-11-18, riaccesa su richiesta di Davide).
                                       // false = disattivata (era spenta dal 2026-11-16 mentre Davide lavorava).
    file: "assets/audio/musica.mp3",   // il brano
    volume: 0.5,                       // volume finale (0 = muto, 1 = massimo)
    dissolvenza: 4,                    // secondi per arrivare al volume finale (e per spegnersi)
    loop: true                         // true = ricomincia da capo alla fine
  };

  /* ─────────────── 2. PREPARAZIONE ─────────────── */
  const audio = new Audio(OPZIONI.file);
  audio.loop = OPZIONI.loop;
  audio.preload = "auto";
  audio.volume = 0;

  let volumeFinale = OPZIONI.volume;
  let idDissolvenza = 0;
  let partita = false;

  /* ── 2a. Porta il volume da quello attuale a "verso" in "secondi" ── */
  function dissolvi(verso, secondi, allaFine) {
    cancelAnimationFrame(idDissolvenza);
    const da = audio.volume;
    const inizio = performance.now();
    function passo(adesso) {
      // (2026-11-18) BUG CORRETTO: il tempo del primo fotogramma ("adesso") può essere di poco PRIMA di "inizio",
      // quindi t veniva negativo, il volume -0.0007, il browser dava errore e la dissolvenza si fermava:
      // la musica suonava ma restava a volume 0 (Davide: "non sento la musica"). Ora t e il volume restano tra 0 e 1.
      const t = Math.max(0, Math.min(1, (adesso - inizio) / 1000 / Math.max(0.01, secondi)));
      audio.volume = Math.max(0, Math.min(1, da + (verso - da) * t));
      if (t < 1) idDissolvenza = requestAnimationFrame(passo);
      else if (allaFine) allaFine();
    }
    idDissolvenza = requestAnimationFrame(passo);
  }

  /* ── 2b. Prova a suonare: se il browser lo permette parte con la dissolvenza ── */
  // (2026-11-18) AVVIO UNICO: il click dell'intro chiamava avvia() due volte quasi insieme
  // ("intro:entra" + "click"): due play() e due dissolvenze sovrapposte, che in alcuni browser
  // possono interrompere il suono (Davide: "parte per un secondo e si blocca"). Ora un avvio alla volta.
  let inAvvio = false;
  function avvia() {
    if (inAvvio || (partita && !audio.paused)) return;   // sta già partendo o sta già suonando
    inAvvio = true;
    const tentativo = audio.play();
    // POSSIBILE BUG: su browser molto vecchi play() non restituisce una Promise
    if (tentativo && tentativo.then) {
      tentativo.then(function () {
        inAvvio = false;
        partita = true;
        togliAttesa();
        dissolvi(volumeFinale, OPZIONI.dissolvenza);
      }).catch(function () {
        inAvvio = false;
        // Bloccato dal browser: si riprova al primo gesto del visitatore (vedi sotto)
      });
    } else {
      inAvvio = false;
    }
  }

  function ferma() {
    dissolvi(0, OPZIONI.dissolvenza, function () { audio.pause(); });
  }

  /* ── 2c. Primo click del visitatore: fa partire la musica ──
     (2026-11-14) Solo "click", scelta di Davide (prima anche tasti e tocco).
     Il click funziona anche col dito sugli schermi touch.
     (2026-11-15) L'intro c'è: il suo click è il primo click della pagina, quindi la musica parte lì. */
  const GESTI = ["click"];
  // (2026-11-16) Con attiva: false il primo gesto non fa partire niente.
  // Dalla console musica.avvia() funziona lo stesso, se serve sentirla una volta.
  function alPrimoGesto() { if (OPZIONI.attiva && !partita) avvia(); }
  function togliAttesa() {
    GESTI.forEach(function (g) { window.removeEventListener(g, alPrimoGesto); });
  }
  GESTI.forEach(function (g) { window.addEventListener(g, alPrimoGesto, { passive: true }); });
  // (2026-11-15) L'intro si apre con qualsiasi pulsante o tasto e manda "intro:entra" nello stesso gesto.
  // (2026-11-18) SOLO CLICK (richiesta di Davide, "per ora"): se si è entrati con un tasto la musica non parte;
  // partirà al primo click. PERSONALIZZABILE: togli il controllo su "daTasto" per farla partire anche coi tasti.
  document.addEventListener("intro:entra", function (e) {
    if (e.detail && e.detail.daTasto) return;
    alPrimoGesto();
  });

  // Scheda nascosta: la musica si abbassa a zero e riprende quando si torna
  document.addEventListener("visibilitychange", function () {
    if (!partita) return;
    if (document.hidden) ferma();
    else { audio.play().catch(function () {}); dissolvi(volumeFinale, OPZIONI.dissolvenza); }
  });

  // POSSIBILE BUG: se il file manca o non si legge, la pagina resta muta (avviso in console)
  audio.addEventListener("error", function () {
    console.warn("musica.js: impossibile caricare " + OPZIONI.file);
  });

  /* ─────────────── 3. AVVIO ─────────────── */
  // (2026-11-14) Niente tentativo all'apertura: la musica parte solo al click (vedi 2c).

  window.musica = {
    audio: audio,
    avvia: avvia,
    ferma: ferma,
    volume: function (v) { volumeFinale = Math.max(0, Math.min(1, v)); if (partita) dissolvi(volumeFinale, 0.5); }
  };
})();
