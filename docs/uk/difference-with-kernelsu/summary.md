---
sidebar: { group: "Відмінності від KernelSU", order: 8 }
description: Порівняння BakaSU і KernelSU, зокрема підтримка менеджерів, сумісність із ядрами, архітектури, SUSFS і Wear OS.
---

# Підсумок

## Подібності {#common}

- BakaSU базується на [KernelSU](https://github.com/tiann/KernelSU) і відстежує
  оновлення upstream.
- BakaSU прагне відповідати поведінці KernelSU в різних версіях ядра, зокрема
  тому, як він копіює базу даних політик SELinux.
- BakaSU зберігає інтерфейс між ядром і простором користувача (UAPI) стабільним
  і ідентичним інтерфейсу KernelSU.

## Відмінності {#difference}

BakaSU додає до KernelSU такі можливості:

- **[Кілька менеджерів](/difference-with-kernelsu/manager-management/)**: За
  замовчуванням ви можете використовувати BakaSU Manager разом з офіційним
  KernelSU Manager або KOWSU Manager, не видаляючи жодної з програм.
- **Налаштовувані підписи менеджерів**: Якщо ввімкнено підтримку кількох
  менеджерів, ви можете зберегти додатковий підпис довіреного менеджера в BakaSU
  Manager. Цей параметр зберігається після перезавантаження.
- **Підтримка старіших ядер**: BakaSU підтримує ядра Linux від версії 3.4 до
  останнього випуску mainline. На старіших пристроях потрібно [інтегрувати
  BakaSU й самостійно зібрати ядро](/guide/build/).
- **Кілька архітектур**: BakaSU підтримує ARM32, ARM64, x86-64 і 64-бітну
  RISC-V. Кожен режим хуків має власні [вимоги до ядра та
  архітектури](/guide/build/#tracepoint-syscall-redirect).
- **[Вбудована підтримка SUSFS](/difference-with-kernelsu/susfs/)**: BakaSU
  Manager надає окрему сторінку налаштувань для ядер із підтримкою SUSFS. `ksud`
  застосовує ці налаштування.
- **Інтерфейс менеджера й підтримка Wear OS**: BakaSU Manager використовує
  Material 3 Expressive і має окремий інтерфейс для Wear OS. На сумісних
  годинниках також можна використовувати режим LKM із Tracepoint Syscall
  Redirect.
- **Module WebUI**: BakaSU додає [API Wear OS](/difference-with-kernelsu/webui/)
  для компонування на годинниках, масштабування сторінок і обертального вводу.
