---
sidebar: { group: KernelSU, order: 5 }
description: Funzionalità meno note di KernelSU, come il caricamento di un file rc personalizzato per su da /data/adb/ksu/.ksurc.
---

# Funzionalità nascoste

## .ksurc

Per impostazione predefinita, `/system/bin/sh` carica `/system/etc/mkshrc`.

Puoi fare in modo che su carichi un file rc personalizzato creando un file
`/data/adb/ksu/.ksurc`.
