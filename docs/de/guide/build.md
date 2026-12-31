---
sidebar: { "label": "BakaSU-Kernel erstellen", "order": 10, "group": "Erste Schritte", "collapsed": true }
description: So integrierst du BakaSU in deinen Kernel.
---

# So integrierst du BakaSU {#introduction}

<!-- info -->

::: info This document is adapted from the [KernelSU Official
Documentation](https://kernelsu.org). :::

<!-- /info -->

BakaSU kann in GKI- und Nicht-GKI-Kernel integriert werden. Derzeit werden
Kernel bis hinunter zu <mark>**Version 3.4**</mark> unterstützt; theoretisch
sind auch ältere Versionen möglich.

Aufgrund der **Zersplitterung** von Nicht-GKI-Kerneln gibt es keinen
universellen Weg, sie zu bauen; daher können wir kein Nicht-GKI-boot.img
bereitstellen. Du kannst den Kernel jedoch selbst mit integriertem BakaSU bauen.

Zuerst solltest du in der Lage sein, aus dem Kernel-Quellcode einen bootfähigen
Kernel zu bauen. Wenn der Kernel nicht quelloffen ist, ist es schwierig, BakaSU
für dein Gerät zu betreiben.

Wenn du einen bootfähigen Kernel bauen kannst, kannst du BakaSU nach dieser
Anleitung in deinen Kernel einfügen.

## Baue deinen ersten Kernel {#build-first-kernel}

<!-- warning -->

::: warning This section applies only to GKI devices. :::

<!-- /warning -->

### Synchronisiere den Kernel-Quellcode {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Die Datei `<kernel_manifest.xml>` ist ein Manifest, das einen Build eindeutig
identifiziert und ihn dadurch reproduzierbar macht. Lade dazu die Manifest-Datei
aus den
[GKI-Release-Builds](https://source.android.com/docs/core/architecture/kernel/gki-release-builds)
herunter.

### Build starten {#start-building}

Sieh dir zuerst [Kernel
bauen](https://source.android.com/docs/setup/build/building-kernels) an.

So baust du beispielsweise ein `aarch64`-Kernel-Image:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Vergiss nicht, das Flag `LTO=thin` hinzuzufügen; andernfalls kann der
Build fehlschlagen, wenn dein Computer weniger als 24 GB Arbeitsspeicher
hat.</mark>

<!-- tip -->

::: tip

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Kernel mit integriertem BakaSU bauen {#build-kernel-with-bakasu}

Füge zunächst BakaSU zu deinem Kernel-Quellbaum hinzu:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Wähle **einen** der folgenden Hook-Modi, um BakaSU in deinen Kernel zu
integrieren:

<!-- danger -->

::: danger The three hook modes are mutually exclusive. Do not enable more than
one. :::

<!-- /danger -->

### Hook-Modi {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Dies ist Bakas Standard-Hook-Modus. Upstream-KernelSU führte die Änderung am
[22. März
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
ein und verwendet sie seit
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0) standardmäßig.
Er nutzt GKI-Tracepoints, um Systemaufrufe umzuleiten, sodass du keine Hooks
manuell in den Kernel-Quellcode einfügen musst.

Dieser Modus ist ausschließlich mit **GKI-2.0-Kerneln ab Linux 5.10** auf
`arm64-v8a` oder `x86_64` garantiert kompatibel. Die Kernel-Version allein
genügt nicht. Für Nicht-GKI-, GKI-1.0- oder 32-Bit-ARM-Kernel verwende die unten
beschriebenen manuellen Hooks.

Aktiviere diese Optionen in der `defconfig` deines Geräts:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Manuelle Hooks {#manual-hook}

Aktiviere diese Optionen in der `defconfig` deines Geräts:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Füge dann [BakaSUs Hooks](manual-integrate.md) zu deinem Kernel hinzu und baue
ihn neu.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS wird für Nicht-GKI-Kernel **nicht mehr unterstützt**. Wenn du SUSFS auf
einem Nicht-GKI-Kernel verwenden möchtest, portiere die Patches manuell aus dem
Branch `gki-android12-5.10` zurück.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

If you are sure that BakaSU's SUSFS kernel code has not been updated, please
report this issue to BakaSU. :::

<!-- /danger -->

Aktiviere diese Optionen in der `defconfig` deines Geräts:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Wähle dann im [SUSFS-Repository](https://gitlab.com/simonpunk/susfs4ksu) den
Branch aus, der deiner Kernel-Version entspricht, und wende die
**kernel-seitigen Patches** wie beschrieben an; baue den Kernel danach neu.
