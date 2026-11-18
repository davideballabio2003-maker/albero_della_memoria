/* ═══════════════════════════════════════════════════════════════
   NEBBIA A PARTICELLE — L'albero della memoria
   ───────────────────────────────────────────────────────────────
   COSA FA
   1. Legge il disegno della nebbia (assets/img/nebbia.webp) e crea una particella
      morbida per ogni punto colorato: insieme ricreano il disegno.
   2. Il cursore sposta le particelle; quando si allontana tornano al loro posto,
      quindi la nebbia resta sempre alla sua altezza.
   3. L'albero è trattato come un oggetto con uno SPESSORE: ogni particella ha una
      profondità (z). Quelle con z < 0 sono disegnate DIETRO all'albero, quelle con
      z >= 0 DAVANTI. Una particella spinta contro l'albero alla sua stessa profondità
      ci sbatte contro e viene deviata davanti o dietro, come fumo attorno a un tronco.
   4. (2026-11-14) VENTO: la nebbia scorre di lato a folate, con onde leggere ("scossa").
      Il disegno si ripete senza fine. Passando, la nebbia si divide attorno al tronco
      come acqua attorno a una roccia: una parte passa davanti, una parte dietro.
   5. (2026-11-14) COLORE: i colori del disegno sono mescolati con un grigio (tinta)
      e l'opacità è un po' più alta, per una nebbia più scura e grigia.
   Backup prima del vento: assets/js/nebbia.backup_2026-11-14_prima_vento.js

   COME SI USA
   Parte da sola con le opzioni predefinite. Per cambiarle dalla console del browser:
     nebbia.imposta({ cursoreRaggio: 220 })   → cambia al volo
     nebbia.ferma() / nebbia.avvia()          → pausa / riprende
   Per cambiarle in modo definitivo modifica i numeri in PREDEFINITE qui sotto.

   UNITÀ DI MISURA: le distanze sono in "px del design" (frame Figma largo 1280).
   Lo script le adatta da solo alla larghezza della finestra.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const PREDEFINITE = {
    /* DOVE: elementi della pagina (selettori CSS) */
    scena: "#scena",                    // contenitore della scena
    telaDietro: "#nebbiaDietro",        // canvas sotto all'albero
    telaDavanti: "#nebbiaDavanti",      // canvas sopra all'albero
    albero: "#albero",                  // immagine dell'albero (serve la sua sagoma)
    riquadro: "#riquadroNebbia",        // dove sta il disegno della nebbia (misure nel CSS)
    immagine: "assets/img/nebbia.webp", // il disegno da ricreare
    larghezzaDesign: 1280,              // larghezza del frame Figma

    /* ASPETTO della nebbia */
    passo: 10,          // distanza tra le particelle: più basso = nebbia più fine ma più pesante
    raggio: 2.6,        // raggio di ogni particella, in multipli di "passo" (più alto = più sfumata)
    densita: 1.6,       // moltiplica l'opacità (1 = come il disegno, 0.5 = metà, 1.5 = più fitta)
                        // (2026-11-14) 1.6: colori chiari del disegno ma più fitti, così si notano sul bianco

    /* COLORE (2026-11-14): la nebbia viene "sporcata" verso un grigio per renderla più scura.
       tinta = il grigio di destinazione; tintaQuanto = quanto mescolarlo (0 = colori del disegno, 1 = solo tinta) */
    tinta: "#6e7880",
    tintaQuanto: 0,     // (2026-11-14) 0 = di nuovo i colori originali, chiarissimi (prima 0.5 = grigio)
    /* PARTE BASSA BIANCA (2026-11-14): sopra la nebbia resta azzurra, scendendo diventa bianca e più piena.
       Le posizioni sono parti dell'altezza dello schermo (0 = in alto, 1 = in fondo). */
    /* TETTO (2026-11-14): la nebbia non sale oltre una certa altezza, misurata dal FONDO della scena
       in px del design. Sotto (altezzaMassima - sfumaTetto) è piena, sopra altezzaMassima sparisce,
       in mezzo sfuma. Toglie le punte troppo alte del disegno quando passano col vento. */
    altezzaMassima: 300,    // oltre questa altezza dal fondo non c'è nebbia (più alto = nebbia può salire di più)
    sfumaTetto: 60,         // quanto è morbido il passaggio sotto il tetto

    schiarisci: 0.35,       // (2026-11-14) schiarisce la cima azzurra verso il bianco (0 = colore del disegno, 1 = bianco)
    biancoDa: 0.76,         // da qui comincia a schiarire
    biancoA: 0.95,          // da qui in giù è tutta bianca
    biancoColore: "#ffffff",
    biancoDensita: 1.6,     // quanto è più piena in fondo (1 = come sopra, 2 = il doppio)

    sogliaAlfa: 0.02,   // sotto questa opacità (0-1) il punto del disegno non crea particelle
    disordine: 0.7,     // 0 = particelle in griglia perfetta, 1 = sparse a caso dentro la loro cella
    quotaDietro: 0.5,   // parte delle particelle (0-1) che a riposo sta DIETRO all'albero
                        // (2026-11-14) alzata da 0.25 a 0.5: metà della nebbia passa dietro al tronco

    /* VENTO (2026-11-14): la nebbia scorre di lato come spinta dal vento e il disegno
       si ripete senza fine (quello che esce da un lato rientra dall'altro).
       La nebbia resta comunque alla sua altezza: il vento sposta solo in orizzontale. */
    ventoVelocita: 22,          // px del design al secondo (0 = niente vento)
    ventoDirezione: -1,         // 1 = verso destra, -1 = verso sinistra (2026-11-14: verso sinistra, chiesto da Davide)
    ventoRaffiche: 0.6,         // quanto cambia la velocità a folate (0 = costante, 1 = a volte si ferma)
    ventoRafficheVelocita: 0.3, // quanto spesso arrivano le folate
    ondeAmpiezza: 0,            // "scossa": onde verticali che corrono col vento (px del design)
                                // (2026-11-14) 0 = niente effetto ondulato, scelta di Davide (prima 7)
    ondeLunghezza: 420,         // distanza tra due onde (px del design)
    ondeVelocita: 0.9,          // velocità delle onde

    /* RITORNO al posto
       (2026-11-14) Ritorno più lento e naturale: molla da 6 a 1.4, attrito da 4 a 2.6.
       Con attrito ≈ 2 × √molla la nebbia torna senza rimbalzare; più basso = rimbalza un po',
       più alto = torna ancora più piano. Vento e onde NON passano dalla molla, quindi restano uguali. */
    molla: 1.4,         // forza che riporta la particella al suo posto (più alto = torna prima)
    attrito: 2.6,       // freno del movimento (più alto = nebbia più "densa" e lenta)
    limiteSalita: 30,   // (2026-11-14) di quanto una particella può salire sopra il suo posto (px del design):
                        // oltre viene frenata con decisione, così non si formano punte verso l'alto

    /* CURSORE */
    cursoreRaggio: 150,   // fin dove arriva la spinta del cursore
    cursoreForza: 1200,   // quanto allontana le particelle
    cursoreTrascina: 5,   // quanto la nebbia segue la direzione in cui muovi il cursore (0 = niente)
    cursoreVerticale: 0.4, // (2026-11-14) quanto la spinta del cursore vale in verticale (1 = come in orizzontale):
                           // la nebbia si apre soprattutto di lato invece di schizzare in alto

    /* ALBERO come oggetto con spessore (profondità z da -1 = dietro a +1 = davanti) */
    alberoSpessore: 0.45,   // metà spessore dell'albero in z: tra -0.45 e +0.45 la nebbia ci sbatte
    alberoUrto: 1600,       // forza del rimbalzo contro il bordo della sagoma
    alberoVerticale: 0.3,   // (2026-11-14) quanto il rimbalzo vale in verticale (1 = come in orizzontale):
                            // evita le punte di nebbia spinte in alto dalle radici
    alberoDevia: 9,         // forza che fa scivolare la particella davanti o dietro all'albero
    alberoMargine: 12,      // bordo in più attorno alla sagoma (evita scatti al bordo dell'albero)
    mollaProfondita: 2.5,   // forza che riporta la particella alla sua profondità di partenza
    attritoProfondita: 4,   // freno del movimento in profondità

    /* RESPIRO: piccolo movimento continuo anche a cursore fermo */
    respiroAmpiezza: 5,     // di quanto si sposta (0 = nebbia immobile a riposo)
    respiroVelocita: 0.35,  // quanto è veloce

    /* PRESTAZIONI E ACCESSIBILITÀ */
    risoluzione: 0.5,       // 1 = canvas a pieno schermo, 0.5 = metà (la nebbia è sfumata: non si nota)
    margineFuori: 200,      // particelle create anche poco fuori dallo schermo, così i bordi non si svuotano
    rispettaRiduciMovimento: true  // se il sistema chiede meno animazioni: nebbia ferma, niente interazione
  };

  /* ─────────────── 2. FUNZIONE PRINCIPALE ─────────────── */
  function creaNebbia(opzioniUtente) {
    // Opzioni finali = predefinite + quelle passate
    const o = Object.assign({}, PREDEFINITE, opzioniUtente || {});

    // Elementi della pagina
    const scena = document.querySelector(o.scena);
    const telaDietro = document.querySelector(o.telaDietro);
    const telaDavanti = document.querySelector(o.telaDavanti);
    const albero = document.querySelector(o.albero);
    const riquadro = document.querySelector(o.riquadro);

    // POSSIBILE BUG: se manca uno di questi elementi la nebbia non parte (vedi console)
    if (!scena || !telaDietro || !telaDavanti || !albero || !riquadro) {
      console.warn("nebbia.js: manca un elemento della scena, la nebbia non parte.");
      return null;
    }

    const ctxDietro = telaDietro.getContext("2d");
    const ctxDavanti = telaDavanti.getContext("2d");

    // Stato interno
    let particelle = [];        // tutte le particelle
    let timbri = [];            // un "timbro" sfumato per ogni colore (disegnato una volta sola)
    let disegno = null;         // pixel del disegno della nebbia { dati, l, a }
    let sagoma = null;          // sagoma dell'albero { dati, l, a, scala }
    let scala = 1;              // px dello schermo per ogni px del design
    let scorrimento = 0;        // (2026-11-14) quanto ha spinto il vento finora, in px del design
    let forzaVento = 1;         // (2026-11-14) forza attuale del vento (letta da albero.js)
    let area = null;            // (2026-11-14) riquadro del disegno rispetto alla scena { x, y, l, a } in px dello schermo
    let fascia = null;          // (2026-11-14) zona orizzontale in cui girano le particelle { min, l }
    let larghezza = 0, altezza = 0;   // misura della scena in px dello schermo
    let idAnimazione = 0;       // id di requestAnimationFrame (0 = ferma)
    let ultimoTempo = 0;        // tempo dell'ultimo fotogramma
    let tempo = 0;              // secondi passati (per il respiro)
    let distrutta = false;

    // Cursore: posizione, velocità e se è sopra la scena
    const cursore = { x: 0, y: 0, vx: 0, vy: 0, dentro: false, ultimoX: 0, ultimoY: 0, ultimoT: 0 };

    // Il sistema chiede meno animazioni?
    const riduci = o.rispettaRiduciMovimento &&
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── 2a. Carica un'immagine e aspetta che sia pronta ── */
    function carica(src) {
      return new Promise(function (ok, errore) {
        const img = new Image();
        img.onload = function () { ok(img); };
        img.onerror = function () { errore(new Error("nebbia.js: immagine non trovata: " + src)); };
        img.src = src;
      });
    }

    /* ── 2b. Legge i pixel del disegno della nebbia (una volta sola) ──
       POSSIBILE BUG: funziona solo se la pagina è aperta da un server (localhost o sito online).
       Aprendo il file con doppio click (file://) il browser blocca la lettura dei pixel. */
    function leggiDisegno(img) {
      const tela = document.createElement("canvas");
      tela.width = img.naturalWidth;
      tela.height = img.naturalHeight;
      const ctx = tela.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const dati = ctx.getImageData(0, 0, tela.width, tela.height).data;

      // (2026-11-14) Opacità massima di ogni riga del disegno: col vento il disegno scorre,
      // quindi una riga va riempita di particelle se ha nebbia in un punto qualsiasi.
      const maxRiga = new Float32Array(tela.height);
      for (let y = 0; y < tela.height; y++) {
        let max = 0;
        for (let x = 0; x < tela.width; x++) {
          const a = dati[(y * tela.width + x) * 4 + 3];
          if (a > max) max = a;
        }
        maxRiga[y] = max / 255;
      }

      disegno = { dati: dati, l: tela.width, a: tela.height, maxRiga: maxRiga };
    }

    /* ── 2c. Costruisce la sagoma dell'albero: una mappa "qui c'è l'albero / qui no" ──
       È a bassa risoluzione (1 cella = 4 px) perché serve solo per gli scontri.
       La sagoma è allargata di "alberoMargine" disegnando l'albero più volte tutto attorno. */
    function costruisciSagoma() {
      const scalaSagoma = 0.25;
      const tela = document.createElement("canvas");
      tela.width = Math.max(1, Math.ceil(larghezza * scalaSagoma));
      tela.height = Math.max(1, Math.ceil(altezza * scalaSagoma));
      const ctx = tela.getContext("2d", { willReadFrequently: true });

      // Posizione dell'albero rispetto alla scena
      const rs = scena.getBoundingClientRect();
      const ra = albero.getBoundingClientRect();
      const x = (ra.left - rs.left) * scalaSagoma;
      const y = (ra.top - rs.top) * scalaSagoma;
      const l = ra.width * scalaSagoma;
      const a = ra.height * scalaSagoma;

      // Albero al centro + 8 copie spostate attorno = sagoma allargata
      const m = o.alberoMargine * scala * scalaSagoma;
      ctx.drawImage(albero, x, y, l, a);
      for (let i = 0; i < 8; i++) {
        const angolo = (i / 8) * Math.PI * 2;
        ctx.drawImage(albero, x + Math.cos(angolo) * m, y + Math.sin(angolo) * m, l, a);
      }

      // Teniamo solo l'opacità (1 numero per cella, da 0 a 255)
      const rgba = ctx.getImageData(0, 0, tela.width, tela.height).data;
      const dati = new Uint8Array(tela.width * tela.height);
      for (let i = 0; i < dati.length; i++) dati[i] = rgba[i * 4 + 3];
      sagoma = { dati: dati, l: tela.width, a: tela.height, scala: scalaSagoma };
    }

    /* Quanto albero c'è nel punto (x, y) dello schermo: da 0 (niente) a 255 (pieno) */
    function alberoIn(x, y) {
      const cx = (x * sagoma.scala) | 0;
      const cy = (y * sagoma.scala) | 0;
      if (cx < 0 || cy < 0 || cx >= sagoma.l || cy >= sagoma.a) return 0;
      return sagoma.dati[cy * sagoma.l + cx];
    }

    /* ── 2d. Crea (o riusa) il timbro sfumato di un colore ──
       I colori simili sono raggruppati (a passi di 16) così i timbri restano pochi. */
    const indiceTimbro = {};

    /* (2026-11-14) Converte la tinta "#rrggbb" in [r, g, b].
       POSSIBILE BUG: accetta solo il formato a 6 cifre; altrimenti usa il grigio di riserva. */
    let tintaRGB = [110, 120, 128];
    function leggiTinta() {
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(o.tinta || ""));
      tintaRGB = m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [110, 120, 128];
    }
    /* (2026-11-14) Colore del bianco della parte bassa, da "#rrggbb" a [r, g, b] */
    let biancoRGB = [255, 255, 255];
    function leggiBianco() {
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(o.biancoColore || ""));
      biancoRGB = m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255];
    }

    // (2026-11-14) Colori raggruppati a passi di 8 (prima 16): serve per arrivare quasi al bianco pieno
    function timbroPer(r, g, b) {
      const R = Math.round(r) & 0xf8, G = Math.round(g) & 0xf8, B = Math.round(b) & 0xf8;
      const chiave = R + "," + G + "," + B;
      if (indiceTimbro[chiave] !== undefined) return indiceTimbro[chiave];

      // Raggio del timbro in px della tela
      const raggio = Math.max(2, o.passo * o.raggio * scala * o.risoluzione);
      const tela = document.createElement("canvas");
      tela.width = tela.height = Math.ceil(raggio * 2);
      const ctx = tela.getContext("2d");

      // (2026-11-14) Colore del disegno mescolato col grigio "tinta" (vedi opzioni)
      const t = Math.max(0, Math.min(1, o.tintaQuanto));
      const colore = [R + 4, G + 4, B + 4].map(function (c, n) {
        return Math.round(c * (1 - t) + tintaRGB[n] * t);
      }).join(",");

      // Cerchio pieno al centro che sfuma a zero sul bordo
      const sfumatura = ctx.createRadialGradient(raggio, raggio, 0, raggio, raggio, raggio);
      sfumatura.addColorStop(0, "rgba(" + colore + ",1)");
      sfumatura.addColorStop(1, "rgba(" + colore + ",0)");
      ctx.fillStyle = sfumatura;
      ctx.fillRect(0, 0, tela.width, tela.height);

      timbri.push({ tela: tela, raggio: raggio });
      indiceTimbro[chiave] = timbri.length - 1;
      return indiceTimbro[chiave];
    }

    /* ── 2e. Crea le particelle a partire dal disegno ──
       (2026-11-14) Col vento: le particelle riempiono tutta la fascia visibile (più un margine)
       e prendono il colore dal disegno che scorre. Quando una particella esce da un lato
       rientra dall'altro e prende il pezzo di disegno che entra in quel momento. */

    // Più timbri si sovrappongono nello stesso punto: questo numero dice quanti in media.
    // Serve a calcolare l'opacità di ogni timbro perché la somma dia quella del disegno.
    // (area di un timbro che sfuma in modo lineare = π·r²/3, divisa per l'area di una cella)
    function sovrapposizione() { return Math.PI * o.raggio * o.raggio / 3; }

    // Resto della divisione sempre positivo (serve per far ripetere il disegno)
    function modulo(n, m) { return ((n % m) + m) % m; }

    /* Colore e opacità del disegno nel punto (x, y) dello schermo, tenendo conto del vento.
       Il disegno si ripete in orizzontale: quello che esce a destra rientra a sinistra.
       POSSIBILE BUG: dove il bordo destro del disegno incontra il sinistro può vedersi
       una giuntura, se i due bordi del disegno sono molto diversi. */
    function campiona(x, y) {
      // (2026-11-14) Ripetizione A SPECCHIO: dopo il disegno viene il disegno capovolto in orizzontale,
      // così i bordi combaciano sempre e non c'è più il gradino dove si attaccavano.
      const periodo = area.l * 2;
      let u = modulo(x - scorrimento * scala * o.ventoDirezione - area.x, periodo);
      if (u > area.l) u = periodo - u;
      const px = Math.min(disegno.l - 1, (u / area.l * disegno.l) | 0);
      const py = Math.min(disegno.a - 1, Math.max(0, ((y - area.y) / area.a * disegno.a) | 0));
      const i = (py * disegno.l + px) * 4;
      const alfaDisegno = disegno.dati[i + 3] / 255;
      if (alfaDisegno < o.sogliaAlfa) return { alfa: 0, timbro: 0 };   // punto vuoto: non si disegna
      let alfa = Math.min(1, (1 - Math.pow(1 - Math.min(0.98, alfaDisegno), 1 / sovrapposizione())) * o.densita);

      // (2026-11-14) Parte bassa bianca: più si scende, più il colore va verso "biancoColore"
      // e l'opacità cresce fino a "biancoDensita" volte. Sopra "biancoDa" la nebbia resta com'è.
      // Il conto usa l'altezza dello schermo: 0 = in alto, 1 = in fondo.
      const yn = y / Math.max(1, altezza);
      let b = (yn - o.biancoDa) / Math.max(0.01, o.biancoA - o.biancoDa);
      b = Math.max(0, Math.min(1, b));
      b = b * b * (3 - 2 * b);   // passaggio morbido (smoothstep), senza scalini
      // (2026-11-14) Prima schiarisce tutto il colore di "schiarisci" (cima più chiara), poi va verso il bianco in basso
      const k = Math.max(0, Math.min(1, o.schiarisci || 0));
      const r0 = disegno.dati[i] + (biancoRGB[0] - disegno.dati[i]) * k;
      const g0 = disegno.dati[i + 1] + (biancoRGB[1] - disegno.dati[i + 1]) * k;
      const b0 = disegno.dati[i + 2] + (biancoRGB[2] - disegno.dati[i + 2]) * k;
      const r = r0 + (biancoRGB[0] - r0) * b;
      const g = g0 + (biancoRGB[1] - g0) * b;
      const bl = b0 + (biancoRGB[2] - b0) * b;
      alfa = Math.min(1, alfa * (1 + (o.biancoDensita - 1) * b));

      // (2026-11-14) Tetto morbido: sopra "altezzaMassima" (dal fondo) la nebbia sparisce
      const altezzaDalFondo = (altezza - y) / scala;   // px del design
      let tetto = (o.altezzaMassima - altezzaDalFondo) / Math.max(1, o.sfumaTetto);
      tetto = Math.max(0, Math.min(1, tetto));
      alfa *= tetto * tetto * (3 - 2 * tetto);         // passaggio morbido
      if (alfa < 0.002) return { alfa: 0, timbro: 0 };

      return { alfa: alfa, timbro: timbroPer(r, g, bl) };
    }

    // Una riga dello schermo ha nebbia in qualche punto del disegno?
    function rigaConNebbia(y) {
      const py = Math.min(disegno.a - 1, Math.max(0, ((y - area.y) / area.a * disegno.a) | 0));
      return disegno.maxRiga[py] >= o.sogliaAlfa;
    }

    function costruisciParticelle() {
      particelle = [];
      timbri = [];
      for (const k in indiceTimbro) delete indiceTimbro[k];
      leggiTinta();
      leggiBianco();   // (2026-11-14) colore della parte bassa

      // Dove sta il disegno della nebbia rispetto alla scena (lo dice il riquadro del CSS)
      const rs = scena.getBoundingClientRect();
      const rr = riquadro.getBoundingClientRect();
      area = { x: rr.left - rs.left, y: rr.top - rs.top, l: rr.width, a: rr.height };

      const passo = o.passo * scala;            // distanza tra particelle in px dello schermo
      const fuori = o.margineFuori * scala;     // quanto creare fuori dallo schermo

      // Fascia orizzontale in cui girano le particelle: lo schermo più il margine
      fascia = { min: -fuori, l: larghezza + fuori * 2 };

      for (let y = area.y; y < area.y + area.a; y += passo) {
        // Salta le righe fuori dallo schermo e quelle senza nebbia
        if (y < -fuori || y > altezza + fuori) continue;
        if (!rigaConNebbia(y) && !rigaConNebbia(y - passo) && !rigaConNebbia(y + passo)) continue;

        for (let x = fascia.min; x < fascia.min + fascia.l; x += passo) {
          // Posizione "di casa", spostata a caso dentro la cella per non vedere la griglia
          const casaX = x + (Math.random() - 0.5) * passo * o.disordine;
          const casaY = y + (Math.random() - 0.5) * passo * o.disordine;
          const c = campiona(casaX, casaY);

          // Profondità di casa: davanti (+) o dietro (-) all'albero.
          // Quelle con profondità dentro lo spessore dell'albero ci sbattono contro passando:
          // è questo che fa "dividere" la nebbia attorno al tronco, come acqua attorno a una roccia.
          const lato = Math.random() < o.quotaDietro ? -1 : 1;
          const casaZ = lato * Math.random();

          particelle.push({
            baseX: casaX - scorrimento * scala * o.ventoDirezione,  // posto di partenza senza vento
            casaX: casaX, casaY: casaY, casaZ: casaZ,   // posto a cui torna (si sposta col vento)
            x: casaX, y: casaY, z: casaZ,               // posizione attuale
            ox: 0, oy: 0,                               // (2026-11-14) spostamento dal posto causato da cursore e albero
            vx: 0, vy: 0, vz: 0,                        // velocità
            alfa: c.alfa,
            timbro: c.timbro,
            lato: lato,                                 // da che parte devia se è proprio a z = 0
            fase: Math.random() * Math.PI * 2           // sfasamento del respiro
          });
        }
      }
    }

    /* ── 2f. Misura la scena e ricostruisce tutto (all'avvio e a ogni ridimensionamento) ── */
    function misura() {
      const rs = scena.getBoundingClientRect();
      larghezza = rs.width;
      altezza = rs.height;
      // (2026-11-18) La scala si legge dal CSS: dentro la scena 1em = 1px del design
      // (vale anche quando la finestra è bassa e l'unità segue l'altezza). Riserva: larghezza / 1280.
      scala = parseFloat(getComputedStyle(scena).fontSize) || (larghezza / o.larghezzaDesign);

      // Le due tele hanno meno pixel dello schermo (vedi "risoluzione"): il CSS le allarga
      [telaDietro, telaDavanti].forEach(function (tela) {
        tela.width = Math.max(1, Math.round(larghezza * o.risoluzione));
        tela.height = Math.max(1, Math.round(altezza * o.risoluzione));
      });

      costruisciSagoma();
      costruisciParticelle();
    }

    /* ── 2g. Un passo di fisica: sposta tutte le particelle di dt secondi ── */
    function muovi(dt) {
      const raggioCursore = o.cursoreRaggio * scala;
      const raggioCursore2 = raggioCursore * raggioCursore;
      const forzaCursore = o.cursoreForza * scala;
      const urto = o.alberoUrto * scala;
      const ampiezza = o.respiroAmpiezza * scala;
      const frenoXY = Math.exp(-o.attrito * dt);            // freno indipendente dai fotogrammi al secondo
      const frenoZ = Math.exp(-o.attritoProfondita * dt);
      const passoSagoma = 6;                                // distanza (px) a cui si "tasta" il bordo dell'albero
      const spessore = o.alberoSpessore;

      // (2026-11-14) Vento: quanto si è spostato il disegno finora (px dello schermo)
      const spinta = scorrimento * scala * o.ventoDirezione;
      const onde = o.ondeAmpiezza * scala;
      const lunghezzaOnda = Math.max(1, o.ondeLunghezza * scala);
      const limite = o.limiteSalita * scala;   // (2026-11-14) salita massima sopra il posto, px dello schermo

      for (let i = 0; i < particelle.length; i++) {
        const p = particelle[i];

        // 0. (2026-11-14) La casa scorre col vento e gira nella fascia:
        //    quando esce da un lato rientra dall'altro, insieme alla particella.
        const nuovaCasa = fascia.min + modulo(p.baseX + spinta - fascia.min, fascia.l);
        if (Math.abs(nuovaCasa - p.casaX) > fascia.l / 2) {
          const c = campiona(nuovaCasa, p.casaY); // prende il pezzo di disegno che entra
          p.alfa = c.alfa;
          p.timbro = c.timbro;
        }
        p.casaX = nuovaCasa;

        // 1. Molla verso casa (la casa "respira" e ondeggia con le onde del vento)
        const onda = Math.sin((p.casaX / lunghezzaOnda) * Math.PI * 2 - tempo * o.ondeVelocita * o.ventoDirezione * Math.PI * 2);
        const metaX = p.casaX + Math.sin(tempo * o.respiroVelocita + p.fase) * ampiezza;
        const metaY = p.casaY + Math.cos(tempo * o.respiroVelocita * 0.8 + p.fase) * ampiezza * 0.4 + onda * onde;
        // (2026-11-14) La molla agisce solo sullo spostamento (ox, oy) dato da cursore e albero:
        // il posto col vento e le onde (metaX, metaY) è seguito esattamente, senza ritardo.
        let ax = -p.ox * o.molla;
        let ay = -p.oy * o.molla;
        let az = (p.casaZ - p.z) * o.mollaProfondita;

        // 2. Spinta del cursore: forte al centro, zero al bordo del suo raggio
        if (cursore.dentro) {
          const dx = p.x - cursore.x;
          const dy = p.y - cursore.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < raggioCursore2) {
            const d = Math.sqrt(d2) || 0.001;
            const vicino = 1 - d / raggioCursore;           // 1 al centro, 0 al bordo
            const spinta = vicino * vicino * forzaCursore;
            ax += (dx / d) * spinta + cursore.vx * o.cursoreTrascina * vicino;
            ay += ((dy / d) * spinta + cursore.vy * o.cursoreTrascina * vicino) * o.cursoreVerticale;
          }
        }

        // 3. Scontro con l'albero: vale solo se la particella è DENTRO lo spessore dell'albero
        const qui = alberoIn(p.x, p.y);
        if (qui > 20) {
          const dentro = 1 - Math.abs(p.z) / spessore;      // 1 al centro dello spessore, 0 sulla superficie
          if (dentro > 0) {
            // 3a. Devia in profondità verso il lato più vicino (davanti o dietro)
            const verso = p.z > 0 ? 1 : (p.z < 0 ? -1 : p.lato);
            az += verso * o.alberoDevia * dentro * (qui / 255);

            // 3b. Rimbalza via dal bordo: la direzione è quella in cui l'albero "finisce"
            const gx = alberoIn(p.x + passoSagoma, p.y) - alberoIn(p.x - passoSagoma, p.y);
            const gy = alberoIn(p.x, p.y + passoSagoma) - alberoIn(p.x, p.y - passoSagoma);
            ax -= (gx / 255) * urto * dentro;
            ay -= (gy / 255) * urto * dentro * o.alberoVerticale;
          }
        }

        // 3c. (2026-11-14) Limite di salita: oltre "limiteSalita" sopra il suo posto la particella
        //     viene frenata e riportata giù con decisione → niente punte verso l'alto
        const oltre = -p.oy - limite;
        if (oltre > 0) {
          ay += oltre * 40;
          if (p.vy < 0) p.vy *= 0.8;
        }

        // 4. Aggiorna velocità e spostamento, poi la posizione = posto (con vento e onde) + spostamento
        p.vx = (p.vx + ax * dt) * frenoXY;
        p.vy = (p.vy + ay * dt) * frenoXY;
        p.vz = (p.vz + az * dt) * frenoZ;
        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
        p.z += p.vz * dt;
        p.x = metaX + p.ox;
        p.y = metaY + p.oy;

        // La profondità resta tra -1 e +1
        if (p.z > 1) { p.z = 1; p.vz = 0; }
        else if (p.z < -1) { p.z = -1; p.vz = 0; }
      }

      // Il cursore fermo non trascina più: la sua velocità si spegne
      cursore.vx *= 0.85;
      cursore.vy *= 0.85;
    }

    /* ── 2h. Disegna: z < 0 sulla tela dietro all'albero, z >= 0 su quella davanti ──
       POSSIBILE BUG (peso): ogni particella è un drawImage a ogni fotogramma.
       Se va a scatti: alza "passo" o abbassa "risoluzione". */
    function disegna() {
      const r = o.risoluzione;
      ctxDietro.clearRect(0, 0, telaDietro.width, telaDietro.height);
      ctxDavanti.clearRect(0, 0, telaDavanti.width, telaDavanti.height);

      for (let i = 0; i < particelle.length; i++) {
        const p = particelle[i];
        if (p.alfa <= 0) continue;   // (2026-11-14) punto vuoto del disegno: non si disegna
        const t = timbri[p.timbro];
        const ctx = p.z < 0 ? ctxDietro : ctxDavanti;
        ctx.globalAlpha = p.alfa;
        ctx.drawImage(t.tela, p.x * r - t.raggio, p.y * r - t.raggio);
      }
    }

    /* ── 2i. Ciclo di animazione ── */
    function fotogramma(adesso) {
      if (!idAnimazione) return;
      // dt = secondi dall'ultimo fotogramma; limitato per non far "esplodere" la fisica
      // quando la scheda torna visibile dopo una pausa
      const dt = Math.min(0.033, (adesso - ultimoTempo) / 1000 || 0.016);
      ultimoTempo = adesso;
      tempo += dt;

      // (2026-11-14) Vento a folate: la velocità oscilla con due onde lente sovrapposte.
      // Con ventoRaffiche = 1 a volte si ferma quasi del tutto; non va mai all'indietro.
      const folata = 0.6 * Math.sin(tempo * o.ventoRafficheVelocita * Math.PI * 2) +
                     0.4 * Math.sin(tempo * o.ventoRafficheVelocita * 2.3 * Math.PI * 2 + 1.7);
      forzaVento = Math.max(0, 1 + o.ventoRaffiche * folata);   // 1 = vento medio
      scorrimento += o.ventoVelocita * forzaVento * dt;

      muovi(dt);
      disegna();
      idAnimazione = requestAnimationFrame(fotogramma);
    }

    function avvia() {
      if (idAnimazione || distrutta || riduci) return;
      ultimoTempo = performance.now();
      idAnimazione = requestAnimationFrame(fotogramma);
    }

    function ferma() {
      if (idAnimazione) cancelAnimationFrame(idAnimazione);
      idAnimazione = 0;
    }

    /* ── 2l. Eventi ── */
    // Cursore: posizione rispetto alla scena e velocità (px al secondo, ammorbidita)
    function alMovimento(e) {
      const rs = scena.getBoundingClientRect();
      const x = e.clientX - rs.left;
      const y = e.clientY - rs.top;
      const adesso = performance.now();
      const dt = (adesso - cursore.ultimoT) / 1000;
      if (cursore.dentro && dt > 0 && dt < 0.2) {
        cursore.vx += ((x - cursore.ultimoX) / dt - cursore.vx) * 0.3;
        cursore.vy += ((y - cursore.ultimoY) / dt - cursore.vy) * 0.3;
      }
      cursore.x = cursore.ultimoX = x;
      cursore.y = cursore.ultimoY = y;
      cursore.ultimoT = adesso;
      cursore.dentro = true;
    }
    // Cursore uscito dalla finestra: la nebbia torna al suo posto
    function allUscita() { cursore.dentro = false; cursore.vx = cursore.vy = 0; }

    // Finestra ridimensionata: si ricostruisce tutto, ma solo quando ci si ferma (200 ms)
    let attesaRidimensiona = 0;
    function alRidimensiona() {
      clearTimeout(attesaRidimensiona);
      attesaRidimensiona = setTimeout(function () {
        if (distrutta) return;
        misura();
        if (riduci) disegna();
      }, 200);
    }

    // Scheda nascosta: l'animazione si ferma per non consumare
    function allaVisibilita() {
      if (document.hidden) ferma(); else avvia();
    }

    /* ── 2m. Avvio: aspetta le immagini, poi costruisce e parte ── */
    Promise.all([
      carica(o.immagine),
      albero.complete && albero.naturalWidth ? Promise.resolve() :
        new Promise(function (ok, errore) { albero.onload = ok; albero.onerror = errore; })
    ]).then(function (risultati) {
      if (distrutta) return;
      leggiDisegno(risultati[0]);
      misura();
      disegna();   // primo fotogramma subito (ed è l'unico se "riduci movimento" è attivo)

      window.addEventListener("resize", alRidimensiona);
      if (riduci) return;   // niente interazione né animazione

      window.addEventListener("pointermove", alMovimento, { passive: true });
      document.documentElement.addEventListener("pointerleave", allUscita);
      document.addEventListener("visibilitychange", allaVisibilita);
      avvia();
    }).catch(function (errore) {
      console.warn(errore && errore.message ? errore.message : "nebbia.js: errore nel caricamento delle immagini.");
    });

    /* ── 2n. Comandi restituiti ── */
    return {
      opzioni: o,
      avvia: avvia,
      ferma: ferma,
      // Cambia una o più opzioni al volo. Quelle di aspetto ricostruiscono le particelle.
      imposta: function (nuove) {
        Object.assign(o, nuove || {});
        if (disegno) { misura(); disegna(); }
      },
      // Numero di particelle attuali (utile per controllare il peso)
      quante: function () { return particelle.length; },
      // (2026-11-14) Forza attuale del vento (0 = fermo, 1 = medio, fino a 1 + ventoRaffiche).
      // La usa albero.js per muovere i rami con le stesse folate della nebbia.
      forzaVento: function () { return o.ventoVelocita > 0 ? forzaVento : 0; },
      // Toglie tutto: animazione, eventi e disegno
      distruggi: function () {
        distrutta = true;
        ferma();
        clearTimeout(attesaRidimensiona);
        window.removeEventListener("resize", alRidimensiona);
        window.removeEventListener("pointermove", alMovimento);
        document.documentElement.removeEventListener("pointerleave", allUscita);
        document.removeEventListener("visibilitychange", allaVisibilita);
        ctxDietro.clearRect(0, 0, telaDietro.width, telaDietro.height);
        ctxDavanti.clearRect(0, 0, telaDavanti.width, telaDavanti.height);
        particelle = [];
      }
    };
  }

  /* ─────────────── 3. AVVIO ─────────────── */
  // Resa disponibile anche fuori, per cambiare le opzioni dalla console: nebbia.imposta({...})
  window.creaNebbia = creaNebbia;
  window.creaNebbia.PREDEFINITE = PREDEFINITE;
  // (2026-11-17) Una pagina può passare opzioni sue scrivendo window.NEBBIA_OPZIONI prima di questo script
  // (famiglia.html lo fa per misurare la nebbia sul telaio del ramo). La home non lo scrive: usa PREDEFINITE.
  window.nebbia = creaNebbia(window.NEBBIA_OPZIONI);
})();
