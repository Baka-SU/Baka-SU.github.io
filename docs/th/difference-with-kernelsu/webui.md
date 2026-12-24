---
sidebar: { group: "Difference with KernelSU", order: 9 }
description: Adapt a KernelSU module WebUI to Wear OS with BakaSU's watch detection, display settings, and rotary input APIs.
---

# WebUI

BakaSU extends [KernelSU's module WebUI](/kernelsu/module-webui/) with four
JavaScript helpers for Wear OS. You can use the same `webroot/index.html` on a
phone and a watch. Choose the layout based on **where the WebUI is displayed**,
not where the module is installed.

## Detect a local watch {#detect-watch}

`isRunningInWearOS()` returns `true` only when the WebUI runs directly on a Wear
OS watch. It returns `false` on a phone, including when the phone displays a
watch module remotely. It also returns `false` if the manager lacks this API.

The helpers on this page come from [BakaSU's JavaScript
library](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). The [upstream
`kernelsu` library](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
does not export them. If you use the upstream library, you can check the
manager's JavaScript bridge directly:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Adapt to the display {#environment}

`getWearOSEnvironmentInfo()` returns `null` outside a local watch WebUI or if
the API is unavailable. Otherwise it returns an object with these fields:

| Field       | Meaning                                                                          |
| ----------- | -------------------------------------------------------------------------------- |
| `version`   | Version of the environment data format, currently `1`.                           |
| `scale`     | Current page scale factor. `1` means native size.                                |
| `round`     | `true` for a round screen. Keep important controls away from the corners.        |
| `hourCycle` | The watch's time format: `h12` for a 12-hour clock or `h23` for a 24-hour clock. |

Read the initial values when the page opens. When a value changes, the manager
dispatches `wear-environment-change` on `window` with the updated object in
`event.detail`.

The example below uses the bridge directly. Unlike the helper,
`wearWebUi.getWearOSEnvironmentInfo()` returns a JSON string. Parse it once; the
event already contains an object.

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

## Control page scaling {#scaling}

BakaSU enables page scaling by default on watches. If your layout already fits
the watch at native size, call `setScaleForWebViewEnable(false)`. This sets the
scale to `1` and hides the page size control without changing text zoom. Pass
`true` or omit the argument **when using the helper** to restore scaling.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Reset rotary input {#rotary}

After closing a scrollable panel, call `resetRotaryTarget()` to direct the next
crown or bezel scroll to the center of the viewport. This resets the input
target, not the page's scroll position.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Both control helpers do nothing on phones, in remote companion views, or when
the manager lacks the corresponding API.
