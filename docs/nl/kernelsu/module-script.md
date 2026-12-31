---
sidebar: { parent: /kernelsu/module }
description: Eenmalige scripts zijn ZIP-bestanden in modulevorm die de KernelSU-manager één keer in een rootshell uitvoert in plaats van ze te installeren. Behandelt de pakketindeling, params.json en publicatie.
---

# Eenmalige scripts

Een eenmalig script is een ZIP-bestand dat de KernelSU-manager **één keer
uitvoert** in plaats van te installeren. Het is verpakt als een module, maar er
blijft niets op het apparaat achter: de manager pakt de ZIP uit naar een
privémap, vraagt om de parameters die het script declareert, toont de broncode
van `action.sh` en voert die uit in een rootshell. Gebruik het voor taken zoals
het ontgrendelen van een verborgen instelling of het exporteren van een logboek;
alles wat bij het opstarten moet draaien of de systeempartities moet wijzigen,
hoort een [module](/kernelsu/module) te zijn.

## Pakketindeling

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` gebruikt dezelfde velden als een
[module](/kernelsu/module#module-prop) en voegt `oneshot` toe:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` wordt gelezen zoals `metamodule`: de waarde, met negeren van
omringende witruimte, is `1` of `true` (hoofdletterongevoelig). Elke andere
waarde, of het ontbreken van een regel `oneshot`, betekent een gewone module.

Lever geen bestanden mee die alleen voor modules bedoeld zijn, zoals
`post-fs-data.sh`, `service.sh`, `system.prop`, `sepolicy.rule` of een map
`system/`: deze worden bij een eenmalige uitvoering nooit gebruikt. Een eenmalig
script kan geen metamodule zijn.

## Een script uitvoeren

Er zijn twee manieren om een eenmalig script uit te voeren:

- **Vanuit de modulestore**: items van het register [KernelSU
  Modules](https://modules.kernelsu.org) met `kind: script` tonen een badge
  "Script" en een knop **Uitvoeren** in plaats van **Installeren**. De download
  wordt gecontroleerd aan de hand van de grootte en SHA-256 van het register, en
  `module.prop` moet de geregistreerde `id` bevatten.
- **Vanuit een lokale ZIP**: als je één ZIP uit de opslag kiest (of er een opent
  vanuit een andere app) en de bijbehorende `module.prop` bevat `oneshot=true`,
  wordt de uitvoeringspagina geopend in plaats van het installatieprogramma. De
  pagina biedt ook **Toch als module installeren**.

Voordat het script wordt uitgevoerd, controleert de manager of `module.prop`
`oneshot` met een geldige `id` declareert en of `action.sh` in de hoofdmap van
de ZIP bestaat; daarna pakt de manager de ZIP uit. Absolute paden, `..`,
symbolische koppelingen en speciale bestanden worden afgewezen, en de uitgepakte
inhoud is beperkt tot 64 MiB en 4096 items.

De uitvoeringspagina toont het parameterformulier, de broncode van `action.sh`
en de laatste uitvoering op dit apparaat. Na een bevestiging voert de manager
het script uit in een nieuwe rootshell in de algemene mount-namespace, net als
bij de knop Actie van een module:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

De uitvoer wordt getoond zoals bij de uitvoer van Actie en kan worden
opgeslagen. De uitgepakte map wordt daarna verwijderd. De manager onthoudt
alleen de laatste uitvoering (versie en exitcode); er is geen geïnstalleerde
status en er vindt geen updatecontrole plaats.

### Omgevingsvariabelen

| Variabele                                        | Waarde                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                               |
| `KSU`                                            | `true`                                                                                            |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | KernelSU-versies, zoals bij modules                                                               |
| `KSU_LATE_LOAD`                                  | `1` alleen in [late-load-modus](/kernelsu/module#late-load-mode)                                  |
| `KSU_MODULE`                                     | de script-ID                                                                                      |
| `KSU_ONESHOT`                                    | `1`, om een eenmalige uitvoering te onderscheiden van de knop Actie van een geïnstalleerde module |
| `MODPATH`                                        | de extractiemap; lees je gegevensbestanden hier                                                   |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                                         |
| `KSU_PARAM_<KEY>`                                | één per parameter, zie [`params.json`](#params-json)                                              |

Stdin is `/dev/null`, dus het script kan niet interactief invoer lezen;
declareer in plaats daarvan parameters.

### Exitcodes

| Exitcode       | Betekenis                                                                              |
| -------------- | -------------------------------------------------------------------------------------- |
| `0`            | Succes.                                                                                |
| `2`            | Niet van toepassing op dit apparaat; wordt als melding weergegeven, niet als een fout. |
| al het overige | Mislukking.                                                                            |

## `params.json` {#params-json}

`params.json` is optioneel. Het staat in de hoofdmap van de ZIP, is UTF-8-JSON
en mag maximaal 64 KiB groot zijn. De manager bouwt daaruit een formulier en
geeft elke waarde door aan `action.sh` als `KSU_PARAM_<KEY>`.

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

| Veld            | Regel                                                                                 |
| --------------- | ------------------------------------------------------------------------------------- |
| `schemaVersion` | Moet `1` zijn.                                                                        |
| `params`        | Maximaal 16 parameters.                                                               |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, uniek. De waarde bereikt het script als `KSU_PARAM_<key>`.  |
| `type`          | `bool`, `enum`, `string` of `int`.                                                    |
| `label`         | Vereist, 1–200 tekens. Labels worden weergegeven zoals ze zijn geschreven (één taal). |
| `description`   | Optioneel, dezelfde regels als `label`.                                               |

Per type:

| Type     | Velden                                                                                                                                                                                         | Doorgegeven als  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `bool`   | `default`: `true` / `false` (standaard `false`).                                                                                                                                               | `true` / `false` |
| `enum`   | `options`: 1–32 items `{value, label?}`; `value` komt overeen met `^[A-Za-z0-9._-]{1,64}$` en is uniek. `default` moet een van de waarden zijn (standaard: de eerste optie).                   | de optiewaarde   |
| `string` | `default` (standaard `""`), `maxLength` 1–1024 (standaard 256), `required` (standaard `false`; een lege waarde is toegestaan tenzij required). Waarden mogen geen NUL of regeleinden bevatten. | zoals ingevoerd  |
| `int`    | Optioneel `min` / `max` en `default` (standaard `min`, of `0` zonder `min`); 32-bits gehele getallen met teken.                                                                                | decimaal         |

De `default` van elke parameter moet aan de eigen beperkingen voldoen. Als
`params.json` ongeldig is, weigert de manager het script uit te voeren.

<!-- warning -->

Er is geen formaatcontrole voor `string`-waarden. Elke waarde wordt tussen
enkele aanhalingstekens doorgegeven, zodat de shell die `action.sh` start deze
nooit uitbreidt, maar `action.sh` moet de waarde nog steeds valideren en tussen
aanhalingstekens plaatsen bij gebruik.

<!-- /warning -->

## Voorbeeld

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

## Compatibiliteit met oudere managers

Managers zonder ondersteuning voor eenmalige scripts installeren de ZIP als een
gewone module waarvan de knop Actie `action.sh` uitvoert. Zorg dat `action.sh`
ook in dat geval blijft werken: dan zijn `KSU_ONESHOT`, `MODPATH` en
`KSU_PARAM_*` niet ingesteld en is de werkmap de modulemap. Val terug op
standaardwaarden, zoals in het bovenstaande voorbeeld:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Publiceren

Om een eenmalig script te publiceren op [KernelSU
Modules](https://modules.kernelsu.org), stel je `kind: script` in `module.yaml`
in. Zie
[Scriptitems](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
voor de regels van het register.
