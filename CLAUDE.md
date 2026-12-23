# Le mie app

Questo è il posto dove vivono le piccole app che mi costruisco: una cartella per app, dentro `app/`.
Chi lavora qui dentro non programma e usa un iPad o un telefono.

## Regole

1. **Si lavora su `main`.** Dopo ogni modifica: `git add -A`, `git commit`, `git push origin main`.
   Niente rami nuovi, niente pull request. Nessuna riga `Co-Authored-By` nei commit.
2. **Un'app = una cartella** in `app/`, con dentro un solo `index.html`.
3. **Mai chiavi, password o dati personali** dentro i file: questo repo è pubblico.
   I dati delle app restano sul telefono di chi le usa.
4. **Niente si pubblica senza un sì esplicito**, e dopo aver pubblicato si dà sempre l'indirizzo completo.
5. Si risponde in italiano, con frasi corte e senza parole da informatici.
   Prima di toccare i file, una riga per dire cosa stai per fare.

## Come si fa un'app

Si usa la skill `app` (`.claude/skills/app/SKILL.md`): fa le domande, scrive la pagina, la prepara per il telefono e la pubblica.

## Dove va cosa

| Cosa | Dove |
|---|---|
| Una nuova app | `app/<nome-breve>/index.html` |
| L'elenco delle app | `index.html` nella radice |
| Esempio da cui partire | `.claude/skills/app/examples/lista-spesa/` |
