---
sidebar: { parent: /kernelsu/module }
description: Metamodule sind einsteckbare KernelSU-Module, die steuern, wie reguläre Module gemountet und installiert werden. Erfahre, wie du ein solches Modul wie meta-overlayfs verwendest oder ein eigenes erstellst.
---

# Metamodul

Metamodule sind eine revolutionäre Funktion von KernelSU, die zentrale
Fähigkeiten des Modulsystems vom Kern in einsteckbare Module verlagert. Dieser
Architekturwandel bewahrt die Stabilität und Sicherheit von KernelSU und
eröffnet gleichzeitig größeres Innovationspotenzial für das Modul-Ökosystem.

## Was ist ein Metamodul?

Ein Metamodul ist ein spezieller Typ von KernelSU-Modul, der
Kern-Infrastrukturfunktionen für das Modulsystem bereitstellt. Anders als
reguläre Module, die Systemdateien verändern, steuern Metamodule, *wie* reguläre
Module installiert und gemountet werden.

Metamodule sind ein pluginbasierter Erweiterungsmechanismus, der eine
vollständige Anpassung der Modulverwaltungsinfrastruktur von KernelSU
ermöglicht. Indem KernelSU die Mount- und Installationslogik an Metamodule
delegiert, vermeidet es einen fragilen Erkennungspunkt und ermöglicht zugleich
vielfältige Implementierungsstrategien.

**Wesentliche Merkmale:**

- **Infrastrukturrolle**: Metamodule stellen Dienste bereit, von denen reguläre
  Module abhängen
- **Einzelinstanz**: Es kann jeweils nur ein Metamodul installiert sein
- **Bevorzugte Ausführung**: Skripte von Metamodulen laufen vor denen regulärer
  Module
- **Spezielle Hooks**: Stellt drei Hook-Skripte für Installation, Mounten und
  Bereinigung bereit

## Warum Metamodule?

Herkömmliche Root-Lösungen betten die Mount-Logik fest in ihren Kern ein,
wodurch sie leichter zu erkennen und schwerer weiterzuentwickeln sind. Die
Metamodul-Architektur von KernelSU löst diese Probleme durch die Trennung von
Zuständigkeiten.

**Strategische Vorteile:**

- **Kleinere Erkennungsfläche**: KernelSU selbst führt keine Mounts durch,
  wodurch sich Erkennungsvektoren verringern
- **Stabilität**: Der Kern bleibt stabil, während sich die
  Mount-Implementierungen weiterentwickeln können
- **Innovation**: Die Community kann alternative Mount-Strategien entwickeln,
  ohne KernelSU zu forken
- **Auswahl**: Benutzer können die Implementierung wählen, die am besten zu
  ihren Bedürfnissen passt

**Flexibilität beim Mounten:**

- **Kein Mounten**: Für Benutzer mit ausschließlich mountlosen Modulen entfällt
  der Mount-Aufwand vollständig
- **OverlayFS-Mounting**: Traditioneller Ansatz mit Unterstützung für eine
  beschreibbare Schicht (über `meta-overlayfs`)
- **Magic Mount**: Magisk-kompatibles Mounten für bessere App-Kompatibilität
- **Benutzerdefinierte Implementierungen**: FUSE-basierte Overlays, eigene
  VFS-Mounts oder völlig neue Ansätze

**Über das Mounten hinaus:**

- **Erweiterbarkeit**: Funktionen wie Kernelmodul-Unterstützung hinzufügen, ohne
  den KernelSU-Kern zu verändern
- **Modularität**: Implementierungen unabhängig von KernelSU-Releases
  aktualisieren
- **Anpassung**: Spezialisierte Lösungen für bestimmte Geräte oder
  Anwendungsfälle erstellen

<!-- warning title -->

WICHTIG

Ohne installiertes Metamodul werden Module **NICHT** gemountet. Bei einer
frischen KernelSU-Installation muss ein Metamodul (etwa `meta-overlayfs`)
installiert werden, damit Module funktionieren.

<!-- /warning -->

## Für Benutzer

### Ein Metamodul installieren

Installiere ein Metamodul genauso wie reguläre Module:

1. Lade die ZIP-Datei des Metamoduls herunter (z. B. `meta-overlayfs.zip`)
2. Öffne die KernelSU Manager-App
3. Tippe auf die schwebende Aktionsschaltfläche (➕)
4. Wähle die ZIP-Datei des Metamoduls aus
5. Starte dein Gerät neu

Das Metamodul `meta-overlayfs` ist die offizielle Referenzimplementierung, die
herkömmliches OverlayFS-basiertes Modul-Mounting mit ext4-Image-Unterstützung
bereitstellt.

### Aktives Metamodul prüfen

Auf der Seite „Module“ der KernelSU Manager-App kannst du prüfen, welches
Metamodul gerade aktiv ist. Das aktive Metamodul wird in deiner Modulliste mit
seiner besonderen Kennzeichnung angezeigt.

### Ein Metamodul deinstallieren

<!-- danger title -->

WARNUNG

Das Deinstallieren eines Metamoduls betrifft **ALLE** Module. Nach dem Entfernen
werden Module nicht mehr gemountet, bis du ein anderes Metamodul installierst.

<!-- /danger -->

So deinstallierst du es:

1. Öffne KernelSU Manager
2. Suche das Metamodul in deiner Modulliste
3. Tippe auf Deinstallieren (du siehst eine besondere Warnung)
4. Bestätige die Aktion
5. Starte dein Gerät neu

Nach der Deinstallation solltest du ein anderes Metamodul installieren, wenn
Module weiter funktionieren sollen.

### Beschränkung auf ein einzelnes Metamodul

Es kann jeweils nur ein Metamodul installiert sein. Wenn du ein zweites
Metamodul installieren möchtest, verhindert KernelSU die Installation, um
Konflikte zu vermeiden.

So wechselst du das Metamodul:

1. Deinstalliere alle regulären Module
2. Deinstalliere das aktuelle Metamodul
3. Neu starten
4. Installiere das neue Metamodul
5. Installiere deine regulären Module erneut
6. Starte erneut neu

## Für Modulentwickler

Wenn du reguläre KernelSU-Module entwickelst, musst du dir über Metamodule keine
großen Gedanken machen. Deine Module funktionieren, solange Benutzer ein
kompatibles Metamodul (wie `meta-overlayfs`) installiert haben.

**Was du wissen musst:**

- **Mounten erfordert ein Metamodul**: Das Verzeichnis `system` in deinem Modul
  wird nur gemountet, wenn der Benutzer ein Metamodul installiert hat, das
  Mounting bereitstellt
- **Keine Codeänderungen nötig**: Bestehende Module funktionieren ohne Anpassung
  weiter

<!-- tip -->

Wenn du mit der Magisk-Modulentwicklung vertraut bist, funktionieren deine
Module in KernelSU genauso, sobald ein Metamodul installiert ist, da es
Magisk-kompatibles Mounting bereitstellt.

<!-- /tip -->

## Für Metamodul-Entwickler

Mit einem Metamodul kannst du anpassen, wie KernelSU Module installiert, mountet
und deinstalliert.

### Grundlegende Anforderungen

Ein Metamodul wird durch eine besondere Eigenschaft in seiner `module.prop`
gekennzeichnet:

```txt
id=meta-example
name=My Custom Metamodule
version=1.0
versionCode=1
author=Your Name
description=Custom module mounting implementation
metamodule=1
```

**Wichtige Anforderungen:**

- Die Eigenschaft `metamodule=1` (oder `metamodule=true`) kennzeichnet das Modul
  als Metamodul. Ohne diese Eigenschaft wird das Modul als reguläres Modul
  behandelt.
- **Namenskonvention**: Es wird dringend empfohlen, die ID deines Metamoduls mit
  `meta-` beginnen zu lassen (z. B. `meta-overlayfs`, `meta-magicmount`,
  `meta-custom`). Das hilft Benutzern, Metamodule leicht zu erkennen, und
  verhindert Namenskonflikte mit regulären Modulen.

### Dateistruktur

Aufbau eines Metamoduls:

```txt
meta-example/
├── module.prop              (must include metamodule=1)
│
│      *** Metamodule-specific hooks ***
├── metamount.sh             (optional: custom mount handler)
├── metainstall.sh           (optional: installation hook for regular modules)
├── metauninstall.sh         (optional: cleanup hook for regular modules)
│
│      *** Standard module files (all optional) ***
├── customize.sh             (installation customization)
├── post-fs-data.sh          (post-fs-data stage script)
├── service.sh               (late_start service script)
├── boot-completed.sh        (boot completed script)
├── emulated-soft-reboot.sh  (soft reboot script)
├── uninstall.sh             (metamodule's own uninstallation script)
└── [any additional files]
```

Metamodule können neben ihren speziellen Metamodul-Hooks alle Standardfunktionen
von Modulen (Lebenszyklus-Skripte usw.) nutzen.

### Hook-Skripte

Metamodule können bis zu drei spezielle Hook-Skripte bereitstellen:

#### 1. metamount.sh – Mount-Handler

**Zweck**: Steuert, wie Module während des Bootvorgangs gemountet werden.

**Ausführungszeitpunkt**: Siehe [Ausführungsreihenfolge](#execution-order)
unten.

**Umgebungsvariablen:**

- `MODDIR`: Der Verzeichnispfad des Metamoduls (z. B.
  `/data/adb/modules/meta-example`)
- Alle standardmäßigen KernelSU-Umgebungsvariablen

**Aufgaben:**

- Alle aktivierten Module systemlos mounten
- Auf `skip_mount`-Flags prüfen
- Modulspezifische Mount-Anforderungen behandeln

<!-- danger title -->

ENTSCHEIDENDE ANFORDERUNG

Bei Mount-Vorgängen **MUSST** du den Quell-/Gerätenamen auf `"KSU"` setzen.
Dadurch werden Mounts als zu KernelSU gehörend identifiziert.

**Beispiel (korrekt):**

```sh
mount -t overlay -o lowerdir=/lower,upperdir=/upper,workdir=/work KSU /target
```

**Für moderne Mount-APIs** setze die Quellzeichenkette:

```rust
fsconfig_set_string(fs, "source", "KSU")?;
```

Dies ist unerlässlich, damit KernelSU seine Mounts ordnungsgemäß identifizieren
und verwalten kann.

<!-- /danger -->

**Beispielskript:**

```sh
#!/system/bin/sh
MODDIR="${0%/*}"

# Example: Simple bind mount implementation
for module in /data/adb/modules/*; do
    if [ -f "$module/disable" ] || [ -f "$module/skip_mount" ]; then
        continue
    fi

    if [ -d "$module/system" ]; then
        # Mount with source=KSU (REQUIRED!)
        mount -o bind,dev=KSU "$module/system" /system
    fi
done
```

#### 2. metainstall.sh – Installations-Hook

**Zweck**: Anpassen, wie reguläre Module installiert werden.

<!-- warning -->

Wenn das Metamodul `metainstall.sh` bereitstellt, **muss es `install_module` in
diesem Skript aufrufen**. Andernfalls führt der Installer die `customize.sh` des
regulären Modulpakets nicht aus.

<!-- /warning -->

**Ausführungszeitpunkt**: Während der Modulinstallation, nachdem die Dateien
entpackt wurden, aber bevor die Installation abgeschlossen ist. Dieses Skript
wird vom integrierten Installer **eingebunden** (nicht ausgeführt), ähnlich wie
`customize.sh`.

**Umgebungsvariablen und Funktionen:**

Dieses Skript erbt alle Variablen und Funktionen aus der integrierten
`install.sh`:

- **Variablen**: `MODPATH`, `TMPDIR`, `ZIPFILE`, `ARCH`, `API`, `IS64BIT`,
  `KSU`, `KSU_VER`, `KSU_VER_CODE`, `KSU_UAPI_VER`, `KSU_RUNTIME_MODE`,
  `KSU_LATE_LOAD`, `BOOTMODE` usw.

- **Funktionen**:
  - `ui_print <msg>` – Meldung in der Konsole ausgeben
  - `abort <msg>` – Fehler ausgeben und Installation abbrechen
  - `set_perm <target> <owner> <group> <permission> [context]` –
    Dateiberechtigungen setzen
  - `set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]`
  - `install_module` – Integrierten Modulinstallationsprozess aufrufen

**Anwendungsfälle:**

- Moduldateien vor oder nach der integrierten Installation verarbeiten
  (`install_module` aufrufen, wenn du bereit bist)
- Moduldateien verschieben
- Modulkompatibilität prüfen
- Spezielle Verzeichnisstrukturen einrichten
- Modulspezifische Ressourcen initialisieren

**Hinweis**: Dieses Skript wird **NICHT** aufgerufen, wenn das Metamodul selbst
installiert wird.

**Hot Install**: KernelSU wendet
[Hot-Install](/kernelsu/module#hot-install)-Anfragen selbst an, nachdem
`metainstall.sh` zurückgekehrt ist. Wenn dein Metamodul ein eigenes Hot-Install
implementiert, überspringe es, wenn `KSU_HAS_HOT_INSTALL` `true` ist.

#### 3. metauninstall.sh – Bereinigungs-Hook

**Zweck**: Ressourcen bereinigen, wenn reguläre Module deinstalliert werden.

**Ausführungszeitpunkt**: Während der Moduldeinstallation, bevor das
Modulverzeichnis entfernt wird.

**Umgebungsvariablen:**

- `MODULE_ID`: Die ID des Moduls, das gerade deinstalliert wird

**Anwendungsfälle:**

- Dateien verarbeiten
- Symlinks bereinigen
- Zugewiesene Ressourcen freigeben
- Interne Nachverfolgung aktualisieren

**Beispielskript:**

```sh
#!/system/bin/sh
# Called when uninstalling regular modules
MODULE_ID="$1"
IMG_MNT="/data/adb/metamodule/mnt"

# Remove module files from image
if [ -d "$IMG_MNT/$MODULE_ID" ]; then
    rm -rf "$IMG_MNT/$MODULE_ID"
fi
```

### Ausführungsreihenfolge {#execution-order}

Das Verständnis der Ausführungsreihenfolge beim Start ist für die
Metamodul-Entwicklung entscheidend:

```txt
post-fs-data stage:
  1. Common post-fs-data.d scripts execute
  2. Prune modules, restorecon, load sepolicy.rule
  3. Metamodule's post-fs-data.sh executes (if exists)
  4. Regular modules' post-fs-data.sh execute
  5. Load system.prop
  6. Metamodule's metamount.sh executes
     └─&gt; Mounts all modules systemlessly
  7. post-mount.d stage runs
     - Common post-mount.d scripts
     - Metamodule's post-mount.sh (if exists)
     - Regular modules' post-mount.sh

service stage:
  1. Common service.d scripts execute
  2. Metamodule's service.sh executes (if exists)
  3. Regular modules' service.sh execute

boot-completed stage:
  1. Common boot-completed.d scripts execute
  2. Metamodule's boot-completed.sh executes (if exists)
  3. Regular modules' boot-completed.sh execute
```

**Wichtige Punkte:**

- `metamount.sh` läuft **NACH** allen post-fs-data-Skripten (sowohl des
  Metamoduls als auch der regulären Module)
- Lebenszyklus-Skripte des Metamoduls (`post-fs-data.sh`, `service.sh`,
  `boot-completed.sh`, `emulated-soft-reboot.sh`) laufen immer vor den Skripten
  regulärer Module
- Gemeinsame Skripte in `.d`-Verzeichnissen laufen vor den Metamodul-Skripten
- Die `post-mount`-Phase läuft nach Abschluss des Mountens
- Während eines [Soft-Reboots](/kernelsu/module#soft-reboot) läuft die
  `emulated-soft-reboot`-Phase, bevor Userspace-Dienste beendet werden und bevor
  `post-fs-data` und `metamount.sh` erneut ausgeführt werden

### Symlink-Mechanismus

Bei der Installation eines Metamoduls erstellt KernelSU einen Symlink:

```sh
/data/adb/metamodule -> /data/adb/modules/<metamodule_id>
```

Dies bietet einen stabilen Pfad für den Zugriff auf das aktive Metamodul,
unabhängig von dessen ID.

**Vorteile:**

- Konsistenter Zugriffspfad
- Einfache Erkennung des aktiven Metamoduls
- Vereinfacht die Konfiguration

### Praxisbeispiel: meta-overlayfs

Das Metamodul `meta-overlayfs` ist die offizielle Referenzimplementierung. Es
zeigt bewährte Vorgehensweisen für die Metamodul-Entwicklung.

#### Architektur

`meta-overlayfs` nutzt eine **Dual-Directory-Architektur**:

1. **Metadatenverzeichnis**: `/data/adb/modules/`
   - Enthält `module.prop`, `disable` und `skip_mount` als Markierungen
   - Schnell beim Start zu scannen
   - Geringer Speicherbedarf

2. **Inhaltsverzeichnis**: `/data/adb/metamodule/mnt/`
   - Enthält die eigentlichen Moduldateien (system, vendor, product usw.)
   - In einem ext4-Image (`modules.img`) gespeichert
   - Speicheroptimiert durch ext4-Funktionen

#### Implementierung von metamount.sh

So implementiert `meta-overlayfs` den Mount-Handler:

```sh
#!/system/bin/sh
MODDIR="${0%/*}"
IMG_FILE="$MODDIR/modules.img"
MNT_DIR="$MODDIR/mnt"

# Mount ext4 image if not already mounted
if ! mountpoint -q "$MNT_DIR"; then
    mkdir -p "$MNT_DIR"
    mount -t ext4 -o loop,rw,noatime "$IMG_FILE" "$MNT_DIR"
fi

# Set environment variables for dual-directory support
export MODULE_METADATA_DIR="/data/adb/modules"
export MODULE_CONTENT_DIR="$MNT_DIR"

# Execute the mount binary
# (The actual mounting logic is in a Rust binary)
"$MODDIR/meta-overlayfs"
```

#### Hauptfunktionen

**Overlayfs-Mounting:**

- Nutzt Kernel-Overlayfs für echte systemlose Änderungen
- Unterstützt mehrere Partitionen (system, vendor, product, system_ext, odm,
  oem)
- Unterstützung für eine beschreibbare Schicht über `/data/adb/modules/.rw/`

**Quellidentifikation:**

```rust
// From meta-overlayfs/src/mount.rs
fsconfig_set_string(fs, "source", "KSU")?;  // REQUIRED!
```

Dadurch wird `dev=KSU` für alle Overlay-Mounts gesetzt, was eine korrekte
Identifikation ermöglicht.

### Bewährte Vorgehensweisen

Bei der Entwicklung von Metamodulen:

1. **Setze bei Mount-Vorgängen immer die Quelle auf "KSU"** – das Kernel-umount
   und zygisksu-umount benötigen dies, um korrekt auszuhängen
2. **Fehler sauber behandeln** – Bootvorgänge sind zeitkritisch
3. **Standard-Flags beachten** – unterstütze `skip_mount` und `disable`
4. **Vorgänge protokollieren** – nutze `echo` oder Logging zum Debuggen
5. **Gründlich testen** – Mount-Fehler können Bootloops verursachen
6. **Verhalten dokumentieren** – erkläre klar, was dein Metamodul tut
7. **Migrationspfade bereitstellen** – hilf Benutzern beim Wechsel von anderen
   Lösungen

### Dein Metamodul testen

Vor der Veröffentlichung:

1. **Installation testen** – in einer sauberen KernelSU-Umgebung
2. **Mounting prüfen** – mit verschiedenen Modultypen
3. **Kompatibilität prüfen** – mit gängigen Modulen
4. **Deinstallation und Bereinigung testen**
5. **Boot-Leistung prüfen** (metamount.sh blockiert!)
6. **Ordnungsgemäße Fehlerbehandlung sicherstellen**, um Bootloops zu vermeiden

## Häufig gestellte Fragen

### Brauche ich ein Metamodul?

**Für Benutzer**: Nur wenn du Module verwenden möchtest, die gemountet werden
müssen. Wenn du nur Module nutzt, die Skripte ausführen, ohne Systemdateien zu
verändern, brauchst du kein Metamodul.

**Für Modulentwickler**: Nein, du entwickelst Module wie gewohnt. Benutzer
brauchen nur dann ein Metamodul, wenn dein Modul gemountet werden muss.

**Für fortgeschrittene Benutzer**: Nur wenn du das Mount-Verhalten anpassen oder
alternative Mount-Implementierungen erstellen möchtest.

### Kann ich mehrere Metamodule haben?

Nein. Es kann jeweils nur ein Metamodul installiert sein. Das verhindert
Konflikte und gewährleistet ein vorhersehbares Verhalten.

### Was passiert, wenn ich mein einziges Metamodul deinstalliere?

Module werden nicht mehr gemountet. Dein Gerät startet normal, aber
Moduländerungen werden erst wirksam, wenn du ein anderes Metamodul installierst.

### Ist meta-overlayfs erforderlich?

Nein. Es bietet Standard-Overlayfs-Mounting, das mit den meisten Modulen
kompatibel ist. Du kannst ein eigenes Metamodul erstellen, wenn du anderes
Verhalten benötigst.

## Siehe auch

- [Modulanleitung](/kernelsu/module) – Allgemeine Modulentwicklung
- [Unterschiede zu Magisk](/kernelsu/difference-with-magisk) – Vergleich von
  KernelSU und Magisk
- [Build-Anleitung](/guide/build) – KernelSU aus dem Quellcode bauen
