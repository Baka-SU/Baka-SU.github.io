---
sidebar: { parent: /guide/build, order: 10 }
description: Come eseguire KernelSU su kernel x86_64 in cui l'irrobustimento della tabella delle syscall compromette l'hook delle syscall di KernelSU e come scegliere tra le soluzioni supportate.
---

# Supporto x86_64

KernelSU supporta pienamente l'architettura `x86_64`. Tuttavia, a causa di
recenti modifiche di sicurezza upstream al kernel, integrare KernelSU sui
moderni kernel `x86_64` richiede una gestione aggiuntiva affinché il nostro
dispatcher unificato delle syscall possa funzionare correttamente.

## Perché si è rotto?

Nelle versioni più recenti del kernel è stato introdotto un
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
per rafforzare la tabella delle syscall. Questa modifica ha convertito i rami
indiretti nel percorso delle chiamate di sistema in una serie di rami
condizionali diretti.

Il meccanismo `syscall_hook` di KernelSU si basa sulla modifica delle voci della
tabella delle syscall, in modo che le chiamate di sistema intercettate possano
essere instradate al nostro dispatcher unificato. Poiché il nuovo irrobustimento
modifica il percorso delle syscall, il kernel ignora tali modifiche alla
tabella. Se KernelSU tenta di caricare e agganciare la tabella delle syscall
senza gestire correttamente questa limitazione, non riuscirà a instradare le
chiamate e interromperà in modo pulito l'inizializzazione per evitare un kernel
panic.

## Come risolvere?

Esistono due metodi supportati per gestire questo problema dell'hook delle
syscall su `x86_64`:

1. Abilitare l'opzione di compilazione del kernel
   `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Continuare a usare il metodo originale delle patch al codice sorgente del
   kernel.

È sufficiente usarne uno solo. Non applicarli entrambi contemporaneamente.

### Opzione 1: abilitare `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 ha introdotto un meccanismo ufficiale per `x86_64`: l'opzione di
compilazione `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Quando questa opzione è abilitata, KernelSU applica dinamicamente delle patch al
dispatcher delle syscall rafforzato durante l'esecuzione, così l'hook delle
syscall può funzionare senza richiedere il precedente set di patch al codice
sorgente del kernel. È l'approccio consigliato se stai compilando un kernel con
KernelSU 3.3.0 o versioni successive.

### Opzione 2: applicare le patch originali al codice sorgente del kernel

Se non vuoi abilitare `KSU_X86_PATCH_SYSCALL_DISPATCHER`, puoi continuare a
usare l'approccio originale con le patch al kernel.

Per far funzionare KernelSU su questi kernel più recenti, applica una patch che
consenta di aggirare questo specifico irrobustimento delle syscall.

<!-- danger title -->

AVVERTENZA DI SICUREZZA

Usando una di queste due soluzioni, aggiri o indebolisci intenzionalmente una
mitigazione progettata per proteggere dalle vulnerabilità di esecuzione
speculativa.

Ciò riapre la superficie di attacco dei rami indiretti per le chiamate di
sistema. **Non usare nessuna delle due soluzioni se esegui un server di
produzione o un sistema in cui la rigorosa sicurezza contro i canali laterali è
fondamentale.** Questi approcci sono destinati ad ambienti di test in cui
l'accesso root tramite KernelSU ha priorità su questa specifica mitigazione
della vulnerabilità hardware.

<!-- /danger -->

Scegli e applica le patch corrispondenti alla tua versione del kernel riportate
di seguito. Queste patch creano una funzionalità chiamata
`X86_FEATURE_INDIRECT_SAFE` e possono essere attivate tramite la cmdline del
kernel `syscall_hardening=off`.
```
Per il kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Per il kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Per il kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Quale metodo scegliere?

- Se usi KernelSU 3.3.0 o versioni successive e puoi modificare la
  configurazione di compilazione di KernelSU, abilita
  `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Se preferisci mantenere l'attuale flusso di lavoro con le patch lato kernel,
  continua a usare le patch originali al codice sorgente riportate sopra.

