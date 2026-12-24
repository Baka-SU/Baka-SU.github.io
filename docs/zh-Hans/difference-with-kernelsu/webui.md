---
sidebar: { group: "Difference with KernelSU", order: 9 }
description: 使用 BakaSU 的手表检测、显示环境和旋钮输入接口，为 KernelSU 模块 WebUI 适配 Wear OS。
---

# WebUI

BakaSU 在 [KernelSU 模块 WebUI](/kernelsu/module-webui/) 的基础上，为 Wear OS 增加了四个
JavaScript 函数。手机和手表可以共用同一个 `webroot/index.html`。选择布局时，应判断 **WebUI
显示在哪台设备上**，而不是模块安装在哪台设备上。

## 判断是否在手表本地运行 {#detect-watch}

只有 WebUI 在 Wear OS 手表本地运行时，`isRunningInWearOS()` 才返回 `true`。在手机上打开 WebUI
时，即使是远程查看手表上的模块，也会返回 `false`。管理器不支持该接口时同样返回 `false`。

本页介绍的函数来自 [BakaSU 的 JavaScript
库](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js)。[上游 `kernelsu`
库](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
不导出这些函数。如果你使用的是上游库，可以直接检测管理器提供的 JavaScript 接口：

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## 适配显示环境 {#environment}

如果 WebUI 不在手表本地运行，或者管理器不支持该接口，`getWearOSEnvironmentInfo()` 会返回
`null`。否则，它会返回包含以下字段的对象：

| 字段          | 含义                                       |
| ----------- | ---------------------------------------- |
| `version`   | 环境信息的数据格式版本，当前为 `1`。                     |
| `scale`     | 当前页面缩放比例。`1` 表示原始大小。                     |
| `round`     | 圆形屏幕为 `true`。在圆屏上，应避免将重要控件放在四角。          |
| `hourCycle` | 手表的时间格式：`h12` 表示 12 小时制，`h23` 表示 24 小时制。 |

打开页面时先读取初始值。任一字段发生变化时，管理器会在 `window` 上触发 `wear-environment-change`
事件，`event.detail` 中包含更新后的完整对象。

下面的示例直接调用管理器接口。与库函数不同，`wearWebUi.getWearOSEnvironmentInfo()` 返回的是 JSON
字符串，需要解析一次。事件中的数据已经是对象，无需再次解析。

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

## 控制页面缩放 {#scaling}

BakaSU 默认在手表上启用页面缩放。如果页面在原始大小下就能适应手表屏幕，可以调用
`setScaleForWebViewEnable(false)`，将缩放比例设为 `1` 并隐藏页面大小控件。此操作不影响文字缩放。**使用此函数时**，传入
`true` 或省略参数即可恢复页面缩放。

```javascript
// 直接调用管理器接口时，必须显式传入布尔值。
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## 重置旋钮滚动目标 {#rotary}

关闭可滚动的面板后，调用
`resetRotaryTarget()`，让下一次旋转表冠或表圈时的滚动操作作用于视口中心。该函数只重置输入目标，不会改变页面的滚动位置。

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

在手机上、远程查看手表模块时，或管理器不支持相应接口时，这两个控制函数均不生效。
