---
sidebar: { parent: /kernelsu/module }
description: Erstelle eine Weboberfläche für ein KernelSU-Modul mit HTML, CSS und JavaScript unter Verwendung des Verzeichnisses webroot und der vom Manager bereitgestellten JavaScript-API.
---

# Modul-WebUI

Neben dem Ausführen von Boot-Skripten und dem Ändern von Systemdateien können
KernelSU-Module Benutzeroberflächen anzeigen und direkt mit Benutzern
interagieren.

Module können HTML+CSS+JavaScript-Seiten mit beliebiger Webtechnologie
definieren. Der KernelSU-Manager zeigt diese Seiten über WebView an und stellt
APIs für die Interaktion mit dem System bereit, etwa zum Ausführen von
Shell-Befehlen.

## `webroot`-Verzeichnis

Web-Ressourcendateien sollten im Unterverzeichnis `webroot` des
Modul-Stammverzeichnisses abgelegt werden, und dort **MUSS** eine Datei namens
`index.html` liegen, die als Einstiegspunkt der Modulseite dient. Der einfachste
Modulaufbau mit Weboberfläche sieht so aus:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Bei der Installation des Moduls setzt KernelSU automatisch die Berechtigungen
und den SELinux-Kontext für dieses Verzeichnis. Wenn du nicht weißt, was du
tust, lege die Berechtigungen für dieses Verzeichnis nicht selbst fest!

<!-- /warning -->

Wenn deine Seite CSS und JavaScript enthält, musst du diese ebenfalls in diesem
Verzeichnis ablegen.

## JavaScript-API

Wenn es sich nur um eine Anzeigeseite handelt, funktioniert sie wie eine
gewöhnliche Webseite. Das Wichtigste ist jedoch, dass KernelSU eine Reihe von
System-APIs bereitstellt, mit denen sich modulspezifische Funktionen umsetzen
lassen.

KernelSU stellt eine JavaScript-Bibliothek bereit, die auf
[npm](https://www.npmjs.com/package/kernelsu) veröffentlicht ist und im
JavaScript-Code deiner Webseiten verwendet werden kann.

Beispielsweise kannst du einen Shell-Befehl ausführen, um eine bestimmte
Konfiguration auszulesen oder eine Eigenschaft zu ändern:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Du kannst die Seite auch im Vollbild anzeigen oder einen Toast einblenden.

[API-Dokumentation](https://www.npmjs.com/package/kernelsu)

Wenn du feststellst, dass die vorhandene API deine Anforderungen nicht erfüllt
oder unpraktisch ist, kannst du uns gern
[hier](https://github.com/tiann/KernelSU/issues) Vorschläge machen!

## Einige Tipps

1. Du kannst `localStorage` wie gewohnt zum Speichern einiger Daten verwenden,
   beachte aber, dass diese verloren gehen, wenn die Manager-App deinstalliert
   wird. Wenn du persistente Speicherung benötigst, musst du die Daten manuell
   in einem bestimmten Verzeichnis speichern.
2. Für einfache Seiten empfehlen wir [parceljs](https://parceljs.org/) zum
   Bündeln. Es erfordert keine anfängliche Konfiguration und ist äußerst einfach
   zu bedienen. Wenn du jedoch ein Frontend-Profi bist oder eigene Vorlieben
   hast, kannst du gern das Werkzeug deiner Wahl verwenden!
