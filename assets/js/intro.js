/* ═══════════════════════════════════════════════════════════════
   INTRO — L'albero della memoria
   ───────────────────────────────────────────────────────────────
   COSA FA
   1. All'apertura la nebbia copre tutta la pagina: un velo chiaro con tante
      nuvolette morbide che scivolano piano col vento.
   2. Al click con qualsiasi pulsante del mouse o con qualsiasi tasto la nebbia si dirama verso l'albero:
      (2026-11-15) al centro c'è la scritta "clicca con qualsiasi pulsante", che svanisce al click.
      ogni nuvoletta corre lungo una curva verso un punto dell'albero, rimpicciolisce
      e svanisce, come se l'albero la assorbisse. Intanto il velo si dirada.
   3. Quando la nebbia è sparita, l'intro si toglie e manda l'evento "intro:fine":
      scrittura.js lo aspetta per far scrivere il titolo accanto all'albero.
   La musica parte con questo stesso click (lo gestisce musica.js).

   SENZA JAVASCRIPT l'intro non compare (vedi <noscript> in index.html).
   Se il sistema chiede meno animazioni, al click la nebbia sparisce subito.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─────────────── 1. OPZIONI (tutte personalizzabili) ─────────────── */
  const OPZIONI = {
    intro: "#intro",              // il pulsante a tutto schermo che contiene la nebbia
    tela: "#nebbiaIntro",         // il canvas della nebbia dell'intro
    albero: "#albero",            // l'immagine dell'albero (serve la sua sagoma per i punti d'arrivo)
    larghezzaDesign: 1280,

    /* ASPETTO */
    nuvolette: 650,               // quante nuvolette (più = nebbia più ricca ma più pesante)
    raggioMin: 50,                // raggio minimo di una nuvoletta (px del design)
    raggioMax: 150,               // raggio massimo
    colori: ["#ffffff", "#f3f7f9", "#e8f0f4", "#dfe9ef"],   // bianco → azzurro chiarissimo
    opacita: 0.55,                // opacità di ogni nuvoletta
    velo: 0.9,                    // opacità del velo uniforme sotto le nuvolette (copre la scena)
    veloColore: "250,250,247",    // colore del velo (r,g,b): quasi uguale alla carta

    /* A RIPOSO */
    deriva: 10,                   // velocità con cui scivolano (px del design al secondo)
    direzione: -1,                // -1 = verso sinistra (come il vento della nebbia), 1 = destra

    /* AL CLICK: la nebbia si dirama verso l'albero */
    durataMin: 2.2,               // secondi minimi che impiega una nuvoletta ad arrivare
    durataMax: 3.4,               // secondi massimi
    ritardoMax: 0.9,              // le nuvolette non partono tutte insieme: ritardo massimo
    curva: 0.45,                  // quanto sono curvi i filamenti (0 = dritti, 1 = molto curvi)
    rimpicciolisci: 0.9,          // quanto rimpicciolisce arrivando (0 = niente, 1 = sparisce in un punto)
    veloDurata: 1.8,              // secondi in cui il velo uniforme si dirada

    risoluzione: 0.5,             // 0.5 = canvas a metà risoluzione (la nebbia è sfumata: non si nota)
    rispettaRiduciMovimento: true
  };

  /* ─────────────── 2. PREPARAZIONE ─────────────── */
  const intro = document.querySelector(OPZIONI.intro);
  const tela = document.querySelector(OPZIONI.tela);
  const albero = document.querySelector(OPZIONI.albero);
  if (!intro || !tela) return;   // niente intro nella pagina: scrittura.js parte da sola

  const ctx = tela.getContext("2d");
  const riduci = OPZIONI.rispettaRiduciMovimento &&
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let l = 0, a = 0, scala = 1;
  let nuvolette = [];
  let timbri = [];            // una nuvoletta sfumata già disegnata per ogni colore
  let puntiAlbero = [];       // punti dell'albero (px dello schermo) dove arriva la nebbia
  let fase = "attesa";        // "attesa" → "via" (dopo il click) → "fine"
  let inizioVia = 0;
  let ultimo = 0;
  let id = 0;

  /* ── 2a. Timbri: un cerchio sfumato per ogni colore, disegnato una volta sola ── */
  function preparaTimbri() {
    timbri = OPZIONI.colori.map(function (colore) {
      const t = document.createElement("canvas");
      t.width = t.height = 128;
      const c = t.getContext("2d");
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, colore);
      g.addColorStop(1, colore + "00");   // stesso colore, trasparente (formato #rrggbbaa)
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      return t;
    });
  }

  /* ── 2b. Punti d'arrivo: pixel pieni dell'albero, presi a caso ──
     POSSIBILE BUG: se l'immagine dell'albero non è ancora caricata, la nebbia va verso il centro dell'albero. */
  function preparaPuntiAlbero() {
    puntiAlbero = [];
    if (!albero || !albero.naturalWidth) return;
    const r = albero.getBoundingClientRect();
    const pl = 160, pa = Math.round(160 * albero.naturalHeight / albero.naturalWidth);
    const c = document.createElement("canvas");
    c.width = pl; c.height = pa;
    const cc = c.getContext("2d", { willReadFrequently: true });
    cc.drawImage(albero, 0, 0, pl, pa);
    const dati = cc.getImageData(0, 0, pl, pa).data;
    for (let y = 0; y < pa; y++) {
      for (let x = 0; x < pl; x++) {
        if (dati[(y * pl + x) * 4 + 3] > 140) {
          puntiAlbero.push({ x: r.left + (x + 0.5) / pl * r.width, y: r.top + (y + 0.5) / pa * r.height });
        }
      }
    }
  }

  function puntoAlbero() {
    if (puntiAlbero.length) return puntiAlbero[(Math.random() * puntiAlbero.length) | 0];
    const r = albero ? albero.getBoundingClientRect() : { left: 0, top: 0, width: l, height: a };
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* ── 2c. Misura e crea le nuvolette sparse su tutto lo schermo ── */
  function misura() {
    l = window.innerWidth;
    a = window.innerHeight;
    // (2026-11-18) Stessa unità del CSS (.scena): la più piccola tra larghezza / 1280 e altezza / 832
    scala = Math.min(l / OPZIONI.larghezzaDesign, a / 832);
    tela.width = Math.max(1, Math.round(l * OPZIONI.risoluzione));
    tela.height = Math.max(1, Math.round(a * OPZIONI.risoluzione));
  }

  function creaNuvolette() {
    nuvolette = [];
    for (let i = 0; i < OPZIONI.nuvolette; i++) {
      nuvolette.push({
        x: Math.random() * l,
        y: Math.random() * a,
        r: (OPZIONI.raggioMin + Math.random() * (OPZIONI.raggioMax - OPZIONI.raggioMin)) * scala,
        timbro: (Math.random() * timbri.length) | 0,
        lentezza: 0.5 + Math.random(),        // non scivolano tutte alla stessa velocità
        // riempiti al click:
        da: null, controllo: null, a: null, ritardo: 0, durata: 1
      });
    }
  }

  /* ── 2d. Al click: ogni nuvoletta riceve la sua curva verso un punto dell'albero ── */
  function diramaVersoAlbero() {
    preparaPuntiAlbero();
    nuvolette.forEach(function (n) {
      const arrivo = puntoAlbero();
      const dx = arrivo.x - n.x, dy = arrivo.y - n.y;
      const lato = Math.random() < 0.5 ? -1 : 1;
      const piega = OPZIONI.curva * (0.3 + Math.random() * 0.7) * lato;
      n.da = { x: n.x, y: n.y };
      n.a = arrivo;
      // Punto di controllo della curva: a metà strada, spostato di lato → filamenti curvi
      n.controllo = { x: n.x + dx * 0.5 - dy * piega, y: n.y + dy * 0.5 + dx * piega };
      n.ritardo = Math.random() * OPZIONI.ritardoMax;
      n.durata = OPZIONI.durataMin + Math.random() * (OPZIONI.durataMax - OPZIONI.durataMin);
    });
  }

  /* ─────────────── 3. DISEGNO ─────────────── */
  function lisciaInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lisciaFine(t, da) { t = Math.max(0, Math.min(1, (t - da) / (1 - da))); return t * t * (3 - 2 * t); }

  function disegna(secondiVia) {
    const R = OPZIONI.risoluzione;
    ctx.clearRect(0, 0, tela.width, tela.height);

    // Velo uniforme: pieno in attesa, si dirada dopo il click
    const velo = fase === "attesa" ? OPZIONI.velo
      : OPZIONI.velo * (1 - Math.min(1, secondiVia / OPZIONI.veloDurata));
    if (velo > 0) {
      ctx.fillStyle = "rgba(" + OPZIONI.veloColore + "," + velo + ")";
      ctx.fillRect(0, 0, tela.width, tela.height);
    }

    let vive = 0;
    for (let i = 0; i < nuvolette.length; i++) {
      const n = nuvolette[i];
      let x = n.x, y = n.y, r = n.r, alfa = OPZIONI.opacita;

      if (fase !== "attesa") {
        // Posizione lungo la curva (Bézier quadratica) da 0 a 1
        const t = Math.max(0, Math.min(1, (secondiVia - n.ritardo) / n.durata));
        if (t >= 1) continue;   // arrivata e assorbita
        const e = lisciaInOut(t);
        const u = 1 - e;
        x = u * u * n.da.x + 2 * u * e * n.controllo.x + e * e * n.a.x;
        y = u * u * n.da.y + 2 * u * e * n.controllo.y + e * e * n.a.y;
        r = n.r * (1 - OPZIONI.rimpicciolisci * e);
        alfa = OPZIONI.opacita * (1 - lisciaFine(t, 0.55));   // svanisce nell'ultimo tratto
      }
      vive++;
      const lato = r * 2 * R;
      ctx.globalAlpha = alfa;
      ctx.drawImage(timbri[n.timbro], x * R - lato / 2, y * R - lato / 2, lato, lato);
    }
    ctx.globalAlpha = 1;
    return vive;
  }

  /* ─────────────── 4. CICLO ─────────────── */
  function fotogramma(adesso) {
    const dt = Math.min(0.05, (adesso - ultimo) / 1000 || 0.016);
    ultimo = adesso;

    if (fase === "attesa") {
      // Le nuvolette scivolano col vento e rientrano dal lato opposto
      const v = OPZIONI.deriva * scala * OPZIONI.direzione;
      nuvolette.forEach(function (n) {
        n.x += v * n.lentezza * dt;
        if (n.x < -n.r) n.x += l + n.r * 2;
        else if (n.x > l + n.r) n.x -= l + n.r * 2;
      });
      disegna(0);
    } else {
      const vive = disegna((adesso - inizioVia) / 1000);
      if (vive === 0 && (adesso - inizioVia) / 1000 > OPZIONI.veloDurata) { finisci(); return; }
    }
    id = requestAnimationFrame(fotogramma);
  }

  /* ── Fine dell'intro: si toglie e avvisa scrittura.js ── */
  function finisci() {
    fase = "fine";
    cancelAnimationFrame(id);
    intro.classList.add("intro-finita");
    intro.setAttribute("aria-hidden", "true");
    window.removeEventListener("keydown", alClick);
    document.dispatchEvent(new CustomEvent("intro:fine"));
  }

  /* ── (2026-11-15) Qualsiasi pulsante del mouse o qualsiasi tasto fa entrare ──
     Manda subito "intro:entra": musica.js lo usa per partire nello stesso gesto
     (i browser permettono l'audio solo dentro un gesto del visitatore). */
  function alClick(e) {
    if (fase !== "attesa") return;
    // Tasti che da soli non sono un gesto per il browser (Shift, Ctrl, Alt, Cmd, Esc): si ignorano
    // POSSIBILE BUG: con questi tasti la musica non potrebbe partire, quindi non fanno entrare.
    if (e && e.type === "keydown" && /^(Shift|Control|Alt|Meta|Escape|CapsLock|Fn)$/.test(e.key)) return;
    // (2026-11-18) Le combinazioni con Cmd/Ctrl/Alt (es. Cmd+R per ricaricare) non fanno entrare:
    // prima Cmd+R apriva l'intro e faceva partire la musica un attimo prima che la pagina si ricaricasse.
    if (e && e.type === "keydown" && (e.metaKey || e.ctrlKey || e.altKey)) return;
    if (e && e.preventDefault) e.preventDefault();
    intro.classList.add("intro-via");                  // la scritta centrale svanisce
    // (2026-11-18) "daTasto" dice a musica.js se si è entrati con un tasto: in quel caso la musica NON parte
    // (richiesta di Davide: la musica parte solo al click iniziale)
    document.dispatchEvent(new CustomEvent("intro:entra", { detail: { daTasto: !!(e && e.type === "keydown") } }));
    if (riduci) { finisci(); return; }
    fase = "via";
    inizioVia = performance.now();
    diramaVersoAlbero();
  }

  /* ─────────────── 5. AVVIO ─────────────── */
  misura();
  preparaTimbri();
  creaNuvolette();
  disegna(0);                               // prima nebbia disegnata SUBITO: niente lampo della scena
  intro.classList.add("intro-pronta");     // da qui il fondo pieno del CSS lascia il posto al canvas
  // (2026-11-15) Qualsiasi pulsante del mouse (sinistro, destro, centrale) e qualsiasi tasto
  intro.addEventListener("pointerdown", alClick);
  window.addEventListener("keydown", alClick);
  intro.addEventListener("contextmenu", function (e) { if (fase !== "fine") e.preventDefault(); });   // niente menu col destro
  intro.focus({ preventScroll: true });
  window.addEventListener("resize", function () {
    if (fase !== "attesa") return;
    misura();
    creaNuvolette();
  });
  ultimo = performance.now();
  if (riduci) disegna(0);                   // nebbia ferma, sparisce al click
  else id = requestAnimationFrame(fotogramma);

  window.intro = { opzioni: OPZIONI, entra: alClick };
})();
