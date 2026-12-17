# M5 · Candidature 2026/2027

## Prima dell’apertura

Le due edizioni partono chiuse. Da **Area riservata → Domande di ammissione → Anteprima del modulo** manager e admin possono provare i campi con dati fittizi, senza caricamenti, salvataggi o invii. Il [percorso mobile Figma](https://www.figma.com/proto/z9dCr2tZGM4UQIv6Htq3VA/Salute-pediatrica-globale?page-id=0-1&node-id=74-4848&starting-point-node-id=74-4848&scaling=scale-down) mostra sei momenti con un esempio sintetico.

Aprire un corso solo dopo le conferme A01 e A09 del [registro M0](../m0/FONTI_E_DECISIONI.md). Verificare anche la ricezione su caselle reali autorizzate, il flusso Google con un candidato abilitato, l’assistenza, la gestione degli allegati sostituiti e i tempi di conservazione con i referenti. Prima dell’apertura effettuare la prova guidata candidato e segreteria. L’anteprima è disponibile anche quando non ci sono finestre attive.

In **Apertura e scadenze**, compilare per ciascun corso il codice e la versione del bando, inizio e fine in ora di Roma, confermare i presupposti e scegliere **Pubblica finestra**. Evitare le ore di cambio tra ora legale e solare. La chiusura è esclusiva. **Disattiva** sospende la raccolta per quel corso. Le date non sono derivate dagli allegati preparatori. Le nuove registrazioni sono disponibili solo durante almeno una finestra attiva. Una chiusura non impedisce la consultazione delle domande già ricevute.

## Percorso candidato

1. Da Ammissioni scegliere il corso e creare l’account con nomi, cognomi ed email. L’invito Supabase usa il relay del dominio e il modello di attivazione M3. Aprire il link, impostare la password e accedere. Se il link scade, ripetere la registrazione dopo almeno un minuto o usare il recupero se già verificati. Non vengono concessi ruoli staff.
2. Nell’area personale scegliere una sola scheda per domanda. Il vincolo per identità ed edizione permette due fascicoli separati. La versione 3 del modulo del 17 dicembre prevale per campi e obbligatorietà sulla raccolta preparatoria M0. La residenza governa visto e visibilità dell’esperienza in contesti a risorse limitate. Il luogo di conseguimento distingue titolo italiano ed estero indipendentemente da residenza e nazionalità. Le due lingue sono autovalutazioni. Nessun punteggio automatico.
3. **Salva bozza** conserva anche le risposte parziali. **Salva e continua**, il cambio lingua e la scelta di un file salvano i dati. Un elenco indica le sezioni da completare. Per cambiare dispositivo salvare prima di uscire. In caso di sessione scaduta riaccedere con lo stesso account in un’altra scheda e riprovare. Un conflitto con una revisione più recente non sovrascrive i dati.
4. Allegare un PDF per ciascuna voce, entro 20 MiB per file. Il caricamento firmato va direttamente in quarantena su un nuovo UUID. Il processo di [M2](../m2/SCHEMA_E_FILE.md) controlla i contenuti. In caso di interruzione o rifiuto selezionare di nuovo il documento. L’invio richiede che ogni allegato obbligatorio sia disponibile. I file precedenti non compaiono nel fascicolo dello staff.
5. Nel riepilogo verificare dati e dichiarazioni. L’invio richiede il salvataggio della stessa revisione e una conferma. La transazione registra ID, data, versione bando, testi accettati, lingua, email verificata, allegati e aggiornamento iniziale. La ricevuta del sito resta disponibile anche se l’email fallisce. La domanda non equivale all’immatricolazione. L’identità viene mantenuta per gli iscritti.

## Allegati e cittadinanze

La regola indicata dal responsabile del progetto il 17 dicembre 2026 integra il modulo v3. La fonte per gli allegati è il §1.5 di *Perfil del Estudiante*, pagine 2 e 5. Per provare i due elenchi in anteprima scegliere il corso e aggiungere una cittadinanza nei dati personali.

- Chi dichiara almeno una cittadinanza UE presenta il solo CV. La residenza resta rilevante per le domande sul visto e sulle esperienze, indipendentemente dal percorso documentale.
- Per chi dichiara solo cittadinanze extra UE servono tutte le nove voci, compreso il CV. L’autorizzazione istituzionale e l’impegno personale sono richiesti già all’invio per espressa indicazione del responsabile, in anticipo rispetto alla nota del §1.5.
- I candidati indicano il Paese di esercizio e quello del titolo professionale, distinto dal titolo più alto dichiarato nella scheda. Si accettano i documenti equivalenti del Paese di esercizio. Se i due Paesi differiscono, il riconoscimento del titolo diventa un PDF aggiuntivo obbligatorio (1b).
- Il sistema controlla presenza, stato della scansione e associazione alla domanda. La segreteria verifica contenuto, leggibilità, firme, validità, equivalenze e limite di una pagina della lettera di motivazione. I sei mesi di validità residua del passaporto sono una raccomandazione.

| Voce | Documento richiesto per il percorso extra UE |
| --- | --- |
| 1 | Titolo di Medicina o Infermieristica, fronte e retro |
| 1b | Riconoscimento nel Paese di esercizio, se il titolo proviene da un altro Paese |
| 2 | Tesserino JVPM per medici o JVPE per infermieri, fronte e retro, o attestazione d’iscrizione |
| 3 | DUI o documento d’identità equivalente, fronte e retro |
| 4 | Pagina dei dati personali del passaporto |
| 5 | Attestazione di lavoro recente |
| 6 | Curriculum aggiornato |
| 7 | Lettera di motivazione |
| 8 | Lettera di autorizzazione istituzionale firmata |
| 9 | Lettera di impegno personale firmata |

La migrazione `20261217050200_admission_files.sql` associa a ogni documento corrente una voce univoca per domanda e conserva il riferimento al CV per compatibilità. La procedura di scrittura ricalcola l’elenco, verifica proprietà e disponibilità dei PDF e congela la domanda. Una sostituzione richiede una nuova scansione. Se cambiano le cittadinanze o i Paesi, solo gli allegati applicabili al momento dell’invio sono inclusi nella ricevuta e accessibili alla segreteria. La rimozione dal fascicolo non elimina gli oggetti dallo Storage. Prima di aprire verificare conservazione e informativa anche per documenti d’identità e passaporti.

## Segreteria

La ricerca riguarda le domande inviate, con pagine di 25 voci e filtri per corso e stato. Nel dettaglio sono disponibili email, allegati, riepilogo e cronologia. **Pubblica e notifica** aggiunge un aggiornamento visibile al candidato. Per le integrazioni indicare cosa occorre, canale concordato e termine. Non richiedere per email documenti sensibili. Registrare separatamente rettifiche e richieste di ritiro motivate. Il candidato non modifica l’originale. Punteggi, colloqui, esiti e perfezionamento sono M6.

## Identità, file e notifiche

- Il progetto Google Cloud dedicato è `cdp-salute-pediatrica-globale`. Il client web accetta le origini HTTPS del dominio CDP e di www. Impostare solo `GOOGLE_CLIENT_ID` in Vercel con il wrapper dedicato. Per disattivare il pulsante rimuovere questa variabile e ridistribuire. Il login Gmail è successivo all’attivazione per email. Google Identity Services restituisce una credenziale firmata. Il server valida firma, emittente, destinatario, scadenza, nonce e indirizzo Gmail verificato. Associa il soggetto Google allo stesso candidato, esclude gli account staff e scambia una prova Auth monouso lato server. Nessun permesso di lettura della posta.
- La migrazione `20261217050100_admissions.sql` introduce le finestre, le prenotazioni delle identità, i limiti di frequenza, le risposte, lo storico e la coda. La scrittura passa per il server, che verifica la sessione e filtra e valida i valori con `lib/admissions/form.ts`. I controlli SQL serializzano per persona, verificano scadenza, versione, stato e proprietà dell’allegato. La lettura avviene con token personale e RLS. I link di download durano 60 secondi.
- Installare `scripts/m5/notify.py` in `/opt/cdp-m5/` su Netcup e le due unità `cdp-admissions.*` in `/etc/systemd/system/`. Dopo `systemctl daemon-reload` attivare `systemctl enable --now cdp-admissions.timer`. Il processo usa il database CDP via Docker e il relay Google Workspace già autorizzato per info@salutepediatricaglobale.it. Il testo nella lingua del profilo contiene l’ID e un rimando all’area personale. Le email non includono risposte, note o documenti. Tentativi a intervalli crescenti fino a 12 ore. Per verificare la coda senza dati personali usare `select count(*), max(attempts), min(due) from cdp_private.admission_outbox where sent is null`. In caso di problemi controllare il journal e il relay prima di ripetere invii. Un arresto dopo la consegna SMTP e prima dell’aggiornamento della coda può duplicare il messaggio.
- Controllare l’esito di `cdp-signatures.service`, `cdp-documents.service` e `cdp-admissions.service` oltre ai timer. Dopo la build dello scanner M2 aggiornare la copia locale con `docker image save -o /opt/cdp-m2/scan.tar cdp-m2-scan`. Il drop-in `scripts/m5/ensure-scanner.conf` nelle due directory `cdp-{documents,signatures}.service.d` esegue `/opt/cdp-m5/ensure-scanner.sh` prima del processo. Se Docker ha rimosso l’immagine, la ricarica dall’archivio. Il 17 dicembre il ripristino dell’immagine e l’aggiornamento delle firme hanno consentito di riprendere i controlli.

## Verifiche e recupero

Eseguire `npm ci`, `npm run check`, `npm run test:browser`, `python3 -m unittest discover -s scripts/m5`. Con Docker locale dedicato, Supabase CLI e psql eseguire `supabase start`, `supabase test db` e `bash scripts/m5/local-flow.sh`. Quest’ultimo richiede un ambiente locale usa e getta con Mailpit e Chromium, apre le finestre locali, crea dati sintetici e simula la promozione dopo il caricamento reale nello Storage locale. Verificare separatamente i parser con `scripts/m2/test_scan.py` nell’immagine dello scanner senza rete e con le firme aggiornate. Le prove locali non dimostrano consegna a caselle esterne o login con un profilo Google reale.

In caso di regressione il responsabile disattiva le finestre, arresta il timer delle notifiche se necessario e ripristina il deployment precedente su Vercel (riferimento Git antecedente `881a9cf`). La migrazione lascia i dati nel database. Non annullarla con reset o rimozione delle tabelle. Per il recupero seguire M1 su una copia isolata, riconciliare Storage e coda, poi riattivare i servizi dopo le verifiche.
