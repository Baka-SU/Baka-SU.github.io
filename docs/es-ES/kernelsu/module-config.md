---
sidebar: { parent: /kernelsu/module }
description: Configuración integrada de clave-valor para módulos de KernelSU, con valores persistentes y temporales gestionados mediante el comando ksud module config.
---

# Configuración de módulos

KernelSU ofrece un sistema de configuración integrado que permite a los módulos
almacenar ajustes persistentes o temporales de clave-valor. Las configuraciones
se almacenan en formato binario en `/data/adb/ksu/module_configs/<module_id>/`
con las siguientes características:

## Tipos de configuración

- **Configuración persistente** (`persist.config`): sobrevive a los reinicios y
  se conserva hasta que se elimina explícitamente o se desinstala el módulo
- **Configuración temporal** (`tmp.config`): se borra automáticamente durante la
  etapa post-fs-data en cada arranque

Al leer las configuraciones, los valores temporales tienen prioridad sobre los
persistentes para la misma clave.

## Usar la configuración en los scripts de módulo

Todos los scripts de módulo (`post-fs-data.sh`, `service.sh`,
`boot-completed.sh`, etc.) se ejecutan con la variable de entorno `KSU_MODULE`
establecida en el ID del módulo. Puedes usar los comandos `ksud module config`
para gestionar la configuración de tu módulo:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## Límites de validación

El sistema de configuración aplica los siguientes límites:

- **Longitud máxima de clave**: 256 bytes
- **Longitud máxima de valor**: 1 MB (1048576 bytes)
- **Máximo de entradas de configuración**: 32 por módulo
- **Formato de clave**: debe coincidir con `^[a-zA-Z][a-zA-Z0-9._-]+$` (igual
  que el ID del módulo)
  - Debe empezar con una letra (a-zA-Z)
  - Puede contener letras, números, puntos (`.`), guiones bajos (`_`) o guiones
    (`-`)
  - Longitud mínima: 2 caracteres
- **Formato del valor**: sin restricciones; puede contener cualquier carácter
  UTF-8, incluidas nuevas líneas, caracteres de control, etc.
  - Se almacena en formato binario con prefijo de longitud, lo que garantiza el
    manejo seguro de todos los datos

## Ciclo de vida

- **Al arrancar**: todas las configuraciones temporales se borran durante la
  etapa post-fs-data
- **Al desinstalar el módulo**: todas las configuraciones (tanto persistentes
  como temporales) se eliminan automáticamente
- Las configuraciones se almacenan en formato binario con el número mágico
  `0x4b53554d` («KSUM») y validación de versión

## Casos de uso

El sistema de configuración es ideal para:

- **Preferencias de usuario**: almacenar ajustes del módulo que los usuarios
  configuran mediante la WebUI o scripts de acción
- **Indicadores de funciones**: habilitar o deshabilitar funciones del módulo
  sin reinstalarlo
- **Estado de ejecución**: rastrear estado temporal que debe restablecerse al
  reiniciar (usa la configuración temporal)
- **Ajustes de instalación**: recordar las opciones elegidas durante la
  instalación del módulo
- **Datos complejos**: almacenar JSON, texto multilínea, datos codificados en
  Base64 o cualquier contenido estructurado (hasta 1 MB)

<!-- tip title -->

MEJORES PRÁCTICAS

- Usa configuraciones persistentes para las preferencias de usuario que deban
  sobrevivir a los reinicios
- Usa configuraciones temporales para el estado de ejecución o los indicadores
  de funciones que deban restablecerse al arrancar
- Valida los valores de configuración en tus scripts antes de usarlos
- Usa el comando `ksud module config list` para depurar problemas de
  configuración

<!-- /tip -->

## Funciones avanzadas

El sistema de configuración de módulos ofrece claves de configuración especiales
para casos de uso avanzados:

### Sobrescribir la descripción del módulo {#overriding-module-description}

Puedes sobrescribir dinámicamente el campo `description` de `module.prop`
estableciendo la clave de configuración `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Cuando se obtiene la lista de módulos, si existe la configuración
`override.description`, sustituirá la descripción original de `module.prop`.
Esto es útil para:
- Mostrar información de estado dinámica en la descripción del módulo
- Mostrar a los usuarios los detalles de la configuración en tiempo de ejecución
- Actualizar la descripción según el estado del módulo sin reinstalar

### Declarar funciones gestionadas

Los módulos pueden declarar qué funciones de KernelSU gestionan mediante el
patrón de configuración `manage.<feature>`. Las funciones compatibles
corresponden a la enumeración interna `FeatureId` de KernelSU:

**Funciones compatibles:**
- `su_compat` - Modo de compatibilidad con SU
- `kernel_umount` - Desmontaje automático del kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Cómo funciona:**
- La presencia de una clave `manage.<feature>` indica que el módulo gestiona esa
  función
- El valor indica el estado deseado: `true`/`1` para habilitada, `false`/`0` (o
  cualquier otro valor) para deshabilitada
- Para dejar de gestionar una función, elimina la clave de configuración por
  completo

Las funciones gestionadas se exponen a través de la API de lista de módulos como
un campo `managedFeatures` (cadena separada por comas). Esto permite:
- Que el manager de KernelSU detecte qué módulos gestionan qué funciones de
  KernelSU
- Prevenir conflictos cuando varios módulos intentan gestionar la misma función
- Una mejor coordinación entre los módulos y la funcionalidad principal de
  KernelSU

<!-- warning title -->

SOLO FUNCIONES COMPATIBLES

Usa únicamente los nombres de función predefinidos que se indican arriba
(`su_compat`, `kernel_umount`). Corresponden a funciones internas reales de
KernelSU. Usar otros nombres de función no provocará errores, pero no tiene
ningún propósito funcional.

<!-- /warning -->
