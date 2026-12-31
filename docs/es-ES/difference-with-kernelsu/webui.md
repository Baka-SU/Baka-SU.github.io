---
sidebar: { group: "Diferencia con KernelSU", order: 9 }
description: Adapta la WebUI de un módulo de KernelSU a Wear OS con la detección de reloj de BakaSU y las API de ajustes de pantalla y entrada giratoria.
---

# WebUI

BakaSU amplía la [WebUI de módulos de KernelSU](/kernelsu/module-webui/) con
cuatro auxiliares de JavaScript para Wear OS. Puedes usar el mismo
`webroot/index.html` en un teléfono y un reloj. Elige el diseño según **dónde se
muestra la WebUI**, no según dónde esté instalado el módulo.

## Detectar un reloj local {#detect-watch}

`isRunningInWearOS()` devuelve `true` solo cuando la WebUI se ejecuta
directamente en un reloj Wear OS. Devuelve `false` en un teléfono, incluso
cuando este muestra de forma remota un módulo de reloj. También devuelve `false`
si el manager no dispone de esta API.

Los auxiliares de esta página provienen de la [biblioteca JavaScript de
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). La [biblioteca
`kernelsu` upstream](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
no los exporta. Si usas la biblioteca upstream, puedes comprobar directamente el
puente de JavaScript del manager:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Adaptarse a la pantalla {#environment}

`getWearOSEnvironmentInfo()` devuelve `null` fuera de una WebUI local de reloj o
si la API no está disponible. En caso contrario, devuelve un objeto con estos
campos:

| Campo       | Significado                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------- |
| `version`   | Versión del formato de datos del entorno, actualmente `1`.                                    |
| `scale`     | Factor de escala actual de la página. `1` significa tamaño nativo.                            |
| `round`     | `true` para una pantalla redonda. Mantén los controles importantes alejados de las esquinas.  |
| `hourCycle` | Formato de hora del reloj: `h12` para un reloj de 12 horas o `h23` para un reloj de 24 horas. |

Lee los valores iniciales cuando se abre la página. Cuando cambia un valor, el
manager despacha `wear-environment-change` en `window` con el objeto actualizado
en `event.detail`.

El ejemplo siguiente usa el puente directamente. A diferencia del auxiliar,
`wearWebUi.getWearOSEnvironmentInfo()` devuelve una cadena JSON. Analízala una
vez; el evento ya contiene un objeto.

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## Controlar el escalado de la página {#scaling}

BakaSU activa el escalado de página de forma predeterminada en los relojes. Si
tu diseño ya cabe en el reloj a tamaño nativo, llama a
`setScaleForWebViewEnable(false)`. Esto establece la escala en `1` y oculta el
control de tamaño de página sin cambiar el zoom del texto. Pasa `true` u omite
el argumento **cuando uses el auxiliar** para restaurar el escalado.

```javascript
// El puente nativo requiere un booleano explícito.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Restablecer la entrada giratoria {#rotary}

Después de cerrar un panel desplazable, llama a `resetRotaryTarget()` para
dirigir el siguiente desplazamiento de la corona o del bisel al centro del área
de visualización. Esto restablece el objetivo de entrada, no la posición de
desplazamiento de la página.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Ambos auxiliares de control no hacen nada en teléfonos, en vistas remotas de
compañero ni cuando el manager carece de la API correspondiente.
