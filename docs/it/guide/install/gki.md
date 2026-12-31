---
description: "Installa BakaSU su un dispositivo GKI applicando la patch all'immagine di avvio corretta con BakaSU Manager o con il patcher online, quindi eseguine il flash sulla partizione corrispondente."
sidebar:
  { "label": "Dispositivi GKI generici", "order": 0, "group": "Per iniziare", "parent": "/guide/install" }
---

# Dispositivi GKI generici

Questa pagina descrive il processo di installazione di BakaSU per i dispositivi
GKI generici.

Prima di iniziare, identifica la versione del kernel del dispositivo e la KMI,
poi leggi la [guida generale all'installazione](/guide/install).

## Installazione LKM {#lkm}

Dopo aver installato BakaSU Manager, tocca `Not Installed` per aprire la
schermata di installazione, poi seleziona **Applicazione della
patch/installazione LKM**.

Seleziona l'immagine `boot`, `init_boot` o `vendor_boot` corrispondente al
firmware installato. Il Manager seleziona il file LKM in base alla KMI del
sistema, applica la patch all'immagine e scrive `KernelSU_patched_*.img` nella
directory dei download.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Suggerimento

Forniamo anche uno strumento online per applicare la patch a `init_boot`, `boot`
o `vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

L'immagine e la partizione di destinazione devono corrispondere. Esegui il
backup dei dati importanti e prepara le immagini stock e gli strumenti di
ripristino prima di eseguire il flash.

<!-- /warning -->

## Installazione GKI {#built-in}

Consulta la [documentazione di
Google](https://source.android.com/docs/setup/build/building-kernels) e la
[guida alla compilazione di BakaSU](/guide/build/#introduction) per i dettagli.
