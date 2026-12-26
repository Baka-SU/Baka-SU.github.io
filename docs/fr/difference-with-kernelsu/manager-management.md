---
sidebar: { group: "Différences avec KernelSU", order: 10 }
description: Utiliser le gestionnaire BakaSU conjointement avec d’autres gestionnaires compatibles et comprendre ce que l'option CONFIG_KSU_MULTI_MANAGER_SUPPORT change.
---

# Prise en charge de plusieurs gestionnaires de root

Par défaut, BakaSU permet l'utilisation de **plusieurs gestionnaires
simultanément**.

Par exemple, lorsque le gestionnaire officiel KernelSU est déjà installé, le
gestionnaire BakaSU peut être installé en parallèle, sans avoir à désinstaller
ou à désactiver l’application KernelSU d’origine.

Tous les gestionnaires utilisent le même pilote de noyau BakaSU. Ainsi, en cas
de modification d'autorisations root d'une application dans un gestionnaire,
cette modification s'appliquera dans l'ensemble des gestionnaires installés.

<!-- tip title -->

Détection et signalement du gestionnaire actif par BakaSU

Lorsque plusieurs gestionnaires sont installés, le superappel (supercall) UAPI
qui identifie le gestionnaire dans l'espace utilisateur indique **le dernier
gestionnaire utilisé**. Si aucun gestionnaire n'a encore été ouvert, il indique
**le premier gestionnaire détecté par le pilote pendant son analyse**.

BakaSU n’indique pas à l’espace utilisateur si LKM (module noyau chargeable) est
intégré. Cela permet d’éviter que des gestionnaires tiers ne vous invitent à
mettre à jour le module LKM intégré.

<!-- /tip -->

## Activé {#enabled}

Conserver le paramètre par défaut, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, en cas
d'utilisation éventuelle d'un autre gestionnaire que le gestionnaire BakaSU.

Le pilote identifie par défaut les certificats de signature du **gestionnaire
BakaSU**, du **gestionnaire officiel KernelSU**, et du **gestionnaire KOWSU**.
Il est capable d'identifier plusieurs de ces applications simultanément.

<!-- warning title -->

Prérequis de signature KernelSU

KernelSU signe le fichier APK de son gestionnaire avec une clé RSA de 2048 bits
en utilisant exclusivement le schéma de signature APK v2 . **Le pilote pourrait
ne pas reconnaître les gestionnaires qui utilisent un type ou une longueur de
clé différents, qui n'utilisent pas le schéma v2, ou qui le combinent avec un
autre schéma de signature.**.

<!-- /warning -->

Il est possible de configurer une signature de gestionnaire approuvé
supplémentaire dans le gestionnaire BakaSU. Lorsque le noyau recherchera des
gestionnaires, il comparera la signature de chaque fichier APK à cette signature
en plus des signatures intégrées.

<!-- tip title -->

Vérifications du nom de package de BakaSU

L'activation de la prise en charge de plusieurs gestionnaires supprime la
restriction limitant l'utilisation à un ensemble prédéfini de noms de packages
de gestionnaires, ce qui peut accroître les risques liés à la sécurité.
**L'activation de cette fonctionnalité implique une reconnaissance de ce risque
et l'acceptation de la responsabilité des éventuelles conséquences.**

<!-- /tip -->

## Désactivé {#disabled}

Si vous maintenez un noyau et souhaitez réserver l'accès de gestionnaire au seul
gestionnaire BakaSU, désactiver cette option.

Sans option `CONFIG_KSU_MULTI_MANAGER_SUPPORT` définie , le pilote ne vérifiera
le nom et la signature que du seul gestionnaire BakaSU.

Les gestionnaires tiers peuvent rester installés, mais le pilote ne les
reconnaît plus comme des gestionnaires. Il n'est en outre pas possible d'ajouter
une signature de gestionnaire au moment de l'exécution.

## Où le changer {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` est une **option de compilation**, et non un
paramètre dans l'application gestionnaire.

Dans le menu de configuration (`menuconfig`) du noyau, aller dans **KernelSU →
Multi KernelSU manager support**. Cette option peut également être définie dans
les options de configuration par défaut (`defconfig`) de votre noyau.

Utiliser `CONFIG_KSU_DISABLE_MANAGER=y` **désactive complètement la détection
d'APK de gestionnaires**. La prise en charge de gestionnaires multiples n'est
alors plus possible.
