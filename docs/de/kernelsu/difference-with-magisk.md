---
sidebar: { group: KernelSU, order: 5 }
description: Gemeinsamkeiten und Unterschiede zwischen KernelSU- und Magisk-Modulen, einschließlich des gemeinsamen Modulformats, der Boot-Skripte und des KernelSU-spezifischen Verhaltens.
---

# Unterschiede zu Magisk {#title}

KernelSU- und Magisk-Module verwenden ein gemeinsames Format, die beiden Systeme
behandeln Installieren, Mounten und Starten jedoch unterschiedlich. Wenn dein
Modul mit beiden funktionieren soll, musst du die folgenden Unterschiede
berücksichtigen.

## Gemeinsamkeiten {#similarities}

- **Modulformat**: Beide verpacken Module als ZIP-Dateien mit nahezu identischem
  Aufbau.
- **Installationsverzeichnis**: Beide installieren Module in
  `/data/adb/modules`.
- **Systemlose Änderungen**: Beide ermöglichen es Modulen, die unter `/system`
  sichtbaren Dateien zu ändern, ohne die Partition selbst zu verändern.
- `post-fs-data.sh` läuft in beiden Systemen in derselben Phase und verhält sich
  gleich.
- `service.sh` läuft ebenfalls in derselben Phase und verhält sich in beiden
  Systemen gleich.
- Beide verwenden dasselbe Format für `system.prop`.
- Beide verwenden dasselbe Format für `sepolicy.rule`.
- **BusyBox**: Beide führen Skripte im Standalone-Modus von BusyBox aus.

## Unterschiede {#differences}

Um zu erkennen, welches System dein Modul ausführt, prüfe die Umgebungsvariable
`KSU`. KernelSU setzt sie in Modulskripten auf `true`, auch in `customize.sh`,
`post-fs-data.sh` und `service.sh`.

1. KernelSU unterstützt nicht die Installation von Modulen im Recovery-Modus.
2. KernelSU enthält kein Zygisk, du kannst Zygisk-Module aber mit
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) ausführen.
3. **Modul-Mounting**: Magisk übernimmt das Mounten intern. KernelSU delegiert
   es an ein [Metamodul](/kernelsu/metamodule). Um Moduldateien zu mounten,
   installiere ein Metamodul wie `meta-overlayfs`.
4. KernelSU stellt BusyBox unter `/data/adb/ksu/bin/busybox` bereit, während
   Magisk `/data/adb/magisk/busybox` verwendet. **Der BusyBox-Pfad von KernelSU
   ist ein Implementierungsdetail und kann sich ändern.**
5. KernelSU führt `boot-completed.sh` aus, nachdem Android den Startvorgang
   abgeschlossen hat.
6. KernelSU führt `post-mount.sh` aus, nachdem das Mounten der Module
   abgeschlossen ist.
7. KernelSU führt `emulated-soft-reboot.sh` vor dem Beenden der
   Userspace-Dienste während eines [Soft-Reboots](/kernelsu/module#soft-reboot)
   aus.
8. KernelSU unterstützt [initrc-Injection](/kernelsu/module#initrc-injection).
   Module können Android-Dienste registrieren, Property-Trigger definieren und
   weitere Android-Init-Aktionen ausführen, ohne die Systempartition zu
   verändern.
9. KernelSU fügt eine [preinit-Phase](/kernelsu/module#preinit) hinzu, die
   **abläuft, bevor Android die SELinux-Richtlinie lädt und bevor `init` die
   `init.rc` parst**. In dieser Phase können Module Kernelmodule laden, statisch
   gelinkte Programme ausführen oder in `procfs` und `sysfs` schreiben.
