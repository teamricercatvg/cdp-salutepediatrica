# M1 · Ambienti e recupero

Dal 29 novembre 2026 il progetto lavora su main e direttamente in produzione. Lo stack di collaudo è fermo. La sezione seguente documenta la precedente configurazione M1. Vedere la [guida corrente M2](../m2/SCHEMA_E_FILE.md).

## Collaudo storico

Il frontend in sviluppo e in preview usa l’API `https://supabase.salutepediatricaglobale.it/cdp-collaudo`. Il dominio è condiviso per scelta del responsabile. Traefik instrada il prefisso al gateway del progetto Compose `cdp-m1`. Il sito di produzione usa l’API alla radice del dominio. La build delle preview e l’avvio in sviluppo verificano entrambi gli URL e le impronte SHA-256 delle chiavi anon e service role. Una rotazione richiede l’aggiornamento contestuale delle impronte e degli ambienti. Conservare le chiavi nei file locali ignorati da Git e nelle variabili Vercel del relativo ambiente.

Il progetto Compose è in `/opt/cdp-m1/upstream/docker` su Netcup. PostgreSQL 15, Auth, REST, Storage su volume locale, imgproxy e Mailpit condividono una rete Docker interna. Il gateway è il solo servizio collegato anche alla rete del proxy. Sul server risponde su loopback alla porta 55321. Il budget massimo complessivo di memoria dei container è 3,25 GiB. Il database collaborativo `cdp_dev` sulla 15433 resta disponibile per gli esercizi SQL.

Per ricostruire l’ambiente usare i file Docker upstream del commit Supabase `fa9594b21317f6042c389014d7e797224ba734a9` in una directory nuova. Copiare `.env.example` in `.env` con permessi 600, generare chiavi dedicate con `sh utils/generate-keys.sh --update-env >/dev/null` e assegnare una password PostgreSQL casuale. Impostare `API_EXTERNAL_URL` all’API di collaudo, `SITE_URL` all’indirizzo della preview e autorizzare il ritorno locale a `http://127.0.0.1:3000`. Impostare `DISABLE_SIGNUP=true`, `ENABLE_ANONYMOUS_USERS=false`, SMTP `mailpit:1025`, utente e password SMTP vuoti e mittente `cdp@example.invalid`. Copiare il template Nginx da `scripts/staging/` accanto al compose upstream. Da quella directory eseguire `python3 /opt/cdp-m1/prepare.py` (copia dello script versionato, richiede PyYAML) e `docker compose -f stage.yml up -d`. Per aggiornare un ambiente esistente conservare segreti e volumi.

## Verifiche

- `npm ci`, poi `npm run check` per lint, dominio, cataloghi IT/EN/ES, TypeScript e build. Una traduzione vuota interrompe la sequenza prima della build.
- `npx playwright install chromium` e `npm run test:browser` avviano la build sulla porta 3301. Con Chrome locale è disponibile `PLAYWRIGHT_CHANNEL=chrome npm run test:browser`.
- Con Docker e Supabase CLI 2.109.1, `supabase start` e `supabase test db` eseguono le prove pgTAP in un progetto effimero separato. Le due identità sintetiche del test SQL vivono nella sola transazione. Il workflow GitHub usa un runner privo di segreti applicativi.
- `node --env-file=.env.development.local scripts/staging/smoke.mjs` verifica le impronte e prova Auth, REST, creazione di un bucket privato, scrittura e rilettura del file sintetico, diniego anonimo e pulizia.
- L’invito di prova per `test-m1@example.invalid` è stato osservato in Mailpit. La casella di collaudo è raggiungibile solo dalla rete interna dello stack. Il test browser copre la pagina provvisoria. I primi flussi di accesso e i relativi testi completi sono previsti in M3.

## Backup esterno e avvisi

Il backup locale resta giornaliero alle 02:30 Europe/Rome con retention di 14 giorni. Il successo di `cdp-backup.service` attiva `cdp-offsite.service`. Un timer persistente riprova alle 03:30. Lo script `scripts/offsite/send.sh` verifica archivio e freschezza sotto lock e cifra con il certificato pubblico di recupero. Su Hetzner un account dedicato accetta soltanto il comando forzato `scripts/offsite/receive.sh`. Verifica dimensione e SHA-256, quindi sostituisce atomicamente `/var/backups/cdp-offsite/latest.cms`. Resta una copia completa. Il destinatario del backup non possiede la chiave di decifratura.

Netcup conserva certificato pubblico, chiave SSH di solo caricamento, impronta host e configurazione privata in `/etc/cdp-offsite/`. La chiave privata di recupero è sul Mac in `~/.config/cdp-infra/offsite/recovery.key`. Per recuperare dopo la perdita del Mac occorre custodire una seconda copia di questa chiave in un deposito privato autorizzato.

Entrambe le unità di backup hanno un gestore systemd OnFailure. Lo script `scripts/offsite/alert.py` legge la configurazione SMTP privata, usa STARTTLS e invia l’avviso alla casella del progetto. Verifica amministrativa esplicita: `systemctl start cdp-backup-alert@collaudo.service`. L’unità segnala errore se il relay rifiuta il messaggio. Il sistema di allarme risiede su Netcup e richiede che il server sia raggiungibile.

## Ripristino

Dal Mac, attraverso l’accesso SSH amministrativo autorizzato a Hetzner, passare l’archivio cifrato allo script dalla radice della repository:

```bash
set -o pipefail
ssh "$CDP_BACKUP_HOST" 'cat /var/backups/cdp-offsite/latest.cms' | bash scripts/offsite/restore-test.sh
```

La chiave resta sul Mac. Il flusso decifrato viene estratto su Netcup in una directory privata temporanea. Lo script verifica i checksum, esegue pg_verifybackup, avvia la stessa immagine PostgreSQL senza rete, interroga Auth e Storage ed estrae i dati MinIO. Per un recupero su server sostitutivo predisporre prima Docker e puntare il wrapper SSH al server autorizzato con impronta verificata. Prima della riapertura ripristinare anche configurazione e MinIO in volumi isolati, confrontare i metadati degli oggetti con i file leggibili e verificare un campione per bucket. I backup di database e Storage sono sequenziali: riconciliare in particolare i file caricati durante la finestra di copia.

Il 29 novembre 2026 il recupero della copia Hetzner ha verificato checksum, cluster fisico, avvio PostgreSQL e archivio Storage. Nel backup risultavano zero utenti Auth, zero bucket e zero oggetti. Il test di lettura di un oggetto con contenuto noto è stato eseguito separatamente sullo Storage di collaudo. Obiettivi iniziali: RPO 24 ore e RTO 8 ore. La prova sui volumi iniziali è rientrata nelle 8 ore. Ripetere con dataset rappresentativo prima della raccolta reale e dopo variazioni significative del volume.
