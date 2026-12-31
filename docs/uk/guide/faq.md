---
description: "Усуньте помилки збирання MODULE_DEVICE_TABLE і проблеми з модулями BakaSU, які перестають працювати через несумісні версії ядра й менеджера."
sidebar: { "label": "Часті запитання", "order": 30, "group": "Початок роботи" }
---

# Часті запитання

## Помилка компіляції під час виклику макросу `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Помилка виникає через те, що `input handler` **у вихідному коді ядра**
пошкоджено, що заважає нормальному виконанню перевірки типів параметрів і
синтаксичного розбору під час виклику макросу.

Будь ласка, додайте відповідні виклики до вихідного коду ядра згідно з
[документом](manual-integrate.md#input-hooks)

## Модуль не працює {#MODULE-NOT-WORKING}

<!-- info title -->

::: info Notes This part is only answered for modules which is require sepolicy
changes. Like LSPosed/ZygiskNext module will have this problem. :::

Since the BakaSU commit [`436d333`]{1} onwards, due to the refactoring of the
sepolicy part following the upstream KernelSU, modules may not work **if either
the kernel or the manager is below version 34634 or from a version prior to this
commit**.

<!-- /info -->

Please (https://github.com/BakaSU/BakaSU/commit/436d333)upgrade **both** the
kernel and the manager to version 34634 or later{2} to resolve the issue.

Будь ласка, <mark>оновіть **і ядро, і менеджер** до версії 34634 або
новішої</mark>, щоб вирішити проблему.
