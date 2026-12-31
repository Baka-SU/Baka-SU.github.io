---
sidebar: { group: "Verschil met KernelSU", order: 10 }
description: Gebruik BakaSU Manager naast andere compatibele managers en lees wat CONFIG_KSU_MULTI_MANAGER_SUPPORT verandert.
---

# Ondersteuning voor meerdere managers

Standaard kun je met BakaSU **meerdere managers tegelijkertijd** gebruiken.

Als je bijvoorbeeld al de officiële KernelSU Manager gebruikt, kun je BakaSU
Manager ernaast installeren zonder de oorspronkelijke app te verwijderen of uit
te schakelen.

Alle managers gebruiken dezelfde BakaSU-kerneldriver. Als je de rootrechten van
een app in de ene manager wijzigt, geldt die wijziging voor alle managers.

<!-- tip title -->

::: tip How BakaSU reports the active manager When several managers are
installed, the UAPI supercall that identifies the manager to userspace reports
**the manager you used most recently**. If you haven't opened any manager yet,
it reports **the first manager the driver found during its scan**.

BakaSU does not tell userspace whether the loadable kernel module (LKM) is
embedded. This helps prevent third-party managers from prompting you to update
the embedded LKM. :::

BakaSU vertelt userspace niet of de laadbare kernelmodule (LKM) is ingebouwd.
Dit helpt te voorkomen dat third-party managers je vragen de ingebouwde LKM bij
te werken.

<!-- /tip -->

## Ingeschakeld {#enabled}

Behoud de standaardinstelling `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y` als je een
andere manager dan BakaSU Manager wilt gebruiken.

De driver herkent standaard de ondertekeningscertificaten van **BakaSU
Manager**, **de officiële KernelSU Manager** en **KOWSU Manager**. Hij kan
meerdere overeenkomende apps tegelijkertijd herkennen.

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

Pakketnaamcontroles van BakaSU

Het inschakelen van ondersteuning voor meerdere managers schakelt de beperking
tot een vaste set manager-pakketnamen uit. Dit kan het beveiligingsrisico
vergroten. **Door deze functie in te schakelen, erken je het risico en aanvaard
je verantwoordelijkheid voor de gevolgen.**

<!-- /tip -->

## Uitgeschakeld {#disabled}

Als je een kernel onderhoudt en de managertoegang wilt beperken tot BakaSU
Manager, schakel je deze optie uit.

Met `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set` controleert de driver alleen
de pakketnaam en signatuur van BakaSU Manager.

Third-party managers kunnen geïnstalleerd blijven, maar de driver herkent ze
niet langer als managers. Je kunt ook geen managersignatuur meer toevoegen
tijdens runtime.

## Waar je het wijzigt {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` is een **buildoptie**, geen schakelaar in de
manager-app.

Ga in de `menuconfig` van de kernel naar **KernelSU → Ondersteuning voor
meerdere KernelSU-managers**. Je kunt de optie ook instellen in de `defconfig`
van je kernel.

Met `CONFIG_KSU_DISABLE_MANAGER=y` wordt **de detectie van manager-APK's
volledig uitgeschakeld**. Ondersteuning voor meerdere managers is dan niet
beschikbaar.
