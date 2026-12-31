---
sidebar: { group: "Unterschiede zu KernelSU", order: 9 }
description: Passe die Modul-WebUI eines KernelSU-Moduls mit den Wear OS-Funktionen von BakaSU für Uhr-Erkennung, Anzeigeeinstellungen und Dreheingabe-APIs an.
---

# WebUI

BakaSU erweitert die [Modul-WebUI von KernelSU](/kernelsu/module-webui/) um vier
JavaScript-Hilfsfunktionen für Wear OS. Du kannst dieselbe `webroot/index.html`
auf einem Smartphone und einer Uhr verwenden. Wähle das Layout danach, **wo die
WebUI angezeigt wird**, nicht danach, wo das Modul installiert ist.

## Lokale Uhr erkennen {#detect-watch}

`isRunningInWearOS()` gibt nur dann `true` zurück, wenn die WebUI direkt auf
einer Wear OS-Uhr läuft. Auf einem Smartphone gibt die Funktion `false` zurück,
auch wenn das Smartphone ein Uhr-Modul aus der Ferne anzeigt. Sie gibt ebenfalls
`false` zurück, wenn dem Manager diese API fehlt.

Die Hilfsfunktionen auf dieser Seite stammen aus der [JavaScript-Bibliothek von
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). Die
[Upstream-Bibliothek
`kernelsu`](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
exportiert sie nicht. Wenn du die Upstream-Bibliothek verwendest, kannst du die
JavaScript-Bridge des Managers direkt prüfen:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## An die Anzeige anpassen {#environment}

`getWearOSEnvironmentInfo()` gibt `null` zurück, wenn keine lokale Uhr-WebUI
vorliegt oder die API nicht verfügbar ist. Andernfalls liefert die Funktion ein
Objekt mit diesen Feldern:

| Feld        | Bedeutung                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `version`   | Version des Umgebungsdatenformats, derzeit `1`.                                                   |
| `scale`     | Aktueller Seitenskalierungsfaktor. `1` bedeutet native Größe.                                     |
| `round`     | `true` für einen runden Bildschirm. Halte wichtige Bedienelemente von den Ecken fern.             |
| `hourCycle` | Das Zeitformat der Uhr: `h12` für eine 12-Stunden-Anzeige oder `h23` für eine 24-Stunden-Anzeige. |

Lies die Anfangswerte beim Öffnen der Seite aus. Wenn sich ein Wert ändert, löst
der Manager `wear-environment-change` auf `window` aus, wobei das aktualisierte
Objekt in `event.detail` steht.

Das folgende Beispiel verwendet die Bridge direkt. Anders als die Hilfsfunktion
gibt `wearWebUi.getWearOSEnvironmentInfo()` eine JSON-Zeichenkette zurück.
Verarbeite sie einmal; das Ereignis enthält bereits ein Objekt.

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

## Seitenskalierung steuern {#scaling}

BakaSU aktiviert die Seitenskalierung auf Uhren standardmäßig. Wenn dein Layout
bereits in nativer Größe auf die Uhr passt, rufe
`setScaleForWebViewEnable(false)` auf. Dadurch wird der Maßstab auf `1` gesetzt
und das Bedienelement für die Seitengröße ausgeblendet, ohne den Textzoom zu
ändern. Übergib `true` oder lass das Argument weg, **wenn du die Hilfsfunktion
verwendest**, um die Skalierung wiederherzustellen.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Dreheingabe zurücksetzen {#rotary}

Wenn du ein scrollbares Bedienfeld geschlossen hast, rufe `resetRotaryTarget()`
auf, um das nächste Scrollen mit Krone oder Lünette auf die Mitte des Viewports
zu lenken. Dadurch wird das Eingabeziel zurückgesetzt, nicht die Scrollposition
der Seite.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Beide Steuerungs-Hilfsfunktionen bewirken auf Smartphones, in
Remote-Begleitansichten oder wenn dem Manager die entsprechende API fehlt
nichts.
