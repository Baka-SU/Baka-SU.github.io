---
sidebar: { group: "Diferencia con KernelSU", order: 8 }
description: Compara BakaSU y KernelSU, incluida la compatibilidad del manager, del kernel, las arquitecturas, SUSFS y Wear OS.
---

# Resumen

## Similitudes {#common}

- BakaSU se basa en [KernelSU](https://github.com/tiann/KernelSU) y sigue las
  actualizaciones upstream.
- BakaSU pretende igualar el comportamiento de KernelSU en todas las versiones
  del kernel, incluida la forma en que copia la base de datos de políticas de
  SELinux.
- BakaSU mantiene la interfaz entre el kernel y el espacio de usuario (UAPI)
  estable e idéntica a la de KernelSU.

## Diferencias {#difference}

BakaSU añade las siguientes funciones a KernelSU:

- **[Varios managers](/difference-with-kernelsu/manager-management/)**: de forma
  predeterminada, puedes usar BakaSU Manager junto con el KernelSU Manager
  oficial o KOWSU Manager sin desinstalar ninguna de las dos aplicaciones.
- **Firmas de manager configurables**: con la compatibilidad con varios managers
  activada, puedes guardar una firma de manager de confianza adicional en BakaSU
  Manager. La configuración se conserva tras reiniciar.
- **Compatibilidad con kernels más antiguos**: BakaSU es compatible con kernels
  de Linux desde la versión 3.4 hasta la última versión de la línea principal.
  En dispositivos más antiguos, debes [integrar BakaSU y compilar el kernel tú
  mismo](/guide/build/).
- **Múltiples arquitecturas**: BakaSU es compatible con ARM32, ARM64, x86-64 y
  RISC-V de 64 bits. Cada modo de hook tiene sus propios [requisitos de kernel y
  arquitectura](/guide/build/#tracepoint-syscall-redirect).
- **[Compatibilidad integrada con SUSFS](/difference-with-kernelsu/susfs/)**:
  BakaSU Manager ofrece una página de configuración específica para kernels con
  compatibilidad con SUSFS. `ksud` aplica la configuración.
- **Interfaz del manager y compatibilidad con Wear OS**: BakaSU Manager usa
  Material 3 Expressive y tiene una interfaz independiente para Wear OS. En
  relojes compatibles, también puedes usar el modo LKM con Tracepoint Syscall
  Redirect.
- **WebUI de módulos**: BakaSU añade [API de Wear
  OS](/difference-with-kernelsu/webui/) para diseños de reloj, escalado de
  páginas y entrada giratoria.
