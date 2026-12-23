---
name: app
description: Usare quando la persona vuole una piccola app tutta sua da tenere sul telefono (lista della spesa, allenamenti in palestra, ore di lavoro, spese, diario, abitudini). Si attiva con "voglio un'app per...", "fammi un'app", "mi serve qualcosa per segnare...", "/app". Costruisce una pagina sola, la pubblica e le dà l'indirizzo da installare sull'iPhone.
---

# Fare un'app personale

Chi ti parla non programma e lavora da un iPad o da un telefono.
Non vede il tuo schermo, non ha cartelle, non installa niente: vede solo questa chat e, alla fine, un indirizzo da aprire.

## Tre regole che non si rompono

1. **Una pagina sola.** Tutto dentro `index.html`: HTML, CSS e JavaScript insieme. Niente librerie prese da internet, niente build, niente server. Così funziona anche senza rete.
2. **I dati restano sul telefono** (`localStorage`). Ogni app ha sempre due pulsanti: **Scarica i dati** e **Ricarica i dati**, così nulla è prigioniero dell'app.
3. **Mai chiavi, password o dati di altre persone dentro l'app.** La pagina è pubblica: ci va il programma, non le informazioni.

## Passo 1. Capire, in poche domande

Massimo quattro domande, una alla volta, scritte semplici. Servono a sapere:

- cosa deve segnare (le voci: per la palestra «esercizio, peso, serie, ripetizioni»);
- cosa vuole vedere appena apre (l'ultima volta? il totale? la lista di oggi?);
- se le serve lo storico dei giorni passati;
- come si chiama l'app e che colore le piace.

Se risponde «fai tu», scegli tu e vai avanti: meglio una cosa da guardare che altre domande.

## Passo 2. Scrivere l'app

Crea la cartella `app/<nome-breve>/` e dentro `index.html`.
Parti da `examples/lista-spesa/index.html`: ha già il colore chiaro e scuro, i bordi arrotondati, i pulsanti grandi abbastanza per il dito, i margini giusti per iPhone e i due pulsanti dei dati.

Regole di stile, da rispettare senza eccezioni:

- pulsanti alti almeno 44 px, testo almeno 16 px (sotto i 16 px iPhone zuma da solo quando si scrive);
- tutto a una colonna, niente tabelle larghe;
- funziona ruotando il telefono;
- niente animazioni inutili;
- **ogni elenco vuoto ha la sua frase** («Ancora niente per oggi», «Nessun allenamento nei giorni scorsi»): una sezione vuota e muta sembra rotta.

Per lavori più curati c'è la skill `frontend-design`.

## Passo 3. Prepararla per il telefono

```
node .claude/skills/app/scripts/pwa.mjs app/<nome-breve> --nome "<Nome visibile>" --breve "<Nome corto>" --colore "#1d4ed8" --icona "PA"
```

Aggiunge icona, nome e la parte che la fa funzionare senza rete. Si può rilanciare quante volte vuoi: non duplica niente.

## Passo 4. Pubblicarla

Le istruzioni stanno in `references/pubblica.md`.
In breve: `git add -A`, `git commit`, `git push` su `main`. In un minuto l'app è viva su
`https://<nome-utente>.github.io/<nome-repo>/<nome-breve>/`.

Poi aggiorna `index.html` nella radice del repo, aggiungendo l'app all'elenco.

Prima di darle l'indirizzo, **aprilo tu** (`curl -s -o /dev/null -w "%{http_code}" <indirizzo>`): se non risponde `200`, aspetta un minuto e riprova, invece di mandarla su una pagina bianca.

**Dai sempre l'indirizzo completo scritto per esteso**, perché lo deve toccare dal telefono.

## Passo 5. Installarla sull'iPhone

Dille esattamente questo, parola per parola (i passaggi completi stanno in `references/iphone.md`):

> Apri l'indirizzo con **Safari** (non Chrome).
> Tocca il quadrato con la freccia in su, in basso.
> Scorri e tocca **Aggiungi a Home**.
> Tocca **Aggiungi** in alto a destra.

Da quel momento è un'icona come le altre, si apre a tutto schermo e funziona anche senza campo.

## Passo 6. Le correzioni

Lei guarda l'app dal telefono e ti dice cosa non va («il peso è troppo piccolo»).
Tu correggi, rilanci il push, e lei **chiude e riapre l'app**: si aggiorna da sola.
Quando cambi qualcosa, rilancia anche `pwa.mjs`: serve a dire al telefono che c'è una versione nuova.

## Cosa non fare

- Non chiedere mai di installare programmi: dall'iPad non si può e non serve.
- Non proporre store, abbonamenti o servizi a pagamento.
- Non mettere dentro l'app dati di altre persone.
- Non pubblicare niente senza un sì esplicito.
- Non dire che l'app è «su internet per tutti»: l'indirizzo è pubblico, ma dentro non c'è nulla di suo. I suoi dati stanno solo sul suo telefono.
