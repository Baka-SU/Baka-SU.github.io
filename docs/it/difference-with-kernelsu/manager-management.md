---
sidebar: { group: "Differenze con KernelSU", order: 10 }
description: Usa BakaSU Manager insieme ad altri manager compatibili e scopri cosa cambia CONFIG_KSU_MULTI_MANAGER_SUPPORT.
---

# Supporto per più manager

Per impostazione predefinita, BakaSU ti consente di usare **più manager
contemporaneamente**.

Ad esempio, se usi già il KernelSU Manager ufficiale, puoi installare BakaSU
Manager accanto ad esso senza disinstallare o disabilitare l'app originale.

Tutti i manager usano lo stesso driver del kernel BakaSU. Se modifichi i
permessi di root di un'app in un manager, la modifica si applica a tutti i
manager.

<!-- tip title -->

::: tip How BakaSU reports the active manager When several managers are
installed, the UAPI supercall that identifies the manager to userspace reports
**the manager you used most recently**. If you haven't opened any manager yet,
it reports **the first manager the driver found during its scan**.

BakaSU does not tell userspace whether the loadable kernel module (LKM) is
embedded. This helps prevent third-party managers from prompting you to update
the embedded LKM. :::

BakaSU non comunica allo spazio utente se il modulo del kernel caricabile (LKM)
è incorporato. Questo aiuta a impedire che manager di terze parti ti chiedano di
aggiornare il LKM incorporato.

<!-- /tip -->

## Abilitato {#enabled}

Mantieni l'impostazione predefinita, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, se
vuoi usare un manager diverso da BakaSU Manager.

Per impostazione predefinita, il driver riconosce i certificati di firma di
**BakaSU Manager**, **il KernelSU Manager ufficiale** e **KOWSU Manager**. Può
riconoscere contemporaneamente più app corrispondenti.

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

Controlli sul nome del pacchetto di BakaSU

Abilitare il supporto per più manager disabilita la restrizione a un insieme
fisso di nomi di pacchetto dei manager. Ciò può aumentare il rischio per la
sicurezza. **Abilitando questa funzione, riconosci il rischio e accetti la
responsabilità delle conseguenze.**

<!-- /tip -->

## Disabilitato {#disabled}

Se mantieni un kernel e vuoi limitare l'accesso dei manager a BakaSU Manager,
disabilita questa opzione.

Con `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, il driver controlla solo il
nome del pacchetto e la firma di BakaSU Manager.

I manager di terze parti possono rimanere installati, ma il driver non li
riconosce più come manager. Inoltre non puoi aggiungere la firma di un manager a
runtime.

## Dove modificarlo {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` è un'**opzione di compilazione**, non un
interruttore nell'app del manager.

Nel `menuconfig` del kernel, vai su **KernelSU → Supporto per più manager
KernelSU**. Puoi anche impostare l'opzione nel `defconfig` del tuo kernel.

Impostare `CONFIG_KSU_DISABLE_MANAGER=y` **disabilita completamente il
rilevamento degli APK dei manager**. Il supporto per più manager diventa quindi
non disponibile.
