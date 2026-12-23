#!/usr/bin/env node
// pwa.mjs - trasforma una pagina HTML in un'app installabile su iPhone e Android.
//
// Uso:
//   node pwa.mjs <cartella> --nome "Lista spesa" [--breve "Spesa"] [--colore "#0f766e"]
//                           [--icona "S"] [--descrizione "..."]
//
// Nella cartella deve esserci gia' index.html (una pagina sola, scritta da Claude).
// Lo script, senza installare niente:
//   1. salva una copia intatta in artefatto.html (quella da incollare in Claude per avere un artefatto);
//   2. scrive manifest.webmanifest, sw.js (il pezzo che la fa funzionare senza rete),
//      icon-192.png, icon-512.png, apple-touch-icon.png (180);
//   3. inietta in index.html il blocco di tag che serve all'installazione, fra due marcatori,
//      senza toccare il resto. Rilanciarlo due volte non duplica niente.
//
// Niente dipendenze: solo Node 18+ (zlib e crypto sono dentro Node).

import { readFileSync, writeFileSync, existsSync, statSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

// ---------------------------------------------------------------- argomenti

const argv = process.argv.slice(2);
function opzione(nome, difetto = null) {
  const i = argv.indexOf('--' + nome);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : difetto;
}
const cartella = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1]?.startsWith('--') !== true);

if (!cartella) {
  console.error('Uso: node pwa.mjs <cartella> --nome "Nome dell\'app" [--breve ...] [--colore #0f766e] [--icona S]');
  process.exit(1);
}
const dir = resolve(cartella);
if (!existsSync(dir) || !statSync(dir).isDirectory()) {
  console.error(`La cartella ${cartella} non esiste.`);
  process.exit(1);
}
const indexPath = join(dir, 'index.html');
if (!existsSync(indexPath)) {
  console.error(`Dentro ${cartella} manca index.html: prima si scrive la pagina, poi si lancia questo.`);
  process.exit(1);
}

const nome = opzione('nome');
if (!nome) {
  console.error('Manca --nome "Nome dell\'app".');
  process.exit(1);
}
const breve = (opzione('breve') || nome).slice(0, 12);
const descrizione = opzione('descrizione') || nome;
const colore = normalizzaColore(opzione('colore', '#0f766e'));
const icona = (opzione('icona') || primaLettera(nome)).slice(0, 2).toUpperCase();

function primaLettera(t) {
  const m = String(t).normalize('NFD').replace(/[^A-Za-z0-9]/g, '');
  return m ? m[0].toUpperCase() : 'A';
}
function normalizzaColore(c) {
  let v = String(c).trim();
  if (!v.startsWith('#')) v = '#' + v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) v = '#' + v.slice(1).split('').map((x) => x + x).join('');
  if (!/^#[0-9a-fA-F]{6}$/.test(v)) {
    console.error(`Colore non valido: ${c}. Ne serve uno tipo #0f766e.`);
    process.exit(1);
  }
  return v.toLowerCase();
}
function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

// ------------------------------------------------------------------ le icone
// Un PNG scritto a mano: sfondo con gli angoli arrotondati nel colore scelto e
// sopra una o due lettere bianche. Nessuna libreria, nessun font di sistema:
// le lettere sono disegnate da una matrice 5x7, cosi' il risultato e' sempre
// identico su Windows e su Mac.

const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01110', '10001', '10000', '01110', '00001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
};

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(tipo, dati) {
  const lun = Buffer.alloc(4);
  lun.writeUInt32BE(dati.length);
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dati]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([lun, corpo, crc]);
}

// pixel: funzione (x, y) -> [r, g, b, a]
function png(lato, pixel) {
  const righe = [];
  for (let y = 0; y < lato; y++) {
    const riga = Buffer.alloc(1 + lato * 4); // 1 byte di filtro (0 = nessuno) + i pixel
    for (let x = 0; x < lato; x++) {
      const [r, g, b, a] = pixel(x, y);
      riga[1 + x * 4] = r;
      riga[2 + x * 4] = g;
      riga[3 + x * 4] = b;
      riga[4 + x * 4] = a;
    }
    righe.push(riga);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lato, 0);
  ihdr.writeUInt32BE(lato, 4);
  ihdr[8] = 8; // bit per canale
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(righe), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Disegna l'icona: sfondo pieno (angoli arrotondati solo per le icone "qualunque",
// iOS e Android ritagliano da soli) e le lettere bianche al centro.
function disegnaIcona(lato, { pieno = false } = {}) {
  const [r, g, b] = rgb(colore);
  const raggio = pieno ? 0 : Math.round(lato * 0.22);

  // la griglia delle lettere: 5x7 per carattere, 1 colonna di spazio fra due
  const colonne = icona.length * 5 + (icona.length - 1);
  const scala = Math.max(1, Math.floor((lato * (pieno ? 0.42 : 0.46)) / Math.max(colonne, 7)));
  const largTesto = colonne * scala;
  const altTesto = 7 * scala;
  const x0 = Math.round((lato - largTesto) / 2);
  const y0 = Math.round((lato - altTesto) / 2);

  const acceso = new Set();
  icona.split('').forEach((ch, i) => {
    const glifo = FONT[ch] || FONT.A;
    for (let ry = 0; ry < 7; ry++) {
      for (let rx = 0; rx < 5; rx++) {
        if (glifo[ry][rx] === '1') {
          for (let sy = 0; sy < scala; sy++) {
            for (let sx = 0; sx < scala; sx++) {
              acceso.add(`${x0 + (i * 6 + rx) * scala + sx},${y0 + ry * scala + sy}`);
            }
          }
        }
      }
    }
  });

  return png(lato, (x, y) => {
    // angoli arrotondati
    if (raggio > 0) {
      const cx = x < raggio ? raggio : x >= lato - raggio ? lato - raggio - 1 : x;
      const cy = y < raggio ? raggio : y >= lato - raggio ? lato - raggio - 1 : y;
      if ((x - cx) ** 2 + (y - cy) ** 2 > raggio ** 2) return [0, 0, 0, 0];
    }
    if (acceso.has(`${x},${y}`)) return [255, 255, 255, 255];
    return [r, g, b, 255];
  });
}

// -------------------------------------------------------------- i file dell'app

const stampo = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');

const FILE_IN_CACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

const manifest = {
  name: nome,
  short_name: breve,
  description: descrizione,
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#ffffff',
  theme_color: colore,
  lang: 'it',
  icons: [
    { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: './icon-512-pieno.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

const sw = `// sw.js - generato da pwa.mjs. Fa funzionare "${nome}" anche senza rete.
// Versione ${stampo}: cambiandola, al prossimo avvio l'app si aggiorna da sola.
const CACHE = 'app-${stampo}';
const FILE = ${JSON.stringify(FILE_IN_CACHE, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then((salvato) => {
      const dalla_rete = fetch(req)
        .then((risposta) => {
          if (risposta && risposta.status === 200 && risposta.type === 'basic') {
            const copia = risposta.clone();
            caches.open(CACHE).then((c) => c.put(req, copia));
          }
          return risposta;
        })
        .catch(() => salvato);
      return salvato || dalla_rete;
    })
  );
});
`;

const BLOCCO_INIZIO = '<!-- app: inizio blocco automatico (lo scrive pwa.mjs, non modificarlo a mano) -->';
const BLOCCO_FINE = '<!-- app: fine blocco automatico -->';

function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function blocco(conViewport) {
  return [
    BLOCCO_INIZIO,
    conViewport
      ? '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
      : null,
    `<meta name="theme-color" content="${colore}">`,
    `<meta name="description" content="${esc(descrizione)}">`,
    '<link rel="manifest" href="./manifest.webmanifest">',
    '<link rel="apple-touch-icon" href="./apple-touch-icon.png">',
    '<link rel="icon" href="./icon-192.png" type="image/png">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    `<meta name="apple-mobile-web-app-title" content="${esc(breve)}">`,
    '<script>',
    "if ('serviceWorker' in navigator) {",
    "  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));",
    '}',
    '</script>',
    BLOCCO_FINE,
  ]
    .filter(Boolean)
    .map((r) => '  ' + r)
    .join('\n');
}

// -------------------------------------------------------------------- scrittura

let html = readFileSync(indexPath, 'utf8');

// 1. la copia intatta, da incollare in Claude per farne un artefatto
const artefatto = join(dir, 'artefatto.html');
const giaIniettato = html.includes(BLOCCO_INIZIO);
if (!giaIniettato || !existsSync(artefatto)) {
  const pulito = giaIniettato
    ? html.replace(new RegExp(`\\s*${BLOCCO_INIZIO}[\\s\\S]*?${BLOCCO_FINE}`), '')
    : html;
  writeFileSync(artefatto, pulito, 'utf8');
}

// 2. i file dell'app
writeFileSync(join(dir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
writeFileSync(join(dir, 'sw.js'), sw, 'utf8');
writeFileSync(join(dir, 'icon-192.png'), disegnaIcona(192));
writeFileSync(join(dir, 'icon-512.png'), disegnaIcona(512));
writeFileSync(join(dir, 'icon-512-pieno.png'), disegnaIcona(512, { pieno: true }));
writeFileSync(join(dir, 'apple-touch-icon.png'), disegnaIcona(180, { pieno: true }));

// 3. il blocco dentro index.html, una volta sola
const haViewport = /<meta[^>]+name=["']viewport["']/i.test(
  html.replace(new RegExp(`${BLOCCO_INIZIO}[\\s\\S]*?${BLOCCO_FINE}`), '')
);
const nuovo = blocco(!haViewport);

if (giaIniettato) {
  html = html.replace(new RegExp(`${BLOCCO_INIZIO}[\\s\\S]*?${BLOCCO_FINE}`), nuovo.trimStart());
} else if (/<\/head>/i.test(html)) {
  html = html.replace(/<\/head>/i, `${nuovo}\n</head>`);
} else if (/<html[^>]*>/i.test(html)) {
  html = html.replace(/<html[^>]*>/i, (m) => `${m}\n<head>\n${nuovo}\n</head>`);
} else {
  html = `<!doctype html>\n<html lang="it">\n<head>\n${nuovo}\n</head>\n<body>\n${html}\n</body>\n</html>`;
}
writeFileSync(indexPath, html, 'utf8');

// senza .nojekyll e con un nome di file strano certi hosting saltano i file con l'underscore:
// qui non ce ne sono, ma il file non costa niente e toglie un problema in futuro.
writeFileSync(join(dir, '.nojekyll'), '', 'utf8');

console.log(`App pronta in ${cartella}`);
console.log(`  nome: ${nome} (sull'icona: ${breve})`);
console.log(`  colore: ${colore}, lettere dell'icona: ${icona}`);
console.log('  scritti: manifest.webmanifest, sw.js, icon-192.png, icon-512.png, icon-512-pieno.png, apple-touch-icon.png');
console.log(`  copia per l'artefatto: artefatto.html`);
console.log('');
console.log('Prova in locale:');
console.log(`  node "${join(import.meta.dirname ?? '.', 'anteprima.mjs')}" "${cartella}" --apri`);
