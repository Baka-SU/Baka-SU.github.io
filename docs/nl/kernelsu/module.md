---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Handleiding voor het ontwikkelen van KernelSU-modules, waaronder de module-indeling, module.prop, het installatieprogramma customize.sh, opstartscripts, soft reboot en late-load-modus.
---

# Modulehandleiding

KernelSU biedt een modulemechanisme waarmee je de systeemmap kunt wijzigen met
behoud van de integriteit van de systeempartitie. Dit mechanisme staat algemeen
bekend als "systemless".

Het modulemechanisme van KernelSU is vrijwel hetzelfde als dat van Magisk. Als
je bekend bent met Magisk-moduleontwikkeling, verloopt het ontwikkelen van
KernelSU-modules op vrijwel dezelfde manier. Je kunt de onderstaande inleiding
over modules overslaan en alleen [Verschil met
Magisk](/kernelsu/difference-with-magisk) lezen.

<!-- warning title -->

METAMODULE ALLEEN NODIG VOOR WIJZIGINGEN IN SYSTEEMBESTANDEN

KernelSU gebruikt een [metamodule](/kernelsu/metamodule)-architectuur voor het
koppelen van de map `system`. **Alleen als je module bestanden onder `/system`
moet wijzigen** (via de map `system`), moet je een metamodule installeren (zoals
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Andere
modulefuncties zoals scripts, sepolicy-regels en system.prop werken zonder
metamodule.

<!-- /warning -->

## WebUI

KernelSU-modules ondersteunen het weergeven van interfaces en interactie met
gebruikers. Raadpleeg de [WebUI-documentatie](/kernelsu/module-webui) voor meer
informatie.

## Moduleconfiguratie

KernelSU biedt een ingebouwd configuratiesysteem waarmee modules permanente of
tijdelijke sleutel-waarde-instellingen kunnen opslaan. Raadpleeg de
[documentatie over moduleconfiguratie](/kernelsu/module-config) voor meer
informatie.

## Eenmalige scripts

Een module-ZIP kan ook een eenmalig script zijn dat de KernelSU-manager één keer
uitvoert in plaats van te installeren. Raadpleeg de [documentatie over eenmalige
scripts](/kernelsu/module-script) voor meer informatie.

## BusyBox

KernelSU wordt geleverd met een volledig uitgeruste BusyBox-binary (inclusief
volledige SELinux-ondersteuning). Het uitvoerbare bestand bevindt zich op
`/data/adb/ksu/bin/busybox`. De BusyBox van KernelSU ondersteunt een tijdens
runtime schakelbare "ASH Standalone Shell Mode". Wat deze Standalone-modus
betekent, is dat wanneer je in de `ash`-shell van BusyBox draait, elke
afzonderlijke opdracht rechtstreeks de applet binnen BusyBox gebruikt, ongeacht
wat er als `PATH` is ingesteld. Opdrachten zoals `ls`, `rm` en `chmod` gebruiken
bijvoorbeeld **NIET** wat er in `PATH` staat (op Android is dat standaard
respectievelijk `/system/bin/ls`, `/system/bin/rm` en `/system/bin/chmod`), maar
roepen rechtstreeks de interne BusyBox-applets aan. Dit zorgt ervoor dat scripts
altijd in een voorspelbare omgeving draaien en altijd over de volledige set
opdrachten beschikken, ongeacht op welke Android-versie ze draaien. Om een
opdracht te dwingen _geen_ gebruik te maken van BusyBox, moet je het uitvoerbare
bestand met volledige paden aanroepen.

Elk shellscript dat in de context van KernelSU draait, wordt uitgevoerd in de
`ash`-shell van BusyBox met Standalone-modus ingeschakeld. Voor third-party
ontwikkelaars betekent dit onder meer alle opstartscripts en
module-installatiescripts.

Voor wie deze Standalone-modusfunctie buiten KernelSU wil gebruiken, zijn er
twee manieren om die in te schakelen:

1. Stel de omgevingsvariabele `ASH_STANDALONE` in op `1` <br>Voorbeeld:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Schakelen met
   opdrachtregelopties:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Om ervoor te zorgen dat alle volgende `sh`-shells ook in Standalone-modus
draaien, heeft optie 1 de voorkeur (en dit gebruikt KernelSU en KernelSU Manager
intern ook), omdat omgevingsvariabelen worden doorgegeven aan childprocessen.

<!-- tip title -->

VERSCHIL MET MAGISK

De BusyBox van KernelSU gebruikt nu het binaire bestand dat rechtstreeks uit het
Magisk-project is gecompileerd. **Met dank aan Magisk!** Je hoeft je daarom geen
zorgen te maken over compatibiliteitsproblemen tussen BusyBox-scripts in Magisk
en KernelSU, want ze zijn precies hetzelfde!

<!-- /tip -->

## KernelSU-modules

Een KernelSU-module is een map in `/data/adb/modules` met de onderstaande
structuur:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  &lt;--- The folder is named with the ID of the module
│   │
│   │      *** Module Identity ***
│   │
│   ├── module.prop         &lt;--- This file stores the metadata of the module
│   │
│   │      *** Main Contents ***
│   │
│   ├── system              &lt;--- This folder will be mounted if skip_mount does not exist
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Status Flags ***
│   │
│   ├── skip_mount          &lt;--- If exists, KernelSU will NOT mount your system folder
│   ├── disable             &lt;--- If exists, the module will be disabled
│   ├── remove              &lt;--- If exists, the module will be removed next reboot
│   │
│   │      *** Optional Files ***
│   │
│   ├── post-fs-data.sh     &lt;--- This script will be executed in post-fs-data
│   ├── post-mount.sh       &lt;--- This script will be executed in post-mount
│   ├── service.sh          &lt;--- This script will be executed in late_start service
│   ├── boot-completed.sh   &lt;--- This script will be executed on boot completed
│   ├── emulated-soft-reboot.sh &lt;--- This script will be executed during soft reboot
|   ├── uninstall.sh        &lt;--- This script will be executed when KernelSU removes your module
|   ├── action.sh           &lt;--- This script will be executed when user click the Action button in KernelSU app
│   ├── system.prop         &lt;--- Properties in this file will be loaded as system properties by resetprop
│   ├── sepolicy.rule       &lt;--- Additional custom sepolicy rules
│   ├── initrc/             &lt;--- .rc files in this directory will be injected into init.rc on boot
│   │   ├── myservice.rc
│   │   └── ...
│   ├── preinit/            &lt;--- preinit.conf and its files, run before SELinux policy is loaded
│   │
│   │      *** Auto Generated, DO NOT MANUALLY CREATE OR MODIFY ***
│   │
│   ├── vendor              &lt;--- A symlink to $MODID/system/vendor
│   ├── product             &lt;--- A symlink to $MODID/system/product
│   ├── system_ext          &lt;--- A symlink to $MODID/system/system_ext
│   │
│   │      *** Any additional files / folders are allowed ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

VERSCHIL MET MAGISK

KernelSU heeft geen ingebouwde ondersteuning voor Zygisk, dus er is geen
Zygisk-gerelateerde inhoud in de module. Je kunt echter
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) gebruiken om Zygisk-modules
te ondersteunen. In dat geval is de inhoud van de Zygisk-module identiek aan wat
Magisk ondersteunt.

<!-- /tip -->

### module.prop

`module.prop` is een configuratiebestand voor een module. In KernelSU wordt een
module die dit bestand niet bevat niet als module herkend. Het formaat van dit
bestand is als volgt:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` moet overeenkomen met deze reguliere expressie:
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> Voorbeeld: ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> Dit is de **unieke
  identificatie** van je module. Je mag deze niet meer wijzigen nadat de module
  is gepubliceerd.
- `versionCode` moet een **geheel getal** zijn. Dit wordt gebruikt om versies te
  vergelijken.
- De overige hierboven niet genoemde velden mogen elke **tekst op één regel**
  zijn.
- Gebruik zeker het regeleinde `UNIX (LF)` en niet `Windows (CR+LF)` of
  `Macintosh (CR)`.
- `actionIcon` en `webuiIcon` zijn optionele pictogrampaden die worden gebruikt
  als standaardpictogrammen voor de actiesnelkoppeling van de module en de
  WebUI-snelkoppeling in de Manager. Deze paden moeten relatief ten opzichte van
  de hoofdmap van de module zijn. `actionIcon=icon/icon.png` wordt bijvoorbeeld
  omgezet naar `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DYNAMISCHE BESCHRIJVING

Het veld `description` kan tijdens runtime dynamisch worden overschreven via het
configuratiesysteem van modules. Zie [Modulebeschrijving
overschrijven](/kernelsu/module-config#overriding-module-description) voor meer
informatie.

<!-- /tip -->

### Shellscripts

Lees het gedeelte [Opstartscripts](#boot-scripts) om het verschil tussen
`post-fs-data.sh` en `service.sh` te begrijpen. Voor de meeste
moduleontwikkelaars is `service.sh` voldoende als je alleen een opstartscript
wilt uitvoeren; als je een script wilt uitvoeren nadat het opstarten is
voltooid, gebruik dan `boot-completed.sh`. Wil je iets doen nadat OverlayFS is
gekoppeld, gebruik dan `post-mount.sh`.

Gebruik in alle scripts van je module `MODDIR=${0%/*}` om het pad van de
hoofdmap van je module op te halen; **hardcode het pad van je module niet** in
scripts.

<!-- tip title -->

VERSCHIL MET MAGISK

Je kunt de omgevingsvariabele `KSU` gebruiken om te bepalen of een script in
KernelSU of Magisk draait. In KernelSU wordt deze waarde ingesteld op `true`.

<!-- /tip -->

<!-- tip title -->

VERSCHIL MET KERNELSU

Je kunt de omgevingsvariabele `BAKASU` gebruiken om te bepalen of een script in
BakaSU draait. In BakaSU wordt deze waarde ingesteld op `true`.

<!-- /tip -->

### Map `system`

KernelSU delegeert het koppelen van de map `system` aan een metamodule. De
volgende voorbeelden gaan ervan uit dat je `meta-overlayfs` hebt geïnstalleerd,
dat OverlayFS gebruikt om de map `system` van de module bij het opstarten over
`/system` heen te leggen:

1. Een bestand in de module krijgt voorrang boven het systeembestand op
   hetzelfde pad.
2. Mappen op hetzelfde pad worden standaard samengevoegd.

Als je een bestand of map in de oorspronkelijke systeemmap wilt verwijderen,
moet je een bestand met dezelfde naam als dat bestand of die map in de modulemap
aanmaken met `mknod filename c 0 0`. Zo zorgt het OverlayFS-systeem er
automatisch voor dat dit bestand wordt "whiteout" alsof het is verwijderd (de
partitie /system wordt niet echt gewijzigd).

Je kunt ook een variabele met de naam `REMOVE` declareren in `customize.sh` die
een lijst met mappen bevat waarvoor verwijderingsbewerkingen moeten worden
uitgevoerd; KernelSU voert dan automatisch `mknod <TARGET> c 0 0` uit in de
overeenkomende mappen van de module. Bijvoorbeeld:

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

De bovenstaande lijst voert `mknod $MODPATH/system/app/YouTube c 0 0` en
`mknod $MODPATH/system/app/Bloatware c 0 0` uit, waarna `/system/app/YouTube` en
`/system/app/Bloatware` worden verwijderd zodra de module actief is.

Als je een map in het systeem wilt vervangen, moet je een map met hetzelfde pad
in je modulemap aanmaken en vervolgens het attribuut
`setfattr -n trusted.overlay.opaque -v y <TARGET>` voor die map instellen. Zo
vervangt het OverlayFS-systeem automatisch de overeenkomende map in het systeem
(zonder de partitie /system te wijzigen).

Je kunt een variabele met de naam `REPLACE` declareren in je bestand
`customize.sh` die een lijst met te vervangen mappen bevat; KernelSU voert dan
automatisch de bijbehorende bewerkingen uit in je modulemap. Bijvoorbeeld:

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Deze lijst maakt automatisch de mappen `$MODPATH/system/app/YouTube` en
`$MODPATH/system/app/Bloatware` aan en voert vervolgens
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` en
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware` uit.
Nadat de module actief is, worden `/system/app/YouTube` en
`/system/app/Bloatware` vervangen door lege mappen.

<!-- tip title -->

VERSCHIL MET MAGISK

KernelSU laat de geïnstalleerde metamodule bepalen hoe bestanden worden
gekoppeld. Magisk gebruikt het ingebouwde Magic Mount-mechanisme (bind mounts).
Beide veranderen de bestanden die zichtbaar zijn onder `/system` zonder de
onderliggende partitie te wijzigen.

<!-- /tip -->

Zie de [Metamodule-handleiding](/kernelsu/metamodule) voor meer informatie over
hoe KernelSU met koppelen omgaat.

### system.prop

Dit bestand volgt hetzelfde formaat als `build.prop`. Elke regel bestaat uit
`[key]=[value]`.

### sepolicy.rule

Als je module aanvullende sepolicy-patches nodig heeft, voeg je die regels toe
aan dit bestand. Elke regel in dit bestand wordt behandeld als een
policy-instructie.

### initrc-injectie {#initrc-injection}

KernelSU biedt een mechanisme om aangepaste Android Init RC-instructies in de
`init.rc` van het systeem te injecteren. Hierdoor kunnen modules aangepaste
Android-services registreren, eigenschapstriggers instellen of andere acties in
de Init-taal uitvoeren zonder de systeempartitie te wijzigen.

Tijdens het opstarten onderschept de KernelSU-kernelmodule de systeemaanroepen
`read()` en `fstat()`. Wanneer het Android-init-proces
`/system/etc/init/hw/init.rc` leest, voegt KernelSU transparant de aangepaste
RC-inhoud toe aan het einde van het bestand. Het init-proces parseert deze
geïnjecteerde instructies net als de oorspronkelijke inhoud van init.rc.

Aan de userspace-kant voegt ksud alle `.rc`-bestanden van ingeschakelde modules
samen tot één bestand `modules.rc`, dat op de partitie `/metadata` wordt
opgeslagen. Dit bestand wordt automatisch opnieuw gegenereerd wanneer de status
van een module verandert (installeren, inschakelen, uitschakelen, verwijderen
enzovoort).

#### initrc-bestanden van modules

Maak een submap `initrc/` aan in je modulemap en plaats daar je `.rc`-bestanden:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Bestanden moeten de extensie `.rc` hebben.
- Zolang de module is ingeschakeld, worden alle `.rc`-bestanden in de map
  `initrc/` opgenomen (uitvoerrechten zijn niet vereist).
- Bestanden worden verwerkt in **alfabetische volgorde van bestandsnaam** binnen
  de map, en modules worden verwerkt in **alfabetische volgorde van module-ID**.

<!-- /tip -->

#### Algemene initrc-bestanden

Naast RC-bestanden op moduleniveau kun je `.rc`-bestanden in de algemene map
plaatsen:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Algemene initrc-bestanden vereisen uitvoerrechten

Anders dan de map `initrc/` van een module moeten bestanden in
`/data/adb/initrc.d/` **uitvoerrechten hebben** om te worden opgenomen.
Niet-uitvoerbare `.rc`-bestanden worden stilzwijgend overgeslagen.

<!-- /warning -->

Algemene bestanden in `initrc.d/` worden verwerkt vóór alle RC-bestanden van
modules.

#### Voorbeeld

Hier is een voorbeeld van een `.rc`-bestand dat een aangepaste Android-service
registreert:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Als dit bestand op `/data/adb/modules/mymodule/initrc/myservice.rc` wordt
geplaatst, registreert het bij het opstarten een service met de naam `myservice`
en start het die wanneer `sys.boot_completed=1` is bereikt.

#### Handmatig vernieuwen

Je kunt het opnieuw genereren van `modules.rc` handmatig activeren met de
volgende opdracht (wijzigingen worden van kracht bij de volgende start):

```sh
ksud initrc refresh
```

<!-- tip -->

- initrc-injectie vindt zeer vroeg in het opstartproces plaats (wanneer init
  init.rc leest), **voordat** post-fs-data en eventuele modulescripts worden
  uitgevoerd.
- De geïnjecteerde RC-inhoud wordt door init behandeld als onderdeel van de
  oorspronkelijke init.rc en ondersteunt alle syntaxis van de Android Init-taal
  (servicedefinities, triggers, eigenschapsinstellingen enzovoort).
- initrc-injectie is **niet beschikbaar** in **late-load-modus**, omdat de
  systeemaanroephooks in die modus niet zijn geïnstalleerd.
- Injectie van module-RC kan worden uitgeschakeld door de parameter
  `--no-custom-rc` mee te geven wanneer je het image met ksud patcht.

<!-- /tip -->

### preinit {#preinit}

Een module kan enkele acties uitvoeren **voordat het SELinux-beleid wordt
geladen en voordat init.rc wordt geparseerd**, bijvoorbeeld om een kernelmodule
te laden, een statisch programma uit te voeren of naar procfs/sysfs te
schrijven. Plaats ze in een map `preinit/` die wordt beschreven door
`preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud kopieert de volledige map `preinit/` van elke ingeschakelde module naar de
partitie `/metadata`. Bij de volgende start voert een runner in de
KernelSU-kernelmodule de acties uit wanneer de eerste trap van init overgaat
naar `/system/bin/init selinux_setup`. Op dat moment zijn `/metadata`, `/system`
en `/vendor` gekoppeld en zijn `/proc`, `/sys` en `/dev` beschikbaar, maar is er
nog geen beleid, geen eigenschappenservice en nog geen ueventd. Modules worden
verwerkt in alfabetische volgorde van module-ID.

#### preinit.conf

Eén actie per regel. Regels die beginnen met `#` en lege regels worden
genegeerd. Argumenten worden gescheiden door spaties; gebruik dubbele
aanhalingstekens om spaties in een argument te behouden en `\"` / `\\` voor een
letterlijk aanhalingsteken of backslash. Variabelen worden **niet** uitgebreid.
Relatieve paden zijn relatief ten opzichte van de preinit-map van de module.
Regels zijn maximaal 4 KB en het bestand maximaal 64 KB.

| Actie    | Syntaxis                          | Betekenis                                                                                                                                                                                                                                                                                                                    |
| -------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Een kernelmodule laden. Ongedefinieerde symbolen worden opgezocht in de kallsyms van de kernel en gebonden vóór `init_module`, zodat de module niet-geëxporteerde symbolen kan gebruiken; een module waarvoor geen dergelijke binding nodig is, wordt geladen met `finit_module`. Parameters worden met spaties samengevoegd |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Een programma uitvoeren en erop wachten. Een afwijkende exitstatus is een fout. Het programma wordt standaard na 5000 ms beëindigd                                                                                                                                                                                           |
| `write`  | `write <path> <content>`          | Schrijf `content` naar een bestaand bestand, zonder afsluitend regeleinde. Bedoeld voor procfs/sysfs                                                                                                                                                                                                                         |

Voeg `?` toe aan een actie om het mislukken ervan te negeren. Elke andere
mislukte actie stopt de rest van **deze** module; de volgende module wordt nog
wel uitgevoerd.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programma's die door `exec` worden gestart, draaien als root met volledige
capabilities en zonder SELinux-beperking. Hun werkmap is de preinit-map van de
module, stdin is `/dev/null` en stdout/stderr worden regel voor regel naar het
kernellog doorgestuurd met het voorvoegsel `ksu_preinit[<MODID>]:`. De omgeving
bevat alleen `KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` en
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

BEPERKINGEN

- Er is geen shell: alleen **statisch gelinkte** programma's werken en `/apex`
  is nog niet gekoppeld.
- `/dev` bevat alleen de knooppunten die door de eerste trap van init zijn
  aangemaakt; ueventd draait nog niet.
- De firmwarelader heeft geen userspace-fallback; firmware moet rechtstreeks
  laadbaar zijn vanuit `/vendor/firmware` en vergelijkbare paden.
- Eigenschappen kunnen noch worden gelezen noch worden ingesteld.
- Alleen de vendormodules van de eerste fase worden geladen. Een `.ko` die
  afhankelijk is van symbolen uit vendor_dlkm (geladen in de tweede fase) kan
  niet worden geladen.
- Er mag niets blijven draaien: alle processen die nog over zijn wanneer preinit
  eindigt, worden beëindigd. De volledige preinit-fase is beperkt tot 30
  seconden.
- Wijzigingen worden van kracht bij de **volgende start**; een hot install voert
  preinit niet uit.
- De map en `preinit.conf` (en de gebruikte `.ko`-/programmabestanden) moeten
  eigendom zijn van root en niet schrijfbaar zijn voor groep of anderen. ksud
  zorgt hiervoor bij het kopiëren.
- ksud behoudt de permissiebits van elk bestand (behalve schrijfrechten voor
  groep/anderen). Het installatieprogramma zet modulebestanden op `0644`, dus
  programma's die door `exec` worden uitgevoerd, hebben
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh` nodig.

<!-- /warning -->

#### Ruimte op /metadata

`/metadata` is klein (vaak ongeveer 10 MB) en bevat ook versleutelingssleutels
en OTA-status. ksud houdt daarom minstens 8 MB vrij en gebruikt maximaal 4 MB
voor preinit. Modules worden gekopieerd in alfabetische volgorde van module-ID;
een module die niet past, wordt volledig overgeslagen en het
installatieprogramma toont een waarschuwing. Controleer het resultaat met:

```sh
ksud module preinit status
```

#### Beveiliging tegen bootloops

Voordat een actie wordt uitgevoerd, verhoogt de runner een opstartteller, die
ksud wist wanneer het opstarten is voltooid. Na 3 opeenvolgende starts die niet
zijn voltooid, wordt preinit overgeslagen en blijft het uitgeschakeld totdat de
preinit-inhoud van een module verandert of je het volgende uitvoert:

```sh
ksud module preinit reset
```

preinit wordt ook niet uitgevoerd in oplaadmodus, en de veilige modus schakelt
alle modules uit, waardoor hun preinit-inhoud voor de volgende start wordt
verwijderd. Om handmatig uit een bootloop te komen, verwijder je
`/metadata/vold/ksu/preinit` (of `/metadata/watchdog/ksu/preinit`,
`/metadata/ksu/preinit`, welke van deze ook bestaat) vanuit recovery, of gebruik
je `fastboot boot` met het fabrieksimage en verwijder je het daar.

<!-- tip -->

- preinit is **niet beschikbaar** in **late-load-modus** en op apparaten die
  geen tweefasige init gebruiken (apparaten die vóór Android 10 met
  system-as-root zijn geleverd).
- Wanneer de draaiende kernel preinit niet uitvoert (late-load-modus,
  `preinit=0`, of een kernel die zonder preinit is gebouwd), kopieert ksud niets
  naar `/metadata` en meldt `ksud module preinit status` de modules als
  `unsupported`.
- preinit kan volledig worden uitgeschakeld met de parameter `preinit=0` van de
  KernelSU-kernelmodule, die `ksud boot-patch` / `boot-patch-v2` instellen met
  `--no-preinit`.
- Iedereen die naar `/metadata` kan schrijven, kan zo vroeg code uitvoeren.
  Installeer alleen modules die je vertrouwt.

<!-- /tip -->

## Module-installatieprogramma

Een KernelSU-module-installatieprogramma is een KernelSU-module verpakt in een
ZIP-bestand dat in KernelSU Manager kan worden geflasht. Het eenvoudigste
KernelSU-module-installatieprogramma is gewoon een KernelSU-module verpakt als
ZIP-bestand.

```txt
module.zip
│
├── customize.sh                       &lt;--- (Optional, more details later)
│                                           This script will be sourced by update-binary
├── ...
├── ...  /* The rest of module's files */
│
```

<!-- warning -->

Een KernelSU-module is **NIET** compatibel met installatie in een aangepaste
Recovery!

<!-- /warning -->

### Aanpassen

Als je het installatieproces van de module wilt aanpassen, kun je optioneel een
script met de naam `customize.sh` aan het installatieprogramma toevoegen. Dit
script wordt door het module-installatiescript **gesourced** (niet uitgevoerd)
nadat alle bestanden zijn uitgepakt en de standaardrechten en secontext zijn
toegepast. Dit is zeer nuttig als je module extra installatie vereist op basis
van de ABI van het apparaat, of als je speciale rechten of secontext voor
sommige modulebestanden moet instellen.

Als je het installatieproces volledig wilt beheren en aanpassen, declareer je
`SKIPUNZIP=1` in `customize.sh` om alle standaardinstallatiestappen over te
slaan. In dat geval is je `customize.sh` er zelf verantwoordelijk voor om alles
te installeren.

Het script `customize.sh` draait in de `ash`-shell van KernelSU's BusyBox met
Standalone-modus ingeschakeld. De volgende variabelen en functies zijn
beschikbaar:

#### Variabelen

- `KSU` (bool): een variabele die aangeeft dat het script in de
  KernelSU-omgeving draait; de waarde van deze variabele is altijd true. Je kunt
  die gebruiken om onderscheid te maken tussen KernelSU en Magisk.
- `BAKASU` (bool): een variabele die aangeeft dat het script in de
  BakaSU-omgeving draait; de waarde van deze variabele is altijd true.
- `KSU_VER` (string): de versietekenreeks van de momenteel geïnstalleerde
  KernelSU (bijvoorbeeld `v0.4.0`).
- `KSU_VER_CODE` (int): de versiecode van de momenteel geïnstalleerde KernelSU
  in userspace (bijvoorbeeld `10672`).
- `KSU_KERNEL_VER_CODE` (int): de versiecode van de momenteel geïnstalleerde
  KernelSU in kernelspace (bijvoorbeeld `10672`).
- `BOOTMODE` (bool): altijd `true` in KernelSU.
- `MODPATH` (path): het pad waar je modulebestanden moeten worden geïnstalleerd.
- `TMPDIR` (path): een locatie waar je tijdelijk bestanden kunt opslaan.
- `ZIPFILE` (path): het installatie-ZIP-bestand van je module.
- `ARCH` (string): de CPU-architectuur van het apparaat. De waarde is `arm`,
  `arm64`, `x86`, `x64` of `riscv64`.
- `IS64BIT` (bool): `true` als `$ARCH` `arm64`, `x64` of `riscv64` is.
- `API` (int): het API-niveau (de Android-versie) van het apparaat (bijvoorbeeld
  `23` voor Android 6.0).
- `KSU_UAPI_VER` (int): de UAPI-versie van KernelSU-userspace (ksud)
  (bijvoorbeeld `2`). Deze versie wordt verhoogd wanneer er ingrijpende
  wijzigingen in de kerneldriver zijn en kan door modules worden gebruikt om
  compatibiliteit te controleren.
- `KSU_RUNTIME_MODE` (string): de huidige KernelSU-runtimemodus. Mogelijke
  waarden zijn `built-in` (ook wel GKI-modus, gecompileerd in de kernel), `lkm`
  (bij het opstarten als kernelmodule geladen) of `late-load` (na het opstarten
  als kernelmodule geladen).
- `KSU_LATE_LOAD` (int?): als KernelSU na het opstarten laat wordt geladen,
  wordt deze variabele ingesteld op `1`; anders wordt die niet ingesteld.
- `KSU_HAS_HOT_INSTALL` (bool): `true` als het installatieprogramma [hot
  install](#hot-install) ondersteunt.

<!-- warning -->

In KernelSU is `MAGISK_VER_CODE` altijd `25200` en is `MAGISK_VER` altijd
`v25.2`. Gebruik deze twee variabelen niet om te bepalen of KernelSU draait.

<!-- /warning -->

#### Functies

```txt
ui_print <msg>
    print <msg> to console
    Avoid using 'echo' as it will not display in custom recovery's console

abort <msg>
    print error message <msg> to console and terminate the installation
    Avoid using 'exit' as it will skip the termination cleanup steps

set_perm <target> <owner> <group> <permission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    this function is a shorthand for the following commands:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    for all files in <directory>, it will call:
       set_perm file owner group filepermission context
    for all directories in <directory> (including itself), it will call:
       set_perm dir owner group dirpermission context
```

### Hot install {#hot-install}

Standaard wordt een nieuw geïnstalleerde of bijgewerkte module klaargezet in
`/data/adb/modules_update` en pas actief na een herstart. Als je module niet
afhankelijk is van iets dat alleen bij het opstarten gebeurt, kan `customize.sh`
KernelSU vragen de module onmiddellijk toe te passen:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

Het verzoek wordt beoordeeld tijdens de installatie, dus de module bepaalt zelf
of een herstart nodig is, bijvoorbeeld door alleen een hot install aan te vragen
wanneer de nieuwe versie de `system`-bestanden niet wijzigt.

Zodra het installatieprogramma (inclusief `customize.sh` en de `metainstall.sh`
van een metamodule) succesvol is voltooid, doet KernelSU het volgende:

1. Vervangt `/data/adb/modules/<id>` door de nieuwe versie. De oude map wordt
   opzijgezet en pas bij de volgende start verwijderd, zodat processen en
   koppelingen die de oude versie nog gebruiken tot dan blijven werken.
2. Laadt de `sepolicy.rule` van de module. Regels worden alleen maar toegevoegd,
   dus regels die de nieuwe versie laat vallen, blijven actief tot de volgende
   herstart.
3. Voert `MODULE_HOT_RUN_SCRIPT` uit, een pad relatief ten opzichte van de
   modulemap, op dezelfde manier als opstartscripts: in de algemene
   mount-namespace, met de map van het script als werkmap. De uitvoer ervan
   wordt in het installatieprogramma getoond, stdin is `/dev/null` en `SIGPIPE`
   wordt genegeerd, zodat achtergrondprocessen niet worden beëindigd wanneer het
   installatieprogramma verdwijnt. Het installatieprogramma wacht maximaal 30
   seconden op het script; start langlopende services op de achtergrond. Als het
   script niet bestaat, wordt het overgeslagen.
4. Laat geen vlag `update` achter, zodat de manager niet om een herstart vraagt.

De module blijft hot geïnstalleerd, zelfs als het laden van `sepolicy.rule`
mislukt of het script mislukt of te lang duurt; controleer de uitvoer van het
installatieprogramma.

Zoals bij elke installatie wordt de module ingeschakeld, zelfs als de vorige
versie was uitgeschakeld.

Onmiddellijk actief: de modulebestanden zelf, WebUI, `action.sh` en de
informatie in `module.prop`.

Pas toegepast bij de volgende start: bestanden onder `system` en de andere
partitiemappen (gekoppeld door de metamodule), `system.prop`, `initrc`,
`preinit` en de fasen `post-fs-data.sh`, `post-mount.sh`, `service.sh` en
`boot-completed.sh`. Ze worden **niet** uitgevoerd tijdens een hot install, maar
blijven bij elke start zoals gebruikelijk draaien. Als je hun effect nu nodig
hebt, doe dat dan in `MODULE_HOT_RUN_SCRIPT`, bijvoorbeeld door je service te
starten of `resetprop` aan te roepen.

De oude versie wordt niet voor je gestopt en `uninstall.sh` wordt niet
uitgevoerd bij updates. Als je module een daemon draait, moet
`MODULE_HOT_RUN_SCRIPT` de oude instantie stoppen voordat de nieuwe wordt
gestart.

KernelSU valt terug op het toepassen van de module bij de volgende herstart en
toont de reden wanneer:

- De module die wordt geïnstalleerd een metamodule is.
- Het apparaat in de veilige modus staat.
- `MODULE_HOT_RUN_SCRIPT` geen relatief pad naar een bestand binnen de module is
  (symbolische koppelingen die naar buiten de module wijzen, worden afgewezen).
- De modulemap niet kan worden vervangen.

## Opstartscripts

In KernelSU worden scripts op basis van hun uitvoeringsmodus in twee typen
verdeeld: de modus post-fs-data en de modus late_start service.

- Modus post-fs-data
  - Deze fase is BLOKKEREND. Het opstartproces wordt gepauzeerd tot de
    uitvoering is voltooid of na 10 seconden.
  - Scripts worden uitgevoerd voordat modules worden gekoppeld. Hierdoor kan een
    moduleontwikkelaar zijn modules dynamisch aanpassen voordat ze worden
    gekoppeld.
  - Deze fase vindt plaats voordat Zygote wordt gestart, wat in feite alles in
    Android betekent.
  - **WAARSCHUWING:** het gebruik van `setprop` veroorzaakt een deadlock in het
    opstartproces! Gebruik in plaats daarvan
    `resetprop -n <prop_name> <prop_value>`.
  - **Voer scripts in deze modus alleen uit als dat nodig is**.
- Modus late_start service
  - Deze fase is NIET-BLOKKEREND. Je script draait parallel aan de rest van het
    opstartproces.
  - **Dit is de aanbevolen fase om de meeste scripts uit te voeren**.

In KernelSU worden opstartscripts op basis van hun opslaglocatie in twee typen
verdeeld: algemene scripts en modulescripts.

- Algemene scripts
  - Geplaatst in `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` of `/data/adb/boot-completed.d`.
  - Alleen uitgevoerd als het script uitvoerbaar is gemaakt
    (`chmod +x script.sh`).
  - Scripts in `post-fs-data.d` draaien in de modus post-fs-data en scripts in
    `service.d` draaien in de modus late_start service.
  - Modules mogen tijdens de installatie **GEEN** algemene scripts toevoegen.
- Modulescripts
  - Geplaatst in de eigen map van de module.
  - Alleen uitgevoerd als de module is ingeschakeld.
  - `post-fs-data.sh` draait in de modus post-fs-data, `service.sh` draait in de
    modus late_start service, `boot-completed.sh` draait wanneer het opstarten
    is voltooid en `post-mount.sh` draait wanneer OverlayFS is gekoppeld.

Alle opstartscripts draaien in de `ash`-shell van KernelSU's BusyBox met
Standalone-modus ingeschakeld.

### Uitleg van het opstartproces

Hieronder staat het relevante opstartproces van Android (sommige delen zijn
weggelaten), inclusief de werking van KernelSU (gemarkeerd met voorafgaande
sterretjes). Dit helpt je het doel van deze modulescripts beter te begrijpen:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -&gt; read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -&gt; boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

Als je geïnteresseerd bent in de Android Init-taal, is het aanbevolen de
[documentatie](https://android.googlesource.com/platform/system/core/+/master/init/README.md)
ervan te lezen.

## Soft reboot {#soft-reboot}

KernelSU ondersteunt een gesimuleerde soft reboot (`ksud soft-reboot`, of **Soft
restart** in de Manager) die de Android-userspace opnieuw start en de
userspace-opstartfasen opnieuw uitvoert zonder de kernel opnieuw op te starten.
Hierbij worden openstaande module-installaties, updates, verwijderingen en
wijzigingen in in- en uitschakeling toegepast, ook in
[late-load-modus](#late-load-mode), waarin een volledige herstart de
kernelmodule zou lossen.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Omdat init niet opnieuw wordt gestart, worden `preinit` en `initrc`-injectie
niet opnieuw uitgevoerd tijdens een soft reboot (wijzigingen daaraan worden van
kracht bij de volgende volledige herstart), en blijven eerder geladen
`sepolicy.rule`-instructies actief in de kernel terwijl nieuwe regels worden
toegevoegd.

### emulated-soft-reboot.sh

Modules kunnen een script `emulated-soft-reboot.sh` bieden om op te ruimen
(bijvoorbeeld daemons stoppen of bronnen vrijgeven) voordat userspace-services
worden gestopt en `post-fs-data` opnieuw draait. Algemene uitvoerbare scripts
kunnen ook in `/data/adb/emulated-soft-reboot.d/` worden geplaatst.

Scripts draaien in de algemene mount-namespace onder de `ash`-shell van BusyBox
in Standalone-modus, met de standaardomgevingsvariabelen voor modulescripts, in
de gebruikelijke fasevolgorde: `emulated-soft-reboot.d/` -> metamodule ->
ingeschakelde gewone modules. Alle scripts in deze fase delen een time-out van 5
seconden; zodra die verloopt, stopt `ksud` met wachten zonder scripts te
beëindigen die nog draaien.

## Late-load-modus {#late-load-mode}

Naast de hierboven beschreven standaard opstartprocedure ondersteunt KernelSU
een **late-load-modus** voor LKM-scenario's (Loadable Kernel Module). In deze
modus wordt de KernelSU-kernelmodule geladen **nadat het systeem volledig is
opgestart**, in plaats van tijdens het init-proces.

### Wanneer vindt late-load plaats?

Late-load wordt geactiveerd door de opdracht `ksud late-load` uit te voeren.
Deze opdracht:

1. Detecteert de huidige KMI-versie en laadt de bijbehorende `kernelsu.ko` uit
   de ingebedde assets.
2. Voert de module-initialisatie uit (SELinux-regels, allowlist, functies
   enzovoort) die normaal tijdens het opstarten zou plaatsvinden.

Omdat het systeem al volledig draait, zijn bepaalde mechanismen voor het
opstarten niet beschikbaar of niet nodig.

### Verschillen met een standaardstart

| Gedrag                                                | Standaardstart |           Late-load-modus           |
| ----------------------------------------------------- | :------------: | :---------------------------------: |
| Kernelmodule geladen door init (PID 1)                |       Ja       |   Nee (geladen na het opstarten)    |
| initrc-injectie (module-`.rc`-bestanden naar init.rc) |       Ja       |          Niet beschikbaar           |
| preinit (module `preinit/preinit.conf`)               |       Ja       |          Niet beschikbaar           |
| kprobe-hooks voor ksud (execve/read/fstat/input)      |       Ja       |            Overgeslagen             |
| Detectie van de veilige modus (volumetoets)           |       Ja       |        Altijd uitgeschakeld         |
| Vastleggen van opstartlogboeken (logcat/dmesg)        |       Ja       |            Overgeslagen             |
| Controle op coëxistentie met Magisk                   |       Ja       |            Overgeslagen             |
| `post-fs-data`-gebeurtenis gemeld aan de kernel       |       Ja       |            Overgeslagen             |
| `boot-completed`-gebeurtenis gemeld aan de kernel     |       Ja       | Rechtstreeks tijdens init ingesteld |
| Scripts `post-fs-data.sh` / `post-fs-data.d/`         |       Ja       | Vervangen door de fase `late-load`  |
| Laden van `system.prop`                               |       Ja       |                 Ja                  |
| OverlayFS-koppeling (metamodule)                      |       Ja       |                 Ja                  |
| Scripts `post-mount.sh` / `post-mount.d/`             |       Ja       |                 Ja                  |
| Scripts `service.sh` / `service.d/`                   |       Ja       |                 Ja                  |
| Scripts `boot-completed.sh` / `boot-completed.d/`     |       Ja       |                 Ja                  |
| Omgevingsvariabele `KSU_LATE_LOAD`                    | Niet ingesteld |          Ingesteld op `1`           |
| Kernelinfovlag `0x4`                                  | Niet ingesteld |              Ingesteld              |

### Volgorde van scriptuitvoering

In late-load-modus is de volgorde van scriptuitvoering als volgt:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Scripts specifiek voor late-load

Modules kunnen een script `late-load.sh` bieden dat **alleen** in
late-load-modus draait, als vervanging van `post-fs-data.sh`. Dit script draait
vóór het koppelen van OverlayFS, vergelijkbaar met `post-fs-data.sh` in de
standaardprocedure.

Daarnaast kunnen algemene scripts in `/data/adb/late-load.d/` worden geplaatst
om tijdens deze fase te draaien.

### Late-load-modus detecteren in scripts

Modules kunnen late-load-modus detecteren door de omgevingsvariabele
`KSU_LATE_LOAD` te controleren:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Hierdoor kunnen modules hun gedrag aanpassen, bijvoorbeeld door bewerkingen over
te slaan die alleen tijdens het vroege opstarten nodig zijn.
