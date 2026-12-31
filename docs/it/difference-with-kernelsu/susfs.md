---
sidebar: { group: "Differenze con KernelSU", order: 11 }
description: Scopri come BakaSU integra SUSFS e quale supporto deve avere il tuo kernel prima di poter usare le impostazioni SUSFS del manager.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) è un insieme opzionale di patch
per il kernel Linux destinate a KernelSU. Modifica il modo in cui le app Android
vedono parti del file system, inclusi i percorsi dei file, le informazioni di
mount e i metadati dei file.

## Cosa aggiunge BakaSU {#integration}

BakaSU integra SUSFS nel driver, nel manager e nel demone dello spazio utente.
Su un kernel supportato, puoi gestire SUSFS da una pagina dedicata in **BakaSU
Manager**. Il demone (`ksud`) applica le tue impostazioni al kernel.

È il kernel a determinare quali funzionalità sono disponibili. Due dispositivi
che eseguono la stessa versione di BakaSU Manager possono supportare opzioni
diverse se i loro kernel sono stati compilati in modo diverso.

## Requisiti del kernel {#requirements}

**Installare o aggiornare solo BakaSU Manager non aggiunge SUSFS al tuo
kernel.** Se usi un kernel precompilato, controlla le note di rilascio per
verificare il supporto esplicito a SUSFS. Una build che supporta BakaSU non
include necessariamente SUSFS.

Per i manutentori dei kernel, BakaSU fornisce **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) come alternativa a Tracepoint Syscall Redirect e agli hook
manuali. Queste tre modalità sono reciprocamente esclusive. La modalità SUSFS
richiede anche le corrispondenti patch lato kernel. Vedi la [sezione SUSFS della
guida alla compilazione](/guide/build/#susfs) per la compatibilità con i kernel
e le istruzioni di compilazione.

<!-- warning title -->

::: warning Non-GKI kernels Upstream SUSFS no longer supports non-GKI kernels.
BakaSU's support for older kernels does not mean that SUSFS is available on
those kernels. :::

SUSFS upstream non supporta più i kernel non GKI. Il supporto di BakaSU per i
kernel più vecchi non significa che SUSFS sia disponibile su tali kernel.

<!-- /warning -->
