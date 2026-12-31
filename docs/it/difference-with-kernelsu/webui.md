---
sidebar: { group: "Differenze con KernelSU", order: 9 }
description: Adatta la WebUI di un modulo KernelSU a Wear OS con le API di BakaSU per il rilevamento dell'orologio, le impostazioni del display e l'input rotativo.
---

# WebUI

BakaSU estende la [WebUI dei moduli di KernelSU](/kernelsu/module-webui/) con
quattro helper JavaScript per Wear OS. Puoi usare la stessa `webroot/index.html`
su un telefono e su un orologio. Scegli il layout in base a **dove viene
visualizzata la WebUI**, non a dove è installato il modulo.

## Rilevare un orologio locale {#detect-watch}

`isRunningInWearOS()` restituisce `true` solo quando la WebUI viene eseguita
direttamente su un orologio Wear OS. Restituisce `false` su un telefono, anche
quando il telefono visualizza da remoto un modulo per orologio. Restituisce
inoltre `false` se il manager non dispone di questa API.

Gli helper di questa pagina provengono dalla [libreria JavaScript di
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). La [libreria
upstream `kernelsu`](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
non li esporta. Se usi la libreria upstream, puoi controllare direttamente il
bridge JavaScript del manager:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Adattarsi al display {#environment}

`getWearOSEnvironmentInfo()` restituisce `null` al di fuori di una WebUI locale
per orologio o se l'API non è disponibile. In caso contrario restituisce un
oggetto con questi campi:

| Campo       | Significato                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `version`   | Versione del formato dei dati dell'ambiente, attualmente `1`.                                     |
| `scale`     | Fattore di scala corrente della pagina. `1` indica la dimensione nativa.                          |
| `round`     | `true` per uno schermo rotondo. Tieni i controlli importanti lontani dagli angoli.                |
| `hourCycle` | Il formato dell'ora dell'orologio: `h12` per il formato a 12 ore o `h23` per il formato a 24 ore. |

Leggi i valori iniziali all'apertura della pagina. Quando un valore cambia, il
manager invia `wear-environment-change` su `window` con l'oggetto aggiornato in
`event.detail`.

L'esempio seguente usa direttamente il bridge. A differenza dell'helper,
`wearWebUi.getWearOSEnvironmentInfo()` restituisce una stringa JSON. Analizzala
una sola volta; l'evento contiene già un oggetto.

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

## Controllare il ridimensionamento della pagina {#scaling}

BakaSU abilita per impostazione predefinita il ridimensionamento della pagina
sugli orologi. Se il tuo layout si adatta già all'orologio alle dimensioni
native, chiama `setScaleForWebViewEnable(false)`. Questo imposta la scala a `1`
e nasconde il controllo della dimensione della pagina senza modificare lo zoom
del testo. Passa `true` o ometti l'argomento **quando usi l'helper** per
ripristinare il ridimensionamento.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Reimpostare l'input rotativo {#rotary}

Dopo aver chiuso un pannello scorrevole, chiama `resetRotaryTarget()` per
indirizzare la successiva rotazione della corona o della lunetta al centro
dell'area di visualizzazione. Questo reimposta il target di input, non la
posizione di scorrimento della pagina.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Entrambi gli helper di controllo non fanno nulla sui telefoni, nelle viste
remote dei dispositivi associati o quando il manager non dispone dell'API
corrispondente.
