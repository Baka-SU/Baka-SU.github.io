---
description: "Installiere BakaSU auf einem GKI-Gerät, indem du das richtige Boot-Image mit BakaSU Manager oder dem Online-Patcher patchst und es anschließend in die passende Partition flashst."
sidebar:
  { "label": "Allgemeine GKI-Geräte", "order": 0, "group": "Erste Schritte", "parent": "/guide/install" }
---

# Allgemeine GKI-Geräte

Diese Seite beschreibt den Installationsvorgang von BakaSU für allgemeine
GKI-Geräte.

Ermittle vor Beginn die Kernel-Version und die KMI des Geräts und lies dann die
[allgemeine Installationsanleitung](/guide/install).

## LKM-Installation {#lkm}

Nachdem du BakaSU Manager installiert hast, tippe auf `Not Installed`, um den
Installationsbildschirm zu öffnen, und wähle dann
**LKM-Patching/-Installation**.

Wähle das Image `boot`, `init_boot` oder `vendor_boot`, das zur installierten
Firmware passt. Der Manager wählt die LKM-Datei anhand der System-KMI aus,
patchst das Image und schreibt `KernelSU_patched_*.img` in das
Download-Verzeichnis.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Tipp

Wir bieten außerdem ein Online-Werkzeug zum Patchen von `init_boot`, `boot` oder
`vendor_boot` an.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Image und Zielpartition müssen zueinander passen. Sichere wichtige Daten und
bereite Stock-Images sowie Wiederherstellungswerkzeuge vor, bevor du flashst.

<!-- /warning -->

## GKI-Installation {#built-in}

Siehe die
[Google-Dokumentation](https://source.android.com/docs/setup/build/building-kernels)
und die [BakaSU-Build-Anleitung](/guide/build/#introduction) für weitere
Details.
