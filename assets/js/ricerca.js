/* ═══════════════════════════════════════════════════════════════
   RICERCA "TU CHI SEI?" — L'albero della memoria  (2026-11-16)
   ───────────────────────────────────────────────────────────────
   COSA FA
   Al click sull'albero mostra il foglio "tu chi sei?" (<section id="ricerca"> in index.html).
   Conta solo il click su un punto DISEGNATO dell'albero: l'immagine è un rettangolo
   con molte parti trasparenti, e cliccare lì non apre niente.
   Esc chiude il foglio.

   (2026-11-16) "Invia" (o Invio in un campo), con Nome e Cognome scritti,
   fa avvicinare la scena all'albero e poi apre la pagina del ramo (famiglia.html).
   La ricerca dei parenti (parenti.js) NON è ancora collegata.

   COME SI USA DALLA CONSOLE
     ricerca.apri()   ricerca.chiudi()
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (personalizzabili) ─────────────── */
  const OPZIONI = {
    sogliaAlfa: 40,       // da 0 a 255: sotto questa opacità il pixel conta come "vuoto"
                          // (più alto = bisogna cliccare più dentro al disegno)
    larghezzaMappa: 412,  // risoluzione della mappa "qui c'è l'albero / qui no" (metà del design: basta e pesa poco)
    escChiude: true,      // Esc chiude il foglio

    // (2026-11-16) AVVICINAMENTO dopo "Invia": la scena si ingrandisce verso il punto
    // dell'albero cliccato (il ramo scelto), svanisce, e si passa alla pagina del ramo.
    paginaRamo: "famiglia.html",  // la pagina in cui si arriva
    zoomScala: 6,                 // quanto si avvicina (1 = niente, 6 = sei volte più grande)
    zoomDurata: 1.8               // secondi dell'avvicinamento (poi si cambia pagina)
  };

  // Punto dell'albero cliccato per aprire il foglio (px della finestra): l'avvicinamento va lì
  let puntoClick = null;

  /* ─────────────── 2. ELEMENTI DELLA PAGINA ─────────────── */
  const albero = document.getElementById("albero");     // l'immagine (invisibile ma cliccabile)
  const pannello = document.getElementById("ricerca");  // il foglio con velo
  const modulo = document.getElementById("ricercaModulo");
  const primoCampo = document.getElementById("ricercaNome");

  // POSSIBILE BUG: se manca un pezzo dell'HTML lo script si ferma e lo dice in console
  if (!albero || !pannello || !modulo) {
    console.warn("ricerca.js: manca l'albero o il foglio nell'HTML.");
    return;
  }

  /* ─────────────── 3. MAPPA DELL'ALBERO ───────────────
     Ridisegna l'albero piccolo su un canvas nascosto e ne legge l'opacità dei pixel.
     POSSIBILE BUG: aprendo index.html con doppio click (file://) il browser blocca la lettura
     dei pixel. In quel caso ogni click sul rettangolo dell'immagine apre il foglio.
     Con XAMPP (http://localhost/...) funziona. */
  let mappa = null;   // { alfa: Uint8Array, l, a }

  function costruisciMappa() {
    try {
      const l = OPZIONI.larghezzaMappa;
      const a = Math.round(l * albero.naturalHeight / albero.naturalWidth);
      const tela = document.createElement("canvas");
      tela.width = l;
      tela.height = a;
      const ctx = tela.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(albero, 0, 0, l, a);
      const rgba = ctx.getImageData(0, 0, l, a).data;
      const alfa = new Uint8Array(l * a);
      for (let i = 0; i < alfa.length; i++) alfa[i] = rgba[i * 4 + 3];   // tiene solo l'opacità
      mappa = { alfa: alfa, l: l, a: a };
    } catch (errore) {
      mappa = null;
      console.warn("ricerca.js: non riesco a leggere i pixel dell'albero, conta tutto il rettangolo.", errore);
    }
  }

  // Il click (x, y in px della finestra) cade su un punto disegnato?
  function suAlbero(x, y) {
    const r = albero.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
    if (!mappa) return true;   // mappa non disponibile: vale il rettangolo
    const mx = Math.min(mappa.l - 1, Math.floor((x - r.left) / r.width * mappa.l));
    const my = Math.min(mappa.a - 1, Math.floor((y - r.top) / r.height * mappa.a));
    return mappa.alfa[my * mappa.l + mx] >= OPZIONI.sogliaAlfa;
  }

  /* ─────────────── 4. APRI / CHIUDI ─────────────── */
  function apri() {
    if (!pannello.hidden) return;
    pannello.hidden = false;
    // Il cursore va subito nel campo Nome, così si può scrivere senza cliccare
    if (primoCampo) primoCampo.focus({ preventScroll: true });
  }

  function chiudi() {
    if (pannello.hidden) return;
    pannello.hidden = true;
  }

  /* ─────────────── 5. EVENTI ─────────────── */
  // Click sull'albero: le tele di nebbia e rami hanno pointer-events: none,
  // quindi il click arriva all'immagine anche se è invisibile.
  albero.addEventListener("click", function (e) {
    if (!suAlbero(e.clientX, e.clientY)) return;
    puntoClick = { x: e.clientX, y: e.clientY };   // ricorda il ramo scelto
    apri();
  });

  // Esc chiude
  document.addEventListener("keydown", function (e) {
    if (OPZIONI.escChiude && e.key === "Escape") chiudi();
    if (!pannello.hidden) intrappolaFocus(e, pannello);   // (2026-11-18) Tab resta dentro al foglio
  });

  /* (2026-11-18) TRAPPOLA DEL FOCUS (critica ipercritica, punto 12): con il dialogo aperto, Tab e Maiusc+Tab
     girano solo tra i suoi pulsanti e campi, senza finire sulla pagina coperta dietro.
     POSSIBILE BUG: conta solo pulsanti, campi e link visibili; un elemento reso cliccabile in altro modo viene saltato. */
  function intrappolaFocus(e, contenitore) {
    if (e.key !== "Tab") return;
    const elementi = Array.prototype.filter.call(
      contenitore.querySelectorAll("button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])"),
      function (el) { return el.getClientRects().length > 0; }   // solo quelli visibili
    );
    if (!elementi.length) return;
    const primo = elementi[0];
    const ultimo = elementi[elementi.length - 1];
    const attivo = document.activeElement;
    if (!contenitore.contains(attivo)) { e.preventDefault(); primo.focus(); }        // il focus era fuori: rientra
    else if (e.shiftKey && attivo === primo) { e.preventDefault(); ultimo.focus(); } // dal primo indietro → ultimo
    else if (!e.shiftKey && attivo === ultimo) { e.preventDefault(); primo.focus(); } // dall'ultimo avanti → primo
  }


  // (2026-11-18) SEGRETO DEL DIARIO: se nel Cognome c'è la parola segreta compare l'albero in bianco e nero
  // (link a diario.html); se la si cancella, sparisce. Maiuscole/minuscole e spazi ai lati non contano.
  // PERSONALIZZABILE: la parola segreta.
  const PAROLA_SEGRETA = "memoria";
  const campoSegreto = document.getElementById("ricercaCognome");
  const segreto = document.getElementById("ricercaSegreto");
  if (campoSegreto && segreto) {
    campoSegreto.addEventListener("input", function () {
      segreto.hidden = campoSegreto.value.trim().toLowerCase() !== PAROLA_SEGRETA;
    });
  }

  // (2026-11-17) La X del foglio chiude (come Esc). Se manca nell'HTML non succede nulla.
  const bottoneChiudi = document.getElementById("ricercaChiudi");
  if (bottoneChiudi) bottoneChiudi.addEventListener("click", chiudi);

  // (2026-11-16) Pulsante "Invia" (o Invio in un campo): apre la pagina della famiglia.
  // La ricerca vera dei parenti (parenti.cerca) NON parte ancora: qui si passa solo il cognome per il titolo.
  modulo.addEventListener("submit", function (e) {
    e.preventDefault();   // evita che la pagina si ricarichi

    const campoNome = document.getElementById("ricercaNome");
    const campoCognome = document.getElementById("ricercaCognome");
    const nome = campoNome ? campoNome.value.trim() : "";
    const cognome = campoCognome ? campoCognome.value.trim() : "";

    // Se manca qualcosa non si va avanti: il cursore torna nel primo campo vuoto.
    // PERSONALIZZABILE: qui si può aggiungere un messaggio visibile (ora non c'è).
    if (!nome) { if (campoNome) campoNome.focus(); return; }
    if (!cognome) { if (campoCognome) campoCognome.focus(); return; }

    vaiAlRamo(nome, cognome);
  });

  /* ─────────────── 5b. AVVICINAMENTO E CAMBIO PAGINA (2026-11-16) ───────────────
     1) il foglio svanisce; 2) tutta la scena si ingrandisce verso il punto cliccato e svanisce
     nel bianco; 3) finita l'animazione si apre la pagina del ramo.
     Nome e cognome viaggiano nell'indirizzo (famiglia.html?nome=...&cognome=...):
     il cognome per il titolo "Famiglia ...", nome e cognome per la tua persona (anello 1).
     NOTA PRIVACY: l'indirizzo con nome e cognome resta nella cronologia del browser. */
  let inViaggio = false;   // evita che un doppio click faccia partire due avvicinamenti

  function vaiAlRamo(nome, cognome) {
    if (inViaggio) return;
    inViaggio = true;
    const indirizzo = OPZIONI.paginaRamo + "?nome=" + encodeURIComponent(nome) +
                      "&cognome=" + encodeURIComponent(cognome);

    // Chi ha chiesto "meno movimento" nelle impostazioni del sistema cambia pagina subito
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.href = indirizzo;
      return;
    }

    const scena = document.getElementById("scena");
    // POSSIBILE BUG: senza .scena nell'HTML non c'è niente da ingrandire: si cambia pagina subito
    if (!scena) { window.location.href = indirizzo; return; }

    // Centro dell'avvicinamento: il punto cliccato; se il foglio è stato aperto dalla console
    // (nessun click) si usa il centro dell'albero
    const rs = scena.getBoundingClientRect();
    let p = puntoClick;
    if (!p) {
      const ra = albero.getBoundingClientRect();
      p = { x: ra.left + ra.width / 2, y: ra.top + ra.height / 2 };
    }
    scena.style.transformOrigin = (p.x - rs.left) + "px " + (p.y - rs.top) + "px";
    scena.style.setProperty("--zoom-scala", OPZIONI.zoomScala);
    scena.style.setProperty("--zoom-durata", OPZIONI.zoomDurata + "s");

    pannello.classList.add("ricerca-esce");   // il foglio svanisce (CSS "14. AVVICINAMENTO")
    scena.classList.add("scena-avvicina");    // la scena si avvicina all'albero

    setTimeout(function () { window.location.href = indirizzo; }, OPZIONI.zoomDurata * 1000);
  }

  // Tornando indietro col browser la pagina può ricomparire così com'era (ingrandita e invisibile):
  // in quel caso si rimette tutto a posto e il foglio si chiude.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    const scena = document.getElementById("scena");
    if (scena) scena.classList.remove("scena-avvicina");
    pannello.classList.remove("ricerca-esce");
    chiudi();
    inViaggio = false;
  });

  // La mappa si costruisce quando l'immagine dell'albero è caricata
  if (albero.complete && albero.naturalWidth) costruisciMappa();
  else albero.addEventListener("load", costruisciMappa, { once: true });

  /* ─────────────── 6. COMANDI PER LA CONSOLE ─────────────── */
  // (2026-11-16) suAlbero è usata anche da cursore.js: il cursore diventa bianco sopra l'albero
  window.ricerca = { apri: apri, chiudi: chiudi, opzioni: OPZIONI, suAlbero: suAlbero };
})();
