---
description: "Instala BakaSU en un dispositivo GKI parcheando la imagen de arranque correcta con BakaSU Manager o el parcheador en línea y flasheándola después en la partición correspondiente."
sidebar:
  { "label": "Dispositivos GKI genéricos", "order": 0, "group": "Introducción", "parent": "/guide/install" }
---

# Dispositivos GKI genéricos

Esta página describe el proceso de instalación de BakaSU para dispositivos GKI
genéricos.

Antes de empezar, identifica la versión del kernel del dispositivo y la KMI, y
después lee la [guía de instalación general](/guide/install).

## Instalación LKM {#lkm}

Después de instalar BakaSU Manager, toca `Not Installed` para abrir la pantalla
de instalación y selecciona **Parcheo/instalación de LKM**.

Selecciona la imagen `boot`, `init_boot` o `vendor_boot` que coincida con el
firmware instalado. El Manager selecciona el archivo LKM según la KMI del
sistema, parchea la imagen y escribe `KernelSU_patched_*.img` en el directorio
de descargas.

<!-- info title -->

Consejos

Los dispositivos que requieren parchear `vendor_boot` son bastante poco
frecuentes, así que normalmente solo es necesario parchear el archivo
`init_boot`.

<!-- /info -->

Flashea la imagen parcheada en su partición correspondiente, reinicia y abre de
nuevo el Manager para confirmar el estado de la instalación.

<!-- info title -->

Consejo

También ofrecemos una herramienta en línea para parchear `init_boot`, `boot` o
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

La imagen y la partición de destino deben coincidir. Haz una copia de seguridad
de los datos importantes y prepara las imágenes de fábrica y las herramientas de
recuperación antes de flashear.

<!-- /warning -->

## Instalación GKI {#built-in}

Consulta la [documentación de
Google](https://source.android.com/docs/setup/build/building-kernels) y la [guía
de compilación de BakaSU](/guide/build/#introduction) para obtener más detalles.
