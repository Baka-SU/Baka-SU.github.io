---
description: "Confronta l'installazione LKM con la compilazione di un kernel personalizzato per i dispositivi OPPO e scopri perché le modifiche F2FS di OPPO escludono le immagini GKI generiche."
sidebar:
  { "label": "Dispositivi OPPO", "order": 20, "group": "Per iniziare", "parent": "/guide/install" }
---

# Dispositivi OPPO

Questa pagina descrive il processo di installazione di BakaSU per i dispositivi
OPPO.

<!-- warning -->

Esegui un backup dei dati importanti e prepara le immagini stock corrispondenti
alla versione attuale del sistema prima di eseguire il flash.

<!-- /warning -->

## Installazione LKM

L'installazione LKM è identica a quella su un dispositivo GKI standard. Vedi
[Installazione LKM per dispositivi GKI generici](/guide/install/gki/#lkm).

## Installazione GKI

A causa delle modifiche di OPPO a `f2fs`, non è possibile usare le immagini GKI
generiche. Devi compilare il kernel autonomamente dal codice open source di
OPPO. Consulta la [guida alla compilazione del kernel per dispositivi
GKI](/guide/install/gki/#built-in).

I seguenti progetti usano anche `GitHub Actions` per compilare rapidamente le
immagini del kernel con `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
