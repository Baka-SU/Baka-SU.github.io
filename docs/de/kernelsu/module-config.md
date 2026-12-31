---
sidebar: { parent: /kernelsu/module }
description: Integrierte Schlüssel-Wert-Konfiguration für KernelSU-Module mit persistenten und temporären Werten, die über den Befehl ksud module config verwaltet werden.
---

# Modulkonfiguration

KernelSU bietet ein integriertes Konfigurationssystem, mit dem Module
persistente oder temporäre Schlüssel-Wert-Einstellungen speichern können. Die
Konfigurationen werden in einem Binärformat unter
`/data/adb/ksu/module_configs/<module_id>/` gespeichert und haben die folgenden
Eigenschaften:

## Konfigurationstypen

- **Persistente Konfiguration** (`persist.config`): Überlebt Neustarts und
  bleibt erhalten, bis sie ausdrücklich gelöscht wird oder das Modul
  deinstalliert wird
- **Temporäre Konfiguration** (`tmp.config`): Wird bei jedem Start während der
  post-fs-data-Phase automatisch geleert

Beim Lesen von Konfigurationen haben temporäre Werte Vorrang vor persistenten
Werten für denselben Schlüssel.

## Konfiguration in Modulskripten verwenden

Alle Modulskripte (`post-fs-data.sh`, `service.sh`, `boot-completed.sh` usw.)
laufen mit der Umgebungsvariablen `KSU_MODULE`, die auf die Modul-ID gesetzt
ist. Du kannst die Befehle `ksud module config` verwenden, um die Konfiguration
deines Moduls zu verwalten:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## Validierungsgrenzen

Das Konfigurationssystem erzwingt die folgenden Grenzen:

- **Maximale Schlüssellänge**: 256 Bytes
- **Maximale Wertlänge**: 1 MB (1048576 Bytes)
- **Maximale Konfigurationseinträge**: 32 pro Modul
- **Schlüsselformat**: Muss `^[a-zA-Z][a-zA-Z0-9._-]+$` entsprechen (wie die
  Modul-ID)
  - Muss mit einem Buchstaben beginnen (a–z, A–Z)
  - Darf Buchstaben, Zahlen, Punkte (`.`), Unterstriche (`_`) oder Bindestriche
    (`-`) enthalten
  - Mindestlänge: 2 Zeichen
- **Wertformat**: Keine Einschränkungen – darf beliebige UTF-8-Zeichen
  enthalten, einschließlich Zeilenumbrüchen, Steuerzeichen usw.
  - Wird im Binärformat mit Längenpräfix gespeichert, was eine sichere
    Verarbeitung aller Daten gewährleistet

## Lebenszyklus

- **Beim Start**: Alle temporären Konfigurationen werden während der
  post-fs-data-Phase geleert
- **Beim Deinstallieren eines Moduls**: Alle Konfigurationen (sowohl persistent
  als auch temporär) werden automatisch entfernt
- Konfigurationen werden in einem Binärformat mit der Magic Number `0x4b53554d`
  („KSUM“) und Versionsprüfung gespeichert

## Anwendungsfälle

Das Konfigurationssystem eignet sich besonders für:

- **Benutzereinstellungen**: Speichere Moduleinstellungen, die Benutzer über
  WebUI oder Aktionsskripte konfigurieren
- **Feature-Flags**: Aktiviere/deaktiviere Modulfunktionen, ohne neu zu
  installieren
- **Laufzeitzustand**: Verfolge temporäre Zustände, die bei einem Neustart
  zurückgesetzt werden sollen (temporäre Konfiguration verwenden)
- **Installationseinstellungen**: Merke dir Entscheidungen, die während der
  Modulinstallation getroffen wurden
- **Komplexe Daten**: Speichere JSON, mehrzeiligen Text, Base64-kodierte Daten
  oder beliebige strukturierte Inhalte (bis zu 1 MB)

<!-- tip title -->

BEWÄHRTE VORGEHENSWEISEN

- Verwende persistente Konfigurationen für Benutzereinstellungen, die Neustarts
  überstehen sollen
- Verwende temporäre Konfigurationen für Laufzeitzustände oder Feature-Schalter,
  die beim Start zurückgesetzt werden sollen
- Validiere Konfigurationswerte in deinen Skripten, bevor du sie verwendest
- Verwende den Befehl `ksud module config list`, um Konfigurationsprobleme zu
  debuggen

<!-- /tip -->

## Erweiterte Funktionen

Das Modulkonfigurationssystem bietet spezielle Konfigurationsschlüssel für
erweiterte Anwendungsfälle:

### Modulbeschreibung überschreiben {#overriding-module-description}

Du kannst das Feld `description` aus `module.prop` dynamisch überschreiben,
indem du den Konfigurationsschlüssel `override.description` setzt:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Beim Abrufen der Modulliste ersetzt `override.description`, sofern vorhanden,
die ursprüngliche Beschreibung aus `module.prop`. Das ist nützlich für:
- Dynamische Statusinformationen in der Modulbeschreibung anzuzeigen
- Benutzern Details der Laufzeitkonfiguration anzuzeigen
- Die Beschreibung ohne Neuinstallation an den Modulzustand anzupassen

### Verwaltete Funktionen deklarieren

Module können mit dem Konfigurationsmuster `manage.<feature>` deklarieren,
welche KernelSU-Funktionen sie verwalten. Die unterstützten Funktionen
entsprechen dem internen Enum `FeatureId` von KernelSU:

**Unterstützte Funktionen:**
- `su_compat` – SU-Kompatibilitätsmodus
- `kernel_umount` – Automatisches Aushängen durch den Kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Funktionsweise:**
- Das Vorhandensein eines Schlüssels `manage.<feature>` zeigt an, dass das Modul
  diese Funktion verwaltet
- Der Wert gibt den gewünschten Zustand an: `true`/`1` für aktiviert,
  `false`/`0` (oder ein anderer Wert) für deaktiviert
- Um eine Funktion nicht mehr zu verwalten, lösche den Konfigurationsschlüssel
  vollständig

Verwaltete Funktionen werden über die Modullisten-API als Feld `managedFeatures`
(kommagetrennte Zeichenkette) bereitgestellt. Dies ermöglicht:
- Dass der KernelSU-Manager erkennt, welche Module welche KernelSU-Funktionen
  verwalten
- Die Vermeidung von Konflikten, wenn mehrere Module dieselbe Funktion verwalten
  möchten
- Eine bessere Koordination zwischen Modulen und der Kernfunktionalität von
  KernelSU

<!-- warning title -->

NUR UNTERSTÜTZTE FUNKTIONEN

Verwende nur die oben aufgeführten vordefinierten Funktionsnamen (`su_compat`,
`kernel_umount`). Diese entsprechen tatsächlichen internen KernelSU-Funktionen.
Andere Funktionsnamen verursachen keine Fehler, erfüllen aber keinen
funktionalen Zweck.

<!-- /warning -->
