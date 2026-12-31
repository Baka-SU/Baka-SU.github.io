---
sidebar: { group: KernelSU, order: 5 }
description: Overeenkomsten en verschillen tussen KernelSU- en Magisk-modules, waaronder het gedeelde moduleformaat, opstartscripts en KernelSU-specifiek gedrag.
---

# Verschil met Magisk {#title}

KernelSU- en Magisk-modules gebruiken een gemeenschappelijk formaat, maar de
twee systemen gaan anders om met installatie, koppelen en opstarten. Als je wilt
dat je module met beide werkt, moet je rekening houden met de onderstaande
verschillen.

## Overeenkomsten {#similarities}

- **Moduleformaat**: Beide systemen verpakken modules als ZIP-bestanden met
  vrijwel identieke indelingen.
- **Installatiemap**: Beide systemen installeren modules in `/data/adb/modules`.
- **Systeemloze wijzigingen**: Met beide systemen kunnen modules de bestanden
  die zichtbaar zijn onder `/system` wijzigen zonder de partitie zelf aan te
  passen.
- `post-fs-data.sh` wordt in dezelfde fase uitgevoerd en gedraagt zich in beide
  systemen hetzelfde.
- `service.sh` wordt eveneens in dezelfde fase uitgevoerd en gedraagt zich in
  beide systemen hetzelfde.
- Beide gebruiken hetzelfde `system.prop`-formaat.
- Beide gebruiken hetzelfde `sepolicy.rule`-formaat.
- **BusyBox**: Beide voeren scripts uit in de zelfstandige modus van BusyBox.

## Verschillen {#differences}

Om te bepalen welk systeem je module uitvoert, controleer je de
omgevingsvariabele `KSU`. KernelSU stelt deze in op `true` in modulescripts,
waaronder `customize.sh`, `post-fs-data.sh` en `service.sh`.

1. KernelSU ondersteunt niet het installeren van modules in de herstelmodus
   (recovery).
2. KernelSU bevat geen Zygisk, maar je kunt Zygisk-modules uitvoeren met
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Modules koppelen**: Magisk regelt het koppelen intern. KernelSU delegeert
   dit aan een [metamodule](/kernelsu/metamodule). Om modulebestanden te
   koppelen, installeer je een metamodule zoals `meta-overlayfs`.
4. KernelSU biedt BusyBox op `/data/adb/ksu/bin/busybox`, terwijl Magisk
   `/data/adb/magisk/busybox` gebruikt. **Het BusyBox-pad van KernelSU is een
   implementatiedetail en kan veranderen.**
5. KernelSU voert `boot-completed.sh` uit nadat Android klaar is met opstarten.
6. KernelSU voert `post-mount.sh` uit nadat het klaar is met het koppelen van
   modules.
7. KernelSU voert `emulated-soft-reboot.sh` uit voordat het userspace-services
   stopt tijdens een [soft reboot](/kernelsu/module#soft-reboot).
8. KernelSU ondersteunt [initrc-injectie](/kernelsu/module#initrc-injection).
   Modules kunnen Android-services registreren, eigenschapstriggers definiëren
   en andere Android-init-acties uitvoeren zonder de systeempartitie aan te
   passen.
9. KernelSU voegt een [preinit-fase](/kernelsu/module#preinit) toe die draait
   **voordat Android het SELinux-beleid laadt en voordat `init` `init.rc`
   parseert**. In deze fase kunnen modules kernelmodules laden, statisch
   gelinkte programma's uitvoeren of naar `procfs` en `sysfs` schrijven.
