---
sidebar: { parent: /kernelsu/module }
description: Los scripts de un solo uso son archivos ZIP con formato de módulo que el manager de KernelSU ejecuta una vez en una shell root en lugar de instalarlos. Cubre la estructura del paquete, params.json y la publicación.
---

# Scripts de un solo uso

Un script de un solo uso es un ZIP que el manager de KernelSU **ejecuta una
vez** en lugar de instalar. Se empaqueta como un módulo, pero nada permanece en
el dispositivo: el manager extrae el ZIP en un directorio privado, solicita los
parámetros que declara, muestra el código fuente de `action.sh` y lo ejecuta en
una shell root. Úsalo para tareas como desbloquear un ajuste oculto o exportar
un registro; cualquier cosa que deba ejecutarse al arrancar o modificar las
particiones del sistema debe ser un [módulo](/kernelsu/module).

## Estructura del paquete

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` usa los mismos campos que un
[módulo](/kernelsu/module#module-prop) y añade `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` se lee como `metamodule`: el valor, ignorando el espacio en blanco que
lo rodea, es `1` o `true` (sin distinguir mayúsculas). Cualquier otro valor, o
si no hay línea `oneshot`, significa un módulo normal.

No incluyas archivos exclusivos de módulos como `post-fs-data.sh`, `service.sh`,
`system.prop`, `sepolicy.rule` ni un directorio `system/`: nunca se usan en una
ejecución de un solo uso. Un script de un solo uso no puede ser un metamódulo.

## Ejecutar un script

Hay dos formas de ejecutar un script de un solo uso:

- **Desde la tienda de módulos**: las entradas del registro [KernelSU
  Modules](https://modules.kernelsu.org) con `kind: script` muestran una
  insignia «Script» y un botón **Ejecutar** en lugar de **Instalar**. La
  descarga se comprueba frente al tamaño y el SHA-256 del registro, y
  `module.prop` debe llevar el `id` registrado.
- **Desde un ZIP local**: si eliges un solo ZIP desde el almacenamiento (o abres
  uno desde otra aplicación) y su `module.prop` tiene `oneshot=true`, se abre la
  página de ejecución en lugar del instalador. La página también ofrece
  **Instalar como módulo de todos modos**.

Antes de ejecutar, el manager comprueba que `module.prop` declare `oneshot` con
un `id` válido y que `action.sh` exista en la raíz del ZIP; después extrae el
ZIP. Se rechazan las rutas absolutas, `..`, los enlaces simbólicos y los
archivos especiales, y el contenido extraído se limita a 64 MiB y 4096 entradas.

La página de ejecución muestra el formulario de parámetros, el código fuente de
`action.sh` y la última ejecución en este dispositivo. Tras una confirmación, el
manager ejecuta el script en una nueva shell root en el espacio de nombres de
montaje global, igual que el botón Acción de un módulo:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

La salida se muestra como la salida de Acción y se puede guardar. El directorio
extraído se elimina después. El manager solo recuerda la última ejecución
(versión y código de salida); no hay estado instalado ni comprobación de
actualizaciones.

### Variables de entorno

| Variable                                         | Valor                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                       |
| `KSU`                                            | `true`                                                                                    |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Versiones de KernelSU, igual que para los módulos                                         |
| `KSU_LATE_LOAD`                                  | `1` solo en [modo de carga tardía](/kernelsu/module#late-load-mode)                       |
| `KSU_MODULE`                                     | el ID del script                                                                          |
| `KSU_ONESHOT`                                    | `1`, para distinguir una ejecución de un solo uso del botón Acción de un módulo instalado |
| `MODPATH`                                        | el directorio de extracción; lee tus archivos de datos desde aquí                         |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                                 |
| `KSU_PARAM_<KEY>`                                | uno por parámetro; consulta [`params.json`](#params-json)                                 |

La entrada estándar es `/dev/null`, por lo que el script no puede leer entrada
interactiva; declara parámetros en su lugar.

### Códigos de salida

| Código de salida     | Significado                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `0`                  | Correcto.                                                                    |
| `2`                  | No aplicable a este dispositivo; se muestra como un aviso, no como un fallo. |
| cualquier otro valor | Fallo.                                                                       |

## `params.json` {#params-json}

`params.json` es opcional. Está en la raíz del ZIP, es JSON UTF-8 y ocupa como
máximo 64 KiB. El manager crea un formulario a partir de él y pasa cada valor a
`action.sh` como `KSU_PARAM_<KEY>`.

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| Campo           | Regla                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | Debe ser `1`.                                                                                              |
| `params`        | Hasta 16 parámetros.                                                                                       |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, único. El valor llega al script como `KSU_PARAM_<key>`.                          |
| `type`          | `bool`, `enum`, `string` o `int`.                                                                          |
| `label`         | Obligatorio, de 1 a 200 caracteres. Las etiquetas se muestran tal como están escritas (en un solo idioma). |
| `description`   | Opcional, mismas reglas que `label`.                                                                       |

Por tipo:

| Tipo     | Campos                                                                                                                                                                                                                          | Se pasa como          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `bool`   | `default`: `true` / `false` (predeterminado `false`).                                                                                                                                                                           | `true` / `false`      |
| `enum`   | `options`: de 1 a 32 entradas `{value, label?}`; `value` coincide con `^[A-Za-z0-9._-]{1,64}$` y es único. `default` debe ser uno de los valores (predeterminado: la primera opción).                                           | el valor de la opción |
| `string` | `default` (predeterminado `""`), `maxLength` de 1 a 1024 (predeterminado 256), `required` (predeterminado `false`; se permite un valor vacío salvo que sea obligatorio). Los valores no pueden contener NUL ni saltos de línea. | tal como se introdujo |
| `int`    | `min` / `max` opcionales y `default` (predeterminado `min`, o `0` sin `min`); enteros con signo de 32 bits.                                                                                                                     | decimal               |

El `default` de cada parámetro debe satisfacer sus propias restricciones. Si
`params.json` no es válido, el manager se niega a ejecutar el script.

<!-- warning -->

No hay comprobación de formato para los valores `string`. Cada valor se pasa
entre comillas simples, por lo que la shell que inicia `action.sh` nunca lo
expande; aun así, `action.sh` debe validarlo y entrecomillarlo al usarlo.

<!-- /warning -->

## Ejemplo

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## Compatibilidad con managers anteriores

Los managers sin compatibilidad con scripts de un solo uso instalan el ZIP como
un módulo normal cuyo botón Acción ejecuta `action.sh`. Mantén `action.sh`
funcionando también en ese caso: allí no se establecen `KSU_ONESHOT`, `MODPATH`
ni `KSU_PARAM_*`, y el directorio de trabajo es el directorio del módulo.
Recurre a los valores predeterminados, como en el ejemplo anterior:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Publicación

Para publicar un script de un solo uso en [KernelSU
Modules](https://modules.kernelsu.org), establece `kind: script` en
`module.yaml`. Consulta las reglas del registro en [Entradas de
scripts](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script).
