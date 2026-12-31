---
sidebar: { group: "Differenze con KernelSU", order: 8 }
description: Confronta BakaSU e KernelSU, inclusi il supporto ai manager, la compatibilità con i kernel, le architetture, SUSFS e Wear OS.
---

# Riepilogo

## Punti in comune {#common}

- BakaSU è basato su [KernelSU](https://github.com/tiann/KernelSU) e segue gli
  aggiornamenti upstream.
- BakaSU mira a replicare il comportamento di KernelSU su tutte le versioni del
  kernel, inclusa la modalità con cui copia il database delle policy SELinux.
- BakaSU mantiene l'interfaccia tra kernel e spazio utente (UAPI) stabile e
  identica a quella di KernelSU.

## Differenze {#difference}

BakaSU aggiunge le seguenti funzionalità a KernelSU:

- **[Più manager](/difference-with-kernelsu/manager-management/)**: per
  impostazione predefinita, puoi usare BakaSU Manager insieme al KernelSU
  Manager ufficiale o a KOWSU Manager senza disinstallare nessuna delle due app.
- **Firme dei manager configurabili**: con il supporto multi-manager abilitato,
  puoi salvare in BakaSU Manager un'ulteriore firma di manager attendibile.
  L'impostazione resta attiva dopo il riavvio.
- **Supporto per kernel meno recenti**: BakaSU supporta i kernel Linux dalla
  versione 3.4 fino all'ultima release mainline. Su dispositivi meno recenti
  devi [integrare BakaSU e compilare il kernel autonomamente](/guide/build/).
- **Più architetture**: BakaSU supporta ARM32, ARM64, x86-64 e RISC-V a 64 bit.
  Ogni modalità di hook ha i propri [requisiti di kernel e
  architettura](/guide/build/#tracepoint-syscall-redirect).
- **[Supporto SUSFS integrato](/difference-with-kernelsu/susfs/)**: BakaSU
  Manager offre una pagina di impostazioni dedicata per i kernel con supporto
  SUSFS. `ksud` applica le impostazioni.
- **Interfaccia del manager e supporto Wear OS**: BakaSU Manager usa Material 3
  Expressive e dispone di un'interfaccia separata per Wear OS. Sugli orologi
  compatibili puoi usare anche la modalità LKM con Tracepoint Syscall Redirect.
- **WebUI dei moduli**: BakaSU aggiunge [API Wear
  OS](/difference-with-kernelsu/webui/) per i layout degli orologi, il
  ridimensionamento delle pagine e l'input rotativo.
