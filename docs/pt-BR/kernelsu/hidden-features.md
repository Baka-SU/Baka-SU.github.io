---
sidebar: { group: KernelSU, order: 5 }
description: Lesser-known KernelSU features, such as loading a custom shell rc file for su from /data/adb/ksu/.ksurc.
---

# Recursos ocultos

## .ksurc

Por padrão, `/system/bin/sh` carrega `/system/etc/mkshrc`.

Você pode fazer su carregar um arquivo rc personalizado criando um arquivo
`/data/adb/ksu/.ksurc`.
