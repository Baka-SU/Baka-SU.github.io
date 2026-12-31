---
sidebar: { group: KernelSU, order: 5 }
description: Weniger bekannte KernelSU-Funktionen, etwa das Laden einer benutzerdefinierten Shell-rc-Datei für su aus /data/adb/ksu/.ksurc.
---

# Versteckte Funktionen

## .ksurc

Standardmäßig lädt `/system/bin/sh` die Datei `/system/etc/mkshrc`.

Du kannst dafür sorgen, dass su eine benutzerdefinierte rc-Datei lädt, indem du
die Datei `/data/adb/ksu/.ksurc` erstellst.
