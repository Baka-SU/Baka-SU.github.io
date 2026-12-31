---
description: "Compara la instalación LKM con las compilaciones personalizadas de kernel para dispositivos OPPO y descubre por qué los cambios de OPPO en F2FS descartan las imágenes GKI genéricas."
sidebar:
  { "label": "Dispositivos OPPO", "order": 20, "group": "Introducción", "parent": "/guide/install" }
---

# Dispositivos OPPO

Esta página cubre el proceso de instalación de BakaSU para dispositivos OPPO.

<!-- warning -->

Haz una copia de seguridad de los datos importantes y prepara las imágenes de
fábrica que coincidan con tu versión actual del sistema antes de flashear.

<!-- /warning -->

## Instalación LKM

La instalación LKM es idéntica a la de un dispositivo GKI estándar. Consulta
[Instalación LKM para dispositivos GKI genéricos](/guide/install/gki/#lkm).

## Instalación GKI

Debido a las modificaciones de OPPO en `f2fs`, las imágenes GKI genéricas no se
pueden usar. Debes compilar un kernel tú mismo a partir del código abierto de
OPPO. Consulta la [Guía de compilación del kernel para dispositivos
GKI](/guide/install/gki/#built-in).

Los siguientes proyectos también usan `GitHub Actions` para compilar rápidamente
imágenes de kernel con `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
