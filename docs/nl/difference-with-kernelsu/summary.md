---
sidebar: { group: "Verschil met KernelSU", order: 8 }
description: Vergelijk BakaSU en KernelSU, inclusief ondersteuning voor managers, kernelcompatibiliteit, architecturen, SUSFS en Wear OS.
---

# Overzicht

## Overeenkomsten {#common}

- BakaSU is gebaseerd op [KernelSU](https://github.com/tiann/KernelSU) en volgt
  de upstream-updates.
- BakaSU streeft ernaar het gedrag van KernelSU over alle kernelversies heen te
  evenaren, inclusief de manier waarop de SELinux-beleidsdatabase wordt
  gekopieerd.
- BakaSU houdt de interface tussen de kernel en userspace (UAPI) stabiel en
  identiek aan die van KernelSU.

## Verschillen {#difference}

BakaSU voegt de volgende functies toe aan KernelSU:

- **[Meerdere managers](/difference-with-kernelsu/manager-management/)**:
  Standaard kun je BakaSU Manager naast de officiële KernelSU Manager of KOWSU
  Manager gebruiken zonder een van beide apps te verwijderen.
- **Configureerbare manager-signaturen**: Met ondersteuning voor meerdere
  managers ingeschakeld, kun je een extra vertrouwde manager-signatuur opslaan
  in BakaSU Manager. Deze instelling blijft behouden na herstarten.
- **Ondersteuning voor oudere kernels**: BakaSU ondersteunt Linux-kernels van
  3.4 tot en met de nieuwste mainline-release. Op oudere apparaten moet je
  [BakaSU integreren en de kernel zelf bouwen](/guide/build/).
- **Meerdere architecturen**: BakaSU ondersteunt ARM32, ARM64, x86-64 en 64-bits
  RISC-V. Elke hook-modus heeft eigen [kernel- en
  architectuurvereisten](/guide/build/#tracepoint-syscall-redirect).
- **[Ingebouwde SUSFS-ondersteuning](/difference-with-kernelsu/susfs/)**: BakaSU
  Manager biedt een aparte instellingenpagina voor kernels met
  SUSFS-ondersteuning. `ksud` past de instellingen toe.
- **Manager-interface en Wear OS-ondersteuning**: BakaSU Manager gebruikt
  Material 3 Expressive en heeft een aparte interface voor Wear OS. Op
  compatibele horloges kun je bovendien de LKM-modus met Tracepoint Syscall
  Redirect gebruiken.
- **Module-WebUI**: BakaSU voegt [Wear OS
  API's](/difference-with-kernelsu/webui/) toe voor horloge-indelingen,
  paginaschaling en roterende invoer.
