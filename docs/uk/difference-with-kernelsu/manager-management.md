---
sidebar: { group: "Difference with KernelSU", order: 10 }
description: Use BakaSU Manager alongside other compatible managers and understand what CONFIG_KSU_MULTI_MANAGER_SUPPORT changes.
---

# Підтримка кількох менеджерів

За замовчуванням BakaSU дозволяє використовувати\
**кілька менеджерів одночасно**.

Наприклад, якщо ви вже використовуєте офіційний KernelSU Manager, ви можете
встановити BakaSU Manager разом з ним, не видаляючи та не вимикаючи оригінальний
додаток.

Усі менеджери використовують один і той самий драйвер ядра BakaSU. Якщо ви
зміните root-доступ додатка в одному менеджері, зміна застосовуватиметься до
всіх менеджерів.

<!-- tip title -->

::: tip How BakaSU reports the active manager When several managers are
installed, the UAPI supercall that identifies the manager to userspace reports
**the manager you used most recently**. If you haven't opened any manager yet,
it reports **the first manager the driver found during its scan**.

Коли встановлено кілька менеджерів, супервиклик UAPI, який ідентифікує менеджер
для простору користувача, повідомляє **менеджер, який ви використовували
останнім**. Якщо ви ще не відкривали жодного менеджера, він повідомляє **перший
менеджер, знайдений драйвером під час сканування**.

BakaSU не повідомляє простору користувача, чи вбудовано завантажуваний модуль
ядра (LKM). Це допомагає запобігти запитам сторонніх менеджерів щодо оновлення
вбудованого LKM.

<!-- /tip -->

## Увімкнено {#enabled}

Збережіть налаштування за замовчуванням,`CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`,
якщо ви хочете використовувати менеджер, відмінний від BakaSU Manager.

Драйвер за замовчуванням розпізнає сертифікати підпису **BakaSU Manager**,
**офіційного KernelSU Manager** та **KOWSU Manager**. Він може розпізнавати
кілька відповідних додатків одночасно.

<!-- warning title -->

::: warning KernelSU signing requirements KernelSU signs its manager APK with a
2048-bit RSA key and uses only APK Signature Scheme v2. **The driver may not
support managers that use a different key type or length, omit v2, or combine v2
with another signing scheme.** :::

You can configure one additional trusted manager signature in BakaSU Manager.
When the kernel scans for managers, it checks each APK against this signature as
well as the built-in signatures.

<!-- /warning -->

::: tip BakaSU package name checks Enabling multi-manager support disables the
restriction to a fixed set of manager package names. This can increase the
security risk. **By enabling this feature, you acknowledge the risk and accept
responsibility for the consequences.** :::

<!-- tip title -->

BakaSU package name checks

Enabling multi-manager support disables the restriction to a fixed set of
manager package names. This can increase the security risk. **By enabling this
feature, you acknowledge the risk and accept responsibility for the
consequences.**

<!-- /tip -->

## Disabled {#disabled}

If you maintain a kernel and want to limit manager access to BakaSU Manager,
disable this option.

With `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, the driver checks only
BakaSU Manager's package name and signature.

Third-party managers can stay installed, but the driver no longer recognizes
them as managers. You also cannot add a manager signature at runtime.

## Where to change it {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` is a **build-time option**, not a switch in
the manager app.

In the kernel's `menuconfig`, go to **KernelSU → Multi KernelSU manager
support**. You can also set the option in your kernel's `defconfig`.

Setting `CONFIG_KSU_DISABLE_MANAGER=y` **disables manager APK detection
entirely**. Multi-manager support is then unavailable.
