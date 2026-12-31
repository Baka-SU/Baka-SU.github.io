---
sidebar: { group: KernelSU, order: 5 }
description: Similitudes y diferencias entre los módulos de KernelSU y Magisk, incluyendo el formato de módulo compartido, los scripts de arranque y el comportamiento específico de KernelSU.
---

# Diferencia con Magisk {#title}

Los módulos de KernelSU y Magisk comparten un formato común, pero los dos
sistemas gestionan la instalación, el montaje y el inicio de forma diferente. Si
quieres que tu módulo funcione con ambos, ten en cuenta las siguientes
diferencias.

## Similitudes {#similarities}

- **Formato de módulo**: ambos empaquetan los módulos como archivos ZIP con
  diseños casi idénticos.
- **Directorio de instalación**: ambos instalan los módulos en
  `/data/adb/modules`.
- **Modificaciones sin sistema**: ambos permiten que los módulos cambien los
  archivos visibles en `/system` sin modificar la partición en sí.
- `post-fs-data.sh` se ejecuta en la misma etapa y se comporta de la misma
  manera en ambos sistemas.
- `service.sh` también se ejecuta en la misma etapa y se comporta de la misma
  manera en ambos sistemas.
- Ambos usan el mismo formato `system.prop`.
- Ambos usan el mismo formato `sepolicy.rule`.
- **BusyBox**: ambos ejecutan scripts en modo independiente de BusyBox.

## Diferencias {#differences}

Para saber qué sistema está ejecutando tu módulo, comprueba la variable de
entorno `KSU`. KernelSU la establece en `true` en los scripts del módulo,
incluidos `customize.sh`, `post-fs-data.sh` y `service.sh`.

1. KernelSU no admite la instalación de módulos en modo recovery.
2. KernelSU no incluye Zygisk, pero puedes ejecutar módulos Zygisk con
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Montaje de módulos**: Magisk gestiona el montaje internamente. KernelSU lo
   delega en un [módulo meta](/kernelsu/metamodule). Para montar archivos de
   módulos, instala un módulo meta como `meta-overlayfs`.
4. KernelSU proporciona BusyBox en `/data/adb/ksu/bin/busybox`, mientras que
   Magisk usa `/data/adb/magisk/busybox`. **La ruta de BusyBox de KernelSU es un
   detalle de implementación y puede cambiar.**
5. KernelSU ejecuta `boot-completed.sh` después de que Android termina de
   arrancar.
6. KernelSU ejecuta `post-mount.sh` después de terminar de montar los módulos.
7. KernelSU ejecuta `emulated-soft-reboot.sh` antes de detener los servicios del
   espacio de usuario durante un [reinicio suave](/kernelsu/module#soft-reboot).
8. KernelSU admite la [inyección de initrc](/kernelsu/module#initrc-injection).
   Los módulos pueden registrar servicios de Android, definir activadores de
   propiedades y ejecutar otras acciones de init de Android sin modificar la
   partición del sistema.
9. KernelSU añade una [etapa de preinit](/kernelsu/module#preinit) que se
   ejecuta **antes de que Android cargue la política SELinux y de que `init`
   analice `init.rc`**. En esta etapa, los módulos pueden cargar módulos del
   kernel, ejecutar programas enlazados estáticamente o escribir en `procfs` y
   `sysfs`.
