---
sidebar: { parent: /guide/build, order: 10 }
description: So betreibst du KernelSU auf x86_64-Kerneln, bei denen die Syscall-Tabellen-Härtung den KernelSU-Syscall-Hook bricht, und wie du zwischen den unterstützten Lösungen wählst.
---

# x86_64-Unterstützung

KernelSU unterstützt die Architektur `x86_64` vollständig. Aufgrund jüngster
Sicherheitsänderungen im Upstream-Kernel erfordert die Integration von KernelSU
auf modernen `x86_64`-Kerneln jedoch zusätzliche Maßnahmen, damit unser
einheitlicher Syscall-Dispatcher korrekt funktioniert.

## Warum ist es kaputtgegangen?

In neueren Kernel-Versionen wurde ein
[Commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
eingeführt, um die Syscall-Tabelle zu härten. Diese Änderung wandelte indirekte
Sprünge im Systemaufrufpfad in eine Reihe direkter bedingter Sprünge um.

Der Mechanismus `syscall_hook` von KernelSU beruht darauf, Einträge in der
Syscall-Tabelle zu ändern, damit abgefangene Systemaufrufe an unseren
einheitlichen Dispatcher weitergeleitet werden. Da die neue Härtung den
Syscall-Pfad verändert, ignoriert der Kernel diese Änderungen an der
Syscall-Tabelle. Wenn KernelSU versucht, die Syscall-Tabelle zu laden und zu
hooken, ohne diese Einschränkung korrekt zu behandeln, gelingt die Weiterleitung
der Aufrufe nicht und die Initialisierung wird sauber abgebrochen, um eine
Kernel-Panik zu verhindern.

## Wie lässt sich das beheben?

Es gibt zwei unterstützte Möglichkeiten, dieses Syscall-Hook-Problem auf
`x86_64` zu behandeln:

1. Aktiviere die Kernel-Build-Option `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Verwende weiterhin die ursprüngliche Methode mit Kernel-Quellcode-Patches.

Du musst nur eine der beiden verwenden. Wende nicht beide gleichzeitig an.

### Option 1: `KSU_X86_PATCH_SYSCALL_DISPATCHER` aktivieren

KernelSU 3.3.0 hat einen offiziellen Mechanismus für `x86_64` eingeführt: die
Build-Option `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Wenn diese Option aktiviert ist, patcht KernelSU den gehärteten
Syscall-Dispatcher zur Laufzeit dynamisch, sodass der Syscall-Hook ohne das
bisherige Kernel-Quellcode-Patchset funktioniert. Dies ist die empfohlene
Vorgehensweise, wenn du einen Kernel mit KernelSU 3.3.0 oder neuer baust.

### Option 2: Die ursprünglichen Kernel-Quellcode-Patches anwenden

Wenn du `KSU_X86_PATCH_SYSCALL_DISPATCHER` nicht aktivieren möchtest, kannst du
weiterhin die ursprüngliche Kernel-Patch-Methode verwenden.

Damit KernelSU auf diesen neueren Kerneln funktioniert, wende einen Patch an,
mit dem du diese spezielle Syscall-Härtung umgehen kannst.

<!-- danger title -->

SICHERHEITSWARNUNG

Mit einer dieser beiden Lösungen umgehst oder schwächst du bewusst eine
Schutzmaßnahme, die vor Sicherheitslücken bei spekulativer Ausführung schützen
soll.

Dadurch wird die Angriffsfläche für indirekte Sprünge bei Systemaufrufen wieder
geöffnet. **Verwende keine der beiden Lösungen, wenn du einen Produktionsserver
oder ein System betreibst, bei dem strenge Side-Channel-Sicherheit entscheidend
ist.** Diese Ansätze sind für Testumgebungen gedacht, in denen Root-Zugriff über
KernelSU wichtiger ist als diese spezielle Hardware-Schwachstellen-Minderung.

<!-- /danger -->

Wähle die Patches aus, die zu deiner Kernel-Version passen, und wende sie an.
Diese Patches erstellen eine Funktion namens `X86_FEATURE_INDIRECT_SAFE`, die
über die Kernel-Befehlszeile `syscall_hardening=off` aktiviert werden kann.
```
Für Kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Für Kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Für Kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Welche Methode soll ich wählen?

- Wenn du KernelSU 3.3.0 oder neuer verwendest und die
  KernelSU-Build-Konfiguration ändern kannst, aktiviere
  `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Wenn du deinen aktuellen Patch-Workflow auf der Kernel-Seite beibehalten
  möchtest, verwende weiterhin die oben genannten ursprünglichen
  Quellcode-Patches.

