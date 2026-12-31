---
description: "Solución de errores de compilación de MODULE_DEVICE_TABLE y de módulos de BakaSU que dejan de funcionar por versiones incompatibles del kernel y del manager."
sidebar: { "label": "FAQ", "order": 30, "group": "Introducción" }
---

# FAQ

## Error de compilación al invocar la macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

El error se produce porque el `input handler` **en el código fuente del kernel**
está dañado, lo que impide que la verificación de tipos de los parámetros y el
análisis sintáctico se ejecuten con normalidad durante la invocación de la
macro.

Añade las llamadas correspondientes al código fuente del kernel siguiendo [el
documento](manual-integrate.md#input-hooks)

## El módulo no funciona {#MODULE-NOT-WORKING}

<!-- info title -->

Notas

Esta parte solo se responde para módulos que requieren cambios de sepolicy.
Módulos como LSPosed/ZygiskNext tendrán este problema.

<!-- /info -->

Desde el commit [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) de
BakaSU en adelante, debido a la refactorización de la parte de sepolicy
siguiendo a KernelSU upstream, los módulos pueden no funcionar **si el kernel o
el manager tienen una versión inferior a 34634 o son de una versión anterior a
este commit**.

Por favor, <mark>actualiza **tanto** el kernel como el manager a la versión
34634 o posterior</mark> para resolver el problema.
