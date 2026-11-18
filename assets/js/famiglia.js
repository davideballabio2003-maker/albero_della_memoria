/* ═══════════════════════════════════════════════════════════════
   PAGINA DEL RAMO: FAMIGLIA — L'albero della memoria  (2026-11-16)
   ───────────────────────────────────────────────────────────────
   COSA FA (in famiglia.html, Figma "MacBook Air - 3", nodo 72:66)
   - Legge nome e cognome dall'indirizzo (famiglia.html?nome=...&cognome=...),
     che arrivano da "Invia" nel foglio "tu chi sei?" di index.html.
   - Scrive il titolo verticale "Famiglia <cognome>".
   - Crea i 31 anelli sul tronco (lista ANELLI): 1 = tu, poi 2 genitori,
     4 nonni, 8 bisnonni, 16 trisnonni.
   - SBLOCCO PROGRESSIVO (scelta di Davide): all'inizio si clicca solo l'anello 1.
     Aperta una persona, si accendono i suoi due genitori, e così via verso il basso.
   - Click su un anello acceso → si apre la persona (Figma 126:2196) con l'animazione
     che si espande dalle frecce bianche. La X o Esc la richiudono al contrario.
   - All'apertura della pagina fa l'animazione di arrivo (dopo l'avvicinamento nella scena).

   I dati delle persone (nome, testo, foto) sono in assets/js/persone.js.
   PRIVACY: nome e cognome restano solo nell'indirizzo della pagina, non vengono salvati.
   Anche gli anelli accesi non vengono salvati: ricaricando la pagina si riparte da te.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (personalizzabili) ─────────────── */
  const OPZIONI = {
    parolaTitolo: "Famiglia",   // prima parola del titolo verticale
    // (2026-11-18) Cognome con la MAIUSCOLA (richiesta di Davide): "Famiglia Ballabio" anche se è stato scritto "ballabio".
    // PERSONALIZZABILE: true = prima lettera maiuscola, il resto minuscolo; false = il cognome così come è stato scritto.
    // (prima era cognomeMinuscolo: tutto minuscolo come in Figma)
    cognomeMaiuscolo: true,
    escChiude: true,            // Esc chiude la persona aperta
    // (2026-11-17) Lettere con la "coda" in basso: la lettera che le segue nel titolo verticale
    // riceve la classe .famiglia-titolo-dopo-coda (riga alta 28 invece di 20, come la "l" in Figma),
    // così la coda non tocca la lettera sotto. PERSONALIZZABILE: es. "gjpqy" per tutte le lettere con coda.
    lettereConCoda: "g",
    // (2026-11-18) NOME DELLA PERSONA: righe massime per colonna (lettere + righe vuote tra le parole).
    // Oltre, il nome va a capo in una nuova colonna (a sinistra), spezzando tra le parole.
    // 16 righe da 42 px partendo da 111 → finisce a 783, dentro la pagina (832).
    // PERSONALIZZABILE: più basso = colonne più corte (e più colonne).
    nomeRigheMax: 16
  };

  /* ─────────────── 2. ANELLI (numeri di Figma, in px del design) ───────────────
     n = numero della persona (come in persone.js): 1 tu; il papà di n è 2n, la mamma 2n + 1.
     x, y = angolo in alto a sinistra; d = diametro.
     Le coppie papà/mamma sono gli anelli vicini a due a due nel design (a sinistra il papà).
     (2026-11-18) Quale coppia sia di quale figlio NON è scritto in Figma: prima l'avevo decisa dall'alto in basso,
     ora è l'abbinamento con MENO INCROCI tra le frecce (calcolato provando tutte le combinazioni, generazione
     per generazione): nonni → bisnonni da 9 a 3 incroci, bisnonni → trisnonni da 33 a 2.
     Backup della lista di prima: famiglia.backup_2026-11-18_prima_frecce.js
     PERSONALIZZABILE: per scambiare due persone, scambia i loro x/y/d (non i numeri n). */
  const ANELLI = [
    // Generazione 1: tu (in cima al tronco)
    { n: 1,  x: 925,    y: 149,    d: 20 },
    // Generazione 2: genitori (i due anelli più piccoli, subito dietro)
    { n: 2,  x: 843,    y: 189,    d: 17 },
    { n: 3,  x: 871,    y: 211,    d: 17 },
    // Generazione 3: nonni
    { n: 4,  x: 753,    y: 308,    d: 20 },
    { n: 5,  x: 791,    y: 318,    d: 20 },
    { n: 6,  x: 758,    y: 356,    d: 20 },
    { n: 7,  x: 795,    y: 370,    d: 20 },
    // Generazione 4: bisnonni (8-9 genitori del 4, 10-11 del 5, 12-13 del 6, 14-15 del 7)
    { n: 8,  x: 681,    y: 447,    d: 20 },
    { n: 9,  x: 710,    y: 464,    d: 20 },
    { n: 10, x: 697,    y: 495,    d: 20 },
    { n: 11, x: 735,    y: 501,    d: 20 },
    { n: 12, x: 707,    y: 408,    d: 20 },
    { n: 13, x: 743,    y: 425,    d: 20 },
    { n: 14, x: 738,    y: 457,    d: 20 },
    { n: 15, x: 771,    y: 461,    d: 20 },
    // Generazione 5: trisnonni (in basso; 16-17 genitori dell'8, 18-19 del 9, … 30-31 del 15)
    { n: 16, x: 448,    y: 590,    d: 20 },
    { n: 17, x: 469,    y: 600,    d: 20 },
    { n: 18, x: 514,    y: 601,    d: 20 },
    { n: 19, x: 534,    y: 611,    d: 20 },
    { n: 20, x: 567,    y: 608,    d: 20 },
    { n: 21, x: 586,    y: 613,    d: 20 },
    { n: 22, x: 619.21, y: 620.14, d: 21.36 },
    { n: 23, x: 642.43, y: 622.5,  d: 21.36 },
    { n: 24, x: 491,    y: 554,    d: 20 },
    { n: 25, x: 512,    y: 564,    d: 20 },
    { n: 26, x: 418,    y: 627,    d: 20 },
    { n: 27, x: 438,    y: 637,    d: 20 },
    { n: 28, x: 469,    y: 656,    d: 25.134 },
    { n: 29, x: 489.69, y: 666.8,  d: 25.134 },
    { n: 30, x: 544,    y: 654,    d: 20 },
    { n: 31, x: 563,    y: 659,    d: 20 }
  ];
  const ULTIMO = 31;   // numero dell'ultima persona (trisnonni): i loro genitori non ci sono

  // Immagini degli anelli (Figma "Ring icon": Default = acceso, Disabled = spento)
  const IMG_ACCESO = "assets/img/famiglia_anello_attivo.svg";
  const IMG_SPENTO = "assets/img/famiglia_anello_spento.svg";

  // Nomi dei ruoli, usati quando in persone.js il nome è vuoto: [maschile, femminile] per generazione
  const RUOLI = [null, ["Papà", "Mamma"], ["Nonno", "Nonna"], ["Bisnonno", "Bisnonna"], ["Trisnonno", "Trisnonna"]];

  /* ─────────────── 3. ELEMENTI DELLA PAGINA ─────────────── */
  const pagina = document.getElementById("famiglia");
  const titolo = document.getElementById("famigliaTitolo");
  const stratoAnelli = document.getElementById("famigliaAnelli");
  // (2026-11-17) Strato dei trisnonni, sotto alla nebbia davanti. Se manca, i trisnonni vanno con gli altri.
  const stratoNebbia = document.getElementById("famigliaAnelliNebbia") || stratoAnelli;
  const PRIMO_NELLA_NEBBIA = 16;   // PERSONALIZZABILE: da questo numero in su gli anelli stanno nella nebbia (16 = trisnonni, 8 = anche i bisnonni)
  const persona = document.getElementById("persona");
  const personaTelaio = document.getElementById("personaTelaio");
  const personaNome = document.getElementById("personaNome");
  const personaTesto = document.getElementById("personaTesto");
  const personaFoto = document.getElementById("personaFoto");
  const personaSenzaFoto = document.getElementById("personaSenzaFoto");
  const personaChiudi = document.getElementById("personaChiudi");

  // POSSIBILE BUG: se manca un pezzo dell'HTML lo script si ferma e lo dice in console.
  // Il ramo resterebbe invisibile (classe .js): per questo la tolgo prima di uscire.
  if (!pagina || !titolo || !stratoAnelli || !persona || !personaTelaio) {
    console.warn("famiglia.js: manca un pezzo di famiglia.html (#famiglia, #famigliaAnelli o #persona).");
    document.documentElement.classList.remove("js");
    return;
  }

  // Dati dall'indirizzo e da persone.js
  const parametri = new URLSearchParams(window.location.search);
  const nomeInserito = (parametri.get("nome") || "").trim();
  const cognome = (parametri.get("cognome") || "").trim();
  // POSSIBILE BUG: se persone.js manca, tutte le persone mostrano solo il ruolo
  if (!window.PERSONE) console.warn("famiglia.js: persone.js non è caricato, mostro solo i ruoli.");
  // (2026-11-18) Dati finali di ogni persona = versione generica (persone.js) + dati veri locali
  // (persone_locale.js, solo sul Mac di Davide, non su GitHub). Un campo locale vuoto non cancella quello generico.
  const DATI = {};
  (function unisciDati() {
    const generici = window.PERSONE || {};
    const locali = window.PERSONE_LOCALI || {};
    for (let n = 1; n <= 31; n++) {
      const unito = Object.assign({}, generici[n] || {});
      const loc = locali[n] || {};
      ["nome", "testo", "foto"].forEach(function (campo) {
        if (loc[campo] && String(loc[campo]).trim()) unito[campo] = loc[campo];
      });
      DATI[n] = unito;
    }
  })();

  /* ─────────────── 4. CHI È LA PERSONA n ─────────────── */
  // Generazione: 1 → 0 (tu), 2-3 → 1, 4-7 → 2, 8-15 → 3, 16-31 → 4
  function generazione(n) { return Math.floor(Math.log2(n)); }

  function ruolo(n) {
    if (n === 1) return "Tu";
    return RUOLI[generazione(n)][n % 2 === 0 ? 0 : 1];   // pari = papà, dispari = mamma
  }

  // Il nome da mostrare: quello di persone.js; se vuoto, per te quello scritto in "tu chi sei?", per gli altri il ruolo
  function nomeDi(n) {
    const scritto = (DATI[n] && DATI[n].nome ? String(DATI[n].nome) : "").trim();
    if (scritto) return scritto;
    if (n === 1) {
      const tuo = (nomeInserito + " " + cognome).trim();
      if (tuo) return tuo;
    }
    return ruolo(n);
  }

  /* ─────────────── 5. ANELLI E SBLOCCO PROGRESSIVO ─────────────── */
  const accesi = new Set([1]);   // all'inizio solo tu
  const bottoni = {};            // n → <button>

  ANELLI.forEach(function (anello) {
    const bottone = document.createElement("button");
    bottone.type = "button";
    bottone.className = "famiglia-anello";
    bottone.dataset.n = anello.n;
    // Posizione e misura in em (dentro il telaio 1em = 1px del design)
    bottone.style.left = anello.x + "em";
    bottone.style.top = anello.y + "em";
    bottone.style.width = anello.d + "em";
    bottone.style.height = anello.d + "em";
    bottone.appendChild(document.createElement("img"));
    // (2026-11-17) I trisnonni nello strato sotto alla nebbia, tutti gli altri sopra
    (anello.n >= PRIMO_NELLA_NEBBIA ? stratoNebbia : stratoAnelli).appendChild(bottone);
    bottoni[anello.n] = bottone;
  });

  // Aggiorna l'aspetto di ogni anello: acceso (cliccabile) o spento
  function aggiornaAnelli() {
    ANELLI.forEach(function (anello) {
      const b = bottoni[anello.n];
      const acceso = accesi.has(anello.n);
      b.disabled = !acceso;
      b.classList.toggle("famiglia-anello-attivo", acceso);
      b.firstChild.src = acceso ? IMG_ACCESO : IMG_SPENTO;
      b.firstChild.alt = "";
      if (acceso) {
        b.setAttribute("aria-label", "Apri: " + nomeDi(anello.n));
        b.removeAttribute("aria-hidden");
      } else {
        b.removeAttribute("aria-label");
        b.setAttribute("aria-hidden", "true");   // gli anelli spenti non si leggono ad alta voce
      }
    });
  }

  // Aperta la persona n, si accendono i suoi genitori (2n e 2n + 1), se esistono
  // (2026-11-18) e si aggiornano le frecce (quelle dei genitori diventano visibili, grigie)
  function sbloccaGenitori(n) {
    [2 * n, 2 * n + 1].forEach(function (g) { if (g <= ULTIMO) accesi.add(g); });
    aggiornaAnelli();
    if (typeof aggiornaFrecce === "function") aggiornaFrecce();
  }

  /* ─────────────── 5b. FRECCE VERSO I GENITORI (2026-11-18, regola di Davide) ───────────────
     Ogni persona che ha dei genitori (1-15) ha due catene di frecce: da lei verso il papà (2n) e la mamma (2n+1).
     - persona spenta → le sue catene non si vedono;
     - persona accesa ma non ancora aperta → catene GRIGIE (come in Figma, "poco colorate");
     - click sulla persona → freccia dopo freccia diventano BIANCHE, dalla persona verso i genitori;
       arrivate in fondo si accendono i genitori e si apre la persona.
     Stile copiato dalle catene di Figma (frame "ramo", 130:2384): frecce a "V" grigie #5B5B5B, una ogni 7 px,
     con la punta rivolta verso i genitori.
     SPAZI: ogni catena parte e arriva al BORDO degli anelli e, se dritta passerebbe sopra un altro anello o un'altra
     catena, si curva un poco (prova le deviazioni in FRECCE.deviazioni e sceglie quella che si sovrappone meno). */
  const FRECCE = {
    colore: "#5B5B5B",        // PERSONALIZZABILE: colore delle frecce spente ("poco colorate")
    coloreAttivo: "#ffffff",  // colore quando si attivano
    passo: 7,                 // distanza tra una freccia e l'altra (px del design)
    braccio: 3.6,             // lunghezza di ogni braccio della "V"
    apertura: 0.85,           // quanto è aperta la "V" (più alto = più larga)
    spessore: 1.1,            // spessore del tratto
    stacco: 4,                // spazio tra il bordo dell'anello e la prima/ultima freccia
    margineAnelli: 5,         // distanza minima da tenere dagli altri anelli
    margineCatene: 5,         // distanza minima da tenere dalle frecce delle altre catene
    deviazioni: [0, 6, -6, 12, -12, 18, -18, 26, -26, 34, -34],  // curvature provate (px), dalla più dritta
    durata: 1.2,              // secondi che servono alle frecce per diventare bianche fino ai genitori
    coloreTransizione: 0.3    // secondi con cui ogni singola freccia passa da grigia a bianca
  };
  const stratoFrecce = document.getElementById("famigliaFrecce");
  const stratoFrecceNebbia = document.getElementById("famigliaFrecceNebbia") || stratoFrecce;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const riduci = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const aperti = new Set();   // persone già aperte almeno una volta (le loro frecce restano bianche)
  const catenaDi = {};        // n → [<g> delle sue due catene]

  // Centro e raggio di un anello, in px del design
  const POS = {};
  ANELLI.forEach(function (a) { POS[a.n] = { x: a.x + a.d / 2, y: a.y + a.d / 2, r: a.d / 2 }; });

  // Punto su una curva di Bézier quadratica (A → B con punto di controllo C), t da 0 a 1
  function bezier(A, C, B, t) {
    const u = 1 - t;
    return { x: u * u * A.x + 2 * u * t * C.x + t * t * B.x, y: u * u * A.y + 2 * u * t * C.y + t * t * B.y };
  }

  // Le posizioni delle frecce lungo la curva, una ogni FRECCE.passo, con la direzione di marcia
  function frecceSulla(A, C, B) {
    const CAMPIONI = 80, punti = [], lunghe = [0];
    for (let i = 0; i <= CAMPIONI; i++) punti.push(bezier(A, C, B, i / CAMPIONI));
    for (let i = 1; i <= CAMPIONI; i++) {
      lunghe.push(lunghe[i - 1] + Math.hypot(punti[i].x - punti[i - 1].x, punti[i].y - punti[i - 1].y));
    }
    const totale = lunghe[CAMPIONI], uscita = [];
    const quante = Math.max(1, Math.floor(totale / FRECCE.passo));
    const inizio = (totale - (quante - 1) * FRECCE.passo) / 2;   // le frecce centrate nel tratto libero
    let j = 1;
    for (let k = 0; k < quante; k++) {
      const s = inizio + k * FRECCE.passo;
      while (j < CAMPIONI && lunghe[j] < s) j++;
      const f = (s - lunghe[j - 1]) / ((lunghe[j] - lunghe[j - 1]) || 1);
      const x = punti[j - 1].x + (punti[j].x - punti[j - 1].x) * f;
      const y = punti[j - 1].y + (punti[j].y - punti[j - 1].y) * f;
      const dx = punti[j].x - punti[j - 1].x, dy = punti[j].y - punti[j - 1].y, l = Math.hypot(dx, dy) || 1;
      uscita.push({ x: x, y: y, dx: dx / l, dy: dy / l });
    }
    return uscita;
  }

  // Quanto una catena si sovrappone ad anelli e ad altre catene (0 = per niente)
  const giaMesse = [];   // tutte le frecce già disegnate
  function sovrapposizione(frecce, da, a, deviazione) {
    let p = Math.abs(deviazione) * 0.01;   // a parità, preferisce la più dritta
    frecce.forEach(function (f) {
      ANELLI.forEach(function (an) {
        if (an.n === da || an.n === a) return;
        const c = POS[an.n], d = Math.hypot(f.x - c.x, f.y - c.y), min = c.r + FRECCE.margineAnelli;
        if (d < min) p += min - d;
      });
      giaMesse.forEach(function (g) {
        const d = Math.hypot(f.x - g.x, f.y - g.y);
        if (d < FRECCE.margineCatene) p += (FRECCE.margineCatene - d) * 0.5;
      });
    });
    return p;
  }

  // Disegna la catena dalla persona "da" al genitore "a"
  function disegnaCatena(da, a) {
    const P = POS[da], G = POS[a];
    const dx = G.x - P.x, dy = G.y - P.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const A = { x: P.x + ux * (P.r + FRECCE.stacco), y: P.y + uy * (P.r + FRECCE.stacco) };   // bordo della persona
    const B = { x: G.x - ux * (G.r + FRECCE.stacco), y: G.y - uy * (G.r + FRECCE.stacco) };   // bordo del genitore
    const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };

    // Prova le curvature e tiene quella che si sovrappone meno
    let migliore = null;
    FRECCE.deviazioni.forEach(function (k) {
      const C = { x: M.x - uy * k, y: M.y + ux * k };   // spostato di lato (perpendicolare)
      const frecce = frecceSulla(A, C, B);
      const voto = sovrapposizione(frecce, da, a, k);
      if (!migliore || voto < migliore.voto) migliore = { voto: voto, frecce: frecce };
    });

    // Una "V" per ogni freccia, con la punta verso il genitore
    const gruppo = document.createElementNS(SVG_NS, "g");
    gruppo.setAttribute("class", "famiglia-freccia");
    const n = migliore.frecce.length;
    migliore.frecce.forEach(function (f, i) {
      const b = FRECCE.braccio, ap = FRECCE.apertura;
      const x1 = f.x - f.dx * b - f.dy * b * ap, y1 = f.y - f.dy * b + f.dx * b * ap;
      const x2 = f.x - f.dx * b + f.dy * b * ap, y2 = f.y - f.dy * b - f.dx * b * ap;
      const v = document.createElementNS(SVG_NS, "path");
      v.setAttribute("d", "M" + x1.toFixed(2) + " " + y1.toFixed(2) + "L" + f.x.toFixed(2) + " " + f.y.toFixed(2) +
                          "L" + x2.toFixed(2) + " " + y2.toFixed(2));
      // Ritardo di ogni freccia: le prime (vicino alla persona) si accendono prima → effetto di corsa verso i genitori
      v.style.setProperty("--ritardo", ((n > 1 ? i / (n - 1) : 0) * (FRECCE.durata - FRECCE.coloreTransizione)).toFixed(3) + "s");
      gruppo.appendChild(v);
      giaMesse.push(f);
    });
    // Le catene verso i trisnonni (16-31) stanno sotto la nebbia, le altre sopra
    (a >= PRIMO_NELLA_NEBBIA ? stratoFrecceNebbia : stratoFrecce).appendChild(gruppo);
    return gruppo;
  }

  // Colori e misure delle frecce passati al CSS (sezione 13, FRECCE)
  [stratoFrecce, stratoFrecceNebbia].forEach(function (s) {
    if (!s) return;
    s.style.setProperty("--freccia-colore", FRECCE.colore);
    s.style.setProperty("--freccia-attiva", FRECCE.coloreAttivo);
    s.style.setProperty("--freccia-spessore", FRECCE.spessore);
    s.style.setProperty("--freccia-transizione", FRECCE.coloreTransizione + "s");
  });

  // Disegna tutte le catene, dalla persona 1 in giù (le prime scelgono il percorso per prime)
  // POSSIBILE BUG: se manca l'<svg id="famigliaFrecce"> le frecce non ci sono, ma il resto funziona.
  if (stratoFrecce) {
    ANELLI.slice().sort(function (p, q) { return p.n - q.n; }).forEach(function (an) {
      const papa = 2 * an.n, mamma = 2 * an.n + 1;
      if (!POS[papa] || !POS[mamma]) return;   // i trisnonni non hanno genitori
      catenaDi[an.n] = [disegnaCatena(an.n, papa), disegnaCatena(an.n, mamma)];
    });
  }

  // Aggiorna le frecce: visibili (grigie) se la persona è accesa, bianche se è già stata aperta
  function aggiornaFrecce() {
    Object.keys(catenaDi).forEach(function (k) {
      const n = Number(k);
      catenaDi[n].forEach(function (g) {
        g.classList.toggle("famiglia-freccia-visibile", accesi.has(n));
        g.classList.toggle("famiglia-freccia-attiva", aperti.has(n));
      });
    });
  }

  aggiornaAnelli();
  aggiornaFrecce();

  // Click su un anello acceso: prima corrono le frecce verso i genitori, poi si apre la persona.
  // Se la persona era già stata aperta (frecce già bianche), o non ha genitori, si apre subito.
  let inCorsa = false;   // evita un secondo click mentre le frecce stanno correndo

  /* (2026-11-18) AVVISO DEI TRISNONNI (richiesta di Davide): cliccando un trisnonno la persona non si apre,
     compare la scritta vicino all'anello e dopo AVVISO.durata secondi svanisce.
     PERSONALIZZABILE: le righe del testo (ogni voce = una riga), la durata, lo spazio dall'anello. */
  const AVVISO = {
    righe: ["informazioni non disponibili", "memoria non trovata"],
    durata: 3.2,   // secondi in tutto (compare, resta, svanisce): se lo cambi, cambia anche l'animazione nel CSS
    stacco: 10     // px del design tra l'anello e la scritta
  };
  const avviso = document.getElementById("famigliaAvviso");
  let timerAvviso = null;

  function mostraAvviso(bottone) {
    // POSSIBILE BUG: se manca il <p id="famigliaAvviso"> nell'HTML il click sul trisnonno non fa nulla
    if (!avviso || !bottone) return;
    avviso.textContent = "";
    AVVISO.righe.forEach(function (riga) {
      const span = document.createElement("span");
      span.textContent = riga;
      avviso.appendChild(span);
    });
    // Posizione: a destra dell'anello, con la riga in basso all'altezza dell'anello.
    // In px della pagina divisi per la misura di 1 px del design (font-size della scena), così vale in em.
    const unPx = parseFloat(getComputedStyle(pagina).fontSize) || 1;
    const rp = pagina.getBoundingClientRect(), ra = bottone.getBoundingClientRect();
    avviso.style.left = ((ra.right - rp.left) / unPx + AVVISO.stacco) + "em";
    avviso.style.top = ((ra.top + ra.height / 2 - rp.top) / unPx) + "em";
    // Fa ripartire l'animazione anche se la scritta era già visibile (secondo click)
    avviso.hidden = false;
    avviso.classList.remove("famiglia-avviso-via");
    void avviso.offsetWidth;
    avviso.classList.add("famiglia-avviso-via");
    clearTimeout(timerAvviso);
    timerAvviso = setTimeout(function () {
      avviso.hidden = true;
      avviso.classList.remove("famiglia-avviso-via");
    }, AVVISO.durata * 1000);
  }

  function attivaPersona(n, bottone) {
    if (inCorsa) return;
    // (2026-11-18) Trisnonni (non hanno genitori nel ramo): solo la scritta, la persona non si apre
    if (n >= PRIMO_NELLA_NEBBIA) { mostraAvviso(bottone); return; }
    if (!catenaDi[n] || aperti.has(n) || riduci) { apriPersona(n, bottone); return; }
    inCorsa = true;
    aperti.add(n);
    aggiornaFrecce();   // le frecce diventano bianche una dopo l'altra (CSS)
    setTimeout(function () { inCorsa = false; apriPersona(n, bottone); }, FRECCE.durata * 1000);
  }

  // Click su un anello acceso (in tutti e due gli strati: sopra e sotto alla nebbia)
  function alClickAnello(e) {
    const b = e.target.closest(".famiglia-anello-attivo");
    if (b) attivaPersona(Number(b.dataset.n), b);
  }
  stratoAnelli.addEventListener("click", alClickAnello);
  if (stratoNebbia !== stratoAnelli) stratoNebbia.addEventListener("click", alClickAnello);

  /* ─────────────── 6. TITOLO "Famiglia <cognome>" ───────────────
     Una lettera per riga, con una riga vuota tra le due parole.
     Se nell'indirizzo non c'è il cognome (pagina aperta a mano) resta solo "Famiglia". */
  function scriviVerticale(elemento, testo) {
    elemento.textContent = "";
    let precedente = "";   // (2026-11-17) lettera della riga sopra
    // Array.from divide bene anche le lettere accentate; ogni spazio diventa una riga vuota
    Array.from(testo).forEach(function (lettera) {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.textContent = lettera === " " ? "" : lettera;
      // (2026-11-17) Sotto una lettera con coda (es. "g") più spazio: vedi OPZIONI.lettereConCoda.
      // Vale anche per il nome verticale della persona, ma lì il CSS non lo usa (nessun effetto).
      if (precedente && OPZIONI.lettereConCoda.indexOf(precedente.toLowerCase()) !== -1) {
        span.classList.add("famiglia-titolo-dopo-coda");
      }
      precedente = lettera;
      elemento.appendChild(span);
    });
    elemento.setAttribute("aria-label", testo);
  }

  // (2026-11-18) Prima lettera maiuscola, il resto minuscolo. Array.from tiene intere le lettere accentate.
  // POSSIBILE BUG: nei cognomi composti ("de luca", "d'amico") diventa maiuscola solo la prima lettera.
  function conMaiuscola(testo) {
    const lettere = Array.from(testo.toLowerCase());
    if (lettere.length) lettere[0] = lettere[0].toUpperCase();
    return lettere.join("");
  }
  const c = OPZIONI.cognomeMaiuscolo ? conMaiuscola(cognome) : cognome;
  // (2026-11-18) Stessa posizione e misura del titolo "L'albero della memoria", ma in UNA SOLA COLONNA
  // (Davide: "tutto in riga singola"): "Famiglia", una riga vuota, poi il cognome. Lo stile è in stile.css.
  titolo.textContent = "";
  const colonnaTitolo = document.createElement("span");
  colonnaTitolo.className = "famiglia-titolo-colonna";
  scriviVerticale(colonnaTitolo, (OPZIONI.parolaTitolo + " " + c).trim());   // lo spazio diventa la riga vuota
  colonnaTitolo.removeAttribute("aria-label");
  colonnaTitolo.setAttribute("aria-hidden", "true");
  titolo.appendChild(colonnaTitolo);
  titolo.setAttribute("aria-label", (OPZIONI.parolaTitolo + " " + cognome).trim());

  /* ─────────────── 6b. NOME DELLA PERSONA IN COLONNE (2026-11-18) ───────────────
     Prima il nome lungo usciva sotto la pagina. Ora le parole riempiono una colonna fino a
     OPZIONI.nomeRigheMax righe; la parola che non ci sta passa alla colonna successiva,
     come nel titolo "L'albero della memoria" della pagina principale. */
  function colonneDelNome(testo, max) {
    const parole = testo.split(/\s+/).filter(Boolean);
    const colonne = [];   // ogni colonna è un elenco di parole
    let attuale = [];
    let righe = 0;        // righe già occupate nella colonna attuale

    parole.forEach(function (parola) {
      // Una parola più lunga di una colonna intera viene spezzata in pezzi da "max" lettere.
      // POSSIBILE BUG: in quel caso (parola di più di 16 lettere) si spezza a metà parola.
      const lettere = Array.from(parola);
      for (let i = 0; i < lettere.length; i += max) {
        const pezzo = lettere.slice(i, i + max);
        // +1 = la riga vuota tra due parole nella stessa colonna
        const servono = attuale.length ? righe + 1 + pezzo.length : pezzo.length;
        if (attuale.length && servono > max) {   // non ci sta: si chiude la colonna e se ne apre una nuova
          colonne.push(attuale);
          attuale = [];
          righe = 0;
        }
        righe = attuale.length ? righe + 1 + pezzo.length : pezzo.length;
        attuale.push(pezzo.join(""));
      }
    });
    if (attuale.length) colonne.push(attuale);
    return colonne;
  }

  function scriviNomePersona(elemento, testo) {
    elemento.textContent = "";
    colonneDelNome(testo, OPZIONI.nomeRigheMax).forEach(function (parole) {
      const colonna = document.createElement("span");
      colonna.className = "persona-nome-colonna";
      scriviVerticale(colonna, parole.join(" "));   // una lettera per riga, riga vuota tra le parole
      colonna.removeAttribute("aria-label");        // il nome intero si legge una volta sola, dal titolo
      colonna.setAttribute("aria-hidden", "true");
      elemento.appendChild(colonna);
    });
    elemento.setAttribute("aria-label", testo);
  }

  /* ─────────────── 7. PERSONA: RIEMPI, APRI, CHIUDI ─────────────── */
  let anelloDiPartenza = null;   // per rimettere lì il focus alla chiusura
  let inChiusura = false;

  function riempiPersona(n) {
    const dati = DATI[n] || {};
    scriviNomePersona(personaNome, nomeDi(n));   // (2026-11-18) in colonne se è lungo
    // (2026-11-17) Testo della vita: se in persone.js è vuoto si usa il TESTO_BASE del design.
    // POSSIBILE BUG: se persone.js non si carica, window.TESTO_BASE non esiste → resta vuoto (nessun errore).
    const testoBase = typeof window.TESTO_BASE === "string" ? window.TESTO_BASE : "";
    personaTesto.textContent = dati.testo ? String(dati.testo) : testoBase;

    // Foto: se c'è si vede sul rotolo, altrimenti la scritta del design
    const foto = dati.foto ? String(dati.foto) : "";
    if (foto) {
      personaFoto.src = foto;
      personaFoto.alt = "Foto di " + nomeDi(n);
      personaFoto.hidden = false;
      personaSenzaFoto.hidden = true;
    } else {
      personaFoto.removeAttribute("src");
      personaFoto.hidden = true;
      personaSenzaFoto.hidden = false;
    }
  }

  // Centro delle frecce bianche, misurato rispetto al telaio della persona:
  // è il punto da cui la persona si espande (e in cui si richiude).
  // (2026-11-18) Le frecce sono quelle della persona n (verso i suoi genitori); i trisnonni non ne hanno:
  // per loro vale l'anello cliccato.
  function centroFrecce(n, bottone) {
    let frecce = catenaDi[n] || [];
    if (!frecce.length && bottone) frecce = [bottone];
    const t = personaTelaio.getBoundingClientRect();
    if (!frecce.length || !t.width) return "50% 50%";
    let sx = Infinity, sy = Infinity, dx = -Infinity, dy = -Infinity;
    frecce.forEach(function (f) {
      const r = f.getBoundingClientRect();
      sx = Math.min(sx, r.left); sy = Math.min(sy, r.top);
      dx = Math.max(dx, r.right); dy = Math.max(dy, r.bottom);
    });
    // transform-origin si misura nel telaio non ingrandito: divido per la scala attuale (1 se fermo)
    const scala = t.width / personaTelaio.offsetWidth || 1;
    return ((sx + dx) / 2 - t.left) / scala + "px " + ((sy + dy) / 2 - t.top) / scala + "px";
  }

  function apriPersona(n, bottone) {
    if (!persona.hidden && !inChiusura) return;   // una persona è già aperta
    clearTimeout(timerChiusura);                   // se si stava chiudendo, si riapre subito
    inChiusura = false;
    anelloDiPartenza = bottone || null;
    riempiPersona(n);
    aperti.add(n);   // (2026-11-18) le sue frecce restano bianche

    persona.classList.remove("persona-chiude", "persona-apre");
    persona.hidden = false;
    persona.scrollTop = 0;   // (2026-11-18) ogni persona si apre dall'alto (la pagina della persona scorre)
    personaTelaio.style.transformOrigin = centroFrecce(n, bottone);
    void persona.offsetWidth;                // fa ripartire l'animazione anche se era appena finita
    persona.classList.add("persona-apre");   // CSS "15. PERSONA"

    personaChiudi.focus({ preventScroll: true });
    sbloccaGenitori(n);
  }

  let timerChiusura = null;

  function chiudiPersona() {
    if (persona.hidden || inChiusura) return;
    inChiusura = true;
    persona.classList.remove("persona-apre");
    void persona.offsetWidth;
    persona.classList.add("persona-chiude");
    // SICUREZZA: se l'evento "animazione finita" non arriva (es. scheda in secondo piano),
    // la persona si chiude lo stesso dopo la durata della chiusura (0.9 s = 0.8 + 0.1 del velo).
    // Se cambi le durate nel CSS ("15. PERSONA"), cambia anche questo numero.
    clearTimeout(timerChiusura);
    timerChiusura = setTimeout(finisciChiusura, 950);
  }

  // La persona sparisce davvero (a fine animazione o per la sicurezza qui sopra, quello che arriva prima)
  function finisciChiusura() {
    clearTimeout(timerChiusura);
    if (!inChiusura) return;
    inChiusura = false;
    persona.hidden = true;
    persona.classList.remove("persona-chiude");
    if (anelloDiPartenza) anelloDiPartenza.focus({ preventScroll: true });
  }

  personaTelaio.addEventListener("animationend", function (e) {
    if (e.target === personaTelaio && inChiusura) finisciChiusura();
  });

  personaChiudi.addEventListener("click", chiudiPersona);
  document.addEventListener("keydown", function (e) {
    if (OPZIONI.escChiude && e.key === "Escape") chiudiPersona();
    if (!persona.hidden) intrappolaFocus(e, persona);   // (2026-11-18) Tab resta dentro alla persona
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


  /* ─────────────── 8. ARRIVO ───────────────
     L'animazione parte quando tutte le immagini sono caricate (evento "load"),
     così il tronco non compare a metà mentre si scarica.
     POSSIBILE BUG: con una connessione lenta la carta resta vuota finché il tronco
     (circa 650 KB) e le nuvole (circa 580 KB) non sono arrivati. */
  function arriva() { pagina.classList.add("famiglia-arriva"); }

  // (2026-11-17) Finito l'arrivo, la nebbia si rimisura: durante l'animazione il telaio è ingrandito
  // a metà (da 0.85 a 1) e nebbia.js l'avrebbe misurato più piccolo (sagoma del tronco spostata).
  // POSSIBILE BUG: alla rimisura le particelle vengono ricreate: può vedersi un leggero tremolio della nebbia.
  const telaio = document.getElementById("famigliaTelaio");
  if (telaio) {
    telaio.addEventListener("animationend", function (e) {
      if (e.target === telaio && window.nebbia && window.nebbia.imposta) window.nebbia.imposta({});
    });
  }
  if (document.readyState === "complete") arriva();
  else window.addEventListener("load", arriva, { once: true });

  /* ─────────────── 9. COMANDI PER LA CONSOLE ─────────────── */
  // es. famiglia.apri(5) apre la nonna 5 anche se il suo anello è spento (utile per provare i dati)
  window.famiglia = {
    apri: function (n) { apriPersona(n, bottoni[n]); },
    chiudi: chiudiPersona,
    accendiTutti: function () { ANELLI.forEach(function (a) { accesi.add(a.n); }); aggiornaAnelli(); aggiornaFrecce(); },
    // (2026-11-18) famiglia.frecceTutte() mostra tutte le catene bianche (per controllare i percorsi)
    frecceTutte: function () { ANELLI.forEach(function (a) { accesi.add(a.n); aperti.add(a.n); }); aggiornaAnelli(); aggiornaFrecce(); },
    anelli: ANELLI,
    opzioni: OPZIONI
  };
})();
