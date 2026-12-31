---
sidebar: { group: "Unterschiede zu KernelSU", order: 8 }
description: Vergleiche BakaSU und KernelSU, einschließlich Manager-Unterstützung, Kernel-Kompatibilität, Architekturen, SUSFS und Wear OS.
---

# Zusammenfassung

## Gemeinsamkeiten {#common}

- BakaSU basiert auf [KernelSU](https://github.com/tiann/KernelSU) und übernimmt
  die Updates des Upstream-Projekts.
- BakaSU soll sich über alle Kernel-Versionen hinweg wie KernelSU verhalten,
  einschließlich der Art und Weise, wie die SELinux-Richtliniendatenbank kopiert
  wird.
- BakaSU hält die Schnittstelle zwischen Kernel und Userspace (UAPI) stabil und
  identisch zu der von KernelSU.

## Unterschiede {#difference}

BakaSU ergänzt KernelSU um die folgenden Funktionen:

- **[Mehrere Manager](/difference-with-kernelsu/manager-management/)**:
  Standardmäßig kannst du BakaSU Manager neben dem offiziellen KernelSU Manager
  oder KOWSU Manager verwenden, ohne eine der beiden Apps zu deinstallieren.
- **Konfigurierbare Manager-Signaturen**: Bei aktivierter
  Multi-Manager-Unterstützung kannst du in BakaSU Manager eine zusätzliche
  vertrauenswürdige Manager-Signatur hinterlegen. Die Einstellung bleibt über
  Neustarts hinweg erhalten.
- **Unterstützung älterer Kernel**: BakaSU unterstützt Linux-Kernel ab Version
  3.4 bis zur neuesten Mainline-Version. Auf älteren Geräten musst du [BakaSU
  integrieren und den Kernel selbst erstellen](/guide/build/).
- **Mehrere Architekturen**: BakaSU unterstützt ARM32, ARM64, x86-64 und
  64-Bit-RISC-V. Jeder Hook-Modus hat seine eigenen [Anforderungen an Kernel und
  Architektur](/guide/build/#tracepoint-syscall-redirect).
- **[Integrierte SUSFS-Unterstützung](/difference-with-kernelsu/susfs/)**:
  BakaSU Manager bietet eine eigene Einstellungsseite für Kernel mit
  SUSFS-Unterstützung. `ksud` wendet die Einstellungen an.
- **Manager-Oberfläche und Wear OS-Unterstützung**: BakaSU Manager verwendet
  Material 3 Expressive und bietet eine separate Oberfläche für Wear OS. Auf
  kompatiblen Uhren kannst du außerdem den LKM-Modus mit Tracepoint Syscall
  Redirect verwenden.
- **Modul-WebUI**: BakaSU ergänzt [Wear
  OS-APIs](/difference-with-kernelsu/webui/) für Uhr-Layouts, Seitenskalierung
  und Dreheingabe.
