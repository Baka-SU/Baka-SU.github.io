---
sidebar: { group: KernelSU, order: 5 }
description: El Perfil de aplicación restringe el uid, gid, grupos, capacidades y reglas SELinux de las aplicaciones root, y controla si los módulos se desmontan para las aplicaciones sin root.
---

# App Profile

El Perfil de aplicación es un mecanismo proporcionado por KernelSU para
personalizar la configuración de diversas aplicaciones.

Para las aplicaciones a las que se conceden permisos root (es decir, que pueden
usar `su`), el Perfil de aplicación también puede denominarse Perfil root.
Permite personalizar las reglas de `uid`, `gid`, `groups`, `capabilities` y
`SELinux` del comando `su`, restringiendo así los privilegios del usuario root.
Por ejemplo, puede conceder permisos de red solo a aplicaciones de firewall y
denegar los permisos de acceso a archivos, o conceder permisos de shell en lugar
de acceso root completo a aplicaciones de congelación: **manteniendo el poder
limitado bajo el principio de mínimo privilegio.**

Para las aplicaciones normales sin permisos root, el Perfil de aplicación puede
controlar el comportamiento del kernel y del sistema de módulos hacia estas
aplicaciones. Por ejemplo, puede determinar si deben tenerse en cuenta las
modificaciones procedentes de los módulos. El kernel y el sistema de módulos
pueden tomar decisiones basándose en esta configuración, como realizar
operaciones similares a «ocultar».

## Root Profile

### UID, GID y grupos

Los sistemas Linux tienen dos conceptos: usuarios y grupos. Cada usuario tiene
un ID de usuario (UID), y un usuario puede pertenecer a varios grupos, cada uno
con su propio ID de grupo (GID). Estos ID se utilizan para identificar a los
usuarios en el sistema y determinar a qué recursos del sistema pueden acceder.

Los usuarios con un UID de 0 se conocen como usuarios root, y los grupos con un
GID de 0 se conocen como grupos root. El grupo de usuarios root generalmente
tiene los mayores privilegios del sistema.

En el sistema Android, cada aplicación funciona como un usuario independiente
(excepto en los casos de UID compartidos) con un UID único. Por ejemplo, `0`
representa al usuario root, `1000` representa a `system`, `2000` representa la
shell de ADB y los UID del `10000` al `19999` representan aplicaciones normales.

<!-- info -->

Aquí, el UID mencionado no es lo mismo que el concepto de varios usuarios o
perfiles de trabajo en el sistema Android. Los perfiles de trabajo se
implementan en realidad dividiendo el rango de UID. Por ejemplo, 10000-19999
representa al usuario principal, mientras que 110000-119999 representa un perfil
de trabajo. Cada aplicación normal dentro de ellos tiene su propio UID único.

<!-- /info -->

Cada aplicación puede tener varios grupos, donde el GID representa el grupo
principal, que suele coincidir con el UID. Los demás grupos se conocen como
grupos suplementarios. Algunos permisos se controlan mediante grupos, como los
permisos de acceso a la red o el acceso a Bluetooth.

Por ejemplo, si ejecutamos el comando `id` en la shell de ADB, la salida podría
ser similar a esta:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Aquí, el UID es `2000` y el GID (ID del grupo principal) también es `2000`.
Además, pertenece a varios grupos suplementarios, como `inet` (indica la
capacidad de crear sockets `AF_INET` y `AF_INET6`) y `sdcard_rw` (indica
permisos de lectura y escritura para la tarjeta SD).

El Perfil root de KernelSU permite personalizar el UID, el GID y los grupos del
proceso root después de ejecutar `su`. Por ejemplo, el Perfil root de una
aplicación root puede establecer su UID en `2000`, lo que significa que, al usar
`su`, los permisos reales de la aplicación corresponden al nivel de la shell de
ADB. Además, se puede eliminar el grupo `inet`, impidiendo que el comando `su`
acceda a la red.

<!-- tip title -->

NOTA

El Perfil de aplicación solo controla los permisos del proceso root después de
usar `su` y no controla los permisos propios de la aplicación. Si una aplicación
ha solicitado permiso de acceso a la red, aún puede acceder a la red incluso sin
usar `su`. Eliminar el grupo `inet` de `su` solo impide que `su` acceda a la
red.

<!-- /tip -->

El Perfil root se aplica en el kernel y no depende del comportamiento voluntario
de las aplicaciones root, a diferencia de cambiar usuarios o grupos mediante
`su`. La concesión de permisos `su` está totalmente controlada por el usuario,
no por el desarrollador.

### Capacidades

Las capacidades son un mecanismo de separación de privilegios en Linux.

A efectos de las comprobaciones de permisos, las implementaciones tradicionales
de `UNIX` distinguen dos categorías de procesos: procesos privilegiados (cuyo ID
de usuario efectivo es `0`, denominado superusuario o root) y procesos no
privilegiados (cuyo UID efectivo no es cero). Los procesos privilegiados omiten
todas las comprobaciones de permisos del kernel, mientras que los procesos no
privilegiados están sujetos a una comprobación completa de permisos basada en
las credenciales del proceso (normalmente: UID efectivo, GID efectivo y lista de
grupos suplementarios).

A partir de Linux 2.2, Linux divide los privilegios tradicionalmente asociados
con el superusuario en unidades distintas, conocidas como capacidades, que
pueden habilitarse y deshabilitarse de forma independiente.

Cada capacidad representa uno o más privilegios. Por ejemplo,
`CAP_DAC_READ_SEARCH` representa la capacidad de omitir las comprobaciones de
permisos para leer archivos, así como los permisos de lectura y ejecución de
directorios. Si un usuario con UID efectivo `0` (usuario root) no tiene la
capacidad `CAP_DAC_READ_SEARCH` o superior, esto significa que ni siquiera como
root puede leer archivos libremente.

El Perfil root de KernelSU permite personalizar las capacidades del proceso root
después de ejecutar `su`, otorgando así «privilegios root» parciales. A
diferencia del UID y el GID mencionados anteriormente, ciertas aplicaciones root
requieren un UID `0` después de usar `su`. En esos casos, limitar las
capacidades de este usuario root con UID `0` puede restringir las operaciones
que se le permiten.

<!-- tip title -->

RECOMENDACIÓN ENCARECIDA

La [documentación
oficial](https://man7.org/linux/man-pages/man7/capabilities.7.html) de
capacidades de Linux ofrece explicaciones detalladas de las habilidades que
representa cada capacidad. Si tienes intención de personalizar las capacidades,
se recomienda encarecidamente que leas primero este documento.

<!-- /tip -->

### SELinux

SELinux es un potente mecanismo de control de acceso obligatorio (MAC). Funciona
según el principio de **denegación predeterminada**. Cualquier acción no
permitida explícitamente se deniega.

SELinux puede ejecutarse en dos modos globales:

1. Modo permisivo: los eventos de denegación se registran, pero no se aplican.
2. Modo de aplicación obligatoria: los eventos de denegación se registran y se
   aplican.

<!-- warning -->

Los sistemas Android modernos dependen en gran medida de SELinux para garantizar
la seguridad general del sistema. Se recomienda encarecidamente no usar sistemas
personalizados que funcionen en «modo permisivo», ya que no ofrece ventajas
significativas frente a un sistema completamente abierto.

<!-- /warning -->

Explicar el concepto completo de SELinux es complejo y queda fuera del alcance
de este documento. Se recomienda comprender primero cómo funciona a través de
los siguientes recursos:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

El Perfil root de KernelSU permite personalizar el contexto SELinux del proceso
root después de ejecutar `su`. Se pueden establecer reglas específicas de
control de acceso para este contexto, lo que permite un control detallado de los
permisos root.

En escenarios típicos, cuando una aplicación ejecuta `su`, cambia el proceso a
un dominio SELinux con **acceso sin restricciones**, como `u:r:ksu:s0`. Mediante
el Perfil root, este dominio puede cambiarse a un dominio personalizado, como
`u:r:app1:s0`, y definirse una serie de reglas para dicho dominio:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Ten en cuenta que la regla `allow app1 * * *` se utiliza solo con fines de
demostración. En la práctica, esta regla no debe usarse de forma generalizada,
ya que no es muy diferente del modo permisivo.

### Escalada de privilegios

Si la configuración del Perfil root no se establece correctamente, puede
producirse un escenario de escalada de privilegios. Las restricciones impuestas
por el Perfil root pueden fallar de forma involuntaria.

Por ejemplo, si concedes permiso root a un usuario de la shell de ADB (un caso
habitual) y luego concedes permiso root a una aplicación normal, pero configuras
su Perfil root con UID 2000 (el UID del usuario de la shell de ADB), la
aplicación puede obtener acceso root completo ejecutando el comando `su` dos
veces:

1. La primera ejecución de `su` estará sujeta al Perfil de aplicación y cambiará
   al UID `2000` (shell de ADB) en lugar de `0` (root).
2. En la segunda ejecución de `su`, como el UID es `2000` y se ha concedido
   acceso root al UID `2000` (shell de ADB) en la configuración, la aplicación
   obtendrá privilegios root completos.

<!-- tip title -->

consejo

Puedes habilitar el indicador `NO_NEW_PRIVS` en tu `App Profile` personalizado.
Esto impide que el proceso escape y vuelva a escalar privilegios mediante el
comando `su`.

Sin embargo, este indicador **solo** impide que KernelSU escale privilegios para
el proceso; este aún puede escapar usando otros mecanismos de Linux.

Por lo tanto, ten mucho cuidado con la configuración de permisos.

<!-- /tip -->

## Non-root profile

### Desmontar módulos

Incluso MetaModule ofrece un mecanismo sin sistema (systemless) para modificar
las particiones del sistema. Sin embargo, algunas aplicaciones pueden ser
sensibles a este comportamiento. En ese caso, podemos descargar los módulos
montados en esas aplicaciones activando la opción «Desmontar módulos».

Además, la interfaz de ajustes del manager de KernelSU ofrece la opción
«Desmontar módulos de forma predeterminada». De forma predeterminada, esta
opción está **activada**, lo que significa que KernelSU o algunos módulos
desmontarán los módulos de esta aplicación a menos que se apliquen ajustes
adicionales. Si no prefieres esta configuración o afecta a ciertas aplicaciones,
tienes las siguientes opciones:

1. Mantén activada la opción «Desmontar módulos de forma predeterminada» y
   desactiva individualmente la opción «Desmontar módulos» en el Perfil de
   aplicación para las aplicaciones que requieran cargar módulos (funciona como
   una «lista blanca»).
2. Desactiva la opción «Desmontar módulos de forma predeterminada» y activa
   individualmente la opción «Desmontar módulos» en el Perfil de aplicación para
   las aplicaciones que requieran cargar módulos (funciona como una «lista
   negra»).
