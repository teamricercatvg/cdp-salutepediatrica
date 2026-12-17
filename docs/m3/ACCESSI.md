# Accessi e inviti dello staff

Dalla home, **Accedi** apre il login. Il manager indica nome, email, lingua e ruolo. L’invito viene inviato dal relay Google Workspace del progetto. Il destinatario segue il link, sceglie e conferma una password di almeno 12 caratteri, quindi entra con email e password. Il recupero parte dalla stessa pagina. La lingua dell'email deriva dai metadati dell'invito e il collegamento la conserva. Il link viene consumato all'invio del modulo.

Nel pannello si vedono gli inviti in attesa, gli account attivi e le revoche. Un invito in attesa può essere reinviato dopo un minuto. Dopo un errore SMTP verificare lo stato e usare **Reinvia invito**. Una revoca azzera i ruoli e cancella gli incarichi collegati ai ruoli rimossi. Prima della revoca verificare gli incarichi effettivi. Per ripristinare un account attivato, assegnare nuovamente i ruoli e gli eventuali incarichi. Una nuova candidatura o un nuovo invito non devono duplicare una identità esistente.

Manager e admin possono invitare manager, docenti e tutor. Solo un admin può nominare o gestire altri amministratori. Il pannello impedisce di agire sul proprio account. La coppia docente e tutor è gestibile selezionando uno o entrambi. Le richieste privilegiate verificano l'identità via Auth e il ruolo corrente in PostgreSQL. I cookie di sessione sono HttpOnly, Secure in produzione e scadono dopo un’ora. Per un computer condiviso usare **Esci**. Lo stato delle ammissioni è descritto nella [guida M4](../m4/SITO_E_COMPONENTI.md). Il candidato già identificato ha visibilità solo delle proprie domande, con i vincoli M2.

## Configurazione e recupero

Supabase Auth v2.186.0 usa i modelli HTTPS del sito nelle variabili Coolify MAILER_TEMPLATES_INVITE e MAILER_TEMPLATES_RECOVERY. I file sono in public/auth-templates. La verifica POST usa type e token_hash. Il trigger PostgreSQL concede il ruolo dopo la conferma dell’email e la successiva modifica della password. Il registro privato separa l'autorizzazione dell'invito dai permessi effettivi.

Il bootstrap si esegue dal checkout autorizzato con le credenziali CDP, il tunnel SSH e la configurazione locale di produzione. Usare solo per una nuova identità autorizzata.

```sh
python3 scripts/m3/bootstrap.py EMAIL 'Nome Cognome' admin
```

Per un admin che ha perso la password usare il recupero dalla casella istituzionale autorizzata. Se anche la casella è irrecuperabile, il responsabile verifica l’identità del sostituto, quindi l’operatore autorizzato invia un invito admin con il bootstrap. Dopo l’attivazione, il nuovo admin revoca il precedente dal pannello. Il contatore transazionale M2 impedisce la revoca dell’ultimo admin. Conservare l’accesso SSH di emergenza separatamente dagli accessi applicativi.

Se la procedura iniziale si interrompe prima della creazione dell’identità Auth, verificare il registro e il database Auth. Dopo un minuto si può ripetere lo stesso comando con `--retry-unsent`. L’opzione richiede la stessa email, nome, lingua e ruolo e verifica che Auth non abbia già creato l’identità.
