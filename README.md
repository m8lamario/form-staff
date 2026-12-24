# Form staff Leonessa Cup

Form di candidatura per lo staff della Leonessa Cup, con pannello admin per leggere le risposte e vedere i grafici di distribuzione sui ruoli.

## Avvio locale

Richiede PostgreSQL in ascolto su `localhost:5432` e il database `form-staff`.

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000) per il form pubblico.

## Pagine

- `/` form staff: nome, cognome, telefono, email, partecipazione dell'anno scorso e ruolo preferito
- `/privacy` informativa sul trattamento dei dati
- `/social` liberatoria per foto, video e pubblicazione sui canali social
- `/grazie` conferma dopo l'invio
- `/admin` totale risposte, elenco candidature e grafici sui ruoli
- `/admin/login` accesso admin

## Accesso admin

La password del pannello `/admin` si configura **solo** con la variabile d'ambiente `ADMIN_PASSWORD`. Non esiste una password di default nel codice.

1. Copia `.env.example` in `.env` e imposta `ADMIN_PASSWORD` con un valore forte e unico.
2. In produzione (Vercel) imposta `ADMIN_PASSWORD` nelle Environment Variables del progetto, per Production e Preview.
3. Non committare `.env` e non riusare password di esempio, di sviluppo o già pubblicate in repository.

**Sicurezza:** in produzione usa sempre una password admin forte. Se `ADMIN_PASSWORD` manca o è vuota, il login admin viene rifiutato e le sessioni esistenti non sono valide.

Su desktop il form usa l'immagine verticale `public/hero.png`: sostituiscila con il file definitivo mantenendo lo stesso nome.

## Stack

- Next.js 15 e Tailwind
- Prisma + PostgreSQL
- Recharts per i grafici admin
