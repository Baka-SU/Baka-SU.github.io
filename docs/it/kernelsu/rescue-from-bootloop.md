---
sidebar: { group: KernelSU, order: 5 }
description: Come recuperare un dispositivo Android da un bootloop causato dal flash di un'immagine di avvio di KernelSU o dall'installazione di un modulo difettoso.
---

# Recupero da bootloop

Durante l'aggiornamento di un dispositivo possono verificarsi situazioni in cui
il dispositivo diventa "bricked". In teoria, se usi fastboot solo per eseguire
il flash della partizione di avvio o installi moduli incompatibili che causano
il fallimento dell'avvio del dispositivo, è possibile ripristinarlo tramite le
operazioni appropriate. Questo documento si propone di fornire metodi di
emergenza per aiutarti a recuperare un dispositivo "bricked".

## Brick causato dal flash della partizione di avvio

In KernelSU, le seguenti situazioni possono causare un brick all'avvio quando si
esegue il flash della partizione di avvio:

1. Hai eseguito il flash di un'immagine di avvio nel formato sbagliato. Ad
   esempio, se il formato di avvio del tuo dispositivo è `gz` ma hai eseguito il
   flash di un'immagine in formato `lz4`, il dispositivo non si avvierà.
2. Il tuo dispositivo deve disabilitare la verifica AVB per avviarsi
   correttamente, il che di solito richiede la cancellazione di tutti i dati dal
   dispositivo.
3. Il tuo kernel contiene bug o non è compatibile con il flash del tuo
   dispositivo.

In qualsiasi situazione, puoi recuperare **eseguendo il flash dell'immagine di
avvio stock**. Pertanto, all'inizio della guida all'installazione, consigliamo
vivamente di eseguire il backup del boot stock prima del flash. Se non ne hai
fatto il backup, puoi ottenere il boot di fabbrica originale da altri utenti con
lo stesso dispositivo o dal firmware ufficiale.

## Brick causato dai moduli

L'installazione di moduli può essere una delle cause più comuni di brick del
dispositivo, ma dobbiamo avvertirti seriamente: **NON INSTALLARE MODULI DA FONTI
SCONOSCIUTE!** Poiché i moduli hanno privilegi di root, possono causare danni
irreversibili al tuo dispositivo!

### Moduli normali

Se hai eseguito il flash di un modulo dimostratosi sicuro ma che causa il
fallimento dell'avvio del dispositivo, questa situazione è facilmente
recuperabile in KernelSU senza preoccupazioni. KernelSU dispone di meccanismi
integrati per soccorrere il dispositivo, tra cui i seguenti:

#### Recupero premendo il pulsante Volume giù {#volume-down}

Puoi provare a usare la **modalità provvisoria** per recuperare il dispositivo.
Dopo essere entrati nella modalità provvisoria, tutti i moduli vengono
disabilitati.

Esistono due modi per entrare nella modalità provvisoria:

1. La modalità provvisoria integrata di alcuni sistemi: alcuni sistemi
   dispongono di una modalità provvisoria integrata accessibile tenendo premuto
   a lungo il pulsante Volume giù. In altri sistemi (come MIUI/HyperOS), la
   modalità provvisoria può essere attivata dal Recovery. Quando si entra nella
   modalità provvisoria del sistema, anche KernelSU entra in questa modalità e
   disabilita automaticamente i moduli.
2. La modalità provvisoria integrata di KernelSU: in questo caso, il metodo
   consiste nel **premere il tasto Volume giù più di tre volte di seguito** dopo
   la prima schermata di avvio. Nota che si tratta di premere e rilasciare,
   premere e rilasciare, premere e rilasciare, non di tenere premuto.

Dopo essere entrati nella modalità provvisoria, tutti i moduli nella pagina
Moduli del manager KernelSU saranno disabilitati. Tuttavia, puoi comunque
eseguire l'operazione di "disinstallazione" per rimuovere eventuali moduli che
potrebbero causare problemi.

La modalità provvisoria integrata è implementata nel kernel, quindi non c'è
possibilità di perdere eventi importanti a causa dell'intercettazione. Tuttavia,
per i kernel non-GKI può essere necessaria l'integrazione manuale del codice. A
tal proposito, fai riferimento alla documentazione ufficiale per indicazioni.

<!-- warning -->

KernelSU registra il listener dei tasti del volume durante l'inizializzazione
del modulo del kernel (caricato quando il kernel esegue il processo init in
modalità LKM) e lo deregistra nella fase `on_post_fs_data` (prima
dell'animazione di avvio). Devi cogliere il momento e premere rapidamente tre
volte il tasto Volume giù dopo la prima schermata di avvio. Se il dispositivo si
avvia velocemente o l'operazione non è tempestiva, la modalità provvisoria
potrebbe non essere attivata.

Se il modulo scrive codice irragionevole in initrc causando il fallimento
dell'avvio del dispositivo, questo codice verrà comunque eseguito anche in
modalità provvisoria.

<!-- /warning -->

#### Recupero manuale {#manual-rescue}

Quando la modalità provvisoria non può risolvere il problema, puoi provare il
recupero manuale. Scegli i seguenti metodi in base allo stato del dispositivo.

**Metodo 1: usare ksud per gestire i moduli tramite ADB**

Se il dispositivo può ottenere una shell root tramite ADB, puoi usare
direttamente la riga di comando `ksud` per disabilitare o disinstallare il
modulo problematico:

<!-- tip -->

Dopo aver montato le partizioni `metadata` e `data`, puoi eseguire il comando
`/data/adb/ksud` in modalità Recovery per gestire i moduli.

Poiché i dispositivi GKI condividono `init`, il modulo del kernel di KernelSU
verrà comunque caricato in modalità Recovery, quindi dovresti essere in grado di
usare normalmente la maggior parte delle funzionalità di `ksud` (come
l'impostazione delle funzionalità).

<!-- /tip -->

```
adb shell
su
ksud module list          # List all modules
ksud module disable <id>  # Disable problematic module
ksud module uninstall <id> # Or uninstall directly
reboot
```

**Metodo 2: pulizia manuale tramite Recovery**

Se non riesci a entrare nel sistema (nemmeno ADB può connettersi), hai bisogno
di un Recovery di terze parti (come TWRP) sul dispositivo.

Il caricamento dei moduli di KernelSU dipende dal file di iniezione init.rc lato
kernel e dal processo ksud nello spazio utente. Dopo aver eliminato questi file
e riavviato, KernelSU non caricherà alcun modulo.

**Procedura:**

1. Entra in Recovery (come TWRP).
2. Monta la partizione data:
   ```
   mount /data
   ```
   (Potrebbe essere necessario decifrare prima la partizione data. L'operazione
   specifica dipende dal dispositivo e dal metodo di decifratura.)
3. Elimina ksud per impedire il caricamento dei moduli:
   ```
   rm -f /data/adb/ksud
   ```
4. (Facoltativo) Monta la partizione metadata ed elimina il file di iniezione
   init.rc generato dal modulo:
   ```
   mount /metadata
   rm -f /metadata/ksu/modules.rc
   rm -f /metadata/watchdog/ksu/modules.rc
   ```
5. Riavvia il dispositivo:
   ```
   reboot
   ```

Dopo il riavvio, KernelSU salterà il caricamento di tutti i moduli. Una volta
entrato nel sistema, puoi riaprire il manager KernelSU per risolvere i problemi
del modulo.

### Formattare i dati o altri moduli dannosi

Se i metodi precedenti non riescono a recuperare il dispositivo, è molto
probabile che il modulo installato contenga operazioni dannose o abbia
danneggiato il dispositivo in altro modo. In questo caso ci sono solo due
suggerimenti:

1. Cancella i dati ed esegui il flash completo del sistema ufficiale.
2. Rivolgiti al servizio post-vendita.
