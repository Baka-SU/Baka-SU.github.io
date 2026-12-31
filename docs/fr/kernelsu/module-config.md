---
sidebar: { parent: /kernelsu/module }
description: Configuration clé-valeur intégrée pour les modules KernelSU, avec des valeurs persistantes et temporaires gérées via la commande ksud module config.
---

# Configuration des modules

KernelSU fournit un système de configuration intégré permettant aux modules de
stocker des paramètres clé-valeur persistants ou temporaires. Les configurations
sont stockées dans un format binaire à l’emplacement
`/data/adb/ksu/module_configs/<module_id>/` et présentent les caractéristiques
suivantes :

## Types de configuration

- **Configuration persistante** (`persist.config`) : survit aux redémarrages et
  persiste jusqu’à sa suppression explicite ou la désinstallation du module
- **Configuration temporaire** (`tmp.config`) : automatiquement effacée lors de
  l’étape post-fs-data à chaque démarrage

Lors de la lecture des configurations, les valeurs temporaires sont prioritaires
sur les valeurs persistantes pour une même clé.

## Utilisation de la configuration dans les scripts de module

Tous les scripts de module (`post-fs-data.sh`, `service.sh`,
`boot-completed.sh`, etc.) s’exécutent avec la variable d’environnement
`KSU_MODULE` définie sur l’ID du module. Vous pouvez utiliser les commandes
`ksud module config` pour gérer la configuration de votre module :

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

## Limites de validation

Le système de configuration applique les limites suivantes :

- **Longueur maximale des clés** : 256 octets
- **Longueur maximale des valeurs** : 1 Mo (1048576 octets)
- **Nombre maximal d’entrées de configuration** : 32 par module
- **Format des clés** : doit correspondre à `^[a-zA-Z][a-zA-Z0-9._-]+$` (comme
  l’ID de module)
  - Doit commencer par une lettre (a-zA-Z)
  - Peut contenir des lettres, des chiffres, des points (`.`), des traits de
    soulignement (`_`) ou des tirets (`-`)
  - Longueur minimale : 2 caractères
- **Format des valeurs** : aucune restriction – peut contenir n’importe quel
  caractère UTF-8, y compris des retours à la ligne, des caractères de contrôle,
  etc.
  - Stockées dans un format binaire avec préfixe de longueur, garantissant un
    traitement sûr de toutes les données

## Cycle de vie

- **Au démarrage** : toutes les configurations temporaires sont effacées lors de
  l’étape post-fs-data
- **À la désinstallation du module** : toutes les configurations (persistantes
  et temporaires) sont supprimées automatiquement
- Les configurations sont stockées dans un format binaire avec le nombre magique
  `0x4b53554d` (« KSUM ») et une validation de version

## Cas d’utilisation

Le système de configuration est idéal pour :

- **Préférences utilisateur** : stocker les paramètres du module que les
  utilisateurs configurent via la WebUI ou des scripts d’action
- **Indicateurs de fonctionnalité** : activer ou désactiver des fonctionnalités
  du module sans le réinstaller
- **État d’exécution** : suivre un état temporaire qui doit être réinitialisé au
  redémarrage (utilisez la configuration temporaire)
- **Paramètres d’installation** : mémoriser les choix effectués lors de
  l’installation du module
- **Données complexes** : stocker du JSON, du texte multiligne, des données
  encodées en Base64 ou tout contenu structuré (jusqu’à 1 Mo)

<!-- tip title -->

BONNES PRATIQUES

- Utilisez des configurations persistantes pour les préférences utilisateur qui
  doivent survivre aux redémarrages
- Utilisez des configurations temporaires pour l’état d’exécution ou les
  bascules de fonctionnalités qui doivent être réinitialisés au démarrage
- Validez les valeurs de configuration dans vos scripts avant de les utiliser
- Utilisez la commande `ksud module config list` pour déboguer les problèmes de
  configuration

<!-- /tip -->

## Fonctionnalités avancées

Le système de configuration des modules fournit des clés de configuration
spéciales pour des cas d’utilisation avancés :

### Remplacement de la description du module {#overriding-module-description}

Vous pouvez remplacer dynamiquement le champ `description` de `module.prop` en
définissant la clé de configuration `override.description` :

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Lors de la récupération de la liste des modules, si la configuration
`override.description` existe, elle remplacera la description d’origine de
`module.prop`. Cela est utile pour :
- Afficher des informations d’état dynamiques dans la description du module
- Montrer aux utilisateurs les détails de la configuration d’exécution
- Mettre à jour la description en fonction de l’état du module sans le
  réinstaller

### Déclaration des fonctionnalités gérées

Les modules peuvent déclarer les fonctionnalités de KernelSU qu’ils gèrent à
l’aide du schéma de configuration `manage.<feature>`. Les fonctionnalités prises
en charge correspondent à l’énumération interne `FeatureId` de KernelSU :

**Fonctionnalités prises en charge :**
- `su_compat` – mode de compatibilité SU
- `kernel_umount` – démontage automatique par le kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Fonctionnement :**
- La présence d’une clé `manage.<feature>` indique que le module gère cette
  fonctionnalité
- La valeur indique l’état souhaité : `true`/`1` pour activé, `false`/`0` (ou
  toute autre valeur) pour désactivé
- Pour arrêter de gérer une fonctionnalité, supprimez entièrement la clé de
  configuration

Les fonctionnalités gérées sont exposées via l’API de liste des modules sous la
forme d’un champ `managedFeatures` (chaîne séparée par des virgules). Cela
permet :
- Au gestionnaire KernelSU de détecter quels modules gèrent quelles
  fonctionnalités de KernelSU
- D’éviter les conflits lorsque plusieurs modules tentent de gérer la même
  fonctionnalité
- Une meilleure coordination entre les modules et les fonctionnalités
  principales de KernelSU

<!-- warning title -->

FONCTIONNALITÉS PRISES EN CHARGE UNIQUEMENT

N’utilisez que les noms de fonctionnalités prédéfinis listés ci-dessus
(`su_compat`, `kernel_umount`). Ils correspondent aux fonctionnalités internes
réelles de KernelSU. L’utilisation d’autres noms de fonctionnalités ne
provoquera pas d’erreur, mais n’a aucune utilité fonctionnelle.

<!-- /warning -->
