# L'albero della memoria

*Italiano · [English](#english)*

Sito web creativo di Davide Ballabio, progetto d'esame del biennio di Grafica (Accademia di Belle Arti).

Il tema assegnato è il rapporto tra **memoria e corpo**. L'albero della memoria raccoglie la famiglia: ciò che gli antenati hanno vissuto contribuisce a ciò che sei. Più che i ricordi diretti, contano i ricordi inconsapevoli: come pensiamo, come percepiamo. Il sito non dà risposte: mette in dubbio la relazione tra il te presente e la tua famiglia passata.

## Il percorso

1. **Nebbia.** La pagina si apre coperta di nebbia: al click la nebbia si dirama verso l'albero e il titolo si scrive a inchiostro.
2. **L'albero.** La nebbia a particelle si sposta col cursore e col vento, passando davanti e dietro al tronco. Il cursore è un pennello a inchiostro.
3. **"Tu chi sei?"** Cliccando l'albero compare un foglio: si scrivono nome e cognome e si preme *Invia*.
4. **Il ramo.** La scena si avvicina all'albero ed entra nel ramo della famiglia: 31 anelli, cinque generazioni (tu, i genitori, i nonni, i bisnonni, i trisnonni).
5. **Gli antenati.** All'inizio si apre solo il primo anello (tu). Ogni persona aperta accende i suoi due genitori. La pagina della persona si apre come un rotolo appeso.
6. **I trisnonni** restano sotto la nebbia: irraggiungibili.

## Dati e privacy

Questa versione è **generica**: nessun dato reale. I parenti mostrano solo il loro ruolo (Papà, Nonna…) e un testo segnaposto. Nome e cognome scritti nel foglio servono solo nella pagina aperta: non vengono salvati.

I dati delle persone si scrivono in `assets/js/persone.js` (vedi le istruzioni dentro il file). Dati e foto reali vanno in `assets/js/persone_locale.js` e `assets/img/persone/`, esclusi da git.

## Tecnologie

HTML, CSS e JavaScript, senza librerie. Nebbia, rami e cursore sono disegnati su `<canvas>`.

## Come aprirlo

Serve un piccolo server locale (per esempio XAMPP, oppure `python3 -m http.server` nella cartella), poi si apre `index.html` dal browser. Aprendo il file con doppio click (`file://`) il browser blocca la lettura dei pixel e nebbia e albero non funzionano.

## Limiti noti

- Il sito è pensato solo per lo schermo di un computer: la versione per telefono non è prevista (scelta di progetto).
- Lo zoom del browser non ingrandisce i testi: la composizione segue la misura della finestra.
- Il font del titolo (**Amanojaku**, tkzgraphic) non è incluso: senza il font installato si vede il font di riserva.
- Il sito si usa con il mouse; da tastiera solo in parte.

## Crediti e licenza

- Ideazione, disegni e grafica: Davide Ballabio.
- Font: Amanojaku (tkzgraphic, non incluso), Anuphan (Google Fonts).
- Musica: "First Light Temple" di djovan, da [Pixabay](https://pixabay.com/music/world-first-light-temple-575223/), con la [Pixabay Content License](https://pixabay.com/service/license-summary/). Il file **non è incluso** (la licenza non permette di ridistribuirlo così com'è): per sentirla, scaricala da Pixabay e salvala come `assets/audio/musica.mp3`.
- Codice con licenza MIT; disegni e immagini tutti i diritti riservati. Dettagli in [LICENSE](LICENSE).

---

## English

*[Italiano](#lalbero-della-memoria) · English*

A creative website by Davide Ballabio, exam project for the Master's course in Graphic Design (Academy of Fine Arts).

The assigned theme is the relationship between **memory and the body**. The tree of memory gathers the family: what our ancestors lived through contributes to who we are. More than direct memories, what matters are unconscious ones: how we think, how we perceive. The site gives no answers: it questions the relationship between your present self and your past family.

### The journey

1. **Fog.** The page opens covered in fog: on click, the fog branches out towards the tree and the title is written in ink.
2. **The tree.** The particle fog moves with the cursor and the wind, passing in front of and behind the trunk. The cursor is an ink brush.
3. **"Who are you?"** Clicking the tree shows a sheet of paper: you write your first and last name and press *Invia* (Send).
4. **The branch.** The scene zooms into the tree and enters the family branch: 31 rings, five generations (you, parents, grandparents, great-grandparents, great-great-grandparents).
5. **The ancestors.** At first only the first ring (you) can be opened. Each person you open lights up their two parents. A person's page opens like a hanging scroll.
6. **The great-great-grandparents** stay under the fog: out of reach.

### Data and privacy

This version is **generic**: no real data. Relatives only show their role (Dad, Grandma…) and placeholder text. The name typed on the sheet is only used on the open page: it is not saved.

People's data is written in `assets/js/persone.js` (see the instructions inside the file). Real data and photos go in `assets/js/persone_locale.js` and `assets/img/persone/`, which are excluded from git.

### Technologies

HTML, CSS and JavaScript, no libraries. Fog, branches and cursor are drawn on `<canvas>`.

### How to open it

You need a small local server (for example XAMPP, or `python3 -m http.server` in the folder), then open `index.html` in the browser. Opening the file by double-clicking (`file://`) makes the browser block pixel reading, and the fog and tree will not work.

### Known limitations

- The site is meant for computer screens only: a phone version is not planned (design choice).
- Browser zoom does not enlarge text: the composition follows the window size.
- The title font (**Amanojaku**, tkzgraphic) is not included: without it installed, a fallback font is shown.
- The site is meant for mouse use; keyboard use is only partial.
- The interface is in Italian.

### Credits and license

- Concept, drawings and design: Davide Ballabio.
- Fonts: Amanojaku (tkzgraphic, not included), Anuphan (Google Fonts).
- Music: "First Light Temple" by djovan, from [Pixabay](https://pixabay.com/music/world-first-light-temple-575223/), under the [Pixabay Content License](https://pixabay.com/service/license-summary/). The file is **not included** (the license does not allow redistributing it as is): to hear it, download it from Pixabay and save it as `assets/audio/musica.mp3`.
- Code under the MIT License; artwork and images all rights reserved. Details in [LICENSE](LICENSE).
