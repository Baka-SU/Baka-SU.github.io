---
sidebar: { group: KernelSU, order: 5 }
description: Recursos menos conhecidos do KernelSU, como carregar um arquivo rc de shell personalizado para o su a partir de /data/adb/ksu/.ksurc.
---

# Recursos ocultos

## .ksurc

Por padrão, `/system/bin/sh` carrega `/system/etc/mkshrc`.

Você pode fazer o su carregar um arquivo rc personalizado criando um arquivo
`/data/adb/ksu/.ksurc`.
