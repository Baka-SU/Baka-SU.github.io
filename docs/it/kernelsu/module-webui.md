---
sidebar: { parent: /kernelsu/module }
description: Crea un'interfaccia web per un modulo KernelSU con HTML, CSS e JavaScript, usando la directory webroot e l'API JavaScript esposta dal manager.
---

# WebUI del modulo

Oltre a eseguire script di avvio e modificare file di sistema, i moduli KernelSU
possono mostrare interfacce utente e interagire direttamente con gli utenti.

I moduli possono definire pagine HTML + CSS + JavaScript con qualsiasi
tecnologia web. Il manager di KernelSU visualizza queste pagine tramite WebView
ed espone API per interagire con il sistema, come l'esecuzione di comandi shell.

## Directory `webroot`

I file di risorse web devono essere inseriti nella sottodirectory `webroot`
della directory radice del modulo e **DEVE** essere presente un file chiamato
`index.html`, che è la pagina di ingresso del modulo. La struttura più semplice
di un modulo con interfaccia web è la seguente:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Durante l'installazione del modulo, KernelSU imposterà automaticamente i
permessi e il contesto SELinux per questa directory. Se non sai cosa stai
facendo, non impostare tu stesso i permessi di questa directory!

<!-- /warning -->

Se la tua pagina contiene CSS e JavaScript, devi inserirli anche in questa
directory.

## API JavaScript

Se si tratta solo di una pagina di visualizzazione, funzionerà come una normale
pagina web. Tuttavia, la cosa più importante è che KernelSU fornisce una serie
di API di sistema che consentono di implementare funzionalità specifiche del
modulo.

KernelSU fornisce una libreria JavaScript, pubblicata su
[npm](https://www.npmjs.com/package/kernelsu) e utilizzabile nel codice
JavaScript delle tue pagine web.

Ad esempio, puoi eseguire un comando shell per ottenere una configurazione
specifica o modificare una proprietà:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Puoi anche rendere la pagina a schermo intero o visualizzare un toast.

[Documentazione API](https://www.npmjs.com/package/kernelsu)

Se ritieni che l'API esistente non soddisfi le tue esigenze o non sia comoda da
usare, puoi darci i tuoi suggerimenti
[qui](https://github.com/tiann/KernelSU/issues)!

## Alcuni suggerimenti

1. Puoi usare `localStorage` come al solito per memorizzare alcuni dati, ma
   tieni presente che andranno persi se l'app manager viene disinstallata. Se
   hai bisogno di un'archiviazione persistente, dovrai salvare manualmente i
   dati in una directory specifica.
2. Per le pagine semplici consigliamo di usare [parceljs](https://parceljs.org/)
   per il packaging. Non richiede configurazione iniziale ed è estremamente
   facile da usare. Tuttavia, se sei un esperto di front-end o hai le tue
   preferenze, sentiti libero di usare lo strumento che preferisci!
