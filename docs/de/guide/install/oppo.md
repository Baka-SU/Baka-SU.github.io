---
description: "Vergleiche die LKM-Installation mit eigenen Kernel-Builds für OPPO-Geräte und erfahre, warum OPPOs F2FS-Änderungen allgemeine GKI-Images ausschließen."
sidebar:
  { "label": "OPPO-Geräte", "order": 20, "group": "Erste Schritte", "parent": "/guide/install" }
---

# OPPO-Geräte

Diese Seite beschreibt den Installationsvorgang von BakaSU für OPPO-Geräte.

<!-- warning -->

Sichere wichtige Daten und bereite die Stock-Images passend zu deiner aktuellen
Systemversion vor, bevor du flashst.

<!-- /warning -->

## LKM-Installation

Die LKM-Installation ist identisch mit der auf einem Standard-GKI-Gerät. Siehe
[LKM-Installation für allgemeine GKI-Geräte](/guide/install/gki/#lkm).

## GKI-Installation

Aufgrund von OPPOs Änderungen an `f2fs` können allgemeine GKI-Images nicht
verwendet werden. Du musst einen Kernel selbst aus dem Open-Source-Code von OPPO
kompilieren. Siehe die [Build-Anleitung für
GKI-Geräte-Kernel](/guide/install/gki/#built-in).

Die folgenden Projekte verwenden außerdem `GitHub Actions`, um schnell
Kernel-Images mit `BakaSU` zu bauen.

<!-- devices: oppo_kernel_action_build.json -->
