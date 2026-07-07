# Kortex

Il progetto che ho deciso di sviluppare permette di gestire progetti in sprint, ognuno con una serie di task assegnabili ai propri collaboratori, la seguente codebase è separata in due principali cartelle
- `/client` - dove si trova tutto il codice sorgente legato al front-end
- `/server` - dove si trova il codice del back-end, scritto in Python

Come stack di tecnologie ho deciso di usare `FastAPI` con `SQLAlchemy` come ORM per il back-end per poter sviluppare un progetto il più velocemente possibile e, grazie alla versatilità di Python, con la garanzia di avere accesso alle SDK che le aziende AI offrono.

Per il frontend ho deciso di usare `React` con `Shadcn UI` come libreria di componenti, la particolarità di `Shadcn UI` è che installa i componenti, a loro volta basati su `Radix UI`, direttamente nella codebase del progetto, in questo caso sotto a `/src/components/ui`, e da già uno stile grafico, tramite `Tailwind` ai componenti `Radix UI` che altrimenti non lo avrebbero.

## Docker
Il progetto è configurato per girare su Docker, basta eseguire il compose tramite `docker compose up` per avviare tutti i container richiesti per far girare il progetto

## Variabili d'ambiente
E' necessario configurare diverse variabili d'ambiente prima di poter far girare il progetto, alcune sono obbligatorie, altre permettono di avere funzionalità aggiuntive. Di seguito la lista di variabili d'ambiente per il front-end e per il back-end

### Front-end

- `VITE_API_URL` - questa variabile d'ambiente salva il base url del back-end, non è necessario settarla, viene già configurata sul docker-compose
- `VITE_VAPID_PUBLIC_KEY` - la chiave pubblica per il servizio di notifica della PWA, è necessario generare una coppia di chiavi VAPID e settarle come variabili d'ambiente

### Back-end
- `DATABASE_URL` - questa variabile contiene la stringa di connesione al database, non è necessario configurarla
- `ROOT_DIR` - questa variabile viene usata dal back-end per specificare il percorso della cartella dove vengono salvati i documenti e i files degli utenti
- `SECRET_KEY` - viene salvata la chiave crittografica dei token JWT, **è necessario** passarla al docker-compose
- `OPENROUTER_API_KEY` - viene configurata la chiave API per il servizio di OpenRouter, **è necessario** configurarla se si vogliono testare le funzionalità di AI, per potere testare queste funzionalità è necessario avere un account con almeno 10 crediti
- `VAPID_PRIVATE_KEY` - la chiave privata per il servizio push di notifiche, **è necessario** passarla al docker-compose



Per generare una coppia di chiavi vapid basta andare su https://vapidkeys.com/, mentre per generare una secret key basta usare `openssl rand -hex 32`

## Passare variabili d'ambiente al docker compose
Per passare le variabili d'ambiente basta usare la shell, esempio
```sh
export SECRET_KEY=someKey
docker compose up
```

## Login
Se non configurate altrimenti, le credenziali di default per l'utente iniziale, chiamato Admin, sono le seguenti:
- admin@local.com
- defaultpwd
