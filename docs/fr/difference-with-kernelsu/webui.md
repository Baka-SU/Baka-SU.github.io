---
sidebar: { group: "Différences avec KernelSU", order: 9 }
description: Adapter l'interface utilisateur (WebUI) d'un module KernelSU à Wear OS avec les API de détection de montres, de paramètres d'affichage et de saisie rotative de BakaSU.
---

# WebUI

BakaSU étend les [WebUI des modules KernelSU](/kernelsu/module-webui/) avec
quatre fonctions utilitaires JavaScript pour Wear OS. Il offre ainsi la
possibilité d'utiliser le même fichier `webroot/index.html` sur un téléphone et
sur une montre. Il est alors possible de choisir la mise en page selon
**l'appareil sur lequel la WebUI est affichée**, et non celui sur lequel le
module est installé.

## Détection d'une montre locale {#detect-watch}

La fonction `isRunningInWearOS()` ne renvoie `true` que lorsque l'interface
utilisateur (WebUI) s'exécute directement sur une montre Wear OS. Elle renvoie
`false` sur un téléphone ou une tablette, notamment lorsque l'appareil affiche
un module pour montre à distance. Elle renvoie également `false` lorsque le
gestionnaire n'inclut pas cette API.

Les fonctions utilitaires de cette page proviennent de la [bibliothèque
JavaScript de BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js).
La [bibliothèque `kernelsu`
officielle](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts) ne les
exporte pas. Lors de l'utilisation de la bibliothèque officielle, le pont
JavaScript du gestionnaire peut directement être adressé :

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Adaptation de l'affichage {#environment}

La fonction `getWearOSEnvironmentInfo()` renvoie `null` lorsqu'elle est appelée
hors de l'interface utilisateur (WebUI) d'une montre locale ou si l'API n'est
pas disponible. Sinon elle renvoie un objet comportant les champs suivants :

| Champ       | Signification                                                                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| `version`   | Version du format de données de l'environnement, à l'heure actuelle `1`.                                       |
| `scale`     | Facteur d'échelle actuel de la page. `1` correspond à la taille native.                                        |
| `round`     | `true` pour un écran circulaire. Éviter de placer les contrôles interactifs importants dans les coins.         |
| `hourCycle` | Le format horaire de la montre : `h12` pour une horloge sur 12 heures ou `h24` pour une horloge sur 24 heures. |

Lire les valeurs initiales à l'ouverture de la page. Dès qu'une valeur change,
le gestionnaire déclenche l'événement `wear-environment-change` sur `window`
avec l'objet actualisé dans `event.detail`.

L'exemple ci-dessous utilise directement le pont (bridge). Contrairement à la
fonction utilitaire (helper), `wearWebUi.getWearOSEnvironmentInfo()` renvoie une
chaîne JSON. Ne la parser qu'une seule fois : l'événement contient déjà un
objet.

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

## Contrôle de l'échelle des pages {#scaling}

BakaSU active par défaut la mise à l'échelle des pages sur les montres. Si la
mise en page s'affiche déjà correctement sur la montre en taille native, appeler
`setScaleForWebViewEnable(false)`. L'échelle sera alors définie sur `1` et le
contrôle de réglage de taille sera masqué sans modification du niveau
d'agrandissement du texte. Passer le paramètre à `true` ou omettre l'argument
pour rétablir la mise à l'échelle **quand le helper est utilisé**.

```javascript
// Le pont (bridge) natif requiert un booléen explicite.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Réinitialisation de l'entrée de la couronne rotative {#rotary}

Après la fermeture d'un panneau défilant, appeler `resetRotaryTarget()` afin
d'orienter le prochain défilement à la couronne ou à la lunette vers le centre
de la zone d'affichage. Cette action réinitialisera la cible de l'entrée
rotative, sans modifier la position de défilement de la page.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Ces deux fonctions utilitaires (helpers) de contrôle sont sans effet sur
téléphone ou tablette, dans les vues compagnons distantes ou si le gestionnaire
ne prend pas en charge l'API correspondante.
