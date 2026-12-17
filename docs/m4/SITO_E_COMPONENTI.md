# M4 · Sito pubblico e componenti condivisi

## Cosa passa dal prototipo al sito

Prima consegna del 17 dicembre 2026. La pagina iniziale è la presentazione dei due corsi. L’indice di prova, gli account di esempio, gli incarichi simulati e la candidatura aperta restano in Figma. Il disegno guida l’implementazione. Le modifiche in Figma non aggiornano il sito automaticamente.

La navigazione comprende home, scheda del corso, programma, dettaglio del modulo, ammissioni per corso, domande frequenti, gruppo di lavoro e contatti. L’accesso, il recupero password e le operazioni dello staff usano le funzioni M3. Un collegamento all’area riservata può apparire se è presente il cookie di sessione. La verifica della sessione e dei permessi resta sul server.

La richiesta di anticipare il rilascio del sito informativo lascia aperte le prove guidate con candidato e staff. I test automatici e i dati sintetici usati per controllare le schermate non sostituiscono le prove con persone. M4 resta in corso per catalogo amministrabile, edizioni, incarichi, abilitazioni e attività riservate ai diversi ruoli. La domanda di ammissione rientra in M5.

## Dove intervenire

- `app/_components/site.tsx` e `menu.tsx` contengono testata, selettore di lingua, menu, percorso di navigazione, introduzione e piè di pagina. Il menu funziona con mouse, tocco e tastiera. Esc riporta il focus al comando di apertura.
- `app/globals.css` raccoglie i colori, gli stili per contenuti, schede, pulsanti e campi e gli adattamenti per schermi piccoli. Manrope e DM Sans vengono serviti dal sito. Il marchio è la risorsa locale `public/tor-vergata.png`, con proporzioni originali.
- `lib/site.ts` contiene testi comuni, riferimenti di Ateneo e metadati delle pagine. Le traduzioni sono organizzate in terne IT, EN, ES. Il parametro `lang` mantiene l’indirizzo della pagina, inclusi corso e modulo. `proxy.ts` usa il cookie tecnico `cdp_lang` in assenza di una scelta esplicita, con italiano predefinito. Il cookie non assegna ruoli e non modifica il profilo.
- `lib/courses.ts` contiene il programma indicativo e i crediti. I percorsi sotto `/corsi/medici` e `/corsi/infermieri` separano gli insegnamenti omonimi. Le posizioni nell’elenco servono alla navigazione pubblica. Prima di collegare didattica e iscrizioni usare gli identificativi stabili del catalogo per edizione.
- `/ammissioni` e `/ammissioni/faq` rimandano alle fonti di Ateneo. Le pagine `/chi-siamo`, `/contatti` e `/informazioni` riportano rispettivamente il gruppo di lavoro, gli indirizzi pubblici e indicazioni pratiche sull’uso del sito.

## Fonti e conferme pendenti

Le schede di Ateneo per [medici](https://web.uniroma2.it/it/percorso/offerta_formativa/sezione/salute-pediatrica-e-neonatale-nei-paesi-a-basso-e-medio-reddito) e [infermieri](https://web.uniroma2.it/it/percorso/offerta_formativa/sezione/assistenza-infermieristica-in-area-pediatrica-e-neonatale-nei-paesi-a-basso-e-medio-reddito) indicano la durata annuale, 20 CFU, la lingua inglese e le lezioni in presenza e a distanza. Per l’elenco indicativo si è fatto riferimento agli statuti e alle schede didattiche di dicembre, che concordano su 11 insegnamenti per medici e 9 per infermieri. Rispetto alla versione del prototipo, Nutrizione umana prende il posto di Antropologia medica per entrambi i corsi. Per i medici Pediatria e neonatologia vale 2 CFU ed è presente anche Ostetricia e ginecologia da 2 CFU. Evitare di ricaricare il vecchio elenco M0 senza riconciliare queste differenze.

Il [bando di Ateneo 2026/27](https://web.uniroma2.it/it/percorso/didattica/sezione/bando_master_e_corsi_di_perfezionamento) è pubblicato. Il 17 dicembre i due titoli non risultavano nell’Allegato 2 consultato. Prima delle candidature riconfermare con la segreteria documenti, codici, requisiti, date, importi e procedura. Evitare i collegamenti diretti agli allegati incongruenti della scheda per medici. La pagina informativa descrive i cookie e le funzioni correnti. Per la raccolta delle domande occorre validare le informative specifiche e la gestione dei dati con l’Ateneo.

## Controlli e ripristino

Eseguire `npm ci`, `npm run check` e `npm run test:browser`. Verificare su desktop e telefono lingua, menu, entrambi i programmi e la somma di 20 CFU per corso. Provare gli inviti solo con il sistema di test isolato. Dopo il push su main controllare l’esito Vercel associato al commit e riaprire sul dominio pubblico la home, un modulo, il bando e il login senza inviare dati.

Questo incremento riguarda il frontend. Non richiede migrazioni né modifiche delle credenziali. In caso di regressione il responsabile del rilascio può ripristinare il deployment precedente del progetto CDP su Vercel e riallineare main con un revert del commit interessato. Il riferimento Git antecedente è `03ba5ef`.
