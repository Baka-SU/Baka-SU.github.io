---
sidebar: { group: KernelSU, order: 5 }
description: "Funciones menos conocidas de KernelSU, como cargar un archivo rc de shell personalizado para su desde /data/adb/ksu/.ksurc."
---

# Funciones ocultas

## .ksurc

De forma predeterminada, `/system/bin/sh` carga `/system/etc/mkshrc`.

Puedes hacer que su cargue un archivo rc personalizado creando un archivo
`/data/adb/ksu/.ksurc`.
