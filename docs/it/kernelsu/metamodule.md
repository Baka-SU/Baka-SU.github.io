---
sidebar: { parent: /kernelsu/module }
description: I metamoduli sono moduli KernelSU collegabili che controllano come vengono montati e installati i moduli normali. Scopri come usarne uno come meta-overlayfs o come crearne uno tuo.
---

# Metamodulo

I metamoduli sono una funzionalità rivoluzionaria di KernelSU che trasferisce le
capacità cruciali del sistema dei moduli dal core a moduli collegabili. Questo
cambiamento architetturale mantiene la stabilità e la sicurezza di KernelSU,
liberando al contempo un maggiore potenziale di innovazione per l'ecosistema dei
moduli.

## Che cos'è un metamodulo?

Un metamodulo è un tipo speciale di modulo KernelSU che fornisce funzionalità
infrastrutturali di base per il sistema dei moduli. A differenza dei moduli
normali che modificano i file di sistema, i metamoduli controllano *come* i
moduli normali vengono installati e montati.

I metamoduli sono un meccanismo di estensione basato su plugin che consente di
personalizzare completamente l'infrastruttura di gestione dei moduli di
KernelSU. Delegando la logica di montaggio e installazione ai metamoduli,
KernelSU evita di essere un fragile punto di rilevamento, consentendo al
contempo strategie di implementazione diversificate.

**Caratteristiche principali:**

- **Ruolo infrastrutturale**: i metamoduli forniscono servizi da cui dipendono i
  moduli normali
- **Istanza singola**: è possibile installare un solo metamodulo alla volta
- **Esecuzione prioritaria**: gli script del metamodulo vengono eseguiti prima
  di quelli dei moduli normali
- **Hook speciali**: fornisce tre script di hook per installazione, montaggio e
  pulizia

## Perché i metamoduli?

Le soluzioni root tradizionali integrano la logica di montaggio nel proprio
core, rendendole più facili da rilevare e più difficili da evolvere.
L'architettura a metamoduli di KernelSU risolve questi problemi attraverso la
separazione delle responsabilità.

**Vantaggi strategici:**

- **Superficie di rilevamento ridotta**: KernelSU stesso non esegue montaggi,
  riducendo i vettori di rilevamento
- **Stabilità**: il core rimane stabile mentre le implementazioni di montaggio
  possono evolvere
- **Innovazione**: la community può sviluppare strategie di montaggio
  alternative senza creare fork di KernelSU
- **Scelta**: gli utenti possono selezionare l'implementazione più adatta alle
  proprie esigenze

**Flessibilità di montaggio:**

- **Nessun montaggio**: per gli utenti con soli moduli mountless, evita del
  tutto il sovraccarico del montaggio
- **Montaggio OverlayFS**: approccio tradizionale con supporto per lo strato di
  lettura-scrittura (tramite `meta-overlayfs`)
- **Magic mount**: montaggio compatibile con Magisk per una migliore
  compatibilità delle app
- **Implementazioni personalizzate**: overlay basati su FUSE, montaggi VFS
  personalizzati o approcci completamente nuovi

**Oltre il montaggio:**

- **Estensibilità**: aggiungi funzionalità come il supporto per i moduli del
  kernel senza modificare il core di KernelSU
- **Modularità**: aggiorna le implementazioni indipendentemente dalle release di
  KernelSU
- **Personalizzazione**: crea soluzioni specializzate per dispositivi o casi
  d'uso specifici

<!-- warning title -->

IMPORTANTE

Senza un metamodulo installato, i moduli **NON** verranno montati. Le nuove
installazioni di KernelSU richiedono l'installazione di un metamodulo (come
`meta-overlayfs`) affinché i moduli funzionino.

<!-- /warning -->

## Per gli utenti

### Installare un metamodulo

Installa un metamodulo allo stesso modo dei moduli normali:

1. Scarica il file ZIP del metamodulo (ad esempio `meta-overlayfs.zip`)
2. Apri l'app KernelSU Manager
3. Tocca il pulsante di azione flottante (➕)
4. Seleziona il file ZIP del metamodulo
5. Riavvia il dispositivo

Il metamodulo `meta-overlayfs` è l'implementazione di riferimento ufficiale che
fornisce il tradizionale montaggio dei moduli basato su overlayfs con supporto
per immagini ext4.

### Verificare il metamodulo attivo

Puoi verificare quale metamodulo è attualmente attivo nella pagina Moduli
dell'app KernelSU Manager. Il metamodulo attivo verrà visualizzato nel tuo
elenco dei moduli con la sua designazione speciale.

### Disinstallare un metamodulo

<!-- danger title -->

AVVERTENZA

La disinstallazione di un metamodulo influirà su **TUTTI** i moduli. Dopo la
rimozione, i moduli non verranno più montati finché non installi un altro
metamodulo.

<!-- /danger -->

Per disinstallarlo:

1. Apri KernelSU Manager
2. Trova il metamodulo nel tuo elenco dei moduli
3. Tocca disinstalla (visualizzerai un avviso speciale)
4. Conferma l'operazione
5. Riavvia il dispositivo

Dopo la disinstallazione, dovresti installare un altro metamodulo se vuoi che i
moduli continuino a funzionare.

### Vincolo di un solo metamodulo

È possibile installare un solo metamodulo alla volta. Se tenti di installare un
secondo metamodulo, KernelSU impedirà l'installazione per evitare conflitti.

Per cambiare metamodulo:

1. Disinstalla tutti i moduli normali
2. Disinstalla il metamodulo attuale
3. Riavvia
4. Installa il nuovo metamodulo
5. Reinstalla i tuoi moduli normali
6. Riavvia di nuovo

## Per gli sviluppatori di moduli

Se sviluppi moduli KernelSU normali, non devi preoccuparti molto dei metamoduli.
I tuoi moduli funzioneranno purché gli utenti abbiano installato un metamodulo
compatibile (come `meta-overlayfs`).

**Cosa devi sapere:**

- **Il montaggio richiede un metamodulo**: la directory `system` del tuo modulo
  verrà montata solo se l'utente ha installato un metamodulo che fornisce la
  funzionalità di montaggio
- **Nessuna modifica al codice necessaria**: i moduli esistenti continuano a
  funzionare senza modifiche

<!-- tip -->

Se hai familiarità con lo sviluppo di moduli Magisk, i tuoi moduli funzioneranno
allo stesso modo in KernelSU quando è installato un metamodulo, poiché fornisce
un montaggio compatibile con Magisk.

<!-- /tip -->

## Per gli sviluppatori di metamoduli

Creare un metamodulo consente di personalizzare il modo in cui KernelSU gestisce
installazione, montaggio e disinstallazione dei moduli.

### Requisiti di base

Un metamodulo è identificato da una proprietà speciale nel suo `module.prop`:

```txt
id=meta-example
name=My Custom Metamodule
version=1.0
versionCode=1
author=Your Name
description=Custom module mounting implementation
metamodule=1
```

**Requisiti principali:**

- La proprietà `metamodule=1` (o `metamodule=true`) contrassegna il modulo come
  metamodulo. Senza questa proprietà, il modulo verrà trattato come un modulo
  normale.
- **Convenzione di denominazione**: si raccomanda vivamente di assegnare all'ID
  del metamodulo un nome che inizi con `meta-` (ad esempio `meta-overlayfs`,
  `meta-magicmount`, `meta-custom`). Questo aiuta gli utenti a identificare
  facilmente i metamoduli e previene conflitti di denominazione con i moduli
  normali.

### Struttura dei file

La struttura di un metamodulo:

```txt
meta-example/
├── module.prop              (must include metamodule=1)
│
│      *** Metamodule-specific hooks ***
├── metamount.sh             (optional: custom mount handler)
├── metainstall.sh           (optional: installation hook for regular modules)
├── metauninstall.sh         (optional: cleanup hook for regular modules)
│
│      *** Standard module files (all optional) ***
├── customize.sh             (installation customization)
├── post-fs-data.sh          (post-fs-data stage script)
├── service.sh               (late_start service script)
├── boot-completed.sh        (boot completed script)
├── emulated-soft-reboot.sh  (soft reboot script)
├── uninstall.sh             (metamodule's own uninstallation script)
└── [any additional files]
```

I metamoduli possono usare tutte le funzionalità standard dei moduli (script del
ciclo di vita ecc.) in aggiunta ai loro hook specifici per metamoduli.

### Script di hook

I metamoduli possono fornire fino a tre script di hook speciali:

#### 1. metamount.sh - Gestore del montaggio

**Scopo**: controlla come vengono montati i moduli durante l'avvio.

**Quando viene eseguito**: [Ordine di esecuzione](#execution-order) riportato di
seguito.

**Variabili d'ambiente:**

- `MODDIR`: il percorso della directory del metamodulo (ad esempio
  `/data/adb/modules/meta-example`)
- Tutte le variabili d'ambiente standard di KernelSU

**Responsabilità:**

- Montare tutti i moduli abilitati in modo systemless
- Controllare i flag `skip_mount`
- Gestire i requisiti di montaggio specifici dei moduli

<!-- danger title -->

REQUISITO FONDAMENTALE

Quando esegui operazioni di montaggio, **DEVI** impostare il nome del
sorgente/dispositivo su `"KSU"`. Questo identifica i montaggi come appartenenti
a KernelSU.

**Esempio (corretto):**

```sh
mount -t overlay -o lowerdir=/lower,upperdir=/upper,workdir=/work KSU /target
```

**Per le API di montaggio moderne**, imposta la stringa di origine:

```rust
fsconfig_set_string(fs, "source", "KSU")?;
```

Questo è essenziale affinché KernelSU possa identificare e gestire correttamente
i propri montaggi.

<!-- /danger -->

**Script di esempio:**

```sh
#!/system/bin/sh
MODDIR="${0%/*}"

# Example: Simple bind mount implementation
for module in /data/adb/modules/*; do
    if [ -f "$module/disable" ] || [ -f "$module/skip_mount" ]; then
        continue
    fi

    if [ -d "$module/system" ]; then
        # Mount with source=KSU (REQUIRED!)
        mount -o bind,dev=KSU "$module/system" /system
    fi
done
```

#### 2. metainstall.sh - Hook di installazione

**Scopo**: personalizzare il modo in cui vengono installati i moduli normali.

<!-- warning -->

Se il metamodulo fornisce `metainstall.sh`, **deve chiamare `install_module`**
in quello script. In caso contrario, l'installer non eseguirà `customize.sh` del
pacchetto del modulo normale.

<!-- /warning -->

**Quando viene eseguito**: durante l'installazione del modulo, dopo l'estrazione
dei file ma prima del completamento dell'installazione. Questo script viene
**incluso tramite source** (non eseguito) dall'installer integrato, in modo
simile a come funziona `customize.sh`.

**Variabili d'ambiente e funzioni:**

Questo script eredita tutte le variabili e le funzioni da `install.sh`
integrato:

- **Variabili**: `MODPATH`, `TMPDIR`, `ZIPFILE`, `ARCH`, `API`, `IS64BIT`,
  `KSU`, `KSU_VER`, `KSU_VER_CODE`, `KSU_UAPI_VER`, `KSU_RUNTIME_MODE`,
  `KSU_LATE_LOAD`, `BOOTMODE` ecc.

- **Funzioni**:
  - `ui_print <msg>` - Stampa un messaggio sulla console
  - `abort <msg>` - Stampa un errore e termina l'installazione
  - `set_perm <target> <owner> <group> <permission> [context]` - Imposta i
    permessi dei file
  - `set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]`
  - `install_module` - Richiama il processo di installazione integrato dei
    moduli

**Casi d'uso:**

- Elaborare i file del modulo prima o dopo l'installazione integrata (chiama
  `install_module` quando sei pronto)
- Spostare i file del modulo
- Convalidare la compatibilità del modulo
- Configurare strutture di directory speciali
- Inizializzare risorse specifiche del modulo

**Nota**: questo script **NON** viene chiamato durante l'installazione del
metamodulo stesso.

**Hot install**: KernelSU applica autonomamente le richieste di [hot
install](/kernelsu/module#hot-install) dopo il ritorno di `metainstall.sh`. Se
il tuo metamodulo implementa un proprio hot install, salta questa parte quando
`KSU_HAS_HOT_INSTALL` è `true`.

#### 3. metauninstall.sh - Hook di pulizia

**Scopo**: liberare le risorse quando i moduli normali vengono disinstallati.

**Quando viene eseguito**: durante la disinstallazione di un modulo, prima della
rimozione della directory del modulo.

**Variabili d'ambiente:**

- `MODULE_ID`: l'ID del modulo in fase di disinstallazione

**Casi d'uso:**

- Elaborare file
- Pulire i collegamenti simbolici
- Liberare le risorse allocate
- Aggiornare il tracciamento interno

**Script di esempio:**

```sh
#!/system/bin/sh
# Called when uninstalling regular modules
MODULE_ID="$1"
IMG_MNT="/data/adb/metamodule/mnt"

# Remove module files from image
if [ -d "$IMG_MNT/$MODULE_ID" ]; then
    rm -rf "$IMG_MNT/$MODULE_ID"
fi
```

### Ordine di esecuzione {#execution-order}

Comprendere l'ordine di esecuzione all'avvio è fondamentale per lo sviluppo di
metamoduli:

```txt
fase post-fs-data:
  1. Vengono eseguiti gli script comuni in post-fs-data.d
  2. Pulizia dei moduli, restorecon, caricamento di sepolicy.rule
  3. Viene eseguito il post-fs-data.sh del metamodulo (se presente)
  4. Vengono eseguiti i post-fs-data.sh dei moduli normali
  5. Caricamento di system.prop
  6. Viene eseguito il metamount.sh del metamodulo
     └─&gt; Monta tutti i moduli in modo systemless
  7. Viene eseguita la fase post-mount.d
     - Script comuni in post-mount.d
     - post-mount.sh del metamodulo (se presente)
     - post-mount.sh dei moduli normali

fase service:
  1. Vengono eseguiti gli script comuni in service.d
  2. Viene eseguito il service.sh del metamodulo (se presente)
  3. Vengono eseguiti i service.sh dei moduli normali

fase boot-completed:
  1. Vengono eseguiti gli script comuni in boot-completed.d
  2. Viene eseguito il boot-completed.sh del metamodulo (se presente)
  3. Vengono eseguiti i boot-completed.sh dei moduli normali
```

**Punti chiave:**

- `metamount.sh` viene eseguito **DOPO** tutti gli script post-fs-data (sia del
  metamodulo sia dei moduli normali)
- Gli script del ciclo di vita del metamodulo (`post-fs-data.sh`, `service.sh`,
  `boot-completed.sh`, `emulated-soft-reboot.sh`) vengono sempre eseguiti prima
  degli script dei moduli normali
- Gli script comuni nelle directory `.d` vengono eseguiti prima degli script del
  metamodulo
- La fase `post-mount` viene eseguita al termine del montaggio
- Durante un [riavvio software](/kernelsu/module#soft-reboot), la fase
  `emulated-soft-reboot` viene eseguita prima dell'arresto dei servizi dello
  spazio utente e prima che `post-fs-data` e `metamount.sh` vengano eseguiti di
  nuovo

### Meccanismo del collegamento simbolico

Quando viene installato un metamodulo, KernelSU crea un collegamento simbolico:

```sh
/data/adb/metamodule -> /data/adb/modules/<metamodule_id>
```

Questo fornisce un percorso stabile per accedere al metamodulo attivo,
indipendentemente dal suo ID.

**Vantaggi:**

- Percorso di accesso coerente
- Facile rilevamento del metamodulo attivo
- Semplifica la configurazione

### Esempio reale: meta-overlayfs

Il metamodulo `meta-overlayfs` è l'implementazione di riferimento ufficiale.
Dimostra le buone pratiche per lo sviluppo di metamoduli.

#### Architettura

`meta-overlayfs` usa un'**architettura a doppia directory**:

1. **Directory dei metadati**: `/data/adb/modules/`
   - Contiene i marker `module.prop`, `disable`, `skip_mount`
   - Scansione rapida durante l'avvio
   - Ingombro di archiviazione ridotto

2. **Directory dei contenuti**: `/data/adb/metamodule/mnt/`
   - Contiene i file effettivi dei moduli (system, vendor, product ecc.)
   - Archiviata in un'immagine ext4 (`modules.img`)
   - Spazio ottimizzato con le funzionalità di ext4

#### Implementazione di metamount.sh

Ecco come `meta-overlayfs` implementa il gestore del montaggio:

```sh
#!/system/bin/sh
MODDIR="${0%/*}"
IMG_FILE="$MODDIR/modules.img"
MNT_DIR="$MODDIR/mnt"

# Mount ext4 image if not already mounted
if ! mountpoint -q "$MNT_DIR"; then
    mkdir -p "$MNT_DIR"
    mount -t ext4 -o loop,rw,noatime "$IMG_FILE" "$MNT_DIR"
fi

# Set environment variables for dual-directory support
export MODULE_METADATA_DIR="/data/adb/modules"
export MODULE_CONTENT_DIR="$MNT_DIR"

# Execute the mount binary
# (The actual mounting logic is in a Rust binary)
"$MODDIR/meta-overlayfs"
```

#### Funzionalità principali

**Montaggio Overlayfs:**

- Usa overlayfs del kernel per vere modifiche systemless
- Supporta più partizioni (system, vendor, product, system_ext, odm, oem)
- Supporto per lo strato di lettura-scrittura tramite `/data/adb/modules/.rw/`

**Identificazione dell'origine:**

```rust
// From meta-overlayfs/src/mount.rs
fsconfig_set_string(fs, "source", "KSU")?;  // REQUIRED!
```

Questo imposta `dev=KSU` per tutti i montaggi overlay, consentendo una corretta
identificazione.

### Buone pratiche

Quando sviluppi metamoduli:

1. **Imposta sempre l'origine su "KSU"** per le operazioni di montaggio - kernel
   umount e zygisksu umount ne hanno bisogno per smontare correttamente
2. **Gestisci gli errori con cura** - i processi di avvio sono sensibili ai
   tempi
3. **Rispetta i flag standard** - supporta `skip_mount` e `disable`
4. **Registra le operazioni** - usa `echo` o il logging per il debug
5. **Testa a fondo** - gli errori di montaggio possono causare boot loop
6. **Documenta il comportamento** - spiega chiaramente cosa fa il tuo metamodulo
7. **Fornisci percorsi di migrazione** - aiuta gli utenti a passare da altre
   soluzioni

### Testare il metamodulo

Prima del rilascio:

1. **Testa l'installazione** su un'installazione pulita di KernelSU
2. **Verifica il montaggio** con vari tipi di modulo
3. **Controlla la compatibilità** con i moduli comuni
4. **Testa la disinstallazione** e la pulizia
5. **Convalida le prestazioni di avvio** (metamount.sh è bloccante!)
6. **Assicurati di gestire correttamente gli errori** per evitare boot loop

## Domande frequenti

### Ho bisogno di un metamodulo?

**Per gli utenti**: solo se vuoi usare moduli che richiedono il montaggio. Se
usi solo moduli che eseguono script senza modificare i file di sistema, non hai
bisogno di un metamodulo.

**Per gli sviluppatori di moduli**: no, sviluppi i moduli normalmente. Gli
utenti hanno bisogno di un metamodulo solo se il tuo modulo richiede il
montaggio.

**Per gli utenti avanzati**: solo se vuoi personalizzare il comportamento di
montaggio o creare implementazioni di montaggio alternative.

### Posso avere più metamoduli?

No. È possibile installare un solo metamodulo alla volta. Questo previene
conflitti e garantisce un comportamento prevedibile.

### Cosa succede se disinstallo il mio unico metamodulo?

I moduli non verranno più montati. Il dispositivo si avvierà normalmente, ma le
modifiche dei moduli non verranno applicate finché non installi un altro
metamodulo.

### meta-overlayfs è obbligatorio?

No. Fornisce il montaggio overlayfs standard compatibile con la maggior parte
dei moduli. Puoi creare il tuo metamodulo se hai bisogno di un comportamento
diverso.

## Vedi anche

- [Guida ai moduli](/kernelsu/module) - Sviluppo generale dei moduli
- [Differenze con Magisk](/kernelsu/difference-with-magisk) - Confronto tra
  KernelSU e Magisk
- [Come compilare](/guide/build) - Compilare KernelSU dai sorgenti
