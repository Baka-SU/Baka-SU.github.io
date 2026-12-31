---
sidebar: { parent: /kernelsu/module }
description: Les scripts à usage unique sont des fichiers ZIP de type module que le gestionnaire KernelSU exécute une seule fois dans un shell root au lieu de les installer. Couvre la structure du paquet, params.json et la publication.
---

# Scripts à usage unique

Un script à usage unique est un fichier ZIP que le gestionnaire KernelSU
**exécute une seule fois** au lieu de l’installer. Il est empaqueté comme un
module, mais rien ne reste sur l’appareil : le gestionnaire extrait le ZIP dans
un répertoire privé, demande les paramètres qu’il déclare, affiche le code
source de `action.sh` et l’exécute dans un shell root. Utilisez-le pour des
tâches telles que débloquer un paramètre caché ou exporter un journal ; tout ce
qui doit s’exécuter au démarrage ou modifier les partitions système doit être un
[module](/kernelsu/module).

## Structure du paquet

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` utilise les mêmes champs qu’un
[module](/kernelsu/module#module-prop) et ajoute `oneshot` :

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` se lit comme `metamodule` : la valeur, en ignorant les espaces
environnants, est `1` ou `true` (sans tenir compte de la casse). Toute autre
valeur, ou l’absence de ligne `oneshot`, signifie qu’il s’agit d’un module
ordinaire.

Ne fournissez pas de fichiers réservés aux modules tels que `post-fs-data.sh`,
`service.sh`, `system.prop`, `sepolicy.rule` ou un répertoire `system/` : ils ne
sont jamais utilisés lors d’une exécution à usage unique. Un script à usage
unique ne peut pas être un métamodule.

## Exécution d’un script

Il existe deux façons d’exécuter un script à usage unique :

- **Depuis la boutique de modules** : les entrées du registre [KernelSU
  Modules](https://modules.kernelsu.org) avec `kind: script` affichent un badge
  « Script » et un bouton **Exécuter** au lieu de **Installer**. Le
  téléchargement est vérifié par rapport à la taille et au SHA-256 du registre,
  et `module.prop` doit porter l’`id` enregistré.
- **Depuis un ZIP local** : si vous sélectionnez un seul ZIP depuis le stockage
  (ou en ouvrez un depuis une autre application) et que son `module.prop`
  contient `oneshot=true`, la page d’exécution s’ouvre au lieu de
  l’installateur. La page propose également **Installer quand même comme
  module**.

Avant l’exécution, le gestionnaire vérifie que `module.prop` déclare `oneshot`
avec un `id` valide et que `action.sh` existe à la racine du ZIP, puis extrait
le ZIP. Les chemins absolus, `..`, les liens symboliques et les fichiers
spéciaux sont rejetés, et le contenu extrait est limité à 64 Mio et 4096
entrées.

La page d’exécution affiche le formulaire des paramètres, le code source de
`action.sh` et la dernière exécution sur cet appareil. Après confirmation, le
gestionnaire exécute le script dans un nouveau shell root dans l’espace de noms
de montage global, comme le bouton Action d’un module :

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

La sortie est affichée comme la sortie Action et peut être enregistrée. Le
répertoire extrait est supprimé ensuite. Le gestionnaire ne mémorise que la
dernière exécution (version et code de sortie) ; il n’y a ni état installé ni
vérification de mise à jour.

### Variables d’environnement

| Variable d’environnement                         | Valeur                                                                                  |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                     |
| `KSU`                                            | `true`                                                                                  |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Versions de KernelSU, comme pour les modules                                            |
| `KSU_LATE_LOAD`                                  | `1` en [mode chargement tardif](/kernelsu/module#late-load-mode) uniquement             |
| `KSU_MODULE`                                     | l’ID du script                                                                          |
| `KSU_ONESHOT`                                    | `1`, pour distinguer une exécution à usage unique du bouton Action d’un module installé |
| `MODPATH`                                        | le répertoire d’extraction ; lisez vos fichiers de données ici                          |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                               |
| `KSU_PARAM_<KEY>`                                | un par paramètre, voir [`params.json`](#params-json)                                    |

L’entrée standard est `/dev/null`, le script ne peut donc pas lire d’entrée de
manière interactive ; déclarez plutôt des paramètres.

### Codes de sortie

| Code de sortie     | Signification                                                                 |
| ------------------ | ----------------------------------------------------------------------------- |
| `0`                | Succès.                                                                       |
| `2`                | Non applicable à cet appareil ; affiché comme un avis, et non comme un échec. |
| toute autre valeur | Échec.                                                                        |

## `params.json` {#params-json}

`params.json` est facultatif. Il se trouve à la racine du ZIP, est encodé en
JSON UTF-8 et ne dépasse pas 64 Kio. Le gestionnaire construit un formulaire à
partir de celui-ci et transmet chaque valeur à `action.sh` sous la forme
`KSU_PARAM_<KEY>`.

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

| Champ           | Règle                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `schemaVersion` | Doit être `1`.                                                                                  |
| `params`        | Jusqu’à 16 paramètres.                                                                          |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, unique. La valeur parvient au script sous la forme `KSU_PARAM_<key>`. |
| `type`          | `bool`, `enum`, `string` ou `int`.                                                              |
| `label`         | Obligatoire, 1 à 200 caractères. Les libellés sont affichés tels quels (une seule langue).      |
| `description`   | Facultatif, mêmes règles que `label`.                                                           |

Selon le type :

| Type de paramètre | Champs                                                                                                                                                                                                                                | Transmis comme        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `bool`            | `default` : `true` / `false` (par défaut `false`).                                                                                                                                                                                    | `true` / `false`      |
| `enum`            | `options` : 1 à 32 entrées `{value, label?}` ; `value` correspond à `^[A-Za-z0-9._-]{1,64}$` et est unique. `default` doit être l’une des valeurs (par défaut : la première option).                                                  | la valeur de l’option |
| `string`          | `default` (par défaut `""`), `maxLength` 1 à 1024 (par défaut 256), `required` (par défaut `false` ; une valeur vide est autorisée sauf si le champ est obligatoire). Les valeurs ne peuvent pas contenir de NUL ni de saut de ligne. | telle que saisie      |
| `int`             | `min` / `max` facultatifs et `default` (par défaut `min`, ou `0` sans `min`) ; entiers signés sur 32 bits.                                                                                                                            | décimal               |

La valeur `default` de chaque paramètre doit satisfaire ses propres contraintes.
Si `params.json` est invalide, le gestionnaire refuse d’exécuter le script.

<!-- warning -->

Il n’y a aucune vérification de format pour les valeurs `string`. Chaque valeur
est transmise entre guillemets simples, elle n’est donc jamais développée par le
shell qui lance `action.sh`, mais `action.sh` doit tout de même la valider et la
mettre entre guillemets lors de son utilisation.

<!-- /warning -->

## Exemple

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

## Compatibilité avec les gestionnaires plus anciens

Les gestionnaires sans prise en charge des scripts à usage unique installent le
ZIP comme un module ordinaire dont le bouton Action exécute `action.sh`. Veillez
à ce que `action.sh` fonctionne aussi dans ce cas : `KSU_ONESHOT`, `MODPATH` et
`KSU_PARAM_*` n’y sont pas définis et le répertoire de travail est le répertoire
du module. Revenez aux valeurs par défaut, comme dans l’exemple ci-dessus :

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Publication

Pour publier un script à usage unique sur [KernelSU
Modules](https://modules.kernelsu.org), définissez `kind: script` dans
`module.yaml`. Consultez [Entrées de
script](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
pour connaître les règles du registre.
