---
description: "Scegli il giusto APK di BakaSU Manager per il tuo dispositivo, confronta i metodi di installazione LKM e AnyKernel3 e scopri come applicare manualmente la patch a boot.img."
sidebar: { "label": "Installa", "order": 0, "group": "Per iniziare", "collapsed": false }
---

# Installazione di BakaSU {#install}

<!-- tip -->

::: tip We assume you already have basic firmware flashing skills and bricking
recovery knowledge, so this section of the documentation will not be overly
detailed. :::

<!-- /tip -->

## Ottieni il Manager {#Get-manager}

Versione dell'ultimo Manager rilasciato: [![Ultima
release](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

::: tip Besides,you can obtain the manager currently under development via
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
or
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link allows downloading files without logging into a GitHub account.)
:::

<!-- /tip -->

<!-- warning -->

::: warning Except for the **main** branch, all other branches are testing
branches. Unless requested, please do not provide any feedback when working with
these branches. :::

<!-- /warning -->

### File del Manager {#manager-files}

Ora gli artefatti di rilascio di BakaSU riportano alcune indicazioni nel nome
del file, come segue:

- `arm64` (senza `wear`) è consigliato per **la maggior parte dei dispositivi**.
- `-wear` è il manager per i dispositivi indossabili (Wear OS). Non usare la
  versione `-wear` per dispositivi non indossabili.
- `universal` è un APK universale compatibile con tutte le architetture
  supportate. Tuttavia, la sua dimensione del file è significativamente maggiore
  rispetto alle build specifiche per architettura, quindi si consiglia di
  scaricare l'APK corrispondente all'architettura del tuo dispositivo.

## Installa {#Installation}

BakaSU offre i seguenti due metodi di installazione:

### Installazione LKM {#LKM}

<!-- tip -->

::: tip This part has been moved to [this page](./install/gki.md#lkm). :::

<!-- /tip -->

### Installazione per kernel GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Sebbene BakaSU Manager disponga di un metodo di installazione `AnyKernel3`
integrato, questa opzione non verrà visualizzata se il Manager **NON** ha
accesso ROOT. Potrebbe essere necessario eseguire i seguenti passaggi per
abilitarla

1. Esegui il flash di AnyKernel3 dopo l'installazione LKM per concedere
   l'accesso root.

2. Usare `magiskboot` per applicare manualmente la patch a boot.img.

#### Applica manualmente la patch a boot.img {#manual-patch-boot}

<!-- info title -->

::: info Note This part picked from [KernelSU official Documentation]{1} :::

The official build of `magiskboot` can only run on Android devices, if you want
to run it on PC, you can try the second option.

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

La build ufficiale di `magiskboot` può essere eseguita solo su dispositivi
Android; se vuoi eseguirla su PC, puoi provare la seconda opzione.

##### Preparazione

1. Ottieni il file `boot.img` stock del tuo dispositivo. Puoi ottenerlo dal
   produttore del tuo dispositivo. Potrebbe servirti
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Decomprimi il pacchetto AnyKernel3 e ottieni il file `Image`, che è il file
   del kernel di KernelSU.

##### Usare magiskboot su dispositivi Android {#using-magiskboot-on-Android-devices}

1. Scarica l'ultima versione di Magisk dalle [release su
   GitHub](https://github.com/topjohnwu/Magisk/releases).
2. Rinomina `Magisk-*(version).apk` in `Magisk-*.zip` ed estrailo.
3. Invia `Magisk-*/lib/arm64-v8a/libmagiskboot.so` al tuo dispositivo tramite
   ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Invia il boot.img stock e il file Image di AnyKernel3 al tuo dispositivo.
5. Entra nella shell ADB, passa alla directory con `cd /data/local/tmp/`, poi
   esegui `chmod +x magiskboot`
6. Entra nella shell ADB e vai alla directory con `cd /data/local/tmp/`, esegui
   `./magiskboot unpack boot.img` per decomprimere `boot.img`; otterrai un file
   `kernel`, che è il tuo kernel stock.
7. Sostituisci `kernel` con `Image` eseguendo il comando: `mv -f Image kernel`.
8. Esegui `./magiskboot repack boot.img` per ricreare l'immagine di avvio;
   otterrai un file `new-boot.img`, di cui potrai eseguire il flash sul
   dispositivo tramite fastboot.

##### Usare magiskboot su PC Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Scarica il binario `magiskboot` corrispondente al tuo sistema operativo da
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Prepara `boot.img` stock e `Image` sul tuo PC.
3. Esegui `chmod +x magiskboot`.
4. Entra nella directory corrispondente, esegui `./magiskboot unpack boot.img`
   per decomprimere `boot.img`; otterrai un file `kernel`, che è il tuo kernel
   stock.
5. Sostituisci `kernel` con `Image` eseguendo il comando: `mv -f Image kernel`.
6. Esegui `./magiskboot repack boot.img` per ricreare l'immagine di avvio;
   otterrai un file `new-boot.img`, di cui potrai eseguire il flash sul
   dispositivo tramite fastboot.

<!-- info -->

::: info Official `magiskboot` can run in `Linux` environments normally, if
you're a Linux user, you can use the official build. :::

<!-- /info -->
