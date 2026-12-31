---
sidebar: { group: "Difference with KernelSU", order: 11 }
description: Дізнайтеся, як BakaSU інтегрує SUSFS, і яка підтримка потрібна вашому ядру, перш ніж ви зможете користуватися налаштуваннями SUSFS у менеджері.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) — це необов'язковий набір патчів
ядра Linux для KernelSU. Він змінює те, як застосунки Android бачать частини
файлової системи, зокрема шляхи до файлів, інформацію про монтування та метадані
файлів.

## Що додає BakaSU {#integration}

BakaSU інтегрує SUSFS у драйвер, менеджер і демон простору користувача. На
підтримуваному ядрі ви можете керувати SUSFS з окремої сторінки в **BakaSU
Manager**. Демон (`ksud`) застосовує ваші налаштування до ядра.

Ядро визначає, які функції доступні. Два пристрої з однаковою версією BakaSU
Manager можуть підтримувати різні опції, якщо їхні ядра зібрано по-різному.

## Вимоги до ядра {#requirements}

**Саме лише встановлення чи оновлення BakaSU Manager не додає SUSFS до вашого
ядра.** Якщо ви використовуєте готове ядро, перевірте його примітки до випуску
на наявність явної підтримки SUSFS. Збірка, що підтримує BakaSU, не обов'язково
містить SUSFS.

Для супровідників ядра BakaSU пропонує **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) як альтернативу Tracepoint Syscall Redirect і ручним хукам.
Ці три режими є взаємовиключними. Режим SUSFS також потребує відповідних патчів
на боці ядра. Див. [розділ SUSFS у посібнику зі збирання](/guide/build/#susfs),
щоб дізнатися про сумісність ядра та інструкції зі збирання.

<!-- warning title -->

::: warning Non-GKI kernels Upstream SUSFS no longer supports non-GKI kernels.
BakaSU's support for older kernels does not mean that SUSFS is available on
those kernels. :::

Upstream SUSFS більше не підтримує ядра non-GKI. Підтримка старих ядер у BakaSU
не означає, що SUSFS доступний на цих ядрах.

<!-- /warning -->
