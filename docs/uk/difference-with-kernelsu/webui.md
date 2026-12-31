---
sidebar: { group: "Відмінності від KernelSU", order: 9 }
description: Адаптація Module WebUI KernelSU до Wear OS за допомогою API BakaSU для визначення годинника, налаштувань дисплея та обертального вводу.
---

# WebUI

BakaSU розширює [Module WebUI KernelSU](/kernelsu/module-webui/) чотирма
допоміжними функціями JavaScript для Wear OS. Один і той самий
`webroot/index.html` можна використовувати на телефоні й годиннику. Вибирайте
компонування залежно від того, **де відображається WebUI**, а не де встановлено
модуль.

## Визначення локального годинника {#detect-watch}

`isRunningInWearOS()` повертає `true`, лише коли WebUI працює безпосередньо на
годиннику Wear OS. На телефоні він повертає `false`, зокрема коли телефон
віддалено відображає модуль для годинника. Він також повертає `false`, якщо
менеджер не має цього API.

Допоміжні функції на цій сторінці походять із [бібліотеки JavaScript
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). [Бібліотека
`kernelsu` в
upstream](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts) їх не
експортує. Якщо ви використовуєте бібліотеку upstream, можете перевірити міст
JavaScript менеджера напряму:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Адаптація до дисплея {#environment}

`getWearOSEnvironmentInfo()` повертає `null` поза локальним WebUI годинника або
якщо API недоступний. Інакше він повертає об'єкт із такими полями:

| Поле        | Значення                                                                          |
| ----------- | --------------------------------------------------------------------------------- |
| `version`   | Версія формату даних середовища, наразі `1`.                                      |
| `scale`     | Поточний коефіцієнт масштабування сторінки. `1` означає нативний розмір.          |
| `round`     | `true` для круглого екрана. Тримайте важливі елементи керування подалі від кутів. |
| `hourCycle` | Формат часу годинника: `h12` для 12-годинного формату або `h23` для 24-годинного. |

Зчитайте початкові значення під час відкриття сторінки. Коли значення
змінюється, менеджер надсилає `wear-environment-change` до `window` з оновленим
об'єктом у `event.detail`.

У наведеному нижче прикладі міст використовується напряму. На відміну від
допоміжної функції, `wearWebUi.getWearOSEnvironmentInfo()` повертає рядок JSON.
Розберіть його один раз; подія вже містить об'єкт.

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

## Керування масштабуванням сторінки {#scaling}

BakaSU за замовчуванням вмикає масштабування сторінки на годинниках. Якщо ваше
компонування вже вміщується на годиннику в нативному розмірі, викличте
`setScaleForWebViewEnable(false)`. Це встановлює масштаб `1` і приховує елемент
керування розміром сторінки, не змінюючи масштаб тексту. Передайте `true` або
опустіть аргумент, **використовуючи допоміжну функцію**, щоб відновити
масштабування.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Скидання цілі обертального вводу {#rotary}

Після закриття прокручуваної панелі викличте `resetRotaryTarget()`, щоб наступне
прокручування коронкою або рамкою було спрямоване в центр області перегляду. Це
скидає ціль вводу, а не позицію прокручування сторінки.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Обидві допоміжні функції керування нічого не роблять на телефонах, у віддалених
поданнях супутнього пристрою або коли менеджер не має відповідного API.
