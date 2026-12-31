---
sidebar: { group: KernelSU, order: 5 }
description: Analogia e differenze tra i moduli KernelSU e Magisk, con il formato dei moduli condiviso, gli script di avvio e i comportamenti specifici di KernelSU.
---

# Differenze con Magisk {#title}

I moduli KernelSU e Magisk condividono un formato comune, ma i due sistemi
gestiscono installazione, montaggio e avvio in modo diverso. Se vuoi che il tuo
modulo funzioni con entrambi, tieni conto delle differenze descritte di seguito.

## Punti in comune {#similarities}

- **Formato dei moduli**: entrambi impacchettano i moduli come file ZIP con
  strutture quasi identiche.
- **Directory di installazione**: entrambi installano i moduli in
  `/data/adb/modules`.
- **Modifiche systemless**: entrambi consentono ai moduli di modificare i file
  visibili in `/system` senza alterare la partizione stessa.
- `post-fs-data.sh` viene eseguito nella stessa fase e si comporta allo stesso
  modo in entrambi i sistemi.
- Anche `service.sh` viene eseguito nella stessa fase e si comporta allo stesso
  modo in entrambi i sistemi.
- Entrambi usano lo stesso formato `system.prop`.
- Entrambi usano lo stesso formato `sepolicy.rule`.
- **BusyBox**: entrambi eseguono gli script nella modalità standalone di
  BusyBox.

## Differenze {#differences}

Per capire quale sistema sta eseguendo il tuo modulo, controlla la variabile
d'ambiente `KSU`. KernelSU la imposta su `true` negli script dei moduli, inclusi
`customize.sh`, `post-fs-data.sh` e `service.sh`.

1. KernelSU non supporta l'installazione di moduli in modalità recovery.
2. KernelSU non include Zygisk, ma puoi eseguire moduli Zygisk con
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Montaggio dei moduli**: Magisk gestisce internamente il montaggio. KernelSU
   lo delega a un [metamodulo](/kernelsu/metamodule). Per montare i file di un
   modulo, installa un metamodulo come `meta-overlayfs`.
4. KernelSU fornisce BusyBox in `/data/adb/ksu/bin/busybox`, mentre Magisk usa
   `/data/adb/magisk/busybox`. **Il percorso di BusyBox in KernelSU è un
   dettaglio implementativo e può cambiare.**
5. KernelSU esegue `boot-completed.sh` dopo il completamento dell'avvio di
   Android.
6. KernelSU esegue `post-mount.sh` dopo aver terminato il montaggio dei moduli.
7. KernelSU esegue `emulated-soft-reboot.sh` prima di arrestare i servizi dello
   spazio utente durante un [riavvio software](/kernelsu/module#soft-reboot).
8. KernelSU supporta l'[iniezione initrc](/kernelsu/module#initrc-injection). I
   moduli possono registrare servizi Android, definire trigger di proprietà ed
   eseguire altre azioni init di Android senza modificare la partizione di
   sistema.
9. KernelSU aggiunge una [fase preinit](/kernelsu/module#preinit) che viene
   eseguita **prima che Android carichi la policy SELinux e prima che `init`
   analizzi `init.rc`**. In questa fase i moduli possono caricare moduli del
   kernel, eseguire programmi compilati staticamente o scrivere su `procfs` e
   `sysfs`.
