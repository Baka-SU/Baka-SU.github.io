---
sidebar: { parent: /kernelsu/module }
description: Einmal-Skripte sind ZIP-Dateien im Modulformat, die der KernelSU-Manager einmalig in einer Root-Shell ausführt, anstatt sie zu installieren. Behandelt Paketaufbau, params.json und Veröffentlichung.
---

# Einmal-Skripte

Ein Einmal-Skript ist eine ZIP-Datei, die der KernelSU-Manager **einmalig
ausführt**, anstatt sie zu installieren. Sie ist wie ein Modul verpackt, aber
nichts bleibt auf dem Gerät: Der Manager entpackt die ZIP-Datei in ein privates
Verzeichnis, fragt die deklarierten Parameter ab, zeigt den Quellcode von
`action.sh` an und führt das Skript in einer Root-Shell aus. Verwende es für
Aufgaben wie das Freischalten einer versteckten Einstellung oder das Exportieren
eines Protokolls; alles, was beim Start laufen oder Systempartitionen verändern
muss, sollte ein [Modul](/kernelsu/module) sein.

## Paketaufbau

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` verwendet dieselben Felder wie ein
[Modul](/kernelsu/module#module-prop) und ergänzt `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` wird wie `metamodule` gelesen: Der Wert ist `1` oder `true`
(Groß-/Kleinschreibung wird ignoriert), wobei umgebende Leerzeichen ignoriert
werden. Jeder andere Wert oder eine fehlende `oneshot`-Zeile bedeutet ein
reguläres Modul.

Liefere keine reinen Moduldateien wie `post-fs-data.sh`, `service.sh`,
`system.prop`, `sepolicy.rule` oder ein Verzeichnis `system/` mit: Sie werden
bei einem Einmal-Lauf nie verwendet. Ein Einmal-Skript kann kein Metamodul sein.

## Skript ausführen

Es gibt zwei Möglichkeiten, ein Einmal-Skript auszuführen:

- **Aus dem Modul-Store**: Einträge der Registry [KernelSU
  Modules](https://modules.kernelsu.org) mit `kind: script` zeigen ein Abzeichen
  „Skript“ und eine Schaltfläche **Ausführen** statt **Installieren**. Der
  Download wird anhand der Größe und des SHA-256-Werts der Registry geprüft, und
  `module.prop` muss die registrierte `id` enthalten.
- **Aus einer lokalen ZIP-Datei**: Wenn du eine einzelne ZIP-Datei aus dem
  Speicher auswählst (oder eine aus einer anderen App öffnest) und ihre
  `module.prop` `oneshot=true` enthält, wird anstelle des Installers die
  Ausführungsseite geöffnet. Die Seite bietet außerdem **Trotzdem als Modul
  installieren**.

Vor dem Ausführen prüft der Manager, ob `module.prop` `oneshot` mit einer
gültigen `id` deklariert und ob `action.sh` im Stammverzeichnis der ZIP-Datei
liegt, und entpackt dann die ZIP-Datei. Absolute Pfade, `..`, Symlinks und
spezielle Dateien werden abgelehnt; der entpackte Inhalt ist auf 64 MiB und 4096
Einträge begrenzt.

Die Ausführungsseite zeigt das Parameterformular, den Quellcode von `action.sh`
und den letzten Lauf auf diesem Gerät. Nach einer Bestätigung führt der Manager
das Skript in einer neuen Root-Shell im globalen Mount-Namespace aus, wie bei
der Aktionsschaltfläche eines Moduls:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

Die Ausgabe wird wie die Aktionsausgabe angezeigt und kann gespeichert werden.
Das entpackte Verzeichnis wird anschließend entfernt. Der Manager merkt sich nur
den letzten Lauf (Version und Exit-Code); es gibt keinen installierten Zustand
und keine Update-Prüfung.

### Umgebungsvariablen

| Variable                                         | Wert                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                               |
| `KSU`                                            | `true`                                                                                            |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | KernelSU-Versionen, wie bei Modulen                                                               |
| `KSU_LATE_LOAD`                                  | `1` nur im [Late-Load-Modus](/kernelsu/module#late-load-mode)                                     |
| `KSU_MODULE`                                     | die Skript-ID                                                                                     |
| `KSU_ONESHOT`                                    | `1`, um einen Einmal-Lauf von der Aktionsschaltfläche eines installierten Moduls zu unterscheiden |
| `MODPATH`                                        | das Entpackungsverzeichnis; lies deine Datendateien von hier                                      |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                                         |
| `KSU_PARAM_<KEY>`                                | einer pro Parameter, siehe [`params.json`](#params-json)                                          |

Stdin ist `/dev/null`, daher kann das Skript keine Eingaben interaktiv lesen;
deklariere stattdessen Parameter.

### Exit-Codes

| Exit-Code    | Bedeutung                                                                          |
| ------------ | ---------------------------------------------------------------------------------- |
| `0`          | Erfolg.                                                                            |
| `2`          | Nicht auf dieses Gerät anwendbar; wird als Hinweis und nicht als Fehler angezeigt. |
| alles andere | Fehler.                                                                            |

## `params.json` {#params-json}

`params.json` ist optional. Die Datei liegt im Stammverzeichnis der ZIP-Datei,
ist UTF-8-JSON und höchstens 64 KiB groß. Der Manager erstellt daraus ein
Formular und übergibt jeden Wert an `action.sh` als `KSU_PARAM_<KEY>`.

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| Feld            | Regel                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | Muss `1` sein.                                                                                           |
| `params`        | Bis zu 16 Parameter.                                                                                     |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, eindeutig. Der Wert erreicht das Skript als `KSU_PARAM_<key>`.                 |
| `type`          | `bool`, `enum`, `string` oder `int`.                                                                     |
| `label`         | Erforderlich, 1–200 Zeichen. Beschriftungen werden so angezeigt, wie sie geschrieben sind (einsprachig). |
| `description`   | Optional, gleiche Regeln wie `label`.                                                                    |

Pro Typ:

| Typ      | Felder                                                                                                                                                                                                             | Übergeben als    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| `bool`   | `default`: `true` / `false` (Standard: `false`).                                                                                                                                                                   | `true` / `false` |
| `enum`   | `options`: 1–32 Einträge `{value, label?}`; `value` entspricht `^[A-Za-z0-9._-]{1,64}$` und ist eindeutig. `default` muss einer der Werte sein (Standard: die erste Option).                                       | der Optionswert  |
| `string` | `default` (Standard `""`), `maxLength` 1–1024 (Standard 256), `required` (Standard `false`; ein leerer Wert ist erlaubt, sofern nicht erforderlich). Werte dürfen weder NUL-Zeichen noch Zeilenumbrüche enthalten. | wie eingegeben   |
| `int`    | Optionales `min` / `max` und `default` (Standard: `min` oder `0` ohne `min`); 32-Bit-Ganzzahlen mit Vorzeichen.                                                                                                    | dezimal          |

Der `default` jedes Parameters muss seine eigenen Einschränkungen erfüllen. Wenn
`params.json` ungültig ist, verweigert der Manager die Ausführung des Skripts.

<!-- warning -->

Für `string`-Werte gibt es keine Formatprüfung. Jeder Wert wird in einfachen
Anführungszeichen übergeben, sodass er von der Shell, die `action.sh` startet,
nie expandiert wird; `action.sh` muss ihn jedoch weiterhin validieren und bei
der Verwendung quoten.

<!-- /warning -->

## Beispiel

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## Kompatibilität mit älteren Managern

Manager ohne Unterstützung für Einmal-Skripte installieren die ZIP-Datei als
reguläres Modul, dessen Aktionsschaltfläche `action.sh` ausführt. Sorge dafür,
dass `action.sh` auch in diesem Fall funktioniert: Dort sind `KSU_ONESHOT`,
`MODPATH` und `KSU_PARAM_*` nicht gesetzt und das Arbeitsverzeichnis ist das
Modulverzeichnis. Falle wie im Beispiel oben auf Standardwerte zurück:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Veröffentlichen

Um ein Einmal-Skript in [KernelSU Modules](https://modules.kernelsu.org) zu
veröffentlichen, setze `kind: script` in `module.yaml`. Die Regeln der Registry
findest du unter
[Skript-Einträge](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script).
