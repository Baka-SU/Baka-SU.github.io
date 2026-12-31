---
sidebar: { group: "Отличия от KernelSU", order: 9 }
description: Адаптация веб-интерфейса модуля KernelSU для Wear OS с помощью API BakaSU для определения часов, настроек дисплея и поворотного ввода.
---

# WebUI

BakaSU расширяет [веб-интерфейс модулей KernelSU](/kernelsu/module-webui/)
четырьмя JavaScript-помощниками для Wear OS. Вы можете использовать один и тот
же `webroot/index.html` на телефоне и часах. Выбирайте раскладку в зависимости
от **того, где отображается веб-интерфейс**, а не от того, где установлен
модуль.

## Определение локальных часов {#detect-watch}

`isRunningInWearOS()` возвращает `true` только когда веб-интерфейс запущен
непосредственно на часах Wear OS. На телефоне он возвращает `false`, в том числе
когда телефон удалённо отображает интерфейс модуля часов. Он также возвращает
`false`, если в менеджере нет этого API.

Помощники на этой странице входят в [JavaScript-библиотеку
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). [Вышестоящая
библиотека
`kernelsu`](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts) их не
экспортирует. Если вы используете вышестоящую библиотеку, можно напрямую
проверить JavaScript-мост менеджера:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Адаптация к дисплею {#environment}

`getWearOSEnvironmentInfo()` возвращает `null` вне локального веб-интерфейса
часов или если API недоступен. В остальных случаях он возвращает объект со
следующими полями:

| Поле        | Значение                                                                          |
| ----------- | --------------------------------------------------------------------------------- |
| `version`   | Версия формата данных окружения, сейчас `1`.                                      |
| `scale`     | Текущий коэффициент масштабирования страницы. `1` означает исходный размер.       |
| `round`     | `true` для круглого экрана. Не размещайте важные элементы управления по углам.    |
| `hourCycle` | Формат времени на часах: `h12` для 12-часового формата или `h23` для 24-часового. |

Считывайте начальные значения при открытии страницы. Когда значение меняется,
менеджер отправляет `wear-environment-change` в `window` с обновлённым объектом
в `event.detail`.

В приведённом ниже примере мост используется напрямую. В отличие от помощника,
`wearWebUi.getWearOSEnvironmentInfo()` возвращает строку JSON. Разберите её один
раз; событие уже содержит объект.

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

## Управление масштабированием страницы {#scaling}

BakaSU по умолчанию включает масштабирование страницы на часах. Если ваша
раскладка уже помещается на часах в исходном размере, вызовите
`setScaleForWebViewEnable(false)`. Это устанавливает масштаб `1` и скрывает
элемент управления размером страницы, не меняя масштаб текста. Передайте `true`
или опустите аргумент **при использовании помощника**, чтобы снова включить
масштабирование.

```javascript
// Нативный мост требует явного логического значения.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Сброс поворотного ввода {#rotary}

После закрытия прокручиваемой панели вызовите `resetRotaryTarget()`, чтобы
направить следующую прокрутку заводной головкой или безелем в центр области
просмотра. Это сбрасывает цель ввода, а не позицию прокрутки страницы.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Оба помощника управления ничего не делают на телефонах, в удалённых
представлениях компаньона или когда в менеджере нет соответствующего API.
