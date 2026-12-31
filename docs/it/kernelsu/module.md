---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guida allo sviluppo dei moduli KernelSU, inclusi struttura del modulo, module.prop, l'installer customize.sh, gli script di avvio, il riavvio software e la modalità late-load.
---

# Guida ai moduli

KernelSU fornisce un meccanismo di moduli che consente di modificare la
directory di sistema mantenendo l'integrità della partizione di sistema. Questo
meccanismo è comunemente noto come "systemless".

Il meccanismo dei moduli di KernelSU è quasi identico a quello di Magisk. Se hai
familiarità con lo sviluppo di moduli Magisk, sviluppare moduli KernelSU è molto
simile. Puoi saltare l'introduzione ai moduli di seguito e leggere solo
[Differenze con Magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

IL METAMODULO È NECESSARIO SOLO PER MODIFICARE I FILE DI SISTEMA

KernelSU utilizza un'architettura a [metamodulo](/kernelsu/metamodule) per
montare la directory `system`. **Solo se il tuo modulo deve modificare i file in
`/system`** (tramite la directory `system`) devi installare un metamodulo (come
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Altre
funzionalità dei moduli come script, regole sepolicy e system.prop funzionano
senza metamodulo.

<!-- /warning -->

## WebUI

I moduli di KernelSU supportano la visualizzazione di interfacce e l'interazione
con gli utenti. Per maggiori dettagli, consulta la [documentazione
WebUI](/kernelsu/module-webui).

## Configurazione dei moduli

KernelSU fornisce un sistema di configurazione integrato che consente ai moduli
di memorizzare impostazioni chiave-valore persistenti o temporanee. Per maggiori
dettagli, consulta la [documentazione sulla configurazione dei
moduli](/kernelsu/module-config).

## Script one-shot

Un file ZIP di modulo può anche essere uno script one-shot che il manager
KernelSU esegue una sola volta invece di installarlo. Per maggiori dettagli,
consulta la [documentazione sugli script one-shot](/kernelsu/module-script).

## BusyBox

KernelSU è dotato di un binario BusyBox completo di funzionalità (incluso il
pieno supporto SELinux). L'eseguibile si trova in `/data/adb/ksu/bin/busybox`.
Il BusyBox di KernelSU supporta la "ASH Standalone Shell Mode", attivabile e
disattivabile a runtime. La modalità Standalone significa che, quando si esegue
nella shell `ash` di BusyBox, ogni singolo comando utilizzerà direttamente
l'applet all'interno di BusyBox, indipendentemente da ciò che è impostato in
`PATH`. Ad esempio, comandi come `ls`, `rm`, `chmod` **NON** useranno ciò che si
trova in `PATH` (nel caso di Android, per impostazione predefinita,
rispettivamente `/system/bin/ls`, `/system/bin/rm` e `/system/bin/chmod`), ma
chiameranno direttamente le applet interne di BusyBox. Questo garantisce che gli
script vengano sempre eseguiti in un ambiente prevedibile e dispongano sempre
dell'intera suite di comandi, indipendentemente dalla versione di Android in
esecuzione. Per forzare un comando a _non_ usare BusyBox, devi chiamare
l'eseguibile con i percorsi completi.

Ogni singolo script shell eseguito nel contesto di KernelSU verrà eseguito nella
shell `ash` di BusyBox con la modalità Standalone abilitata. Per quanto riguarda
gli sviluppatori di terze parti, questo include tutti gli script di avvio e gli
script di installazione dei moduli.

Per coloro che desiderano usare questa funzionalità Standalone Mode al di fuori
di KernelSU, esistono 2 modi per abilitarla:

1. Imposta la variabile d'ambiente `ASH_STANDALONE` su `1` <br>Esempio:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Attivala con le opzioni della riga di
   comando:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Per assicurarsi che anche tutte le successive shell `sh` eseguite vengano
eseguite in Standalone Mode, l'opzione 1 è il metodo preferito (ed è ciò che
KernelSU e il manager KernelSU usano internamente), poiché le variabili
d'ambiente vengono ereditate dai processi figli.

<!-- tip title -->

DIFFERENZE CON MAGISK

Il BusyBox di KernelSU ora utilizza il file binario compilato direttamente dal
progetto Magisk. **Grazie Magisk!** Pertanto, non devi preoccuparti di problemi
di compatibilità tra gli script BusyBox in Magisk e KernelSU, poiché sono
esattamente identici!

<!-- /tip -->

## Moduli KernelSU

Un modulo KernelSU è una cartella inserita in `/data/adb/modules` con la
struttura riportata di seguito:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  &lt;--- The folder is named with the ID of the module
│   │
│   │      *** Module Identity ***
│   │
│   ├── module.prop         &lt;--- This file stores the metadata of the module
│   │
│   │      *** Main Contents ***
│   │
│   ├── system              &lt;--- This folder will be mounted if skip_mount does not exist
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Status Flags ***
│   │
│   ├── skip_mount          &lt;--- If exists, KernelSU will NOT mount your system folder
│   ├── disable             &lt;--- If exists, the module will be disabled
│   ├── remove              &lt;--- If exists, the module will be removed next reboot
│   │
│   │      *** Optional Files ***
│   │
│   ├── post-fs-data.sh     &lt;--- This script will be executed in post-fs-data
│   ├── post-mount.sh       &lt;--- This script will be executed in post-mount
│   ├── service.sh          &lt;--- This script will be executed in late_start service
│   ├── boot-completed.sh   &lt;--- This script will be executed on boot completed
│   ├── emulated-soft-reboot.sh &lt;--- This script will be executed during soft reboot
|   ├── uninstall.sh        &lt;--- This script will be executed when KernelSU removes your module
|   ├── action.sh           &lt;--- This script will be executed when user click the Action button in KernelSU app
│   ├── system.prop         &lt;--- Properties in this file will be loaded as system properties by resetprop
│   ├── sepolicy.rule       &lt;--- Additional custom sepolicy rules
│   ├── initrc/             &lt;--- .rc files in this directory will be injected into init.rc on boot
│   │   ├── myservice.rc
│   │   └── ...
│   ├── preinit/            &lt;--- preinit.conf and its files, run before SELinux policy is loaded
│   │
│   │      *** Auto Generated, DO NOT MANUALLY CREATE OR MODIFY ***
│   │
│   ├── vendor              &lt;--- A symlink to $MODID/system/vendor
│   ├── product             &lt;--- A symlink to $MODID/system/product
│   ├── system_ext          &lt;--- A symlink to $MODID/system/system_ext
│   │
│   │      *** Any additional files / folders are allowed ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

DIFFERENZE CON MAGISK

KernelSU non dispone di supporto integrato per Zygisk, quindi non c'è contenuto
relativo a Zygisk nel modulo. Tuttavia, puoi usare
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) per supportare i moduli
Zygisk. In questo caso, il contenuto del modulo Zygisk è identico a quello
supportato da Magisk.

<!-- /tip -->

### module.prop

`module.prop` è un file di configurazione per un modulo. In KernelSU, se un
modulo non contiene questo file, non verrà riconosciuto come modulo. Il formato
di questo file è il seguente:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` deve corrispondere a questa espressione regolare:
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> Esempio: ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> Questo è
  l'**identificatore univoco** del tuo modulo. Non dovresti cambiarlo una volta
  pubblicato.
- `versionCode` deve essere un **intero**. Viene usato per confrontare le
  versioni.
- Gli altri campi non menzionati sopra possono essere qualsiasi stringa su **una
  sola riga**.
- Assicurati di usare il tipo di interruzione di riga `UNIX (LF)` e non
  `Windows (CR+LF)` o `Macintosh (CR)`.
- `actionIcon` e `webuiIcon` sono percorsi di icona facoltativi usati come icone
  predefinite per la scorciatoia dell'azione del modulo e la scorciatoia della
  WebUI nel Manager. Questi percorsi devono essere relativi alla directory
  radice del modulo. Ad esempio, `actionIcon=icon/icon.png` verrà risolto come
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DESCRIZIONE DINAMICA

Il campo `description` può essere sovrascritto dinamicamente a runtime usando il
sistema di configurazione dei moduli. Vedi [Sovrascrivere la descrizione del
modulo](/kernelsu/module-config#overriding-module-description) per i dettagli.

<!-- /tip -->

### Script shell

Leggi la sezione [Script di avvio](#boot-scripts) per comprendere la differenza
tra `post-fs-data.sh` e `service.sh`. Per la maggior parte degli sviluppatori di
moduli, `service.sh` dovrebbe essere sufficiente se devi solo eseguire uno
script all'avvio; se devi eseguire lo script dopo il completamento dell'avvio,
usa `boot-completed.sh`. Se vuoi fare qualcosa dopo il montaggio di OverlayFS,
usa `post-mount.sh`.

In tutti gli script del tuo modulo, usa `MODDIR=${0%/*}` per ottenere il
percorso della directory di base del modulo; **NON** codificare in modo fisso il
percorso del modulo negli script.

<!-- tip title -->

DIFFERENZE CON MAGISK

Puoi usare la variabile d'ambiente `KSU` per determinare se uno script è in
esecuzione in KernelSU o Magisk. Se è in esecuzione in KernelSU, questo valore
sarà impostato su `true`.

<!-- /tip -->

<!-- tip title -->

DIFFERENZE CON KERNELSU

Puoi usare la variabile d'ambiente `BAKASU` per determinare se uno script è in
esecuzione in BakaSU. Se è in esecuzione in BakaSU, questo valore sarà impostato
su `true`.

<!-- /tip -->

### Directory `system`

KernelSU delega il montaggio della directory `system` a un metamodulo. Gli
esempi seguenti presuppongono che tu abbia installato `meta-overlayfs`, che usa
OverlayFS per sovrapporre la directory `system` del modulo a `/system`
all'avvio:

1. Un file nel modulo ha la precedenza sul file di sistema nello stesso
   percorso.
2. Le directory con lo stesso percorso vengono unite per impostazione
   predefinita.

Se vuoi eliminare un file o una cartella nella directory di sistema originale,
devi creare nella directory del modulo un file con lo stesso nome del
file/cartella usando `mknod filename c 0 0`. In questo modo, il sistema
OverlayFS "oscura" automaticamente questo file (whiteout) come se fosse stato
eliminato (la partizione /system non viene effettivamente modificata).

Puoi anche dichiarare una variabile chiamata `REMOVE` contenente un elenco di
directory in `customize.sh` per eseguire operazioni di rimozione, e KernelSU
eseguirà automaticamente `mknod <TARGET> c 0 0` nelle directory corrispondenti
del modulo. Ad esempio:

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

L'elenco precedente eseguirà `mknod $MODPATH/system/app/YouTube c 0 0` e
`mknod $MODPATH/system/app/Bloatware c 0 0`; `/system/app/YouTube` e
`/system/app/Bloatware` verranno rimossi dopo che il modulo sarà diventato
effettivo.

Se vuoi sostituire una directory del sistema, devi creare una directory con lo
stesso percorso nella directory del tuo modulo e poi impostare per questa
directory l'attributo `setfattr -n trusted.overlay.opaque -v y <TARGET>`. In
questo modo, il sistema OverlayFS sostituirà automaticamente la directory
corrispondente nel sistema (senza modificare la partizione /system).

Puoi dichiarare una variabile chiamata `REPLACE` nel tuo file `customize.sh`,
che contiene un elenco di directory da sostituire, e KernelSU eseguirà
automaticamente le operazioni corrispondenti nella directory del tuo modulo. Ad
esempio:

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Questo elenco creerà automaticamente le directory `$MODPATH/system/app/YouTube`
e `$MODPATH/system/app/Bloatware`, quindi eseguirà
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` e
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Dopo
che il modulo sarà diventato effettivo, `/system/app/YouTube` e
`/system/app/Bloatware` verranno sostituite con directory vuote.

<!-- tip title -->

DIFFERENZE CON MAGISK

KernelSU lascia decidere al metamodulo installato come montare i file. Magisk
utilizza il proprio meccanismo integrato Magic Mount (bind mount). Entrambi
modificano i file visibili in `/system` senza modificare la partizione
sottostante.

<!-- /tip -->

Per maggiori informazioni su come KernelSU gestisce il montaggio, consulta la
[Guida ai metamoduli](/kernelsu/metamodule).

### system.prop

Questo file segue lo stesso formato di `build.prop`. Ogni riga è composta da
`[key]=[value]`.

### sepolicy.rule

Se il tuo modulo richiede ulteriori patch sepolicy, aggiungi tali regole in
questo file. Ogni riga di questo file verrà trattata come un'istruzione di
policy.

### Iniezione initrc {#initrc-injection}

KernelSU fornisce un meccanismo per iniettare direttive Android Init RC
personalizzate nel file `init.rc` del sistema. Ciò consente ai moduli di
registrare servizi Android personalizzati, impostare trigger di proprietà o
eseguire altre azioni del linguaggio Init senza modificare la partizione di
sistema.

Durante l'avvio, il modulo del kernel di KernelSU intercetta le chiamate di
sistema `read()` e `fstat()`. Quando il processo init di Android legge
`/system/etc/init/hw/init.rc`, KernelSU aggiunge in modo trasparente il
contenuto RC personalizzato alla fine del file. Il processo init analizza queste
direttive iniettate proprio come il contenuto originale di init.rc.

Lato spazio utente, ksud concatena tutti i file `.rc` dei moduli abilitati in un
unico file `modules.rc`, memorizzato nella partizione `/metadata`. Questo file
viene rigenerato automaticamente ogni volta che cambia lo stato di un modulo
(installazione, abilitazione, disabilitazione, disinstallazione ecc.).

#### File initrc dei moduli

Crea una sottodirectory `initrc/` nella directory del tuo modulo e inserisci lì
i tuoi file `.rc`:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- I file devono avere l'estensione `.rc`.
- Finché il modulo è abilitato, tutti i file `.rc` nella directory `initrc/`
  verranno inclusi (non è richiesto il permesso di esecuzione).
- I file vengono elaborati in **ordine alfabetico per nome di file** all'interno
  della directory e i moduli vengono elaborati in **ordine alfabetico per ID di
  modulo**.

<!-- /tip -->

#### File initrc generali

Oltre ai file RC a livello di modulo, puoi inserire file `.rc` nella directory
globale:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

I file initrc generali richiedono il permesso di esecuzione

A differenza della directory `initrc/` del modulo, i file in
`/data/adb/initrc.d/` **devono avere i permessi di esecuzione** per essere
inclusi. I file `.rc` non eseguibili verranno saltati silenziosamente.

<!-- /warning -->

I file generali in `initrc.d/` vengono elaborati prima di qualsiasi file RC di
modulo.

#### Esempio

Ecco un esempio di file `.rc` che registra un servizio Android personalizzato:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Se questo file viene inserito in
`/data/adb/modules/mymodule/initrc/myservice.rc`, registrerà un servizio
chiamato `myservice` all'avvio e lo avvierà quando viene raggiunto
`sys.boot_completed=1`.

#### Aggiornamento manuale

Puoi attivare manualmente la rigenerazione di `modules.rc` con il seguente
comando (le modifiche hanno effetto al successivo avvio):

```sh
ksud initrc refresh
```

<!-- tip -->

- L'iniezione initrc avviene molto presto nel processo di avvio (quando init
  legge init.rc), **prima** che post-fs-data e qualsiasi script di modulo
  vengano eseguiti.
- Il contenuto RC iniettato viene trattato da init come parte dell'init.rc
  originale, supportando tutta la sintassi del linguaggio Android Init
  (definizioni di servizi, trigger, impostazioni di proprietà ecc.).
- L'iniezione initrc **non è disponibile** in **modalità late-load**, poiché in
  tale modalità gli hook delle chiamate di sistema non sono installati.
- L'iniezione RC dei moduli può essere disabilitata passando il parametro
  `--no-custom-rc` quando si applica la patch all'immagine con ksud.

<!-- /tip -->

### preinit {#preinit}

Un modulo può eseguire alcune azioni **prima che la policy SELinux venga
caricata e prima che init.rc venga analizzato**, ad esempio per caricare un
modulo del kernel, eseguire un programma statico o scrivere su procfs/sysfs.
Inseriscile in una directory `preinit/` descritta da `preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copia l'intera directory `preinit/` di ogni modulo abilitato nella
partizione `/metadata`. Al successivo avvio, un runner integrato nel modulo del
kernel di KernelSU esegue le azioni quando l'init di primo stadio passa a
`/system/bin/init selinux_setup`. A questo punto `/metadata`, `/system` e
`/vendor` sono montate e `/proc`, `/sys` e `/dev` sono disponibili, ma non
esistono ancora policy, servizio delle proprietà né ueventd. I moduli vengono
elaborati in ordine alfabetico per ID di modulo.

#### preinit.conf

Un'azione per riga. Le righe che iniziano con `#` e le righe vuote vengono
ignorate. Gli argomenti sono separati da spazi; usa le virgolette doppie per
mantenere gli spazi in un argomento e `\"` / `\\` per una virgoletta o una barra
rovesciata letterale. Le variabili **non** vengono espanse. I percorsi relativi
sono relativi alla directory preinit del modulo. Le righe misurano al massimo 4
KB e il file al massimo 64 KB.

| Azione   | Sintassi                          | Significato                                                                                                                                                                                                                                                                                      |
| -------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `insmod` | `insmod <ko> [params...]`         | Carica un modulo del kernel. I simboli non definiti vengono cercati nei kallsyms del kernel e associati prima di `init_module`, così il modulo può usare simboli non esportati; un modulo che non richiede tale associazione viene caricato con `finit_module`. I parametri sono uniti con spazi |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Esegue un programma e attende la sua conclusione. Uno stato di uscita diverso da zero indica un errore. Per impostazione predefinita viene terminato dopo 5000 ms                                                                                                                                |
| `write`  | `write <path> <content>`          | Scrive `content` in un file esistente, senza un ritorno a capo finale. Destinato a procfs/sysfs                                                                                                                                                                                                  |

Aggiungi `?` a un'azione per ignorarne il fallimento. Qualsiasi altra azione non
riuscita interrompe il resto di **questo** modulo; il modulo successivo viene
comunque eseguito.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

I programmi avviati da `exec` vengono eseguiti come root con tutte le capability
e senza restrizioni SELinux. La loro directory di lavoro è la directory preinit
del modulo, lo stdin è `/dev/null` e stdout/stderr vengono inoltrati al log del
kernel riga per riga con il prefisso `ksu_preinit[<MODID>]:`. L'ambiente
contiene solo `KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` e
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITAZIONI

- Non c'è alcuna shell: funzionano solo i programmi **compilati staticamente** e
  `/apex` non è ancora montata.
- `/dev` contiene solo i nodi creati dall'init di primo stadio; ueventd non è in
  esecuzione.
- Il firmware loader non ha alcun fallback nello spazio utente; il firmware deve
  poter essere caricato direttamente da `/vendor/firmware` e percorsi simili.
- Le proprietà non possono essere né lette né impostate.
- Vengono caricati solo i moduli vendor del primo stadio. Un `.ko` che dipende
  da simboli di vendor_dlkm (caricati nel secondo stadio) non riesce a
  caricarsi.
- Nulla può rimanere in esecuzione: tutti i processi rimasti all'uscita da
  preinit vengono terminati. L'intera fase preinit è limitata a 30 secondi.
- Le modifiche hanno effetto al **prossimo avvio**; un hot install non esegue
  preinit.
- La directory e `preinit.conf` (nonché i file `.ko` / programma usati) devono
  appartenere a root e non essere scrivibili da gruppo o altri. ksud se ne
  occupa durante la copia.
- ksud mantiene i bit di permesso di ciascun file (esclusa la scrittura per
  gruppo/altri). L'installer imposta i file del modulo su `0644`, quindi i
  programmi eseguiti da `exec` necessitano di
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Spazio su /metadata

`/metadata` è piccola (spesso circa 10 MB) e contiene anche chiavi di
crittografia e stato OTA. Per questo ksud mantiene almeno 8 MB liberi e usa al
massimo 4 MB per preinit. I moduli vengono copiati in ordine alfabetico per ID
di modulo; un modulo che non entra viene saltato del tutto e l'installer stampa
un avviso. Controlla il risultato con:

```sh
ksud module preinit status
```

#### Protezione da bootloop

Prima di eseguire qualsiasi azione, il runner incrementa un contatore di avvii,
che ksud azzera al completamento dell'avvio. Dopo 3 avvii consecutivi non
completati, preinit viene saltato e resta disabilitato finché il contenuto
preinit di un modulo non cambia o finché non esegui:

```sh
ksud module preinit reset
```

preinit non viene eseguito anche in modalità ricarica e la modalità provvisoria
disabilita tutti i moduli, rimuovendo il loro contenuto preinit per il prossimo
avvio. Per uscire manualmente da un bootloop, elimina
`/metadata/vold/ksu/preinit` (o `/metadata/watchdog/ksu/preinit`,
`/metadata/ksu/preinit`, a seconda di quale esista) dal recovery, oppure esegui
`fastboot boot` sull'immagine stock ed eliminalo lì.

<!-- tip -->

- preinit **non è disponibile** in **modalità late-load** e sui dispositivi che
  non usano un init a due stadi (dispositivi avviati con system-as-root prima di
  Android 10).
- Quando il kernel in esecuzione non esegue preinit (modalità late-load,
  `preinit=0` o un kernel compilato senza), ksud non copia nulla in `/metadata`
  e `ksud module preinit status` segnala i moduli come `unsupported`.
- preinit può essere disabilitato completamente con il parametro `preinit=0` del
  modulo del kernel di KernelSU, che `ksud boot-patch` / `boot-patch-v2`
  impostano con `--no-preinit`.
- Chiunque possa scrivere in `/metadata` può eseguire codice così presto.
  Installa solo moduli di cui ti fidi.

<!-- /tip -->

## Installer dei moduli

Un installer di moduli KernelSU è un modulo KernelSU impacchettato in un file
ZIP che può essere sottoposto a flash nel manager KernelSU. Il più semplice
installer di moduli KernelSU è semplicemente un modulo KernelSU impacchettato
come file ZIP.

```txt
module.zip
│
├── customize.sh                       &lt;--- (Optional, more details later)
│                                           This script will be sourced by update-binary
├── ...
├── ...  /* The rest of module's files */
│
```

<!-- warning -->

Il modulo KernelSU **NON** è compatibile con l'installazione in un Recovery
personalizzato!

<!-- /warning -->

### Personalizzazione

Se devi personalizzare il processo di installazione del modulo, puoi
facoltativamente creare nell'installer uno script chiamato `customize.sh`.
Questo script verrà **incluso tramite source** (non eseguito) dallo script di
installazione del modulo dopo l'estrazione di tutti i file e l'applicazione dei
permessi e del secontext predefiniti. È molto utile se il tuo modulo richiede
configurazioni aggiuntive in base all'ABI del dispositivo o se devi impostare
permessi/secontext speciali per alcuni file del modulo.

Se desideri controllare e personalizzare completamente il processo di
installazione, dichiara `SKIPUNZIP=1` in `customize.sh` per saltare tutti i
passaggi di installazione predefiniti. In tal caso, il tuo `customize.sh` sarà
responsabile dell'intera installazione.

Lo script `customize.sh` viene eseguito nella shell `ash` di BusyBox di KernelSU
con la modalità Standalone abilitata. Sono disponibili le seguenti variabili e
funzioni:

#### Variabili

- `KSU` (bool): una variabile che indica che lo script è in esecuzione
  nell'ambiente KernelSU; il suo valore sarà sempre true. Puoi usarla per
  distinguere tra KernelSU e Magisk.
- `BAKASU` (bool): una variabile che indica che lo script è in esecuzione
  nell'ambiente BakaSU; il suo valore sarà sempre true.
- `KSU_VER` (string): la stringa di versione di KernelSU attualmente installato
  (ad esempio `v0.4.0`).
- `KSU_VER_CODE` (int): il codice di versione di KernelSU attualmente installato
  nello spazio utente (ad esempio `10672`).
- `KSU_KERNEL_VER_CODE` (int): il codice di versione di KernelSU attualmente
  installato nello spazio del kernel (ad esempio `10672`).
- `BOOTMODE` (bool): è sempre `true` in KernelSU.
- `MODPATH` (path): il percorso in cui devono essere installati i file del tuo
  modulo.
- `TMPDIR` (path): una posizione in cui puoi memorizzare temporaneamente i file.
- `ZIPFILE` (path): il file ZIP di installazione del tuo modulo.
- `ARCH` (string): l'architettura della CPU del dispositivo. Il valore è `arm`,
  `arm64`, `x86`, `x64` o `riscv64`.
- `IS64BIT` (bool): `true` se `$ARCH` è `arm64`, `x64` o `riscv64`.
- `API` (int): il livello API (versione di Android) del dispositivo (ad esempio
  `23` per Android 6.0).
- `KSU_UAPI_VER` (int): la versione UAPI dello spazio utente di KernelSU (ksud)
  (ad esempio `2`). Questa versione viene incrementata quando ci sono modifiche
  incompatibili nel driver del kernel e può essere usata dai moduli per
  verificare la compatibilità.
- `KSU_RUNTIME_MODE` (string): la modalità di esecuzione corrente di KernelSU. I
  valori possibili sono `built-in` (ovvero modalità GKI, compilata nel kernel),
  `lkm` (caricata come modulo del kernel all'avvio) o `late-load` (caricata come
  modulo del kernel dopo l'avvio).
- `KSU_LATE_LOAD` (int?): se KernelSU viene caricato in ritardo dopo l'avvio,
  questa variabile è impostata su `1`; altrimenti non è impostata.
- `KSU_HAS_HOT_INSTALL` (bool): `true` se l'installer supporta l'[hot
  install](#hot-install).

<!-- warning -->

In KernelSU, `MAGISK_VER_CODE` è sempre `25200` e `MAGISK_VER` è sempre `v25.2`.
Non usare queste due variabili per determinare se KernelSU è in esecuzione o
meno.

<!-- /warning -->

#### Funzioni

```txt
ui_print <msg>
    print <msg> to console
    Avoid using 'echo' as it will not display in custom recovery's console

abort <msg>
    print error message <msg> to console and terminate the installation
    Avoid using 'exit' as it will skip the termination cleanup steps

set_perm <target> <owner> <group> <permission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    this function is a shorthand for the following commands:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    for all files in <directory>, it will call:
       set_perm file owner group filepermission context
    for all directories in <directory> (including itself), it will call:
       set_perm dir owner group dirpermission context
```

### Hot install {#hot-install}

Per impostazione predefinita, un modulo appena installato o aggiornato viene
preparato in `/data/adb/modules_update` e ha effetto solo dopo un riavvio. Se il
tuo modulo non dipende da nulla che avvenga solo all'avvio, `customize.sh` può
chiedere a KernelSU di applicarlo immediatamente:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

La richiesta viene valutata al momento dell'installazione, quindi è il modulo a
decidere se è necessario un riavvio, ad esempio richiedendo un hot install solo
quando la nuova versione non modifica i propri file `system`.

Una volta che l'installer (inclusi `customize.sh` e il `metainstall.sh` di un
metamodulo) termina con successo, KernelSU:

1. Sostituisce `/data/adb/modules/<id>` con la nuova versione. La vecchia
   directory viene spostata da parte ed eliminata solo al riavvio successivo,
   quindi i processi e i mount che usano ancora la vecchia versione continuano a
   funzionare fino ad allora.
2. Carica il file `sepolicy.rule` del modulo. Le regole vengono solo aggiunte,
   quindi quelle rimosse dalla nuova versione restano attive fino al riavvio
   successivo.
3. Esegue `MODULE_HOT_RUN_SCRIPT`, un percorso relativo alla directory del
   modulo, allo stesso modo degli script di avvio: nello spazio dei nomi di
   mount globale, con la directory dello script come directory di lavoro. Il suo
   output viene mostrato nell'installer, stdin è `/dev/null` e `SIGPIPE` viene
   ignorato, così i processi in background non vengono terminati quando
   l'installer si chiude. L'installer lo attende fino a 30 secondi; avvia i
   servizi di lunga durata in background. Se lo script non esiste, viene
   saltato.
4. Non lascia alcun flag `update`, quindi il manager non chiede un riavvio.

Il modulo resta installato a caldo anche se il caricamento di `sepolicy.rule`
non riesce o lo script non riesce o va in timeout; controlla l'output
dell'installer.

Come qualsiasi installazione, questo abilita il modulo anche se la versione
precedente era disabilitata.

Ha effetto immediatamente: i file del modulo stessi, la WebUI, `action.sh` e le
informazioni in `module.prop`.

Vengono applicati solo al riavvio successivo: i file in `system` e nelle altre
directory di partizione (montate dal metamodulo), `system.prop`, `initrc`,
`preinit` e le fasi `post-fs-data.sh`, `post-mount.sh`, `service.sh` e
`boot-completed.sh`. **Non** vengono eseguiti durante un hot install, ma
continuano a essere eseguiti a ogni riavvio come al solito. Se hai bisogno del
loro effetto subito, fallo in `MODULE_HOT_RUN_SCRIPT`, ad esempio avviando il
tuo servizio o chiamando `resetprop`.

La vecchia versione non viene fermata per te e `uninstall.sh` non viene eseguito
durante gli aggiornamenti. Se il tuo modulo esegue un demone,
`MODULE_HOT_RUN_SCRIPT` dovrebbe fermare la vecchia istanza prima di avviare
quella nuova.

KernelSU ripiega sull'applicazione del modulo al riavvio successivo e ne stampa
il motivo quando:

- Il modulo in fase di installazione è un metamodulo.
- Il dispositivo è in modalità provvisoria.
- `MODULE_HOT_RUN_SCRIPT` non è un percorso relativo a un file all'interno del
  modulo (i collegamenti simbolici che puntano al di fuori del modulo vengono
  rifiutati).
- La directory del modulo non può essere sostituita.

## Script di avvio

In KernelSU, gli script sono divisi in due tipi in base alla loro modalità di
esecuzione: modalità post-fs-data e modalità servizio late_start.

- modalità post-fs-data
  - Questa fase è BLOCCANTE. Il processo di avvio viene messo in pausa finché
    l'esecuzione non è completata o dopo 10 secondi.
  - Gli script vengono eseguiti prima che venga montato qualsiasi modulo. Ciò
    consente allo sviluppatore di un modulo di regolare dinamicamente i propri
    moduli prima che vengano montati.
  - Questa fase avviene prima dell'avvio di Zygote, il che in pratica significa
    tutto ciò che riguarda Android.
  - **AVVERTENZA:** Usare `setprop` causerà un deadlock del processo di avvio!
    Usa invece `resetprop -n <prop_name> <prop_value>`.
  - **Esegui script in questa modalità solo se necessario**.
- modalità servizio late_start
  - Questa fase è NON BLOCCANTE. Il tuo script viene eseguito in parallelo con
    il resto del processo di avvio.
  - **Questa è la fase consigliata per eseguire la maggior parte degli script**.

In KernelSU, gli script di avvio sono divisi in due tipi in base alla loro
posizione di archiviazione: script generali e script di modulo.

- Script generali
  - Posizionati in `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` o `/data/adb/boot-completed.d`.
  - Vengono eseguiti solo se lo script è impostato come eseguibile
    (`chmod +x script.sh`).
  - Gli script in `post-fs-data.d` vengono eseguiti in modalità post-fs-data,
    mentre gli script in `service.d` vengono eseguiti in modalità servizio
    late_start.
  - I moduli **NON** devono aggiungere script generali durante l'installazione.
- Script dei moduli
  - Posizionati nella cartella del modulo stesso.
  - Vengono eseguiti solo se il modulo è abilitato.
  - `post-fs-data.sh` viene eseguito in modalità post-fs-data, `service.sh` in
    modalità servizio late_start, `boot-completed.sh` al completamento
    dell'avvio, `post-mount.sh` al montaggio di OverlayFS.

Tutti gli script di avvio verranno eseguiti nella shell `ash` di BusyBox di
KernelSU con la modalità Standalone abilitata.

### Spiegazione del processo di avvio degli script

Di seguito è mostrato il processo di avvio rilevante per Android (alcune parti
sono omesse), che include il funzionamento di KernelSU (con asterischi iniziali)
e può aiutarti a comprendere meglio lo scopo di questi script dei moduli:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -&gt; read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -&gt; boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

Se ti interessa l'Android Init Language, è consigliato leggere la sua
[documentazione](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Riavvio software {#soft-reboot}

KernelSU supporta un riavvio software emulato (`ksud soft-reboot`, o **Riavvio
software** nel Manager) che riavvia lo spazio utente di Android e riesegue le
fasi di avvio dello spazio utente senza riavviare il kernel. Questo applica le
installazioni, gli aggiornamenti, le rimozioni e le modifiche di
abilitazione/disabilitazione dei moduli in sospeso, anche in [modalità
late-load](#late-load-mode) dove un riavvio completo scaricherebbe il modulo del
kernel.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Poiché init non viene riavviato, l'iniezione di `preinit` e `initrc` non viene
rieseguita durante un riavvio software (le modifiche ad essi si applicano al
successivo riavvio completo) e le istruzioni `sepolicy.rule` caricate in
precedenza restano attive nel kernel mentre vengono aggiunte nuove regole.

### emulated-soft-reboot.sh

I moduli possono fornire uno script `emulated-soft-reboot.sh` per eseguire la
pulizia (ad esempio interrompendo i demoni o rilasciando risorse) prima che i
servizi dello spazio utente vengano fermati e `post-fs-data` venga eseguito di
nuovo. È anche possibile posizionare script eseguibili generali in
`/data/adb/emulated-soft-reboot.d/`.

Gli script vengono eseguiti nello spazio dei nomi di mount globale con la
modalità Standalone di BusyBox `ash` e le variabili d'ambiente standard degli
script dei moduli, nel consueto ordine delle fasi: `emulated-soft-reboot.d/` ->
metamodulo -> moduli regolari abilitati. Tutti gli script in questa fase
condividono un timeout di 5 secondi; una volta scaduto, `ksud` smette di
attendere senza terminare gli script ancora in esecuzione.

## Modalità late-load {#late-load-mode}

Oltre al flusso di avvio standard descritto sopra, KernelSU supporta una
**modalità late-load** per gli scenari LKM (Loadable Kernel Module). In questa
modalità, il modulo del kernel KernelSU viene caricato **dopo che il sistema si
è avviato completamente**, anziché durante il processo init.

### Quando avviene il late-load?

Il late-load viene attivato eseguendo il comando `ksud late-load`. Questo
comando:

1. Rileva la versione KMI corrente e carica il corrispondente `kernelsu.ko`
   dagli asset incorporati.
2. Esegue l'inizializzazione dei moduli (regole SELinux, allowlist,
   funzionalità, ecc.) che normalmente avverrebbe durante l'avvio.

Poiché il sistema è già completamente in esecuzione, alcuni meccanismi di avvio
non sono disponibili o non sono necessari.

### Differenze rispetto all'avvio standard

| Comportamento                                         | Avvio standard |         Modalità late-load          |
| ----------------------------------------------------- | :------------: | :---------------------------------: |
| Modulo del kernel caricato da init (PID 1)            |       Sì       |     No (caricato dopo l'avvio)      |
| Iniezione initrc (file `.rc` dei moduli in init.rc)   |       Sì       |           Non disponibile           |
| preinit (`preinit/preinit.conf` del modulo)           |       Sì       |           Non disponibile           |
| hook kprobe per ksud (execve/read/fstat/input)        |       Sì       |               Saltato               |
| Rilevamento della modalità provvisoria (tasto volume) |       Sì       |         Sempre disabilitato         |
| Acquisizione del log di avvio (logcat/dmesg)          |       Sì       |               Saltato               |
| Controllo della coesistenza con Magisk                |       Sì       |               Saltato               |
| Evento `post-fs-data` segnalato al kernel             |       Sì       |               Saltato               |
| Evento `boot-completed` segnalato al kernel           |       Sì       | Impostato direttamente durante init |
| Script `post-fs-data.sh` / `post-fs-data.d/`          |       Sì       |  Sostituito dalla fase `late-load`  |
| Caricamento di `system.prop`                          |       Sì       |                 Sì                  |
| Mount OverlayFS (metamodulo)                          |       Sì       |                 Sì                  |
| Script `post-mount.sh` / `post-mount.d/`              |       Sì       |                 Sì                  |
| Script `service.sh` / `service.d/`                    |       Sì       |                 Sì                  |
| Script `boot-completed.sh` / `boot-completed.d/`      |       Sì       |                 Sì                  |
| Variabile d'ambiente `KSU_LATE_LOAD`                  | Non impostata  |          Impostata su `1`           |
| Flag di info del kernel `0x4`                         | Non impostata  |              Impostato              |

### Ordine di esecuzione degli script

In modalità late-load, l'ordine di esecuzione degli script è:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Script specifici per il late-load

I moduli possono fornire uno script `late-load.sh` che viene eseguito **solo**
in modalità late-load, in sostituzione di `post-fs-data.sh`. Questo script viene
eseguito prima del montaggio di OverlayFS, in modo simile a `post-fs-data.sh`
nel flusso standard.

Inoltre, è possibile posizionare script generali in `/data/adb/late-load.d/` da
eseguire durante questa fase.

### Rilevare la modalità late-load negli script

I moduli possono rilevare la modalità late-load controllando la variabile
d'ambiente `KSU_LATE_LOAD`:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Ciò consente ai moduli di adattare di conseguenza il proprio comportamento, ad
esempio saltando le operazioni necessarie solo durante l'avvio iniziale.
