---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Anleitung zur Entwicklung von KernelSU-Modulen, einschließlich Modulaufbau, module.prop, customize.sh-Installer, Boot-Skripten, Soft-Reboot und Late-Load-Modus.
---

# Modulanleitung

KernelSU bietet einen Modulmechanismus, mit dem sich das Systemverzeichnis
verändern lässt, während die Integrität der Systempartition gewahrt bleibt.
Dieser Mechanismus ist allgemein als „systemless“ bekannt.

Der Modulmechanismus von KernelSU ist nahezu identisch mit dem von Magisk. Wenn
du mit der Entwicklung von Magisk-Modulen vertraut bist, ist die Entwicklung von
KernelSU-Modulen sehr ähnlich. Du kannst die folgende Einführung in Module
überspringen und direkt [Unterschiede zu
Magisk](/kernelsu/difference-with-magisk) lesen.

<!-- warning title -->

METAMODUL NUR FÜR SYSTEMDATEI-ÄNDERUNGEN ERFORDERLICH

KernelSU verwendet eine [Metamodul](/kernelsu/metamodule)-Architektur zum
Mounten des Verzeichnisses `system`. **Nur wenn dein Modul `/system`-Dateien
ändern muss** (über das Verzeichnis `system`), musst du ein Metamodul (etwa
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)) installieren.
Andere Modulfunktionen wie Skripte, sepolicy-Regeln und system.prop
funktionieren ohne Metamodul.

<!-- /warning -->

## WebUI

Die Module von KernelSU unterstützen die Anzeige von Oberflächen und die
Interaktion mit Benutzern. Weitere Details findest du in der
[WebUI-Dokumentation](/kernelsu/module-webui).

## Modulkonfiguration

KernelSU bietet ein integriertes Konfigurationssystem, mit dem Module
persistente oder temporäre Schlüssel-Wert-Einstellungen speichern können.
Weitere Details findest du in der [Dokumentation zur
Modulkonfiguration](/kernelsu/module-config).

## Einmal-Skripte

Eine Modul-ZIP-Datei kann auch ein Einmal-Skript sein, das der KernelSU-Manager
einmalig ausführt, anstatt es zu installieren. Weitere Details findest du in der
[Dokumentation zu Einmal-Skripten](/kernelsu/module-script).

## BusyBox

KernelSU wird mit einer funktionsvollständigen BusyBox-Binärdatei ausgeliefert
(einschließlich vollständiger SELinux-Unterstützung). Die ausführbare Datei
befindet sich unter `/data/adb/ksu/bin/busybox`. Die BusyBox von KernelSU
unterstützt den zur Laufzeit umschaltbaren „ASH Standalone Shell Mode“. Dieser
Standalone-Modus bedeutet, dass in der `ash`-Shell von BusyBox jeder einzelne
Befehl direkt das Applet innerhalb von BusyBox verwendet, unabhängig davon, was
in `PATH` gesetzt ist. So verwenden Befehle wie `ls`, `rm` und `chmod` **NICHT**
das, was in `PATH` steht (unter Android standardmäßig `/system/bin/ls`,
`/system/bin/rm` bzw. `/system/bin/chmod`), sondern rufen direkt interne
BusyBox-Applets auf. Dadurch laufen Skripte stets in einer vorhersehbaren
Umgebung und verfügen immer über die vollständige Befehlssammlung, unabhängig
von der Android-Version. Um einen Befehl zu erzwingen, _nicht_ BusyBox zu
verwenden, musst du die ausführbare Datei mit vollständigen Pfaden aufrufen.

Jedes einzelne Shell-Skript, das im Kontext von KernelSU läuft, wird in der
`ash`-Shell von BusyBox mit aktiviertem Standalone-Modus ausgeführt. Für
Drittanbieter-Entwickler betrifft dies alle Boot-Skripte und Skripte zur
Modulinstallation.

Für alle, die diesen Standalone-Modus außerhalb von KernelSU nutzen möchten,
gibt es zwei Möglichkeiten, ihn zu aktivieren:

1. Setze die Umgebungsvariable `ASH_STANDALONE` auf `1` <br>Beispiel:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Mit Befehlszeilenoptionen
   umschalten:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Damit auch jede danach ausgeführte `sh`-Shell im Standalone-Modus läuft, ist
Option 1 die bevorzugte Methode (und wird intern von KernelSU und dem
KernelSU-Manager verwendet), da Umgebungsvariablen an untergeordnete Prozesse
vererbt werden.

<!-- tip title -->

UNTERSCHIED ZU MAGISK

Die BusyBox von KernelSU verwendet inzwischen die direkt aus dem Magisk-Projekt
kompilierte Binärdatei. **Vielen Dank an Magisk!** Daher musst du dir keine
Gedanken über Kompatibilitätsprobleme zwischen BusyBox-Skripten in Magisk und
KernelSU machen, denn sie sind genau gleich!

<!-- /tip -->

## KernelSU-Module

Ein KernelSU-Modul ist ein Ordner in `/data/adb/modules` mit folgender Struktur:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  &lt;--- The folder is named with the ID of the module
│   │
│   │      *** Module Identity ***
│   │
│   ├── module.prop         &lt;--- This file stores the metadata of the module
│   │
│   │      *** Main Contents ***
│   │
│   ├── system              &lt;--- This folder will be mounted if skip_mount does not exist
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Status Flags ***
│   │
│   ├── skip_mount          &lt;--- If exists, KernelSU will NOT mount your system folder
│   ├── disable             &lt;--- If exists, the module will be disabled
│   ├── remove              &lt;--- If exists, the module will be removed next reboot
│   │
│   │      *** Optional Files ***
│   │
│   ├── post-fs-data.sh     &lt;--- This script will be executed in post-fs-data
│   ├── post-mount.sh       &lt;--- This script will be executed in post-mount
│   ├── service.sh          &lt;--- This script will be executed in late_start service
│   ├── boot-completed.sh   &lt;--- This script will be executed on boot completed
│   ├── emulated-soft-reboot.sh &lt;--- This script will be executed during soft reboot
|   ├── uninstall.sh        &lt;--- This script will be executed when KernelSU removes your module
|   ├── action.sh           &lt;--- This script will be executed when user click the Action button in KernelSU app
│   ├── system.prop         &lt;--- Properties in this file will be loaded as system properties by resetprop
│   ├── sepolicy.rule       &lt;--- Additional custom sepolicy rules
│   ├── initrc/             &lt;--- .rc files in this directory will be injected into init.rc on boot
│   │   ├── myservice.rc
│   │   └── ...
│   ├── preinit/            &lt;--- preinit.conf and its files, run before SELinux policy is loaded
│   │
│   │      *** Auto Generated, DO NOT MANUALLY CREATE OR MODIFY ***
│   │
│   ├── vendor              &lt;--- A symlink to $MODID/system/vendor
│   ├── product             &lt;--- A symlink to $MODID/system/product
│   ├── system_ext          &lt;--- A symlink to $MODID/system/system_ext
│   │
│   │      *** Any additional files / folders are allowed ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

UNTERSCHIED ZU MAGISK

KernelSU bietet keine integrierte Unterstützung für Zygisk, daher gibt es im
Modul keine Zygisk-bezogenen Inhalte. Du kannst jedoch
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) verwenden, um Zygisk-Module
zu unterstützen. In diesem Fall ist der Inhalt von Zygisk-Modulen identisch mit
dem von Magisk unterstützten.

<!-- /tip -->

### module.prop

`module.prop` ist eine Konfigurationsdatei für ein Modul. In KernelSU wird ein
Modul nicht als solches erkannt, wenn diese Datei fehlt. Das Format dieser Datei
lautet wie folgt:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` muss diesem regulären Ausdruck entsprechen:
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> Beispiele: ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> Dies ist die
  **eindeutige Kennung** deines Moduls. Du solltest sie nach der
  Veröffentlichung nicht mehr ändern.
- `versionCode` muss eine **Ganzzahl** sein. Sie wird zum Vergleichen von
  Versionen verwendet.
- Alle oben nicht genannten Felder können beliebige **einzeilige** Zeichenketten
  sein.
- Achte darauf, den Zeilenumbruchtyp `UNIX (LF)` und nicht `Windows (CR+LF)`
  oder `Macintosh (CR)` zu verwenden.
- `actionIcon` und `webuiIcon` sind optionale Icon-Pfade, die als
  Standardsymbole für die Modul-Aktionsverknüpfung und die WebUI-Verknüpfung im
  Manager verwendet werden. Diese Pfade müssen relativ zum Stammverzeichnis des
  Moduls sein. Beispielsweise wird `actionIcon=icon/icon.png` als
  `<MODDIR>/icon/icon.png` aufgelöst.

<!-- tip title -->

DYNAMISCHE BESCHREIBUNG

Das Feld `description` kann zur Laufzeit über das Modulkonfigurationssystem
dynamisch überschrieben werden. Siehe [Modulbeschreibung
überschreiben](/kernelsu/module-config#overriding-module-description) für
Details.

<!-- /tip -->

### Shell-Skripte

Bitte lies den Abschnitt [Boot-Skripte](#boot-scripts), um den Unterschied
zwischen `post-fs-data.sh` und `service.sh` zu verstehen. Für die meisten
Modulentwickler reicht `service.sh` aus, wenn du nur ein Skript beim Start
ausführen musst; wenn das Skript nach Abschluss des Bootvorgangs laufen soll,
verwende bitte `boot-completed.sh`. Wenn du etwas nach dem Mounten von OverlayFS
ausführen möchtest, verwende bitte `post-mount.sh`.

Verwende in allen Skripten deines Moduls `MODDIR=${0%/*}`, um den Basispfad
deines Moduls zu ermitteln; **codiere deinen Modulpfad NICHT** fest in Skripten.

<!-- tip title -->

UNTERSCHIED ZU MAGISK

Mit der Umgebungsvariable `KSU` kannst du feststellen, ob ein Skript in KernelSU
oder Magisk läuft. In KernelSU wird dieser Wert auf `true` gesetzt.

<!-- /tip -->

<!-- tip title -->

UNTERSCHIED ZU KERNELSU

Mit der Umgebungsvariable `BAKASU` kannst du feststellen, ob ein Skript in
BakaSU läuft. In BakaSU wird dieser Wert auf `true` gesetzt.

<!-- /tip -->

### `system`-Verzeichnis

KernelSU delegiert das Mounten des Verzeichnisses `system` an ein Metamodul. Die
folgenden Beispiele gehen davon aus, dass du `meta-overlayfs` installiert hast,
das OverlayFS nutzt, um das `system`-Verzeichnis des Moduls beim Start über
`/system` zu legen:

1. Eine Datei im Modul hat Vorrang vor der Systemdatei am selben Pfad.
2. Verzeichnisse am selben Pfad werden standardmäßig zusammengeführt.

Wenn du eine Datei oder einen Ordner im ursprünglichen Systemverzeichnis löschen
möchtest, musst du im Modulverzeichnis eine Datei mit demselben Namen wie die
Datei bzw. den Ordner mit `mknod filename c 0 0` erstellen. So blendet das
OverlayFS-System diese Datei automatisch aus („Whiteout“), als wäre sie gelöscht
worden (die Partition /system wird dabei nicht tatsächlich verändert).

Du kannst auch eine Variable namens `REMOVE` mit einer Liste von Verzeichnissen
in `customize.sh` deklarieren, um Löschvorgänge auszuführen; KernelSU führt dann
automatisch `mknod <TARGET> c 0 0` in den entsprechenden Verzeichnissen des
Moduls aus. Zum Beispiel:

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

Die obige Liste führt `mknod $MODPATH/system/app/YouTube c 0 0` und
`mknod $MODPATH/system/app/Bloatware c 0 0` aus; `/system/app/YouTube` und
`/system/app/Bloatware` werden entfernt, sobald das Modul wirksam wird.

Wenn du ein Verzeichnis im System ersetzen möchtest, musst du im
Modulverzeichnis ein Verzeichnis mit demselben Pfad erstellen und für dieses
Verzeichnis das Attribut `setfattr -n trusted.overlay.opaque -v y <TARGET>`
setzen. So ersetzt das OverlayFS-System automatisch das entsprechende
Verzeichnis im System (ohne die Partition /system zu verändern).

Du kannst eine Variable namens `REPLACE` in deiner Datei `customize.sh`
deklarieren, die eine Liste zu ersetzender Verzeichnisse enthält; KernelSU führt
dann automatisch die entsprechenden Vorgänge in deinem Modulverzeichnis aus. Zum
Beispiel:

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Diese Liste erstellt automatisch die Verzeichnisse `$MODPATH/system/app/YouTube`
und `$MODPATH/system/app/Bloatware` und führt anschließend
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` und
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware` aus.
Nachdem das Modul wirksam geworden ist, werden `/system/app/YouTube` und
`/system/app/Bloatware` durch leere Verzeichnisse ersetzt.

<!-- tip title -->

UNTERSCHIED ZU MAGISK

KernelSU überlässt dem installierten Metamodul die Entscheidung, wie Dateien
gemountet werden. Magisk verwendet seinen integrierten Magic-Mount-Mechanismus
(Bind-Mounts). Beide verändern die unter `/system` sichtbaren Dateien, ohne die
zugrunde liegende Partition zu ändern.

<!-- /tip -->

Weitere Informationen dazu, wie KernelSU das Mounten handhabt, findest du in der
[Metamodul-Anleitung](/kernelsu/metamodule).

### system.prop

Diese Datei folgt demselben Format wie `build.prop`. Jede Zeile besteht aus
`[key]=[value]`.

### sepolicy.rule

Wenn dein Modul zusätzliche sepolicy-Patches benötigt, füge diese Regeln in
diese Datei ein. Jede Zeile in dieser Datei wird als Policy-Anweisung behandelt.

### initrc-Injection {#initrc-injection}

KernelSU bietet einen Mechanismus, um benutzerdefinierte
Android-Init-RC-Anweisungen in die `init.rc` des Systems einzuschleusen. Dadurch
können Module benutzerdefinierte Android-Dienste registrieren, Property-Trigger
setzen oder andere Aktionen der Init-Sprache ausführen, ohne die Systempartition
zu verändern.

Während des Bootvorgangs fängt das KernelSU-Kernelmodul die Systemaufrufe
`read()` und `fstat()` ab. Wenn der Android-Init-Prozess
`/system/etc/init/hw/init.rc` liest, hängt KernelSU den benutzerdefinierten
RC-Inhalt transparent an das Ende der Datei an. Der Init-Prozess parst diese
eingeschleusten Anweisungen genauso wie die ursprünglichen init.rc-Inhalte.

Auf der Userspace-Seite fasst ksud alle `.rc`-Dateien aktivierter Module zu
einer einzigen Datei `modules.rc` zusammen, die auf der Partition `/metadata`
gespeichert wird. Diese Datei wird automatisch neu erzeugt, wann immer sich der
Zustand eines Moduls ändert (Installieren, Aktivieren, Deaktivieren,
Deinstallieren usw.).

#### Modul-initrc-Dateien

Erstelle ein Unterverzeichnis `initrc/` in deinem Modulverzeichnis und lege
deine `.rc`-Dateien darin ab:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Dateien müssen die Erweiterung `.rc` haben.
- Solange das Modul aktiviert ist, werden alle `.rc`-Dateien im Verzeichnis
  `initrc/` eingebunden (Ausführungsberechtigung ist nicht erforderlich).
- Dateien werden innerhalb des Verzeichnisses in **alphabetischer Reihenfolge
  der Dateinamen** verarbeitet, Module in **alphabetischer Reihenfolge der
  Modul-IDs**.

<!-- /tip -->

#### Allgemeine initrc-Dateien

Zusätzlich zu RC-Dateien auf Modulebene kannst du `.rc`-Dateien im globalen
Verzeichnis ablegen:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Allgemeine initrc-Dateien erfordern eine Ausführungsberechtigung

Anders als beim Modulverzeichnis `initrc/` **müssen Dateien in
`/data/adb/initrc.d/` Ausführungsberechtigungen besitzen**, um eingebunden zu
werden. Nicht ausführbare `.rc`-Dateien werden stillschweigend übersprungen.

<!-- /warning -->

Allgemeine `initrc.d/`-Dateien werden vor allen RC-Dateien von Modulen
verarbeitet.

#### Beispiel

Hier ist ein Beispiel für eine `.rc`-Datei, die einen benutzerdefinierten
Android-Dienst registriert:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Wenn diese Datei unter `/data/adb/modules/mymodule/initrc/myservice.rc` abgelegt
wird, registriert sie beim Start einen Dienst namens `myservice` und startet
ihn, sobald `sys.boot_completed=1` erreicht ist.

#### Manuelles Aktualisieren

Du kannst die Neuerzeugung von `modules.rc` mit dem folgenden Befehl manuell
auslösen (Änderungen werden beim nächsten Start wirksam):

```sh
ksud initrc refresh
```

<!-- tip -->

- Die initrc-Injection erfolgt extrem früh im Bootvorgang (wenn init die init.rc
  liest), **bevor** post-fs-data und jegliche Modulskripte ausgeführt werden.
- Der eingeschleuste RC-Inhalt wird von init als Teil der ursprünglichen init.rc
  behandelt und unterstützt die gesamte Syntax der Android-Init-Sprache
  (Dienstdefinitionen, Trigger, Property-Einstellungen usw.).
- Die initrc-Injection ist im **Late-Load-Modus** **nicht verfügbar**, da die
  Systemaufruf-Hooks in diesem Modus nicht installiert werden.
- Die RC-Injection von Modulen kann deaktiviert werden, indem du beim Patchen
  des Images mit ksud den Parameter `--no-custom-rc` übergibst.

<!-- /tip -->

### preinit {#preinit}

Ein Modul kann einige Aktionen **ausführen, bevor die SELinux-Richtlinie geladen
und bevor die init.rc geparst wird**, etwa um ein Kernelmodul zu laden, ein
statisches Programm auszuführen oder in procfs/sysfs zu schreiben. Lege sie in
einem Verzeichnis `preinit/` ab, das durch `preinit/preinit.conf` beschrieben
wird:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud kopiert das gesamte Verzeichnis `preinit/` jedes aktivierten Moduls auf die
Partition `/metadata`. Beim nächsten Start führt ein im KernelSU-Kernelmodul
eingebetteter Runner die Aktionen aus, wenn die erste Init-Stufe an
`/system/bin/init selinux_setup` übergibt. Zu diesem Zeitpunkt sind `/metadata`,
`/system` und `/vendor` gemountet und `/proc`, `/sys` und `/dev` verfügbar, aber
es gibt noch keine Policy, keinen Property-Dienst und kein ueventd. Module
werden in alphabetischer Reihenfolge ihrer Modul-IDs verarbeitet.

#### preinit.conf

Eine Aktion pro Zeile. Zeilen, die mit `#` beginnen, und leere Zeilen werden
ignoriert. Argumente werden durch Leerzeichen getrennt; verwende doppelte
Anführungszeichen, um Leerzeichen in einem Argument zu erhalten, sowie `\"` /
`\\` für ein wörtliches Anführungszeichen oder einen Backslash. Variablen werden
**nicht** expandiert. Relative Pfade beziehen sich auf das preinit-Verzeichnis
des Moduls. Zeilen sind höchstens 4 KB und die Datei höchstens 64 KB lang.

| Aktion   | Syntax                            | Bedeutung                                                                                                                                                                                                                                                                                                         |
| -------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Lädt ein Kernelmodul. Undefinierte Symbole werden in den kallsyms des Kernels nachgeschlagen und vor `init_module` gebunden, sodass das Modul nicht exportierte Symbole verwenden kann; ein Modul, das keine solche Bindung benötigt, wird mit `finit_module` geladen. Parameter werden mit Leerzeichen verbunden |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Führt ein Programm aus und wartet darauf. Ein Exit-Status ungleich null gilt als Fehler. Das Programm wird standardmäßig nach 5000 ms beendet                                                                                                                                                                     |
| `write`  | `write <path> <content>`          | Schreibt `content` in eine vorhandene Datei, ohne abschließenden Zeilenumbruch. Gedacht für procfs/sysfs                                                                                                                                                                                                          |

Hänge `?` an eine Aktion an, um ihr Fehlschlagen zu ignorieren. Jede andere
fehlgeschlagene Aktion stoppt den Rest **dieses** Moduls; das nächste Modul
läuft trotzdem.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Von `exec` gestartete Programme laufen als Root mit vollen Capabilities und ohne
SELinux-Beschränkung. Ihr Arbeitsverzeichnis ist das preinit-Verzeichnis des
Moduls, Stdin ist `/dev/null` und Stdout/Stderr werden zeilenweise mit dem
Präfix `ksu_preinit[<MODID>]:` an das Kernel-Log weitergeleitet. Die Umgebung
enthält nur `KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` und
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

EINSCHRÄNKUNGEN

- Es gibt keine Shell: Nur **statisch gelinkte** Programme funktionieren,
  `/apex` ist noch nicht gemountet.
- `/dev` enthält nur die von der ersten Init-Stufe erstellten Knoten; ueventd
  läuft nicht.
- Der Firmware-Loader hat keinen Userspace-Fallback; Firmware muss direkt aus
  `/vendor/firmware` und ähnlichen Pfaden ladbar sein.
- Properties können weder gelesen noch gesetzt werden.
- Nur die Vendor-Module der ersten Stufe werden geladen. Ein `.ko`, das von
  Symbolen aus vendor_dlkm (geladen in der zweiten Stufe) abhängt, kann nicht
  geladen werden.
- Nichts darf weiterlaufen: Alle Prozesse, die beim Ende von preinit noch
  vorhanden sind, werden beendet. Die gesamte preinit-Phase ist auf 30 Sekunden
  begrenzt.
- Änderungen werden beim **nächsten Start** wirksam; ein Hot-Install führt kein
  preinit aus.
- Das Verzeichnis und `preinit.conf` (sowie die verwendeten
  `.ko`-/Programmdateien) müssen dem Benutzer root gehören und dürfen weder für
  Gruppe noch für andere beschreibbar sein. ksud kümmert sich beim Kopieren
  darum.
- ksud behält die Berechtigungsbits jeder Datei bei (abzüglich Schreibrechten
  für Gruppe/andere). Der Installer setzt Moduldateien auf `0644`, daher
  benötigen Programme, die von `exec` ausgeführt werden, ein
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Speicherplatz auf /metadata

`/metadata` ist klein (oft etwa 10 MB) und enthält auch
Verschlüsselungsschlüssel und OTA-Zustand. Daher hält ksud mindestens 8 MB frei
und verwendet höchstens 4 MB für preinit. Module werden in alphabetischer
Reihenfolge der Modul-IDs kopiert; ein Modul, das nicht passt, wird vollständig
übersprungen und der Installer gibt eine Warnung aus. Prüfe das Ergebnis mit:

```sh
ksud module preinit status
```

#### Bootloop-Schutz

Bevor der Runner eine Aktion ausführt, erhöht er einen Boot-Zähler, den ksud
löscht, wenn der Start abgeschlossen ist. Nach 3 aufeinanderfolgenden nicht
abgeschlossenen Starts wird preinit übersprungen und bleibt deaktiviert, bis
sich der preinit-Inhalt eines Moduls ändert oder du Folgendes ausführst:

```sh
ksud module preinit reset
```

preinit wird außerdem nicht im Ladegerät-Modus ausgeführt, und der abgesicherte
Modus deaktiviert alle Module, wodurch deren preinit-Inhalt für den nächsten
Start entfernt wird. Um manuell aus einem Bootloop herauszukommen, lösche
`/metadata/vold/ksu/preinit` (oder `/metadata/watchdog/ksu/preinit`,
`/metadata/ksu/preinit`, je nachdem, was existiert) aus der Recovery oder starte
mit `fastboot boot` das Stock-Image und lösche die Datei dort.

<!-- tip -->

- preinit ist im **Late-Load-Modus** und auf Geräten **nicht verfügbar**, die
  kein zweistufiges init verwenden (Geräte, die vor Android 10 mit
  system-as-root gestartet wurden).
- Wenn der laufende Kernel kein preinit ausführt (Late-Load-Modus, `preinit=0`
  oder ein ohne diese Funktion gebauter Kernel), kopiert ksud nichts nach
  `/metadata` und `ksud module preinit status` meldet die Module als
  `unsupported`.
- preinit kann vollständig über den Parameter `preinit=0` des
  KernelSU-Kernelmoduls deaktiviert werden; `ksud boot-patch` / `boot-patch-v2`
  setzen ihn mit `--no-preinit`.
- Jeder, der in `/metadata` schreiben kann, kann Code so früh ausführen.
  Installiere nur Module, denen du vertraust.

<!-- /tip -->

## Modul-Installer

Ein KernelSU-Modul-Installer ist ein als ZIP-Datei verpacktes KernelSU-Modul,
das im KernelSU-Manager geflasht werden kann. Der einfachste
KernelSU-Modul-Installer ist einfach ein als ZIP-Datei verpacktes
KernelSU-Modul.

```txt
module.zip
│
├── customize.sh                       &lt;--- (Optional, more details later)
│                                           This script will be sourced by update-binary
├── ...
├── ...  /* The rest of module's files */
│
```

<!-- warning -->

KernelSU-Module sind **NICHT** für die Installation in einer benutzerdefinierten
Recovery geeignet!

<!-- /warning -->

### Anpassung

Wenn du den Modulinstallationsprozess anpassen musst, kannst du optional ein
Skript namens `customize.sh` im Installer erstellen. Dieses Skript wird vom
Modulinstallationsskript **eingebunden** (sourced, nicht ausgeführt), nachdem
alle Dateien extrahiert und Standardberechtigungen sowie
Standard-SELinux-Kontexte (secontext) angewendet wurden. Das ist sehr nützlich,
wenn dein Modul je nach Geräte-ABI zusätzliche Einrichtung benötigt oder du
spezielle Berechtigungen/secontext für einige deiner Moduldateien festlegen
musst.

Wenn du den Installationsprozess vollständig steuern und anpassen möchtest,
deklariere `SKIPUNZIP=1` in `customize.sh`, um alle
Standardinstallationsschritte zu überspringen. Dein `customize.sh` ist dann
selbst dafür verantwortlich, alles zu installieren.

Das Skript `customize.sh` läuft in KernelSUs BusyBox-`ash`-Shell mit aktiviertem
Standalone-Modus. Die folgenden Variablen und Funktionen stehen zur Verfügung:

#### Variablen

- `KSU` (bool): Eine Variable, die kennzeichnet, dass das Skript in der
  KernelSU-Umgebung läuft; ihr Wert ist immer true. Du kannst sie verwenden, um
  zwischen KernelSU und Magisk zu unterscheiden.
- `BAKASU` (bool): Eine Variable, die kennzeichnet, dass das Skript in der
  BakaSU-Umgebung läuft; ihr Wert ist immer true.
- `KSU_VER` (string): Die Versionszeichenkette des aktuell installierten
  KernelSU (z. B. `v0.4.0`).
- `KSU_VER_CODE` (int): Der Versionscode des aktuell installierten KernelSU im
  Userspace (z. B. `10672`).
- `KSU_KERNEL_VER_CODE` (int): Der Versionscode des aktuell installierten
  KernelSU im Kernelspace (z. B. `10672`).
- `BOOTMODE` (bool): In KernelSU immer `true`.
- `MODPATH` (path): Der Pfad, in dem deine Moduldateien installiert werden
  sollen.
- `TMPDIR` (path): Ein Ort, an dem du vorübergehend Dateien speichern kannst.
- `ZIPFILE` (path): Die Installations-ZIP deines Moduls.
- `ARCH` (string): Die CPU-Architektur des Geräts. Der Wert ist entweder `arm`,
  `arm64`, `x86`, `x64` oder `riscv64`.
- `IS64BIT` (bool): `true`, wenn `$ARCH` entweder `arm64`, `x64` oder `riscv64`
  ist.
- `API` (int): Die API-Ebene (Android-Version) des Geräts (z. B. `23` für
  Android 6.0).
- `KSU_UAPI_VER` (int): Die UAPI-Version des KernelSU-Userspace (ksud) (z. B.
  `2`). Diese Version wird erhöht, wenn es inkompatible Änderungen am
  Kernel-Treiber gibt, und kann von Modulen zur Kompatibilitätsprüfung verwendet
  werden.
- `KSU_RUNTIME_MODE` (string): Der aktuelle KernelSU-Laufzeitmodus. Mögliche
  Werte sind `built-in` (auch als GKI-Modus bezeichnet, in den Kernel
  einkompiliert), `lkm` (beim Start als Kernelmodul geladen) oder `late-load`
  (nach dem Start als Kernelmodul geladen).
- `KSU_LATE_LOAD` (int?): Wenn KernelSU nach dem Start nachgeladen (late-load)
  wurde, ist diese Variable auf `1` gesetzt; andernfalls ist sie nicht gesetzt.
- `KSU_HAS_HOT_INSTALL` (bool): `true`, wenn der Installer [Hot
  Install](#hot-install) unterstützt.

<!-- warning -->

In KernelSU ist `MAGISK_VER_CODE` immer `25200` und `MAGISK_VER` immer `v25.2`.
Bitte verwende diese beiden Variablen nicht, um zu bestimmen, ob KernelSU läuft.

<!-- /warning -->

#### Funktionen

```txt
ui_print <msg>
    print <msg> to console
    Avoid using 'echo' as it will not display in custom recovery's console

abort <msg>
    print error message <msg> to console and terminate the installation
    Avoid using 'exit' as it will skip the termination cleanup steps

set_perm <target> <owner> <group> <permission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    this function is a shorthand for the following commands:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    for all files in <directory>, it will call:
       set_perm file owner group filepermission context
    for all directories in <directory> (including itself), it will call:
       set_perm dir owner group dirpermission context
```

### Hot Install {#hot-install}

Standardmäßig wird ein neu installiertes oder aktualisiertes Modul in
`/data/adb/modules_update` bereitgestellt und wirkt erst nach einem Neustart.
Wenn dein Modul nicht von etwas abhängt, das nur beim Start passiert, kann
`customize.sh` KernelSU bitten, es sofort anzuwenden:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

Die Anfrage wird zum Installationszeitpunkt ausgewertet, sodass das Modul selbst
entscheidet, ob ein Neustart nötig ist – zum Beispiel, indem es Hot Install nur
anfordert, wenn die neue Version seine `system`-Dateien nicht ändert.

Sobald der Installer (einschließlich `customize.sh` und `metainstall.sh` eines
Metamoduls) erfolgreich abgeschlossen ist, erledigt KernelSU Folgendes:

1. Ersetzt `/data/adb/modules/<id>` durch die neue Version. Das alte Verzeichnis
   wird beiseitegeschoben und erst beim nächsten Start gelöscht, sodass Prozesse
   und Mounts, die noch die alte Version verwenden, bis dahin weiter
   funktionieren.
2. Lädt die Datei `sepolicy.rule` des Moduls. Regeln werden ausschließlich
   hinzugefügt, daher bleiben Regeln, die in der neuen Version entfallen sind,
   bis zum nächsten Neustart aktiv.
3. Führt `MODULE_HOT_RUN_SCRIPT` aus – einen Pfad relativ zum Modulverzeichnis –
   auf dieselbe Weise wie Startskripte: im globalen Mount-Namespace und mit dem
   Skriptverzeichnis als Arbeitsverzeichnis. Die Ausgabe wird im Installer
   angezeigt, stdin ist `/dev/null` und `SIGPIPE` wird ignoriert, damit
   Hintergrundprozesse nicht beendet werden, wenn der Installer verschwindet.
   Der Installer wartet bis zu 30 Sekunden darauf; starte lang laufende Dienste
   im Hintergrund. Wenn das Skript nicht existiert, wird es übersprungen.
4. Lässt kein `update`-Flag zurück, sodass der Manager nicht zu einem Neustart
   auffordert.

Das Modul bleibt auch dann per Hot Install installiert, wenn das Laden von
`sepolicy.rule` fehlschlägt oder das Skript fehlschlägt bzw. in ein Timeout
läuft; prüfe die Ausgabe des Installers.

Wie bei jeder Installation wird das Modul dabei aktiviert, auch wenn die
vorherige Version deaktiviert war.

Sofort wirksam: die Moduldateien selbst, WebUI, `action.sh` und die
Informationen in `module.prop`.

Erst beim nächsten Start angewendet: Dateien unter `system` und in den übrigen
Partitionsverzeichnissen (vom Metamodul gemountet), `system.prop`, `initrc`,
`preinit` sowie die Phasen `post-fs-data.sh`, `post-mount.sh`, `service.sh` und
`boot-completed.sh`. Sie werden während eines Hot Install **nicht** ausgeführt,
laufen aber weiterhin bei jedem Start wie gewohnt. Wenn du ihre Wirkung sofort
brauchst, erledige das in `MODULE_HOT_RUN_SCRIPT`, z. B. indem du deinen Dienst
startest oder `resetprop` aufrufst.

Die alte Version wird nicht für dich gestoppt, und `uninstall.sh` wird bei
Updates nicht ausgeführt. Wenn dein Modul einen Daemon betreibt, sollte
`MODULE_HOT_RUN_SCRIPT` die alte Instanz beenden, bevor du die neue startest.

KernelSU fällt auf die Anwendung des Moduls beim nächsten Neustart zurück und
gibt den Grund aus, wenn:

- Das installierte Modul ein Metamodul ist.
- Sich das Gerät im Safe Mode befindet.
- `MODULE_HOT_RUN_SCRIPT` kein relativer Pfad zu einer Datei innerhalb des
  Moduls ist (Symlinks, die aus dem Modul herauszeigen, werden abgelehnt).
- Das Modulverzeichnis nicht ersetzt werden kann.

## Startskripte

In KernelSU werden Skripte nach ihrem Ausführungsmodus in zwei Typen unterteilt:
post-fs-data-Modus und late_start-Service-Modus.

- post-fs-data-Modus
  - Diese Phase ist BLOCKIEREND. Der Startvorgang wird angehalten, bis die
    Ausführung abgeschlossen ist oder 10 Sekunden vergangen sind.
  - Skripte werden ausgeführt, bevor Module gemountet werden. Dadurch kann ein
    Modulentwickler seine Module dynamisch anpassen, bevor sie gemountet werden.
  - Diese Phase findet vor dem Start von Zygote statt, also praktisch bevor in
    Android alles läuft.
  - **WARNUNG:** Die Verwendung von `setprop` führt zu einem Deadlock beim
    Startvorgang! Verwende stattdessen bitte
    `resetprop -n <prop_name> <prop_value>`.
  - **Führe Skripte in diesem Modus nur aus, wenn es nötig ist**.
- late_start-Service-Modus
  - Diese Phase ist NICHT BLOCKIEREND. Dein Skript läuft parallel zum restlichen
    Startvorgang.
  - **Dies ist die empfohlene Phase für die meisten Skripte**.

In KernelSU werden Startskripte nach ihrem Speicherort in zwei Typen unterteilt:
allgemeine Skripte und Modulskripte.

- Allgemeine Skripte
  - Abgelegt in `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` oder `/data/adb/boot-completed.d`.
  - Nur ausgeführt, wenn das Skript als ausführbar markiert ist
    (`chmod +x script.sh`).
  - Skripte in `post-fs-data.d` laufen im post-fs-data-Modus, Skripte in
    `service.d` laufen im late_start-Service-Modus.
  - Module sollten bei der Installation **KEINE** allgemeinen Skripte
    hinzufügen.
- Modulskripte
  - Im eigenen Ordner des Moduls abgelegt.
  - Nur ausgeführt, wenn das Modul aktiviert ist.
  - `post-fs-data.sh` läuft im post-fs-data-Modus, `service.sh` im
    late_start-Service-Modus, `boot-completed.sh` bei abgeschlossenem Start und
    `post-mount.sh`, sobald OverlayFS gemountet ist.

Alle Startskripte laufen in KernelSUs BusyBox-`ash`-Shell mit aktiviertem
Standalone-Modus.

### Erklärung des Startskript-Ablaufs

Der folgende relevante Startablauf für Android (einige Teile sind ausgelassen),
einschließlich der Vorgänge von KernelSU (durch führende Sternchen markiert),
hilft dir, den Zweck dieser Modulskripte besser zu verstehen:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -&gt; read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -&gt; boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

Wenn du dich für die Android Init Language interessierst, empfiehlt es sich, die
[Dokumentation](https://android.googlesource.com/platform/system/core/+/master/init/README.md)
zu lesen.

## Soft-Reboot {#soft-reboot}

KernelSU unterstützt einen emulierten Soft-Reboot (`ksud soft-reboot` oder
**Soft Restart** im Manager), der den Android-Userspace neu startet und die
Userspace-Startphasen erneut durchläuft, ohne den Kernel neu zu starten. Dadurch
werden ausstehende Modulinstallationen, -aktualisierungen, -entfernungen und
Aktivierungs-/Deaktivierungsänderungen angewendet, einschließlich im
[Late-Load-Modus](#late-load-mode), in dem ein vollständiger Neustart das
Kernelmodul entladen würde.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Da init nicht neu gestartet wird, werden `preinit` und die `initrc`-Injektion
bei einem Soft-Reboot nicht erneut ausgeführt (Änderungen daran werden erst beim
nächsten vollständigen Neustart wirksam), und zuvor geladene
`sepolicy.rule`-Anweisungen bleiben im Kernel aktiv, während neue Regeln
hinzugefügt werden.

### emulated-soft-reboot.sh

Module können ein Skript `emulated-soft-reboot.sh` bereitstellen, um vor dem
Stoppen der Userspace-Dienste und dem erneuten Lauf von `post-fs-data`
aufzuräumen (zum Beispiel Daemons zu beenden oder Ressourcen freizugeben).
Allgemeine ausführbare Skripte können auch in
`/data/adb/emulated-soft-reboot.d/` abgelegt werden.

Skripte laufen im globalen Mount-Namespace unter BusyBox-`ash` im
Standalone-Modus mit den Standard-Umgebungsvariablen für Modulskripte, in der
üblichen Phasenreihenfolge: `emulated-soft-reboot.d/` -> Metamodul -> aktivierte
reguläre Module. Alle Skripte in dieser Phase teilen sich ein Timeout von 5
Sekunden; sobald es abläuft, stellt `ksud` das Warten ein, ohne noch laufende
Skripte zu beenden.

## Late-Load-Modus {#late-load-mode}

Zusätzlich zum oben beschriebenen Standard-Startablauf unterstützt KernelSU
einen **Late-Load-Modus** für LKM-Szenarien (Loadable Kernel Module). In diesem
Modus wird das KernelSU-Kernelmodul **nach dem vollständigen Hochfahren des
Systems** geladen und nicht während des init-Prozesses.

### Wann findet Late-Load statt?

Late-Load wird durch Ausführen des Befehls `ksud late-load` ausgelöst. Dieser
Befehl:

1. Erkennt die aktuelle KMI-Version und lädt die entsprechende `kernelsu.ko` aus
   den eingebetteten Assets.
2. Führt die Modulinitialisierung durch (SELinux-Regeln, Allowlist, Funktionen
   usw.), die normalerweise beim Start erfolgen würde.

Da das System bereits vollständig läuft, sind bestimmte Startmechanismen nicht
verfügbar oder nicht erforderlich.

### Unterschiede zum Standard-Start

| Verhalten                                              | Standard-Start |           Late-Load-Modus           |
| ------------------------------------------------------ | :------------: | :---------------------------------: |
| Kernelmodul von init (PID 1) geladen                   |       Ja       |    Nein (nach dem Start geladen)    |
| initrc-Injektion (`.rc`-Dateien des Moduls in init.rc) |       Ja       |           Nicht verfügbar           |
| preinit (Modul-`preinit/preinit.conf`)                 |       Ja       |           Nicht verfügbar           |
| kprobe-Hooks für ksud (execve/read/fstat/input)        |       Ja       |            Übersprungen             |
| Safe-Mode-Erkennung (Lautstärketaste)                  |       Ja       |          Immer deaktiviert          |
| Startprotokoll-Erfassung (logcat/dmesg)                |       Ja       |            Übersprungen             |
| Magisk-Koexistenzprüfung                               |       Ja       |            Übersprungen             |
| An den Kernel gemeldetes `post-fs-data`-Ereignis       |       Ja       |            Übersprungen             |
| An den Kernel gemeldetes `boot-completed`-Ereignis     |       Ja       |     Direkt während init gesetzt     |
| Skripte `post-fs-data.sh` / `post-fs-data.d/`          |       Ja       | Ersetzt durch die `late-load`-Phase |
| Laden von `system.prop`                                |       Ja       |                 Ja                  |
| OverlayFS-Mount (Metamodul)                            |       Ja       |                 Ja                  |
| Skripte `post-mount.sh` / `post-mount.d/`              |       Ja       |                 Ja                  |
| Skripte `service.sh` / `service.d/`                    |       Ja       |                 Ja                  |
| Skripte `boot-completed.sh` / `boot-completed.d/`      |       Ja       |                 Ja                  |
| Umgebungsvariable `KSU_LATE_LOAD`                      | Nicht gesetzt  |           Auf `1` gesetzt           |
| Kernel-Info-Flag `0x4`                                 | Nicht gesetzt  |               Gesetzt               |

### Reihenfolge der Skriptausführung

Im Late-Load-Modus lautet die Reihenfolge der Skriptausführung:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Late-Load-spezifische Skripte

Module können ein Skript `late-load.sh` bereitstellen, das **nur** im
Late-Load-Modus als Ersatz für `post-fs-data.sh` läuft. Dieses Skript läuft vor
dem OverlayFS-Mount, ähnlich wie `post-fs-data.sh` im Standardablauf.

Zusätzlich können allgemeine Skripte in `/data/adb/late-load.d/` abgelegt
werden, um in dieser Phase ausgeführt zu werden.

### Late-Load-Modus in Skripten erkennen

Module können den Late-Load-Modus erkennen, indem sie die Umgebungsvariable
`KSU_LATE_LOAD` prüfen:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Dadurch können Module ihr Verhalten entsprechend anpassen, zum Beispiel Vorgänge
überspringen, die nur beim frühen Start benötigt werden.
