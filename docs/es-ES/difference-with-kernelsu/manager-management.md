---
sidebar: { group: "Diferencia con KernelSU", order: 10 }
description: Usa BakaSU Manager junto con otros managers compatibles y descubre qué cambia CONFIG_KSU_MULTI_MANAGER_SUPPORT.
---

# Compatibilidad con varios managers

De forma predeterminada, BakaSU te permite usar **varios managers al mismo
tiempo**.

Por ejemplo, si ya usas el KernelSU Manager oficial, puedes instalar BakaSU
Manager junto a él sin desinstalar ni deshabilitar la aplicación original.

Todos los managers usan el mismo controlador del kernel de BakaSU. Si cambias
los permisos root de una aplicación en un manager, el cambio se aplica a todos
los managers.

<!-- tip title -->

Cómo informa BakaSU del manager activo

Cuando hay varios managers instalados, la superllamada UAPI que identifica al
manager ante el espacio de usuario informa **del manager que usaste más
recientemente**. Si aún no has abierto ningún manager, informa **del primer
manager que el controlador encontró durante su escaneo**.

BakaSU no indica al espacio de usuario si el módulo del kernel cargable (LKM)
está integrado. Esto ayuda a evitar que managers de terceros te pidan actualizar
el LKM integrado.

<!-- /tip -->

## Habilitado {#enabled}

Mantén la configuración predeterminada, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, si
quieres usar un manager distinto de BakaSU Manager.

El controlador reconoce de forma predeterminada los certificados de firma de
**BakaSU Manager**, **el KernelSU Manager oficial** y **KOWSU Manager**. Puede
reconocer varias aplicaciones coincidentes a la vez.

<!-- warning title -->

Requisitos de firma de KernelSU

KernelSU firma su APK de manager con una clave RSA de 2048 bits y usa solo el
esquema de firma de APK v2. **Es posible que el controlador no admita managers
que usen un tipo o longitud de clave diferente, omitan v2 o combinen v2 con otro
esquema de firma.**

<!-- /warning -->

Puedes configurar una firma de manager confiable adicional en BakaSU Manager.
Cuando el kernel busca managers, comprueba cada APK frente a esta firma, además
de las firmas integradas.

<!-- tip title -->

Comprobaciones del nombre de paquete de BakaSU

Habilitar la compatibilidad con varios managers desactiva la restricción a un
conjunto fijo de nombres de paquete de manager. Esto puede aumentar el riesgo de
seguridad. **Al habilitar esta función, reconoces el riesgo y aceptas la
responsabilidad de las consecuencias.**

<!-- /tip -->

## Deshabilitado {#disabled}

Si mantienes un kernel y quieres limitar el acceso de managers a BakaSU Manager,
deshabilita esta opción.

Con `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, el controlador solo
comprueba el nombre de paquete y la firma de BakaSU Manager.

Los managers de terceros pueden seguir instalados, pero el controlador deja de
reconocerlos como managers. Tampoco se puede añadir una firma de manager en
tiempo de ejecución.

## Dónde cambiarlo {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` es una **opción de tiempo de compilación**,
no un interruptor de la aplicación del manager.

En el `menuconfig` del kernel, ve a **KernelSU → Multi KernelSU manager
support**. También puedes establecer la opción en el `defconfig` de tu kernel.

Establecer `CONFIG_KSU_DISABLE_MANAGER=y` **desactiva por completo la detección
de APK de managers**. La compatibilidad con varios managers deja de estar
disponible.
