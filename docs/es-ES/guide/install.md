---
description: "Elige el APK correcto de BakaSU Manager para tu dispositivo, compara los métodos de instalación LKM y AnyKernel3 y aprende a parchear boot.img manualmente."
sidebar: { "label": "Instalar", "order": 0, "group": "Introducción", "collapsed": false }
---

# Instalar BakaSU {#install}

<!-- tip -->

Suponemos que ya tienes conocimientos básicos de flasheo de firmware y de
recuperación de brickeos, por lo que esta sección de la documentación no será
demasiado detallada.

<!-- /tip -->

## Obtener el Manager {#Get-manager}

La última versión del Manager: [![Última
versión](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Además, puedes obtener el manager actualmente en desarrollo a través de
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
o
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link permite descargar archivos sin iniciar sesión en una cuenta de
GitHub.)

<!-- /tip -->

<!-- warning -->

Excepto la rama **main**, todas las demás ramas son de pruebas. Salvo que se
solicite, no envíes comentarios al usar estas ramas.

<!-- /warning -->

### Archivos del Manager {#manager-files}

Actualmente, los artefactos de lanzamiento de BakaSU incluyen algunas notas
sobre su nombre de archivo:

- `arm64` (sin `wear`) se recomienda para **la mayoría de los dispositivos**.
- `-wear` es el manager para dispositivos vestibles (Wear OS). No uses la
  versión `-wear` en dispositivos no vestibles.
- `universal` es un APK universal compatible con todas las arquitecturas
  admitidas. Sin embargo, su tamaño de archivo es considerablemente mayor que el
  de las compilaciones específicas para cada arquitectura, por lo que se
  recomienda descargar el APK que coincida con la arquitectura de tu
  dispositivo.

## Instalación {#Installation}

BakaSU ofrece los dos métodos de instalación siguientes:

### Instalación LKM {#LKM}

<!-- tip -->

Esta parte se ha trasladado a [esta página](./install/gki.md#lkm).

<!-- /tip -->

### Instalación de kernel GKI2/GKI1/no GKI (AnyKernel3) {#builtin}

Aunque BakaSU Manager tiene un método de instalación `AnyKernel3` integrado,
esta opción no se mostrará si el Manager **NO** tiene acceso ROOT. Es posible
que debas realizar los siguientes pasos para habilitarla

1. Flashea AnyKernel3 después de la instalación de LKM para conceder root.

2. Usar `magiskboot` para parchear manualmente boot.img.

#### Parchear boot.img manualmente {#manual-patch-boot}

<!-- info title -->

Nota

Esta parte está tomada de la [documentación oficial de
KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

La compilación oficial de `magiskboot` solo puede ejecutarse en dispositivos
Android; si quieres ejecutarla en un PC, puedes probar la segunda opción.

##### Preparación

1. Obtén el `boot.img` de fábrica de tu dispositivo. Puedes obtenerlo del
   fabricante de tu dispositivo. Es posible que necesites
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Descomprime el paquete AnyKernel3 y obtén el archivo `Image`, que es el
   archivo del kernel de KernelSU.

##### Usar magiskboot en dispositivos Android {#using-magiskboot-on-Android-devices}

1. Descarga la última versión de Magisk desde [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Cambia el nombre de `Magisk-*(version).apk` a `Magisk-*.zip` y descomprímelo.
3. Envía `Magisk-*/lib/arm64-v8a/libmagiskboot.so` a tu dispositivo mediante
   ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Envía el boot.img de fábrica y el Image de AnyKernel3 a tu dispositivo.
5. Entra en la shell de ADB, ejecuta `cd /data/local/tmp/` para ir al directorio
   y después `chmod +x magiskboot`
6. Entra en la shell de ADB, ejecuta `cd /data/local/tmp/`, luego ejecuta
   `./magiskboot unpack boot.img` para desempaquetar `boot.img`; obtendrás un
   archivo `kernel`, que es tu kernel de fábrica.
7. Sustituye `kernel` por `Image` ejecutando el comando: `mv -f Image kernel`.
8. Ejecuta `./magiskboot repack boot.img` para volver a empaquetar la imagen de
   arranque; obtendrás un archivo `new-boot.img`; flashea este archivo en el
   dispositivo mediante fastboot.

##### Usar magiskboot en PC con Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Descarga el binario `magiskboot` correspondiente a tu sistema operativo desde
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Prepara el `boot.img` de fábrica y el `Image` en tu PC.
3. Ejecuta `chmod +x magiskboot`.
4. Entra en el directorio correspondiente y ejecuta
   `./magiskboot unpack boot.img` para desempaquetar `boot.img`; obtendrás un
   archivo `kernel`, que es tu kernel de fábrica.
5. Sustituye `kernel` por `Image` ejecutando el comando: `mv -f Image kernel`.
6. Ejecuta `./magiskboot repack boot.img` para volver a empaquetar la imagen de
   arranque; obtendrás un archivo `new-boot.img`; flashea este archivo en el
   dispositivo mediante fastboot.

<!-- info -->

El `magiskboot` oficial puede ejecutarse normalmente en entornos `Linux`; si
eres usuario de Linux, puedes usar la compilación oficial.

<!-- /info -->
