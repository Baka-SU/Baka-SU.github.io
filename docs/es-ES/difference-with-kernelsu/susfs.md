---
sidebar: { group: "Diferencia con KernelSU", order: 11 }
description: Aprende cómo BakaSU integra SUSFS y qué compatibilidad necesita tu kernel antes de poder usar los ajustes de SUSFS del manager.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) es un conjunto opcional de
parches del kernel de Linux para KernelSU. Cambia cómo las aplicaciones de
Android ven partes del sistema de archivos, incluidas las rutas de archivos, la
información de montaje y los metadatos de archivos.

## Qué añade BakaSU {#integration}

BakaSU integra SUSFS en el controlador, el manager y el daemon del espacio de
usuario. En un kernel compatible, puedes gestionar SUSFS desde una página
dedicada en **BakaSU Manager**. El daemon (`ksud`) aplica tus ajustes al kernel.

El kernel determina qué funciones están disponibles. Dos dispositivos que
ejecutan la misma versión de BakaSU Manager pueden admitir opciones diferentes
si sus kernels se compilaron de forma distinta.

## Requisitos del kernel {#requirements}

**Instalar o actualizar BakaSU Manager por sí solo no añade SUSFS a tu kernel.**
Si usas un kernel precompilado, consulta sus notas de la versión para ver si
admite SUSFS explícitamente. Una compilación que admite BakaSU no incluye
necesariamente SUSFS.

Para los mantenedores de kernels, BakaSU ofrece **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) como alternativa a Tracepoint Syscall Redirect y a los
hooks manuales. Estos tres modos son mutuamente excluyentes. El modo SUSFS
también requiere los parches correspondientes del lado del kernel. Consulta la
[sección SUSFS de la guía de compilación](/guide/build/#susfs) para ver la
compatibilidad del kernel y las instrucciones de compilación.

<!-- warning title -->

Kernels no GKI

SUSFS upstream ya no admite kernels no GKI. Que BakaSU sea compatible con
kernels más antiguos no significa que SUSFS esté disponible en ellos.

<!-- /warning -->
