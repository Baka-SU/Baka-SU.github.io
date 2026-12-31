---
sidebar: { group: KernelSU, order: 5 }
description: Le profil d’application restreint les uid, gid, groupes, capacités et règles SELinux des applications root, et contrôle si les modules sont démontés pour les applications non root.
---

# App Profile

Le profil d’application est un mécanisme fourni par KernelSU pour personnaliser
la configuration de diverses applications.

Pour les applications disposant des autorisations root (c’est-à-dire pouvant
utiliser `su`), le profil d’application peut aussi être appelé profil root. Il
permet de personnaliser les règles `uid`, `gid`, `groups`, `capabilities` et
`SELinux` de la commande `su`, limitant ainsi les privilèges de l’utilisateur
root. Par exemple, il peut accorder uniquement les autorisations réseau aux
applications de pare-feu tout en refusant l’accès aux fichiers, ou accorder des
autorisations shell plutôt qu’un accès root complet aux applications de gel :
**maintenir le pouvoir confiné selon le principe du moindre privilège.**

Pour les applications ordinaires sans autorisations root, le profil
d’application peut contrôler le comportement du kernel et du système de modules
à leur égard. Par exemple, il peut déterminer si les modifications issues des
modules doivent être prises en compte. Le kernel et le système de modules
peuvent prendre des décisions fondées sur cette configuration, comme effectuer
des opérations apparentées à la « dissimulation ».

## Root Profile

### UID, GID et groupes

Les systèmes Linux reposent sur deux notions : les utilisateurs et les groupes.
Chaque utilisateur possède un identifiant d’utilisateur (UID) et peut appartenir
à plusieurs groupes, chacun doté de son propre identifiant de groupe (GID). Ces
identifiants servent à reconnaître les utilisateurs au sein du système et à
déterminer les ressources système auxquelles ils peuvent accéder.

Les utilisateurs dont l’UID vaut 0 sont appelés utilisateurs root, et les
groupes dont le GID vaut 0 sont appelés groupes root. Le groupe root dispose
généralement des privilèges système les plus élevés.

Dans le système Android, chaque application fonctionne comme un utilisateur
distinct (sauf en cas d’UID partagé) avec un UID unique. Par exemple, `0`
représente l’utilisateur root, `1000` représente `system`, `2000` représente le
shell ADB, et les UID compris entre `10000` et `19999` représentent les
applications ordinaires.

<!-- info -->

Ici, l’UID mentionné ne correspond pas à la notion de plusieurs utilisateurs ni
aux profils professionnels du système Android. Les profils professionnels sont
en fait implémentés en partitionnant la plage d’UID. Par exemple, 10000-19999
correspond à l’utilisateur principal, tandis que 110000-119999 correspond à un
profil professionnel. Chaque application ordinaire qui s’y trouve possède son
propre UID unique.

<!-- /info -->

Chaque application peut appartenir à plusieurs groupes ; le GID représente le
groupe principal, qui correspond généralement à l’UID. Les autres groupes sont
appelés groupes supplémentaires. Certaines autorisations sont contrôlées par
l’intermédiaire des groupes, notamment l’accès au réseau ou l’accès Bluetooth.

Par exemple, si nous exécutons la commande `id` dans le shell ADB, la sortie
peut ressembler à ceci :

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Ici, l’UID est `2000`, et le GID (identifiant du groupe principal) est également
`2000`. En outre, le processus appartient à plusieurs groupes supplémentaires,
comme `inet` (qui indique la capacité de créer des sockets `AF_INET` et
`AF_INET6`) et `sdcard_rw` (qui indique les autorisations de lecture et
d’écriture sur la carte SD).

Le profil root de KernelSU permet de personnaliser l’UID, le GID et les groupes
du processus root après l’exécution de `su`. Par exemple, le profil root d’une
application root peut fixer son UID à `2000`, ce qui signifie que lors de
l’utilisation de `su`, les autorisations effectives de l’application sont au
niveau du shell ADB. De plus, le groupe `inet` peut être retiré, empêchant ainsi
la commande `su` d’accéder au réseau.

<!-- tip title -->

REMARQUE

Le profil d’application contrôle uniquement les autorisations du processus root
après l’utilisation de `su` et ne contrôle pas les autorisations propres à
l’application. Si une application a demandé l’autorisation d’accéder au réseau,
elle peut toujours accéder au réseau même sans utiliser `su`. Retirer le groupe
`inet` de `su` empêche uniquement `su` d’accéder au réseau.

<!-- /tip -->

Le profil root est appliqué dans le kernel et ne dépend pas du comportement
volontaire des applications root, contrairement au changement d’utilisateur ou
de groupe via `su`. L’attribution des autorisations `su` est entièrement
contrôlée par l’utilisateur, et non par le développeur.

### Capacités

Les capacités sont un mécanisme de séparation des privilèges sous Linux.

Aux fins du contrôle des autorisations, les implémentations `UNIX`
traditionnelles distinguent deux catégories de processus : les processus
privilégiés (dont l’identifiant effectif d’utilisateur est `0`, appelé
superutilisateur ou root) et les processus non privilégiés (dont l’UID effectif
est différent de zéro). Les processus privilégiés contournent tous les contrôles
d’autorisation du kernel, tandis que les processus non privilégiés sont soumis à
un contrôle complet fondé sur leurs identifiants (généralement : UID effectif,
GID effectif et liste des groupes supplémentaires).

À partir de Linux 2.2, Linux divise les privilèges traditionnellement associés
au superutilisateur en unités distinctes, appelées capacités, qui peuvent être
activées et désactivées indépendamment.

Chaque capacité représente un ou plusieurs privilèges. Par exemple,
`CAP_DAC_READ_SEARCH` représente la capacité de contourner les contrôles
d’autorisation pour la lecture de fichiers, ainsi que pour les autorisations de
lecture et d’exécution des répertoires. Si un utilisateur dont l’UID effectif
est `0` (utilisateur root) ne dispose pas de la capacité `CAP_DAC_READ_SEARCH`
ou d’une capacité supérieure, cela signifie que même en tant que root, il ne
peut pas lire librement les fichiers.

Le profil root de KernelSU permet de personnaliser les capacités du processus
root après l’exécution de `su`, accordant ainsi des « privilèges root »
partiels. Contrairement à l’UID et au GID mentionnés ci-dessus, certaines
applications root exigent un UID de `0` après l’utilisation de `su`. Dans ce
cas, limiter les capacités de cet utilisateur root avec l’UID `0` peut
restreindre les opérations qu’il est autorisé à effectuer.

<!-- tip title -->

VIVEMENT RECOMMANDÉ

La [documentation
officielle](https://man7.org/linux/man-pages/man7/capabilities.7.html) des
capacités Linux fournit des explications détaillées sur les aptitudes
représentées par chaque capacité. Si vous avez l’intention de personnaliser les
capacités, il est vivement recommandé de lire ce document au préalable.

<!-- /tip -->

### SELinux

SELinux est un puissant mécanisme de contrôle d’accès obligatoire (MAC). Il
fonctionne selon le principe de **refus par défaut**. Toute action non
explicitement autorisée est refusée.

SELinux peut fonctionner selon deux modes globaux :

1. Mode permissif : les événements de refus sont journalisés, mais ne sont pas
   appliqués.
2. Mode strict : les événements de refus sont journalisés et appliqués.

<!-- warning -->

Les systèmes Android modernes dépendent fortement de SELinux pour assurer la
sécurité globale du système. Il est fortement déconseillé d’utiliser des
systèmes personnalisés fonctionnant en « mode permissif », car cela n’offre
aucun avantage significatif par rapport à un système complètement ouvert.

<!-- /warning -->

Expliquer l’intégralité du concept de SELinux est complexe et dépasse le cadre
de ce document. Il est recommandé de commencer par comprendre son fonctionnement
à l’aide des ressources suivantes :

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Le profil root de KernelSU permet de personnaliser le contexte SELinux du
processus root après l’exécution de `su`. Des règles de contrôle d’accès
spécifiques peuvent être définies pour ce contexte, permettant un contrôle fin
des autorisations root.

Dans les scénarios typiques, lorsqu’une application exécute `su`, elle bascule
le processus vers un domaine SELinux disposant d’un **accès illimité**, tel que
`u:r:ksu:s0`. Grâce au profil root, ce domaine peut être remplacé par un domaine
personnalisé, tel que `u:r:app1:s0`, et une série de règles peut être définie
pour ce domaine :

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Notez que la règle `allow app1 * * *` n’est utilisée qu’à titre de
démonstration. En pratique, cette règle ne doit pas être utilisée de manière
extensive, car elle n’est pas très différente du mode permissif.

### Escalade

Si la configuration du profil root n’est pas correctement définie, un scénario
d’escalade peut se produire. Les restrictions imposées par le profil root
peuvent échouer de manière involontaire.

Par exemple, si vous accordez l’autorisation root à un utilisateur du shell ADB
(cas fréquent), puis accordez l’autorisation root à une application ordinaire en
configurant son profil root avec l’UID 2000 (l’UID de l’utilisateur du shell
ADB), l’application peut obtenir un accès root complet en exécutant la commande
`su` deux fois :

1. La première exécution de `su` sera soumise au profil d’application et
   basculera vers l’UID `2000` (shell ADB) au lieu de `0` (root).
2. Lors de la deuxième exécution de `su`, comme l’UID est `2000` et que l’accès
   root a été accordé à l’UID `2000` (shell ADB) dans la configuration,
   l’application obtiendra tous les privilèges root.

<!-- tip title -->

Astuce

Vous pouvez activer l’indicateur `NO_NEW_PRIVS` dans votre `App Profile`
personnalisé. Cela empêche le processus de s’échapper et d’élever à nouveau ses
privilèges via la commande `su`.

Cependant, cet indicateur **empêche uniquement** KernelSU d’élever les
privilèges du processus ; celui-ci peut toujours s’échapper en utilisant
d’autres mécanismes Linux.

Par conséquent, veuillez être très prudent avec vos paramètres d’autorisation.

<!-- /tip -->

## Non-root profile

### Démonter les modules

MetaModule propose aussi un mécanisme sans modification du système (systemless)
pour altérer les partitions système. Toutefois, certaines applications peuvent
être sensibles à ce comportement. Dans ce cas, il est possible de décharger les
modules montés au sein de ces applications en activant l'option « Démontage de
modules ».

En outre, l’interface des paramètres du gestionnaire KernelSU propose l’option «
Démonter les modules par défaut ». Par défaut, cette option est **activée**, ce
qui signifie que KernelSU ou certains modules déchargeront les modules pour
cette application, sauf si des paramètres supplémentaires sont appliqués. Si
vous ne préférez pas ce réglage ou s’il affecte certaines applications, vous
disposez des options suivantes :

1. Laissez l’option « Démonter les modules par défaut » activée et désactivez
   individuellement l’option « Démonter les modules » dans le profil
   d’application pour les applications nécessitant le chargement de modules
   (cela agit comme une « liste blanche »).
2. Désactivez l’option « Démonter les modules par défaut » et activez
   individuellement l’option « Démonter les modules » dans le profil
   d’application pour les applications nécessitant le chargement de modules
   (cela agit comme une « liste noire »).
