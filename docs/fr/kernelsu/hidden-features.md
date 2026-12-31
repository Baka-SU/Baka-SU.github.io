---
sidebar: { group: KernelSU, order: 5 }
description: Fonctionnalités méconnues de KernelSU, comme le chargement d’un fichier rc de shell personnalisé pour su depuis /data/adb/ksu/.ksurc.
---

# Fonctionnalités cachées

## .ksurc

Par défaut, `/system/bin/sh` charge `/system/etc/mkshrc`.

Vous pouvez faire en sorte que su charge un fichier rc personnalisé en créant un
fichier `/data/adb/ksu/.ksurc`.
