---
sidebar: { group: "Verschil met KernelSU", order: 9 }
description: Pas een KernelSU-module-WebUI aan voor Wear OS met BakaSU's horlogedetectie, weergave-instellingen en API's voor roterende invoer.
---

# WebUI

BakaSU breidt [KernelSU's module-WebUI](/kernelsu/module-webui/) uit met vier
JavaScript-hulpfuncties voor Wear OS. Je kunt dezelfde `webroot/index.html` op
een telefoon en een horloge gebruiken. Kies de indeling op basis van **waar de
WebUI wordt weergegeven**, niet waar de module is geïnstalleerd.

## Een lokaal horloge detecteren {#detect-watch}

`isRunningInWearOS()` retourneert alleen `true` wanneer de WebUI rechtstreeks op
een Wear OS-horloge draait. Op een telefoon retourneert de functie `false`, ook
wanneer de telefoon een horlogemodule op afstand weergeeft. De functie
retourneert eveneens `false` als de manager deze API niet heeft.

De hulpfuncties op deze pagina komen uit [BakaSU's
JavaScript-bibliotheek](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js).
De [upstream
`kernelsu`-bibliotheek](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
exporteert ze niet. Als je de upstream-bibliotheek gebruikt, kun je rechtstreeks
de JavaScript-bridge van de manager controleren:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Aanpassen aan het scherm {#environment}

`getWearOSEnvironmentInfo()` retourneert `null` buiten een lokale horloge-WebUI
of als de API niet beschikbaar is. Anders retourneert de functie een object met
de volgende velden:

| Veld        | Betekenis                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------- |
| `version`   | Versie van het gegevensformaat van de omgeving, momenteel `1`.                              |
| `scale`     | Huidige paginaschaalfactor. `1` betekent de oorspronkelijke grootte.                        |
| `round`     | `true` voor een rond scherm. Houd belangrijke bedieningselementen uit de hoeken.            |
| `hourCycle` | Het tijdsformaat van het horloge: `h12` voor een 12-uursklok of `h23` voor een 24-uursklok. |

Lees de beginwaarden wanneer de pagina wordt geopend. Wanneer een waarde
verandert, verzendt de manager `wear-environment-change` op `window` met het
bijgewerkte object in `event.detail`.

Het onderstaande voorbeeld gebruikt de bridge rechtstreeks. Anders dan de
hulpfunctie retourneert `wearWebUi.getWearOSEnvironmentInfo()` een
JSON-tekenreeks. Parseer die één keer; de gebeurtenis bevat al een object.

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

## Paginaschaling regelen {#scaling}

BakaSU schakelt paginaschaling standaard in op horloges. Als je indeling al op
de oorspronkelijke grootte op het horloge past, roep dan
`setScaleForWebViewEnable(false)` aan. Dit stelt de schaal in op `1` en verbergt
de paginagrootteregeling zonder de tekstzoom te wijzigen. Geef `true` door of
laat het argument weg **wanneer je de hulpfunctie gebruikt** om de schaling te
herstellen.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Roterende invoer resetten {#rotary}

Roep na het sluiten van een scrollbaar paneel `resetRotaryTarget()` aan om het
volgende scrollen met de kroon of rand naar het midden van de viewport te
sturen. Dit reset het invoerdoel, niet de scrollpositie van de pagina.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Beide bedieningshulpfuncties doen niets op telefoons, in weergaven van externe
compagnons of wanneer de manager de bijbehorende API niet heeft.
