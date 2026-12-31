---
sidebar: { parent: /guide/build, order: 10 }
description: Comment exécuter KernelSU sur les kernels x86_64 où le durcissement de la table des appels système casse le hook d’appel système de KernelSU, et comment choisir entre les correctifs pris en charge.
---

# Prise en charge de x86_64

KernelSU prend entièrement en charge l’architecture `x86_64`. Toutefois, en
raison de récents changements de sécurité dans le kernel amont, l’intégration de
KernelSU sur les kernels `x86_64` modernes nécessite un traitement
supplémentaire pour que notre répartiteur d’appels système unifié puisse
fonctionner correctement.

## Pourquoi cela a-t-il cessé de fonctionner ?

Dans les versions récentes du kernel, un
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
a été introduit pour durcir la table des appels système. Cette modification a
converti les branches indirectes du chemin des appels système en une série de
branches conditionnelles directes.

Le mécanisme `syscall_hook` de KernelSU repose sur la modification des entrées
de la table des appels système afin que les appels système interceptés puissent
être acheminés vers notre répartiteur unifié. Comme le nouveau durcissement
modifie le chemin des appels système, le kernel ignore ces modifications de la
table. Si KernelSU tente de charger et de raccorder la table des appels système
sans gérer correctement cette limitation, il échouera à acheminer les appels et
annulera proprement l’initialisation afin d’éviter un panic du kernel.

## Comment corriger ce problème ?

Il existe deux méthodes prises en charge pour résoudre ce problème de hook
d’appel système sur `x86_64` :

1. Activer l’option de compilation du kernel `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Continuer à utiliser la méthode d’origine de patch du code source du kernel.

Vous n’avez besoin d’en utiliser qu’une seule. Ne les appliquez pas toutes les
deux en même temps.

### Option 1 : activer `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 a introduit un mécanisme officiel pour `x86_64` : l’option de
compilation `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Lorsque cette option est activée, KernelSU applique dynamiquement un patch au
répartiteur d’appels système durci au moment de l’exécution, afin que le hook
d’appel système fonctionne sans nécessiter l’ensemble de patches du code source
du kernel précédent. C’est l’approche recommandée si vous compilez un kernel
avec KernelSU 3.3.0 ou une version ultérieure.

### Option 2 : appliquer les patches d’origine du code source du kernel

Si vous ne souhaitez pas activer `KSU_X86_PATCH_SYSCALL_DISPATCHER`, vous pouvez
continuer à utiliser l’approche de patch d’origine du kernel.

Pour que KernelSU fonctionne sur ces kernels plus récents, appliquez un patch
qui vous permet de contourner ce durcissement spécifique des appels système.

<!-- danger title -->

AVERTISSEMENT DE SÉCURITÉ

En utilisant l’une ou l’autre de ces deux solutions, vous contournez ou
affaiblissez intentionnellement une atténuation conçue pour protéger contre les
vulnérabilités d’exécution spéculative.

Cela rouvre la surface d’attaque des branches indirectes pour les appels
système. **N’utilisez aucune des deux solutions si vous exploitez un serveur de
production ou un système où une sécurité stricte contre les canaux auxiliaires
est essentielle.** Ces approches sont destinées aux environnements de test où
l’accès root via KernelSU est prioritaire sur cette atténuation spécifique des
vulnérabilités matérielles.

<!-- /danger -->

Choisissez et appliquez ci-dessous les patches correspondant à votre version de
kernel. Ces patches créent une fonctionnalité appelée
`X86_FEATURE_INDIRECT_SAFE` qui peut être activée via la ligne de commande du
kernel `syscall_hardening=off`.
```
Pour le kernel 6.6 :
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Pour le kernel 6.12 :
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Pour le kernel 6.18 :
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Quelle méthode choisir ?

- Si vous utilisez KernelSU 3.3.0 ou une version ultérieure et que vous pouvez
  modifier la configuration de compilation de KernelSU, activez
  `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Si vous préférez conserver votre flux de travail actuel de patch côté kernel,
  continuez à utiliser les patches source d’origine ci-dessus.

