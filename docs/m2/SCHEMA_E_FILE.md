# M2 · Dati, incarichi e documenti

Il flusso operativo usa il branch `main`, il progetto Vercel CDP e il Supabase di produzione. Il frontend pubblico resta la pagina provvisoria. La prima gestione degli inviti e degli accessi è prevista in M3.

## Schema e accessi

| Tabelle | Relazioni e visibilità |
| --- | --- |
| profiles, staff_roles | Un profilo per identità Auth. La persona sceglie IT/EN/ES tramite set_my_language. Solo l’admin concede o revoca ruoli. Docenza e tutorato sono cumulabili. Un contatore transazionale protegge l’ultimo admin dalla revoca. Il primo admin richiede bootstrap amministrativo in M3. |
| courses, editions, modules, module_titles | Un modulo appartiene a una sola edizione. La coppia modulo/lingua identifica il titolo tradotto. I codici sono indipendenti dalla lingua. |
| applications, enrolments | Una domanda e un’iscrizione distinte per persona/edizione. La domanda e i suoi allegati amministrativi sono riservati alla persona e allo staff gestionale. I form e lo storico istruttorio sono previsti nelle milestone di ammissione. |
| teaching, tutoring | Docenza assegnata per modulo, tutorato per iscrizione. Gli intervalli usano timestamptz e il tutor principale è unico nei periodi sovrapposti. La revoca di un ruolo elimina gli incarichi corrispondenti. |
| learning_records | Due chiavi esterne composte impongono la medesima edizione per modulo e iscrizione. Il docente gestisce i propri moduli, il tutor legge gli affidati. Lo studente legge il feedback pubblicato. Il testo conserva la lingua originale. |
| fees | Importo decimale esatto e valuta per iscrizione. Studente in lettura sui propri importi, gestione a manager/admin. |
| documents, audit_events | Documenti collegati a una domanda oppure a un modulo. L’audit registra attore, istante, operazione e identificativi. Il contenuto dei documenti resta nello Storage. |

Le tabelle applicative usano RLS. Le funzioni ausiliarie che leggono incarichi e ruoli operano nello schema privato con percorso di ricerca vuoto e identità ricavata da Auth. L’unica funzione pubblica applicativa con privilegi elevati aggiorna la lingua del chiamante. Il servizio di scansione usa la credenziale server. Lezioni, diari, logistica, graduatorie e test estenderanno queste relazioni nelle milestone del piano.

## Caricamento e lettura

1. Con il token personale, inserire in `documents` il riferimento alla domanda o al modulo e ottenere l’UUID. Caricare entro un’ora nel bucket privato `cdp-quarantine`, con l’UUID come nome e senza sovrascrittura. Limite 20 MiB.
2. Il timer Netcup esegue ogni cinque minuti un processo con ClamAV. I PDF devono superare qpdf. Le dispense DOCX richiedono verifica dell’archivio, relazione principale e XML Word, con limiti alla decompressione. Il fascicolo amministrativo accetta solo PDF. Le firme sono aggiornate giornalmente. Errori operativi lasciano il file in attesa.
3. Il processo copia i byte verificati in `cdp-documents` e marca il documento disponibile. I file respinti restano contrassegnati nel registro. Le prenotazioni prive di oggetto scadono dopo due ore. La pulizia elimina le copie di quarantena anche dopo un’interruzione. Il docente o lo staff deve pubblicare esplicitamente le dispense.
4. Il client invia una POST a `/api/documents/{uuid}/download` con il bearer token. La route verifica lo stato con i privilegi dell’utente e firma il solo percorso autorizzato per 60 secondi. Chi possiede un link già emesso può usarlo fino a scadenza.

## Esercizio e verifiche

- Esaminare le migrazioni in `supabase/migrations`, eseguire il backup CDP, poi `python3 scripts/supabase-cli.py push --dry-run` e `python3 scripts/supabase-cli.py push --yes`. Per aggiornare i tipi versionati eseguire `bash scripts/m2/types.sh`.
- I test pgTAP in `supabase/tests/m2.test.sql` creano nove identità sintetiche in due edizioni e terminano con rollback. Nel database locale effimero si eseguono con `supabase test db`. La CI ricostruisce il database dalle migrazioni.
- Su Netcup i file del worker sono in `/opt/cdp-m2/worker`, con le sole due variabili SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY in `/opt/cdp-m2/worker.env` (0600). Costruire l’immagine con `docker build -t cdp-m2-scan .`. Le firme stanno nel volume `cdp-m2-signatures`. Installare le unità versionate in `/etc/systemd/system`, eseguire daemon-reload, avviare cdp-signatures.service e attivare entrambi i timer. Per verificare l’ultimo ciclo consultare `journalctl -u cdp-documents.service -u cdp-signatures.service`.
- L’ambiente remoto M1 è fermo, con i volumi conservati. Backup locale ed esterno e avvisi continuano secondo la guida M1. Il PostgreSQL didattico dei collaboratori ha un utilizzo indipendente.
