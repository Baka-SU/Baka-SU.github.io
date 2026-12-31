---
sidebar: { group: "Unterschiede zu KernelSU", order: 11 }
description: Erfahre, wie BakaSU SUSFS integriert und welche Kernel-Unterstützung du benötigst, bevor du die SUSFS-Einstellungen des Managers nutzen kannst.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) ist eine optionale Sammlung von
Linux-Kernel-Patches für KernelSU. Es verändert, wie Android-Apps Teile des
Dateisystems wahrnehmen, darunter Dateipfade, Mount-Informationen und
Dateimetadaten.

## Was BakaSU ergänzt {#integration}

BakaSU integriert SUSFS in den Treiber, den Manager und den Userspace-Daemon.
Auf einem unterstützten Kernel kannst du SUSFS über eine eigene Seite in
**BakaSU Manager** verwalten. Der Daemon (`ksud`) wendet deine Einstellungen auf
den Kernel an.

Der Kernel bestimmt, welche Funktionen verfügbar sind. Zwei Geräte mit derselben
Version von BakaSU Manager können unterschiedliche Optionen unterstützen, wenn
ihre Kernel unterschiedlich gebaut wurden.

## Kernel-Anforderungen {#requirements}

**Allein das Installieren oder Aktualisieren von BakaSU Manager fügt deinem
Kernel kein SUSFS hinzu.** Wenn du einen vorgefertigten Kernel verwendest, prüfe
die Versionshinweise auf ausdrückliche SUSFS-Unterstützung. Ein Build, der
BakaSU unterstützt, enthält nicht zwangsläufig SUSFS.

Für Kernel-Maintainer bietet BakaSU den **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) als Alternative zu Tracepoint Syscall Redirect und
manuellen Hooks an. Diese drei Modi schließen sich gegenseitig aus. Der
SUSFS-Modus erfordert außerdem die entsprechenden kernel-seitigen Patches. Siehe
den [SUSFS-Abschnitt der Build-Anleitung](/guide/build/#susfs) für
Kernel-Kompatibilität und Build-Anweisungen.

<!-- warning title -->

::: warning Non-GKI kernels Upstream SUSFS no longer supports non-GKI kernels.
BakaSU's support for older kernels does not mean that SUSFS is available on
those kernels. :::

Upstream-SUSFS unterstützt keine Nicht-GKI-Kernel mehr. BakaSUs Unterstützung
für ältere Kernel bedeutet nicht, dass SUSFS auf diesen Kerneln verfügbar ist.

<!-- /warning -->
