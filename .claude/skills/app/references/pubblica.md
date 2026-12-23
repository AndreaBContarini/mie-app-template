# Pubblicare l'app (GitHub Pages)

Questo repo è già collegato a GitHub Pages: ogni volta che le modifiche arrivano su `main`, l'indirizzo pubblico si aggiorna da solo in circa un minuto.

## Il comando

```
git add -A
git commit -m "App <nome>: <cosa è cambiato>"
git push origin main
```

Niente rami nuovi, niente pull request: su `main` e basta.
Mai aggiungere righe `Co-Authored-By` ai messaggi di commit.

## L'indirizzo

```
https://<nome-utente>.github.io/<nome-repo>/<cartella-app>/
```

Esempio: la cartella `app/palestra/` di `laura/mie-app` diventa
`https://laura.github.io/mie-app/app/palestra/`.

La barra finale va messa.

## Se l'indirizzo dà «404»

| Cosa succede | Perché | Cosa fare |
|---|---|---|
| 404 appena pubblicato | GitHub ci mette fino a un paio di minuti | aspettare e ricaricare |
| 404 dopo cinque minuti | Pages non è acceso | nel repo su github.com: **Settings → Pages → Branch: main → Save** |
| La pagina vecchia non cambia | il telefono tiene la copia | chiudere del tutto l'app e riaprirla |

## Se non è ancora acceso

Una volta sola, dal browser:

1. apri il repo su github.com;
2. tocca **Settings**;
3. nella colonna a sinistra, **Pages**;
4. sotto «Branch» scegli **main**, cartella **/ (root)**, poi **Save**.

Dopo un minuto compare in alto l'indirizzo del sito.

## Cosa è pubblico e cosa no

- **Pubblico**: il programma dell'app, cioè come è fatta.
- **Non pubblico**: tutto quello che lei ci scrive dentro. Quei dati restano nella memoria del suo telefono e non vengono mandati da nessuna parte.

Se un giorno vuole che anche il programma sia privato, serve un piano GitHub a pagamento: dirlo, non prometterlo gratis.
