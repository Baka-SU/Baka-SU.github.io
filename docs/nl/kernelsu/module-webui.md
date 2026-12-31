---
sidebar: { parent: /kernelsu/module }
description: Bouw een webinterface voor een KernelSU-module met HTML, CSS en JavaScript, met gebruik van de map webroot en de JavaScript-API die de manager beschikbaar stelt.
---

# Module-WebUI

Naast het uitvoeren van opstartscripts en het wijzigen van systeembestanden
kunnen KernelSU-modules een gebruikersinterface weergeven en rechtstreeks met
gebruikers communiceren.

Modules kunnen met elke webtechnologie HTML + CSS + JavaScript-pagina's
definiëren. De manager van KernelSU geeft deze pagina's weer via een WebView en
stelt API's beschikbaar om met het systeem te communiceren, zoals het uitvoeren
van shellopdrachten.

## Map `webroot`

Webbronbestanden moeten in de submap `webroot` van de hoofdmap van de module
worden geplaatst, en er **MOET** een bestand met de naam `index.html` aanwezig
zijn, dat dient als ingangspagina van de module. De eenvoudigste modulestructuur
met een webinterface ziet er als volgt uit:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Bij het installeren van de module stelt KernelSU automatisch de rechten en
SELinux-context voor deze map in. Als je niet weet waar je mee bezig bent, stel
dan zelf geen rechten voor deze map in!

<!-- /warning -->

Als je pagina CSS en JavaScript bevat, moet je die ook in deze map plaatsen.

## JavaScript-API

Als het alleen een weergavepagina is, werkt die als een gewone webpagina. Het
belangrijkste is echter dat KernelSU een reeks systeem-API's biedt waarmee
modulespecifieke functies kunnen worden geïmplementeerd.

KernelSU biedt een JavaScript-bibliotheek die op
[npm](https://www.npmjs.com/package/kernelsu) is gepubliceerd en in de
JavaScript-code van je webpagina's kan worden gebruikt.

Je kunt bijvoorbeeld een shellopdracht uitvoeren om een specifieke configuratie
op te halen of een eigenschap te wijzigen:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Je kunt de pagina ook volledig scherm laten weergeven of een toast tonen.

[API-documentatie](https://www.npmjs.com/package/kernelsu)

Als je merkt dat de bestaande API niet aan je behoeften voldoet of onhandig in
gebruik is, kun je ons [hier](https://github.com/tiann/KernelSU/issues) graag
suggesties doen!

## Enkele tips

1. Je kunt `localStorage` zoals gebruikelijk gebruiken om gegevens op te slaan,
   maar houd er rekening mee dat deze verloren gaan als de manager-app wordt
   verwijderd. Als je permanente opslag nodig hebt, moet je de gegevens
   handmatig in een specifieke map opslaan.
2. Voor eenvoudige pagina's raden we aan [parceljs](https://parceljs.org/) voor
   het verpakken te gebruiken. Het vereist geen initiële configuratie en is
   uiterst eenvoudig in gebruik. Ben je echter een front-endexpert of heb je je
   eigen voorkeuren, gebruik dan gerust het hulpmiddel van je keuze!
