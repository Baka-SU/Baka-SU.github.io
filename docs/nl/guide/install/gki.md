---
description: "Installeer BakaSU op een GKI-apparaat door het juiste boot-image te patchen met BakaSU Manager of de online patcher en het vervolgens naar de overeenkomende partitie te flashen."
sidebar:
  { "label": "Algemene GKI-apparaten", "order": 0, "group": "Aan de slag", "parent": "/guide/install" }
---

# Algemene GKI-apparaten

Deze pagina behandelt het BakaSU-installatieproces voor algemene GKI-apparaten.

Bepaal voordat je begint de kernelversie en KMI van het apparaat en lees de
[algemene installatiehandleiding](/guide/install).

## LKM-installatie {#lkm}

Nadat je BakaSU Manager hebt geïnstalleerd, tik je op `Not Installed` om het
installatiescherm te openen en kies je **LKM patchen/installeren**.

Selecteer het image `boot`, `init_boot` of `vendor_boot` dat overeenkomt met de
geïnstalleerde firmware. De Manager kiest het LKM-bestand op basis van de
systeem-KMI, patcht het image en schrijft `KernelSU_patched_*.img` naar de
downloadmap.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Tip

We bieden ook een online hulpmiddel voor het patchen van `init_boot`, `boot` of
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Het image en de doeltpartitie moeten overeenkomen. Maak een back-up van
belangrijke gegevens en bereid fabrieksimages en herstelprogramma's voor voordat
je flasht.

<!-- /warning -->

## GKI-installatie {#built-in}

Zie de
[Google-documentatie](https://source.android.com/docs/setup/build/building-kernels)
en de [BakaSU-buildhandleiding](/guide/build/#introduction) voor meer
informatie.
