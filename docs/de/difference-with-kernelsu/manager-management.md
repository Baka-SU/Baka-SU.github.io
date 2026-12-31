---
sidebar: { group: "Unterschiede zu KernelSU", order: 10 }
description: Verwende BakaSU Manager parallel zu anderen kompatiblen Managern und erfahre, was CONFIG_KSU_MULTI_MANAGER_SUPPORT ändert.
---

# Unterstützung für mehrere Manager

Standardmäßig erlaubt BakaSU die Nutzung von **mehreren Managern gleichzeitig**.

Wenn du beispielsweise bereits den offiziellen KernelSU Manager verwendest,
kannst du BakaSU Manager daneben installieren, ohne die ursprüngliche App zu
deinstallieren oder zu deaktivieren.

Alle Manager nutzen denselben BakaSU-Kernel-Treiber. Wenn du die
Root-Berechtigungen einer App in einem Manager änderst, gilt die Änderung für
alle Manager.

<!-- tip title -->

::: tip How BakaSU reports the active manager When several managers are
installed, the UAPI supercall that identifies the manager to userspace reports
**the manager you used most recently**. If you haven't opened any manager yet,
it reports **the first manager the driver found during its scan**.

BakaSU does not tell userspace whether the loadable kernel module (LKM) is
embedded. This helps prevent third-party managers from prompting you to update
the embedded LKM. :::

BakaSU gibt gegenüber dem Userspace nicht preis, ob das ladbare Kernelmodul
(LKM) eingebettet ist. So wird verhindert, dass Drittanbieter-Manager dich zum
Aktualisieren des eingebetteten LKM auffordern.

<!-- /tip -->

## Aktiviert {#enabled}

Behalte die Standardeinstellung `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y` bei, wenn
du einen anderen Manager als BakaSU Manager verwenden möchtest.

Der Treiber erkennt standardmäßig die Signaturzertifikate von **BakaSU
Manager**, **dem offiziellen KernelSU Manager** und **KOWSU Manager**. Er kann
mehrere passende Apps gleichzeitig erkennen.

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

Prüfung der BakaSU-Paketnamen

Das Aktivieren der Multi-Manager-Unterstützung hebt die Beschränkung auf eine
feste Menge von Manager-Paketnamen auf. Dies kann das Sicherheitsrisiko erhöhen.
**Indem du diese Funktion aktivierst, erkennst du das Risiko an und übernimmst
die Verantwortung für die Folgen.**

<!-- /tip -->

## Deaktiviert {#disabled}

Wenn du einen Kernel pflegst und den Manager-Zugriff auf BakaSU Manager
beschränken möchtest, deaktiviere diese Option.

Mit `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set` prüft der Treiber nur
Paketname und Signatur von BakaSU Manager.

Drittanbieter-Manager können installiert bleiben, aber der Treiber erkennt sie
nicht mehr als Manager an. Du kannst auch keine Manager-Signatur zur Laufzeit
hinzufügen.

## Wo du die Einstellung änderst {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` ist eine **Build-Option**, kein Schalter in
der Manager-App.

Gehe im `menuconfig` des Kernels zu **KernelSU → Multi KernelSU manager
support**. Du kannst die Option auch in der `defconfig` deines Kernels setzen.

Das Setzen von `CONFIG_KSU_DISABLE_MANAGER=y` **deaktiviert die Erkennung von
Manager-APKs vollständig**. Die Multi-Manager-Unterstützung ist dann nicht
verfügbar.
