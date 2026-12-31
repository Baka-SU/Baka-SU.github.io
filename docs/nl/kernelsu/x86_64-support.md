---
sidebar: { parent: /guide/build, order: 10 }
description: Hoe je KernelSU op x86_64-kernels kunt gebruiken wanneer syscall-tabelbeveiliging de KernelSU-syscall-hook breekt, en hoe je tussen de ondersteunde oplossingen kiest.
---

# x86_64-ondersteuning

KernelSU ondersteunt de architectuur `x86_64` volledig. Door recente
beveiligingswijzigingen in de upstream-kernel vereist het integreren van
KernelSU in moderne `x86_64`-kernels echter extra afhandeling, zodat onze
uniforme syscall-dispatcher correct kan functioneren.

## Waarom is het kapotgegaan?

In nieuwere kernelversies is een
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
geïntroduceerd die de syscall-tabel beveiligt. Deze wijziging heeft indirecte
sprongen in het systeemaanroeppad omgezet in een reeks directe voorwaardelijke
sprongen.

Het mechanisme `syscall_hook` van KernelSU is afhankelijk van het wijzigen van
vermeldingen in de syscall-tabel, zodat onderschepte systeemaanroepen naar onze
uniforme dispatcher kunnen worden geleid. Omdat de nieuwe beveiliging het
syscall-pad wijzigt, negeert de kernel die wijzigingen in de syscall-tabel. Als
KernelSU probeert de syscall-tabel te laden en te haken zonder deze beperking
correct af te handelen, kan het de aanroepen niet doorsturen en breekt het de
initialisatie netjes af om een kernelpanic te voorkomen.

## Hoe los je het op?

Er zijn twee ondersteunde manieren om dit syscall-hookprobleem op `x86_64` op te
lossen:

1. Schakel de kernelbuildoptie `KSU_X86_PATCH_SYSCALL_DISPATCHER` in.
2. Blijf de oorspronkelijke methode met kernelbronpatch gebruiken.

Je hoeft er slechts één van te gebruiken. Pas ze niet tegelijkertijd toe.

### Optie 1: `KSU_X86_PATCH_SYSCALL_DISPATCHER` inschakelen

KernelSU 3.3.0 introduceerde een officieel mechanisme voor `x86_64`: de
buildoptie `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Wanneer deze optie is ingeschakeld, patcht KernelSU de beveiligde
syscall-dispatcher dynamisch tijdens runtime, zodat de syscall-hook kan werken
zonder de eerder vereiste set kernelbronpatches. Dit is de aanbevolen methode
als je een kernel bouwt met KernelSU 3.3.0 of nieuwer.

### Optie 2: de oorspronkelijke kernelbronpatches toepassen

Als je `KSU_X86_PATCH_SYSCALL_DISPATCHER` niet wilt inschakelen, kun je de
oorspronkelijke aanpak met kernelpatches blijven gebruiken.

Om KernelSU op deze nieuwere kernels te laten werken, pas je een patch toe
waarmee je deze specifieke syscall-beveiliging kunt omzeilen.

<!-- danger title -->

BEVEILIGINGSWAARSCHUWING

Door een van deze twee oplossingen te gebruiken, omzeil of verzwak je
opzettelijk een mitigatie die is ontworpen om bescherming te bieden tegen
kwetsbaarheden in speculatieve uitvoering.

Dit heropent het aanvalsoppervlak van indirecte sprongen voor systeemaanroepen.
**Gebruik geen van beide oplossingen als je een productieserver of een systeem
draait waar strikte side-channelbeveiliging cruciaal is.** Deze benaderingen
zijn bedoeld voor testomgevingen waarin roottoegang via KernelSU belangrijker
wordt gevonden dan deze specifieke mitigatie van een hardwarekwetsbaarheid.

<!-- /danger -->

Kies en pas de patches toe die overeenkomen met je kernelversie hieronder. Deze
patches creëren een functie met de naam `X86_FEATURE_INDIRECT_SAFE` die kan
worden geactiveerd met de kernel-cmdline `syscall_hardening=off`.
```
Voor kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Voor kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Voor kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Welke methode moet ik kiezen?

- Als je KernelSU 3.3.0 of nieuwer gebruikt en de buildconfiguratie van KernelSU
  kunt wijzigen, schakel dan `KSU_X86_PATCH_SYSCALL_DISPATCHER` in.
- Als je de voorkeur geeft aan je huidige werkwijze met patches aan de
  kernelzijde, blijf dan de oorspronkelijke bronpatches hierboven gebruiken.

