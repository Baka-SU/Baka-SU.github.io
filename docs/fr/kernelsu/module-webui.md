---
sidebar: { parent: /kernelsu/module }
description: Créez une interface web pour un module KernelSU avec HTML, CSS et JavaScript, en utilisant le répertoire webroot et l’API JavaScript exposée par le gestionnaire.
---

# WebUI de module

Outre l’exécution de scripts de démarrage et la modification de fichiers
système, les modules KernelSU peuvent afficher des interfaces utilisateur et
interagir directement avec les utilisateurs.

Les modules peuvent définir des pages HTML + CSS + JavaScript avec n’importe
quelle technologie web. Le gestionnaire de KernelSU affiche ces pages via
WebView et expose des API permettant d’interagir avec le système, comme
l’exécution de commandes shell.

## Répertoire `webroot`

Les fichiers de ressources web doivent être placés dans le sous-répertoire
`webroot` du répertoire racine du module, et il **DOIT** y avoir un fichier
nommé `index.html`, qui est la page d’entrée du module. La structure de module
la plus simple contenant une interface web est la suivante :

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Lors de l’installation du module, KernelSU définira automatiquement les
autorisations et le contexte SELinux de ce répertoire. Si vous ne savez pas ce
que vous faites, ne définissez pas vous-même les autorisations de ce répertoire
!

<!-- /warning -->

Si votre page contient du CSS et du JavaScript, vous devez également les placer
dans ce répertoire.

## API JavaScript

S’il s’agit simplement d’une page d’affichage, elle fonctionnera comme une page
web ordinaire. Toutefois, le plus important est que KernelSU fournit une série
d’API système, permettant d’implémenter des fonctions spécifiques au module.

KernelSU fournit une bibliothèque JavaScript, publiée sur
[npm](https://www.npmjs.com/package/kernelsu) et utilisable dans le code
JavaScript de vos pages web.

Par exemple, vous pouvez exécuter une commande shell pour obtenir une
configuration spécifique ou modifier une propriété :

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Vous pouvez également mettre la page en plein écran ou afficher un toast.

[Documentation de l’API](https://www.npmjs.com/package/kernelsu)

Si vous constatez que l’API existante ne répond pas à vos besoins ou n’est pas
pratique à utiliser, n’hésitez pas à nous faire part de vos suggestions
[ici](https://github.com/tiann/KernelSU/issues) !

## Quelques astuces

1. Vous pouvez utiliser `localStorage` comme d’habitude pour stocker certaines
   données, mais gardez à l’esprit qu’elles seront perdues si l’application du
   gestionnaire est désinstallée. Si vous avez besoin d’un stockage persistant,
   vous devrez enregistrer manuellement les données dans un répertoire
   spécifique.
2. Pour les pages simples, nous recommandons d’utiliser
   [parceljs](https://parceljs.org/) pour l’empaquetage. Il ne nécessite aucune
   configuration initiale et est extrêmement facile à utiliser. Toutefois, si
   vous êtes un expert en front-end ou si vous avez vos propres préférences,
   n’hésitez pas à utiliser l’outil de votre choix !
