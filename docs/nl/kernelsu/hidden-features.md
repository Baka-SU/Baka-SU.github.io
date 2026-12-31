---
sidebar: { group: KernelSU, order: 5 }
description: Minder bekende KernelSU-functies, zoals het laden van een aangepast shell-rc-bestand voor su uit /data/adb/ksu/.ksurc.
---

# Verborgen functies

## .ksurc

Standaard laadt `/system/bin/sh` het bestand `/system/etc/mkshrc`.

Je kunt su een aangepast rc-bestand laten laden door een bestand
`/data/adb/ksu/.ksurc` aan te maken.
