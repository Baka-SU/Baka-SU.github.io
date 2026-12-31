---
description: "Wähle die passende BakaSU Manager APK für dein Gerät, vergleiche die Installationsmethoden LKM und AnyKernel3 und erfahre, wie du boot.img manuell patchst."
sidebar: { "label": "Installation", "order": 0, "group": "Erste Schritte", "collapsed": false }
---

# BakaSU installieren {#install}

<!-- tip -->

::: tip We assume you already have basic firmware flashing skills and bricking
recovery knowledge, so this section of the documentation will not be overly
detailed. :::

<!-- /tip -->

## Manager herunterladen {#Get-manager}

Neueste Manager-Version: [![Neueste
Version](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

::: tip Besides,you can obtain the manager currently under development via
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
or
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link allows downloading files without logging into a GitHub account.)
:::

<!-- /tip -->

<!-- warning -->

::: warning Except for the **main** branch, all other branches are testing
branches. Unless requested, please do not provide any feedback when working with
these branches. :::

<!-- /warning -->

### Manager-Dateien {#manager-files}

Die Release-Artefakte von BakaSU enthalten inzwischen einige Hinweise im
Dateinamen:

- `arm64` (ohne `wear`) wird für **die meisten Geräte** empfohlen.
- `-wear` ist der Manager für Wearables (Wear OS). Verwende die `-wear`-Version
  nicht für Geräte, die keine Wearables sind.
- `universal` ist eine universelle APK, die mit allen unterstützten
  Architekturen kompatibel ist. Ihre Dateigröße ist jedoch deutlich größer als
  die architekturspezifischer Builds, daher wird empfohlen, die APK passend zur
  Architektur deines Geräts herunterzuladen.

## Installieren {#Installation}

BakaSU bietet die folgenden zwei Installationsmethoden:

### LKM-Installation {#LKM}

<!-- tip -->

::: tip This part has been moved to [this page](./install/gki.md#lkm). :::

<!-- /tip -->

### Installation für GKI2/GKI1-/Nicht-GKI-Kernel (AnyKernel3) {#builtin}

Obwohl BakaSU Manager eine integrierte `AnyKernel3`-Installationsmethode
besitzt, wird diese Option nicht angezeigt, wenn der Manager **KEINEN**
Root-Zugriff hat. Möglicherweise musst du die folgenden Schritte ausführen, um
sie zu aktivieren

1. Flashe AnyKernel3 nach der LKM-Installation, um Root zu gewähren.

2. Manuelles Patchen von boot.img mit `magiskboot`.

#### boot.img manuell patchen {#manual-patch-boot}

<!-- info title -->

::: info Note This part picked from [KernelSU official Documentation]{1} :::

The official build of `magiskboot` can only run on Android devices, if you want
to run it on PC, you can try the second option.

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Der offizielle Build von `magiskboot` läuft nur auf Android-Geräten. Wenn du ihn
auf einem PC ausführen möchtest, kannst du die zweite Option ausprobieren.

##### Vorbereitung

1. Besorge dir die Stock-`boot.img` deines Geräts. Du erhältst sie beim
   Gerätehersteller. Möglicherweise benötigst du
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Entpacke das AnyKernel3-Paket und entnehme die Datei `Image`, bei der es sich
   um die Kernel-Datei von KernelSU handelt.

##### magiskboot auf Android-Geräten verwenden {#using-magiskboot-on-Android-devices}

1. Lade das neueste Magisk von den
   [GitHub-Releases](https://github.com/topjohnwu/Magisk/releases) herunter.
2. Benenne `Magisk-*(version).apk` in `Magisk-*.zip` um und entpacke die Datei.
3. Übertrage `Magisk-*/lib/arm64-v8a/libmagiskboot.so` per ADB auf dein Gerät:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Übertrage die Stock-boot.img und Image aus AnyKernel3 auf dein Gerät.
5. Gib die ADB-Shell ein, wechsle mit `cd /data/local/tmp/` in das Verzeichnis
   und führe `chmod +x magiskboot` aus
6. Gib die ADB-Shell ein, wechsle mit `cd /data/local/tmp/` in das Verzeichnis
   und führe `./magiskboot unpack boot.img` aus, um `boot.img` zu entpacken. Du
   erhältst eine Datei `kernel`, bei der es sich um deinen Stock-Kernel handelt.
7. Ersetze `kernel` durch `Image`, indem du den Befehl `mv -f Image kernel`
   ausführst.
8. Führe `./magiskboot repack boot.img` aus, um das Boot-Image neu zu packen. Du
   erhältst eine Datei `new-boot.img`; flashe diese Datei per fastboot auf das
   Gerät.

##### magiskboot auf einem Windows-/macOS-/Linux-PC verwenden {#using-magiskboot-on-PC}

1. Lade die passende `magiskboot`-Binärdatei für dein Betriebssystem von
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)
   herunter.
2. Bereite die Stock-`boot.img` und `Image` auf deinem PC vor.
3. Führe `chmod +x magiskboot` aus.
4. Wechsle in das entsprechende Verzeichnis und führe
   `./magiskboot unpack boot.img` aus, um `boot.img` zu entpacken. Du erhältst
   eine Datei `kernel`, bei der es sich um deinen Stock-Kernel handelt.
5. Ersetze `kernel` durch `Image`, indem du den Befehl `mv -f Image kernel`
   ausführst.
6. Führe `./magiskboot repack boot.img` aus, um das Boot-Image neu zu packen. Du
   erhältst eine Datei `new-boot.img`; flashe diese Datei per fastboot auf das
   Gerät.

<!-- info -->

::: info Official `magiskboot` can run in `Linux` environments normally, if
you're a Linux user, you can use the official build. :::

<!-- /info -->
