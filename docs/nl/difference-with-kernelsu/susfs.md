---
sidebar: { group: "Verschil met KernelSU", order: 11 }
description: Lees hoe BakaSU SUSFS integreert en welke ondersteuning je kernel nodig heeft voordat je de SUSFS-instellingen van de manager kunt gebruiken.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) is een optionele set
Linux-kernelpatches voor KernelSU. Het verandert hoe Android-apps delen van het
bestandssysteem zien, waaronder bestandspaden, koppelingsinformatie en
bestandsmetadata.

## Wat BakaSU toevoegt {#integration}

BakaSU integreert SUSFS in de driver, de manager en de userspace-daemon. Op een
ondersteunde kernel kun je SUSFS beheren via een aparte pagina in **BakaSU
Manager**. De daemon (`ksud`) past je instellingen toe op de kernel.

De kernel bepaalt welke functies beschikbaar zijn. Twee apparaten met dezelfde
versie van BakaSU Manager kunnen verschillende opties ondersteunen als hun
kernels anders zijn gebouwd.

## Kernelvereisten {#requirements}

**Alleen het installeren of bijwerken van BakaSU Manager voegt geen SUSFS toe
aan je kernel.** Als je een vooraf gebouwde kernel gebruikt, controleer de
release-opmerkingen dan op expliciete SUSFS-ondersteuning. Een build die BakaSU
ondersteunt, bevat niet noodzakelijk SUSFS.

Voor kernelbeheerders biedt BakaSU **SUSFS Inline Hook** (`CONFIG_KSU_SUSFS`)
als alternatief voor Tracepoint Syscall Redirect en handmatige hooks. Deze drie
modi sluiten elkaar uit. De SUSFS-modus vereist bovendien de bijbehorende
patches aan de kernelzijde. Zie de [SUSFS-sectie van de
buildhandleiding](/guide/build/#susfs) voor kernelcompatibiliteit en
buildinstructies.

<!-- warning title -->

::: warning Non-GKI kernels Upstream SUSFS no longer supports non-GKI kernels.
BakaSU's support for older kernels does not mean that SUSFS is available on
those kernels. :::

Upstream SUSFS ondersteunt geen niet-GKI-kernels meer. Dat BakaSU oudere kernels
ondersteunt, betekent niet dat SUSFS op die kernels beschikbaar is.

<!-- /warning -->
