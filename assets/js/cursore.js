/* ═══════════════════════════════════════════════════════════════
   CURSORE A PENNELLO GIAPPONESE — L'albero della memoria  (2026-11-16)
   ───────────────────────────────────────────────────────────────
   COSA FA
   Sostituisce la freccia del mouse con un pennello a inchiostro disegnato dal vivo
   su un canvas (niente immagini). Stile preso dai disegni di Davide: testa nera
   dal bordo ruvido, alone grigio a strati, coda grigia che si assottiglia.

     • la TESTA è una macchia nera ruvida, con il bordo che si muove piano anche da ferma;
     • muovendo il mouse si traccia una PENNELLATA continua, come scrivendo col pennello:
       (2026-11-16) la punta viene "timbrata" migliaia di volte lungo il percorso, con timbri
       sovrapposti: niente giunture, sfumature graduali, righe delle setole che seguono le curve;
       piano = tratto largo e pieno, veloce = tratto sottile e asciutto (pennello secco);
     • la pennellata NON sparisce a caso: si asciuga in ordine, dal punto in cui è
       cominciata verso la testa, come una riga che viene assorbita dalla carta;
     • sopra ai punti disegnati dell'albero l'inchiostro è BIANCO (deciso pixel per pixel).

   STILE (2026-11-16): riferimento dato da Davide = calligrafia giapponese a pennello grosso
   (e il pennello di Okami): tratto NERO pieno e spesso, bordo netto ma frastagliato,
   righe vuote del pennello asciutto dove il gesto è veloce o l'inchiostro finisce.
   (2026-11-16) Le particelle sono state tolte su richiesta di Davide: resta solo la pennellata.

   COSA NON FA (ancora)
   I due suoni del cursore: mancano i file audio.

   COME SI USA DALLA CONSOLE
     cursore.imposta({ raggio: 20 })        → cambia un'opzione al volo
     cursore.spegni() / cursore.accendi()   → torna la freccia normale / torna il pennello

   MISURE: tutte in px del design Figma (1280 di larghezza), come nel resto del sito.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const OPZIONI = {
    larghezzaDesign: 1280,   // larghezza del frame Figma (serve per la scala)

    /* LA TESTA (la punta del pennello, sotto al mouse) */
    raggio: 15,              // raggio della testa: più alto = cursore più grosso
    ondeggia: 0.09,          // deformazione lenta della forma (0 = ovale perfetto)
    ruvido: 0.07,            // quanto è frastagliato il bordo (0 = liscio, 0.15 = molto ruvido)
    vivo: 1.2,               // velocità con cui il bordo si muove (0 = fermo)
    schiaccia: 0.2,          // in movimento la testa diventa ovale come nei disegni (0 = resta tonda)
    alone: 0.22,             // opacità dell'alone grigio attorno alla testa

    /* LA PENNELLATA (la linea lasciata dal movimento) */
    trattoVita: 1.9,         // secondi prima che un punto della linea sia sparito del tutto
    trattoPieno: 0.35,        // parte della vita in cui il corpo resta pieno (poi comincia ad asciugarsi)
    trattoLargo: 1.15,       // mezza larghezza della linea quando vai PIANO (in raggi della testa)
    trattoStretto: 0.45,      // mezza larghezza quando vai VELOCE
    velocitaMassima: 2200,   // px del design al secondo: da qui in su il tratto è al minimo e più asciutto
    trattoOpacita: 1,     // quanto è scuro il tratto pieno (0 = invisibile, 1 = nero pieno)
    setole: 0.3,               // quanto si vedono le righe delle setole dentro al tratto (0 = tratto uniforme)
    punta: 3,                // lunghezza della punta all'inizio di una pennellata (in raggi della testa)
    asciugaStringe: 0.35,     // quanto si stringe la linea mentre si asciuga (0 = resta larga, 1 = diventa un filo)
    secco: 0.85,              // quanto si svuota il tratto andando veloce (0 = sempre pieno, 1 = molto asciutto)
    frastaglia: 0.16,        // (2026-11-16) quanto è irregolare il bordo del tratto (0 = bordo liscio)
    asciugaRighe: 1.3,       // quanto in fretta il tratto si "riga" mentre si asciuga (pennello secco); 0 = sbiadisce soltanto
    timbroPasso: 0.14,       // distanza tra un timbro e l'altro, in parti della larghezza (più basso = più liscio, più lavoro)
    morbido: 0.08,           // (2026-11-16) FLUIDITÀ: secondi di ritardo con cui il pennello insegue il mouse.
                             // Più alto = curve più tonde e morbide (ma la linea resta più indietro); 0 = segue rigido come prima
    pressione: 0.55,          // quanto cambia da sola la larghezza lungo il tratto, come la mano che preme più o meno (0 = costante)
    passoPunti: 2.5,         // distanza minima tra due punti della linea (più alto = linea più spigolosa, più leggera)

    /* COLORE */
    biancoSuAlbero: true,    // false = resta sempre nero

    /* PRESTAZIONI */
    maxPunti: 700,           // tetto di punti della linea ricordati (i più vecchi vengono tolti)
    maxTimbri: 2600,         // tetto di timbri per fotogramma: oltre, i timbri si diradano da soli
    maxDpr: 2                // risoluzione massima su schermi retina
  };

  /* ─────────────── 2. ELEMENTI DELLA PAGINA ─────────────── */
  const tela = document.getElementById("cursore");
  const albero = document.getElementById("albero");
  // POSSIBILE BUG: se manca il <canvas id="cursore"> resta la freccia normale
  if (!tela || !tela.getContext) {
    console.warn("cursore.js: manca <canvas id=\"cursore\"> nell'HTML, resta la freccia normale.");
    return;
  }
  const ctx = tela.getContext("2d");

  /* ─────────────── 3. STATO ─────────────── */
  let acceso = true;
  let visibile = false;           // il mouse è dentro alla finestra?
  let l = 0, a = 0, dpr = 1;      // misura del canvas (px CSS) e densità dello schermo
  let u = 1;                      // scala: quanti px veri vale 1 px del design
  let x = 0, y = 0;               // posizione del mouse
  let xPrima = 0, yPrima = 0;
  let fx = 0, fy = 0;             // posizione del PENNELLO: insegue il mouse con un poco di ritardo (vedi "morbido")
  let vx = 0, vy = 0;             // velocità ammorbidita (px veri al secondo)
  let angolo = 0;                 // direzione del movimento (radianti)
  let fretta = 0;                 // 0 = fermo o lento, 1 = velocità massima (ammorbidita)
  let sagoma = null;              // l'albero tutto bianco: serve per schiarire l'inchiostro che gli passa sopra (vedi creaSagoma)
  let punti = [];                 // la linea: { x, y, w, s, s0, t, secco, inizio }
  let lunghezza = 0;              // px percorsi in tutto (serve per la trama delle setole)
  let inizioTratto = 0;           // valore di "lunghezza" nel punto in cui è cominciata la pennellata in corso
  let tempo = 0;
  let ultimoTempo = 0;
  let idAnimazione = 0;
  let primoMovimento = true;
  let punte = null;               // le immagini della punta del pennello (vedi creaPunte)

  /* ─────────────── 4. PREPARAZIONE ─────────────── */
  function misura() {
    dpr = Math.min(OPZIONI.maxDpr, window.devicePixelRatio || 1);
    l = window.innerWidth;
    a = window.innerHeight;
    // (2026-11-18) Stessa unità del CSS (.scena): la più piccola tra larghezza / 1280 e altezza / 832
    u = Math.min(l / OPZIONI.larghezzaDesign, a / 832);
    tela.width = Math.round(l * dpr);
    tela.height = Math.round(a * dpr);
  }

  // Numero "a caso" ma sempre uguale per lo stesso n (da 0 a 1)
  function caso(n) {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }
  // Rumore morbido lungo una linea: valori da 0 a 1 che cambiano con continuità
  function rumore(p, seme) {
    const i = Math.floor(p), f = p - i;
    const m = f * f * (3 - 2 * f);
    return caso(i + seme * 57.3) * (1 - m) + caso(i + 1 + seme * 57.3) * m;
  }

  // (2026-11-16) La PUNTA del pennello: piccole immagini disegnate una volta sola all'avvio,
  // poi timbrate lungo il percorso. Sono 2: bagnata e secca, tutte e due nere (il bianco sull'albero si fa dopo, vedi schiarisciSuAlbero).
  // Ogni punta è un disco dal bordo ruvido attraversato da righe orizzontali (le setole):
  // ruotata nel senso di marcia, le righe dei timbri sovrapposti diventano righe lungo il tratto.
  function creaPunte() {
    const T = 128;                                   // misura dell'immagine (poi viene rimpicciolita al timbro)
    function una(secca) {
      const c = document.createElement("canvas");
      c.width = c.height = T;
      const g = c.getContext("2d");
      const img = g.createImageData(T, T);
      const v = 0;   // nero
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const rx = (i + 0.5) / T * 2 - 1, ry = (j + 0.5) / T * 2 - 1;   // da -1 a 1
          const d = Math.hypot(rx, ry), ang = Math.atan2(ry, rx);
          // Bordo ruvido: il raggio cambia con l'angolo (come la testa)
          const bordo = 0.84 + 0.07 * Math.sin(7 * ang + 1.3) + 0.05 * Math.sin(13 * ang + 4.1) + 0.03 * Math.sin(23 * ang);
          if (d >= bordo) continue;
          const morbidoBordo = Math.min(1, (bordo - d) / 0.05);   // (2026-11-16) bordo netto (prima 0.14, più sfumato)         // sfumatura verso il bordo
          // Setole: righe orizzontali di forza diversa (dipendono solo dall'altezza ry)
          const riga = 0.5 + 0.22 * Math.sin(ry * 21 + 1.1) + 0.16 * Math.sin(ry * 43 + 2.7) + 0.12 * Math.sin(ry * 71 + 0.4);
          let alfa;
          if (secca) {
            // Pennello secco: tra una setola e l'altra resta la carta vuota, ai lati di più
            const soglia = 0.42 + 0.18 * Math.abs(ry);
            alfa = Math.max(0, Math.min(1, (riga - soglia) / 0.16));
          } else {
            alfa = 1 - OPZIONI.setole * 0.45 * (1 - riga);              // bagnato: righe appena accennate
          }
          const k = (j * T + i) * 4;
          img.data[k] = img.data[k + 1] = img.data[k + 2] = v;
          img.data[k + 3] = Math.round(255 * Math.max(0, alfa) * morbidoBordo);
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    }
    punte = { nera: una(false), neraSecca: una(true) };
  }

  // Colore dell'inchiostro: sempre nero, con l'opacità data
  function nero(opacita) {
    return "rgba(0,0,0," + opacita.toFixed(3) + ")";
  }

  /* ─────────────── 5. LA TESTA ─────────────── */
  // Macchia dal bordo ruvido, centrata in (0, 0) del sistema attuale.
  // "quanto" = deformazione larga e lenta; "ruvido" = frastagliatura fitta del bordo.
  function macchiaRuvida(r, seme, t, quanto, ruvido) {
    const PUNTI = 64;
    ctx.beginPath();
    for (let i = 0; i < PUNTI; i++) {
      const g = i / PUNTI * Math.PI * 2;
      // Onde larghe: la forma generale respira
      const larga = Math.sin(2 * g + seme + t * 0.9) * 0.55 + Math.sin(3 * g + seme * 2.3 - t * 1.3) * 0.45;
      // Onde fitte: il bordo ruvido della carta, che si muove più piano
      const fitta = Math.sin(9 * g + seme * 1.9 + t * 0.6) * 0.4 +
                    Math.sin(14 * g - seme * 0.8 - t * 0.45) * 0.35 +
                    Math.sin(23 * g + seme * 3.7 + t * 0.3) * 0.25;
      const rr = r * (1 + quanto * larga + ruvido * fitta);
      // lineTo (linee dritte, non curve): lascia i piccoli spigoli del tratto ruvido
      if (i === 0) ctx.moveTo(Math.cos(g) * rr, Math.sin(g) * rr);
      else ctx.lineTo(Math.cos(g) * rr, Math.sin(g) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function disegnaTesta(R) {
    // In movimento la testa diventa ovale, più stretta nel senso di marcia (come nei disegni di Davide)
    const c = Math.cos(angolo), s = Math.sin(angolo);
    const sx = 1 - OPZIONI.schiaccia * fretta, sy = 1 + OPZIONI.schiaccia * 0.25 * fretta;
    const t = tempo * OPZIONI.vivo;
    // L'alone resta un poco indietro rispetto alla testa, verso la coda
    const dietro = R * 0.28 * fretta;

    // Strato 1: alone grigio largo e leggero
    ctx.setTransform(dpr * c * sx, dpr * s * sx, -dpr * s * sy, dpr * c * sy, (x - c * dietro) * dpr, (y - s * dietro) * dpr);
    ctx.fillStyle = nero(OPZIONI.alone);
    macchiaRuvida(R * 1.3, 3.1, t * 0.7, OPZIONI.ondeggia * 1.6, OPZIONI.ruvido * 1.4);
    // Strato 2: grigio medio, appena più grande del cuore
    ctx.setTransform(dpr * c * sx, dpr * s * sx, -dpr * s * sy, dpr * c * sy, (x - c * dietro * 0.4) * dpr, (y - s * dietro * 0.4) * dpr);
    ctx.fillStyle = nero(0.45);
    macchiaRuvida(R * 1.1, 1.7, t, OPZIONI.ondeggia * 1.2, OPZIONI.ruvido * 1.2);
    // Strato 3: cuore nero pieno
    ctx.setTransform(dpr * c * sx, dpr * s * sx, -dpr * s * sy, dpr * c * sy, x * dpr, y * dpr);
    ctx.fillStyle = nero(0.97);
    macchiaRuvida(R, 0.4, t, OPZIONI.ondeggia, OPZIONI.ruvido);
  }

  /* ─────────────── 6. LA PENNELLATA ─────────────── */
  // (2026-11-16) BIANCO SOPRA L'ALBERO, pixel per pixel.
  // Prima il colore si decideva un pezzo di linea alla volta: tra rami e vuoti delle chiome
  // la pennellata usciva a strisce bianche e nere (il "bug" segnalato da Davide).
  // Ora tutto l'inchiostro si disegna nero; poi, in un solo colpo, si ridipinge di bianco
  // SOLO l'inchiostro che cade sopra ai pixel disegnati dell'albero. Il confine segue il disegno esatto.

  // La sagoma: una copia dell'albero in cui ogni pixel disegnato è bianco (fatta una volta sola)
  function creaSagoma() {
    if (!albero || !albero.naturalWidth) return;
    // Mezza risoluzione dell'immagine originale: basta per il confine e pesa meno
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(albero.naturalWidth / 2));
    c.height = Math.max(1, Math.round(albero.naturalHeight / 2));
    const g = c.getContext("2d");
    g.drawImage(albero, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";     // tiene la forma dell'albero, cambia solo il colore
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    sagoma = c;
  }

  // L'albero si vede? (non è coperto dall'intro né dal foglio "tu chi sei?")
  function alberoScoperto() {
    const intro = document.getElementById("intro");
    if (intro && !intro.classList.contains("intro-finita")) return false;
    const foglio = document.getElementById("ricerca");
    if (foglio && !foglio.hidden) return false;
    // (2026-11-17) Pagina del ramo: con una persona aperta il ramo è coperto dal velo → cursore nero
    const persona = document.getElementById("persona");
    if (persona && !persona.hidden) return false;
    return true;
  }

  // Ridipinge di bianco l'inchiostro che sta sopra all'albero.
  // "source-atop" = disegna solo dove sul canvas c'è già qualcosa (cioè solo sopra all'inchiostro).
  function schiarisciSuAlbero() {
    if (!OPZIONI.biancoSuAlbero || !sagoma || !alberoScoperto()) return;
    const r = albero.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-atop";
    ctx.drawImage(sagoma, r.left, r.top, r.width, r.height);
    ctx.globalCompositeOperation = "source-over";   // si torna al disegno normale
    // POSSIBILE BUG: i rami si muovono col vento di pochissimo (2 px): il confine bianco/nero
    // segue l'albero fermo, quindi sui rami più alti può sbagliare di 1-2 px.
  }

  // Aggiunge alla linea il punto (px, py), solo se è abbastanza lontano dall'ultimo
  function aggiungiPunto(px, py, R, nuovoTratto) {
    const ultimo = punti.length ? punti[punti.length - 1] : null;
    let passo = 0;
    if (ultimo && !nuovoTratto) {
      passo = Math.hypot(px - ultimo.x, py - ultimo.y);
      if (passo < OPZIONI.passoPunti * u) return;
    }
    lunghezza += passo;
    if (nuovoTratto) inizioTratto = lunghezza;
    // Larghezza: larga andando piano, stretta andando veloce...
    let mezza = R * (OPZIONI.trattoLargo + (OPZIONI.trattoStretto - OPZIONI.trattoLargo) * fretta);
    // ...e in più cambia piano da sola, come la mano che preme a volte di più e a volte di meno
    mezza *= 1 - OPZIONI.pressione / 2 + OPZIONI.pressione * rumore(lunghezza / (R * 5), 99);
    punti.push({
      x: px, y: py, w: mezza, s: lunghezza, s0: inizioTratto, t: tempo,
      secco: fretta, inizio: !!nuovoTratto
    });
    if (punti.length > OPZIONI.maxPunti) punti.shift();
  }

  // Quanto è ancora visibile un punto della linea: 1 = pieno, 0 = sparito (in modo continuo, senza gradini)
  function vivo(p) {
    const eta = (tempo - p.t) / OPZIONI.trattoVita;
    if (eta >= 1) return 0;
    if (eta <= OPZIONI.trattoPieno) return 1;
    const q = 1 - (eta - OPZIONI.trattoPieno) / (1 - OPZIONI.trattoPieno);
    return q * q;
  }

  // Timbra la punta lungo tutta la linea.
  // Tra due punti della linea i timbri sono a distanza fissa: la larghezza, l'opacità e
  // la direzione passano in modo continuo dall'uno all'altro, quindi non ci sono giunture.
  function disegnaPennellata(R) {
    if (!punti.length || !punte) return;
    // La linea finisce al pennello, che è un poco indietro rispetto al mouse: per attaccarla alla testa
    // si aggiunge, solo per questo fotogramma, un ultimo punto sotto al mouse (poi si toglie).
    let finto = false;
    const ultimo = punti[punti.length - 1];
    const distanza = Math.hypot(x - ultimo.x, y - ultimo.y);
    if (visibile && distanza > 0.5) {
      punti.push({
        x: x, y: y, w: ultimo.w, s: ultimo.s + distanza, s0: ultimo.s0, t: tempo,
        secco: ultimo.secco, inizio: false
      });
      finto = true;
    }

    // Lunghezza totale da timbrare: se servirebbero troppi timbri, si diradano tutti un poco
    let tot = 0;
    for (let i = 1; i < punti.length; i++) {
      const p = punti[i];
      if (!p.inizio) tot += (p.s - punti[i - 1].s) / Math.max(0.8, OPZIONI.timbroPasso * p.w);
    }
    const dirada = Math.max(1, tot / OPZIONI.maxTimbri);

    let resto = 0;   // px avanzati dal segmento prima: i timbri restano a distanza regolare anche tra i segmenti
    for (let i = 1; i < punti.length; i++) {
      const a = punti[i - 1], b = punti[i];
      if (b.inizio) { resto = 0; continue; }          // qui comincia un'altra pennellata: niente ponte
      const dx = b.x - a.x, dy = b.y - a.y;
      const lung = Math.hypot(dx, dy);
      if (lung < 0.01) continue;
      const ang = Math.atan2(dy, dx);
      const c = Math.cos(ang), s = Math.sin(ang);
      const va = vivo(a), vb = vivo(b);
      if (va <= 0 && vb <= 0) { resto = 0; continue; }

      let d = resto;
      while (d < lung) {
        const f = d / lung;                           // da 0 (punto a) a 1 (punto b)
        const v = va + (vb - va) * f;                 // quanto è ancora vivo l'inchiostro qui
        const sx = a.x + dx * f, sy = a.y + dy * f;
        const ss = a.s + (b.s - a.s) * f;
        // Larghezza: a punta all'inizio della pennellata, più stretta man mano che si asciuga
        const avvio = Math.min(1, (ss - b.s0) / Math.max(1, R * OPZIONI.punta));
        // (2026-11-16) Bordo frastagliato: la larghezza trema lungo il percorso (onda fitta + onda larga)
        const trema = 1 + OPZIONI.frastaglia * ((rumore(ss / (R * 0.28), 7) - 0.5) * 1.3 + (rumore(ss / (R * 1.1), 13) - 0.5) * 0.7);
        const w = (a.w + (b.w - a.w) * f) * (0.12 + 0.88 * Math.pow(avvio, 0.7)) * (1 - OPZIONI.asciugaStringe * (1 - v)) * trema;
        const passo = Math.max(0.8, OPZIONI.timbroPasso * w) * dirada;

        if (v > 0.003 && w > 0.3) {
          // Opacità del singolo timbro: calcolata in modo che, sommando i timbri sovrapposti,
          // il tratto arrivi a "trattoOpacita" qualunque sia la distanza tra i timbri.
          // Il timbro è lungo w (metà della larghezza) nel senso di marcia: si sovrappone a circa w / passo timbri.
          const sovrapposti = Math.max(1, w / passo);
          // (2026-11-16) Come nella calligrafia: asciugando l'inchiostro resta NERO e si riga
          // (compaiono le righe vuote delle setole), e solo alla fine sbiadisce.
          const forza = Math.min(0.985, OPZIONI.trattoOpacita * Math.pow(v, 0.45));
          const alfa = 1 - Math.pow(1 - forza, 1 / sovrapposti);
          const secco = Math.min(1, (a.secco + (b.secco - a.secco) * f) * OPZIONI.secco * 1.4 + (1 - v) * OPZIONI.asciugaRighe);
          // Timbro ruotato nel senso di marcia: largo 2w di lato, lungo w nel senso di marcia
          ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, sx * dpr, sy * dpr);
          if (secco < 0.98) {
            ctx.globalAlpha = alfa * (1 - secco);
            ctx.drawImage(punte.nera, -w * 0.5, -w, w, w * 2);
          }
          if (secco > 0.02) {
            ctx.globalAlpha = Math.min(1, alfa * secco * 1.25);
            ctx.drawImage(punte.neraSecca, -w * 0.5, -w, w, w * 2);
          }
        }
        d += passo;
      }
      resto = d - lung;
    }
    ctx.globalAlpha = 1;
    if (finto) punti.pop();
  }

  /* ─────────────── 7. UN FOTOGRAMMA ─────────────── */
  function fotogramma(adesso) {
    const dt = Math.min(0.05, Math.max(0.001, (adesso - ultimoTempo) / 1000));   // secondi dall'ultimo fotogramma
    ultimoTempo = adesso;
    tempo += dt;
    const R = OPZIONI.raggio * u;

    // 7a. Movimento: velocità ammorbidita, direzione e "fretta" (da 0 a 1)
    const k = 1 - Math.exp(-14 * dt);
    vx += ((x - xPrima) / dt - vx) * k;
    vy += ((y - yPrima) / dt - vy) * k;
    xPrima = x;
    yPrima = y;
    const velocita = Math.hypot(vx, vy);
    if (velocita > 20 * u) angolo = Math.atan2(vy, vx);
    const frettaOra = Math.min(1, velocita / (OPZIONI.velocitaMassima * u));
    fretta += (frettaOra - fretta) * (1 - Math.exp(-9 * dt));   // la larghezza cambia in modo morbido

    // 7b. La linea: nuovo punto se il mouse si è mosso; via i punti ormai spariti
    // Il pennello (fx, fy) insegue il mouse con un ritardo morbido: è questo che arrotonda
    // gli spigoli e rende il gesto fluido. Si avanza a piccoli passi (4 per fotogramma),
    // così anche nei movimenti veloci la curva resta tonda e non a segmenti.
    if (visibile) {
      const PASSI = 4;
      const q = OPZIONI.morbido > 0 ? 1 - Math.exp(-(dt / PASSI) / OPZIONI.morbido) : 1;
      for (let i = 0; i < PASSI; i++) {
        fx += (x - fx) * q;
        fy += (y - fy) * q;
        aggiungiPunto(fx, fy, R, false);
      }
    }
    while (punti.length && tempo - punti[0].t >= OPZIONI.trattoVita) punti.shift();

    // 7d. Disegno: si cancella tutto e si ridisegna (pennellata sotto, testa sopra)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tela.width, tela.height);
    disegnaPennellata(R);
    if (visibile) disegnaTesta(R);
    schiarisciSuAlbero();   // per ultimo: bianco dove l'inchiostro copre l'albero

    // 7e. Continua finché c'è qualcosa da disegnare (da ferma la testa si muove: resta acceso).
    // A mouse fuori dalla finestra e linea sparita si mette in pausa.
    if (visibile || punti.length) idAnimazione = requestAnimationFrame(fotogramma);
    else { idAnimazione = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height); }
  }

  function parti() {
    if (idAnimazione) return;
    ultimoTempo = performance.now();
    idAnimazione = requestAnimationFrame(fotogramma);
  }

  /* ─────────────── 8. EVENTI ─────────────── */
  function alMovimento(e) {
    // Solo mouse e penna: col dito (touch) non c'è cursore
    if (!acceso || e.pointerType === "touch") return;
    x = e.clientX;
    y = e.clientY;
    if (primoMovimento) {
      // Primo movimento (o rientro nella finestra): comincia una pennellata nuova da qui,
      // senza una riga che attraversa lo schermo dal punto di uscita
      primoMovimento = false;
      xPrima = x;
      yPrima = y;
      vx = vy = 0;
      fretta = 0;
      fx = x;
      fy = y;
      aggiungiPunto(x, y, OPZIONI.raggio * u, true);
      document.documentElement.classList.add("cursore-attivo");   // nasconde la freccia del sistema
    }
    visibile = true;
    parti();
  }

  // Il mouse esce dalla finestra: la testa sparisce, la linea finisce di asciugarsi
  function allUscita() {
    visibile = false;
    primoMovimento = true;
  }

  window.addEventListener("pointermove", alMovimento, { passive: true });
  document.documentElement.addEventListener("pointerleave", allUscita);
  window.addEventListener("resize", misura);
  misura();
  creaPunte();
  // La sagoma si crea quando l'immagine dell'albero è caricata
  if (albero) {
    if (albero.complete && albero.naturalWidth) creaSagoma();
    else albero.addEventListener("load", creaSagoma, { once: true });
  }

  /* ─────────────── 9. COMANDI PER LA CONSOLE ─────────────── */
  window.cursore = {
    opzioni: OPZIONI,
    imposta: function (nuove) { Object.assign(OPZIONI, nuove || {}); misura(); creaPunte(); },
    spegni: function () {
      acceso = false;
      visibile = false;
      punti = [];
      document.documentElement.classList.remove("cursore-attivo");
    },
    accendi: function () { acceso = true; primoMovimento = true; }
  };
})();
