---
sidebar: { parent: /guide/build, order: 10 }
description: Cómo ejecutar KernelSU en kernels x86_64 donde el endurecimiento de la tabla de llamadas al sistema rompe el hook de syscalls de KernelSU, y cómo elegir entre las soluciones compatibles.
---

# Compatibilidad con x86_64

KernelSU es totalmente compatible con la arquitectura `x86_64`. Sin embargo,
debido a recientes cambios de seguridad en el kernel upstream, integrar KernelSU
en kernels `x86_64` modernos requiere un tratamiento adicional para que nuestro
despachador unificado de syscalls funcione correctamente.

## ¿Por qué se rompió?

En las versiones más recientes del kernel se introdujo un
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
para endurecer la tabla de llamadas al sistema. Este cambio convirtió las ramas
indirectas dentro de la ruta de las llamadas al sistema en una serie de ramas
condicionales directas.

El mecanismo `syscall_hook` de KernelSU se basa en modificar entradas de la
tabla de llamadas al sistema para que las llamadas interceptadas puedan
enrutarse a nuestro despachador unificado. Como el nuevo endurecimiento cambia
la ruta de las llamadas al sistema, el kernel ignora esas modificaciones de la
tabla. Si KernelSU intenta cargar y enganchar la tabla de llamadas al sistema
sin manejar correctamente esta limitación, no logrará enrutar las llamadas y
abortará limpiamente la inicialización para evitar un kernel panic.

## ¿Cómo solucionarlo?

Hay dos formas compatibles de resolver este problema del hook de syscalls en
`x86_64`:

1. Habilita la opción de compilación del kernel
   `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Sigue usando el método original de parches del código fuente del kernel.

Solo necesitas usar una de ellas. No apliques ambas al mismo tiempo.

### Opción 1: Habilitar `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 introdujo un mecanismo oficial para `x86_64`: la opción de
compilación `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Cuando esta opción está habilitada, KernelSU parchea dinámicamente en tiempo de
ejecución el despachador de llamadas al sistema endurecido para que el hook de
syscalls funcione sin requerir el conjunto anterior de parches del código fuente
del kernel. Este es el enfoque recomendado si compilas un kernel con KernelSU
3.3.0 o posterior.

### Opción 2: Aplicar los parches originales del código fuente del kernel

Si no quieres habilitar `KSU_X86_PATCH_SYSCALL_DISPATCHER`, puedes seguir usando
el enfoque original de parches del kernel.

Para que KernelSU funcione en estos kernels más recientes, aplica un parche que
te permita omitir este endurecimiento específico de las llamadas al sistema.

<!-- danger title -->

ADVERTENCIA DE SEGURIDAD

Al usar cualquiera de estas dos soluciones, estás omitiendo o debilitando
intencionalmente una mitigación diseñada para proteger contra vulnerabilidades
de ejecución especulativa.

Esto vuelve a abrir la superficie de ataque de ramas indirectas para las
llamadas al sistema. **No uses ninguna de las dos soluciones si ejecutas un
servidor de producción o un sistema en el que la seguridad estricta frente a
canales laterales sea crítica.** Estos enfoques están destinados a entornos de
prueba en los que el acceso root mediante KernelSU tiene prioridad sobre esta
mitigación específica de vulnerabilidades de hardware.

<!-- /danger -->

Elige y aplica los parches que correspondan a tu versión del kernel a
continuación. Estos parches crean una característica llamada
`X86_FEATURE_INDIRECT_SAFE` y pueden activarse mediante la línea de comandos del
kernel `syscall_hardening=off`.
```
For kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

For kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

For kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## ¿Qué método debo elegir?

- Si usas KernelSU 3.3.0 o posterior y puedes cambiar la configuración de
  compilación de KernelSU, habilita `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Si prefieres conservar tu flujo de trabajo actual con parches del kernel,
  sigue usando los parches originales del código fuente indicados anteriormente.

