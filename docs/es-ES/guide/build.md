---
sidebar: { "label": "Compilar el kernel de BakaSU", "order": 10, "group": "Introducción", "collapsed": true }
description: Cómo integrar BakaSU en tu kernel.
---

# Cómo integrar BakaSU {#introduction}

<!-- info -->

Este documento está adaptado de la [documentación oficial de
KernelSU](https://kernelsu.org).

<!-- /info -->

BakaSU puede integrarse en kernels GKI y no GKI. Actualmente admite kernels
hasta la <mark>**versión 3.4**</mark> y, en teoría, podría admitir versiones
anteriores.

Debido a la **fragmentación** de los kernels no GKI, no tenemos una forma
universal de compilarlos; por lo tanto, no podemos proporcionar un boot.img para
no GKI. Sin embargo, puedes compilar el kernel con BakaSU integrado por tu
cuenta.

Primero, debes poder compilar un kernel arrancable a partir del código fuente
del kernel. Si el kernel no es de código abierto, es difícil ejecutar BakaSU en
tu dispositivo.

Si puedes compilar un kernel arrancable, puedes añadir BakaSU a tu kernel
siguiendo esta guía.

## Compila tu primer kernel {#build-first-kernel}

<!-- warning -->

Esta sección se aplica solo a dispositivos GKI.

<!-- /warning -->

### Sincroniza el código fuente del kernel {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

El archivo `<kernel_manifest.xml>` es un manifiesto que identifica de forma
única una compilación, lo que permite hacerla reproducible. Para ello, debes
descargar el archivo de manifiesto desde las [compilaciones de lanzamiento de
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Empieza a compilar {#start-building}

Consulta primero [Compilar
kernels](https://source.android.com/docs/setup/build/building-kernels).

Por ejemplo, para compilar una imagen de kernel para `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>No olvides añadir el indicador `LTO=thin`; de lo contrario, la compilación
podría fallar si tu ordenador tiene menos de 24 GB de memoria.</mark>

<!-- tip -->

A partir de Android 13, el kernel se compila con `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Compila un kernel con BakaSU integrado {#build-kernel-with-bakasu}

Primero, añade BakaSU al árbol de código fuente de tu kernel:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Elige **uno** de los siguientes modos de hook para integrar BakaSU en tu kernel:

<!-- danger -->

Los tres modos de hook son mutuamente excluyentes. No habilites más de uno.

<!-- /danger -->

### Modos de hook {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Este es el modo de hook predeterminado de BakaSU. KernelSU upstream introdujo el
cambio el [22 de marzo de
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
y lo ha usado de forma predeterminada desde
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Utiliza
tracepoints de GKI para redirigir las llamadas al sistema, por lo que no
necesitas insertar hooks manualmente en el código fuente del kernel.

Este modo solo está garantizado como compatible con **kernels GKI 2.0 que
ejecutan Linux 5.10 o posterior** en `arm64-v8a` o `x86_64`. La versión del
kernel por sí sola no basta. Para kernels no GKI, GKI 1.0 o ARM de 32 bits, usa
los hooks manuales descritos a continuación.

Habilita estas opciones en el `defconfig` de tu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hooks manuales {#manual-hook}

Habilita estas opciones en el `defconfig` de tu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Después, añade los [hooks de BakaSU](manual-integrate.md) a tu kernel y vuelve a
compilarlo.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **ya no es compatible** con kernels no GKI. Si quieres usar SUSFS en un
kernel no GKI, aplica manualmente mediante backport los parches de la rama
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

La parte del código del kernel de BakaSU correspondiente a SUSFS **se actualiza
desde el repositorio de SUSFS**. Si encuentras errores de compilación o
problemas de arranque, consulta PRIMERO el registro de actualizaciones del
repositorio de SUSFS.

Si estás seguro de que el código del kernel de SUSFS de BakaSU no se ha
actualizado, informa de este problema a BakaSU.

<!-- /danger -->

Habilita estas opciones en el `defconfig` de tu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Después, en el [repositorio de SUSFS](https://gitlab.com/simonpunk/susfs4ksu),
elige la rama que coincida con tu versión del kernel y aplica los **parches del
lado del kernel** según las instrucciones; tras realizar los cambios, vuelve a
compilar el kernel.
