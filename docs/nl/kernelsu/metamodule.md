---
sidebar: { parent: /kernelsu/module }
description: Metamodules zijn plug-inbare KernelSU-modules die bepalen hoe gewone modules worden gekoppeld en geïnstalleerd. Leer hoe je er een gebruikt, zoals meta-overlayfs, of bouw je eigen metamodule.
---

# Metamodule

Metamodules zijn een revolutionaire functie in KernelSU die essentiële
mogelijkheden van het modulesysteem overbrengt van de kern naar plug-inbare
modules. Deze architecturale verschuiving behoudt de stabiliteit en beveiliging
van KernelSU en maakt tegelijk groter innovatiepotentieel voor het
module-ecosysteem mogelijk.

## Wat is een metamodule?

Een metamodule is een speciaal type KernelSU-module dat kerninfrastructuur biedt
voor het modulesysteem. Anders dan gewone modules die systeembestanden wijzigen,
bepalen metamodules *hoe* gewone modules worden geïnstalleerd en gekoppeld.

Metamodules vormen een plug-in-gebaseerd uitbreidingsmechanisme waarmee het
modulebeheer van KernelSU volledig kan worden aangepast. Door de koppelings- en
installatielogica aan metamodules te delegeren, voorkomt KernelSU dat het een
kwetsbaar detectiepunt wordt en worden tegelijk diverse implementatiestrategieën
mogelijk gemaakt.

**Belangrijkste kenmerken:**

- **Infrastructuurrol**: metamodules bieden diensten waarvan gewone modules
  afhankelijk zijn
- **Eén instantie**: er kan slechts één metamodule tegelijk worden geïnstalleerd
- **Prioriteit bij uitvoering**: scripts van metamodules worden uitgevoerd vóór
  scripts van gewone modules
- **Speciale hooks**: biedt drie hookscripts voor installatie, koppelen en
  opschonen

## Waarom metamodules?

Traditionele rootoplossingen bakken de koppelingslogica in hun kern, waardoor ze
gemakkelijker te detecteren en moeilijker te ontwikkelen zijn. De
metamodule-architectuur van KernelSU lost deze problemen op door
verantwoordelijkheden te scheiden.

**Strategische voordelen:**

- **Kleiner detectieoppervlak**: KernelSU zelf voert geen koppelingen uit, wat
  het aantal detectievectoren vermindert
- **Stabiliteit**: de kern blijft stabiel terwijl koppelingsimplementaties
  kunnen blijven ontwikkelen
- **Innovatie**: de community kan alternatieve koppelingsstrategieën ontwikkelen
  zonder KernelSU te forken
- **Keuzevrijheid**: gebruikers kunnen de implementatie kiezen die het beste bij
  hun behoeften past

**Flexibiliteit bij koppelen:**

- **Niet koppelen**: gebruikers met modules die alleen zonder koppeling werken,
  vermijden volledig de overhead van koppelen
- **OverlayFS-koppeling**: traditionele aanpak met ondersteuning voor een
  schrijfbare laag (via `meta-overlayfs`)
- **Magic mount**: Magisk-compatibele koppeling voor betere appcompatibiliteit
- **Aangepaste implementaties**: op FUSE gebaseerde overlays, aangepaste
  VFS-koppelingen of volledig nieuwe aanpakken

**Verder dan koppelen:**

- **Uitbreidbaarheid**: voeg functies toe zoals ondersteuning voor kernelmodules
  zonder de kern van KernelSU te wijzigen
- **Modulariteit**: werk implementaties onafhankelijk van KernelSU-releases bij
- **Aanpasbaarheid**: maak gespecialiseerde oplossingen voor specifieke
  apparaten of toepassingen

<!-- warning title -->

BELANGRIJK

Zonder geïnstalleerde metamodule worden modules **NIET** gekoppeld. Bij een
nieuwe KernelSU-installatie moet je een metamodule (zoals `meta-overlayfs`)
installeren om modules te laten werken.

<!-- /warning -->

## Voor gebruikers

### Een metamodule installeren

Installeer een metamodule op dezelfde manier als gewone modules:

1. Download het ZIP-bestand van de metamodule (bijvoorbeeld
   `meta-overlayfs.zip`)
2. Open de app KernelSU Manager
3. Tik op de zwevende actieknop (➕)
4. Selecteer het ZIP-bestand van de metamodule
5. Start je apparaat opnieuw op

De metamodule `meta-overlayfs` is de officiële referentie-implementatie voor
traditionele overlayfs-gebaseerde modulekoppeling met ondersteuning voor
ext4-images.

### Controleren welke metamodule actief is

Je kunt op de pagina Modules van de app KernelSU Manager controleren welke
metamodule momenteel actief is. De actieve metamodule wordt met een speciale
aanduiding in je modulelijst weergegeven.

### Een metamodule verwijderen

<!-- danger title -->

WAARSCHUWING

Het verwijderen van een metamodule heeft invloed op **ALLE** modules. Na
verwijdering worden modules niet meer gekoppeld totdat je een andere metamodule
installeert.

<!-- /danger -->

Verwijderen gaat als volgt:

1. Open KernelSU Manager
2. Zoek de metamodule in je modulelijst
3. Tik op verwijderen (je ziet een speciale waarschuwing)
4. Bevestig de actie
5. Start je apparaat opnieuw op

Na het verwijderen moet je een andere metamodule installeren als je wilt dat
modules blijven werken.

### Beperking van één metamodule

Er kan slechts één metamodule tegelijk worden geïnstalleerd. Als je een tweede
metamodule probeert te installeren, voorkomt KernelSU de installatie om
conflicten te vermijden.

Om van metamodule te wisselen:

1. Verwijder alle gewone modules
2. Verwijder de huidige metamodule
3. Start opnieuw op
4. Installeer de nieuwe metamodule
5. Installeer je gewone modules opnieuw
6. Start opnieuw op

## Voor moduleontwikkelaars

Als je gewone KernelSU-modules ontwikkelt, hoef je je niet veel zorgen te maken
over metamodules. Je modules werken zolang gebruikers een compatibele metamodule
(zoals `meta-overlayfs`) hebben geïnstalleerd.

**Wat je moet weten:**

- **Koppelen vereist een metamodule**: de map `system` in je module wordt alleen
  gekoppeld als de gebruiker een metamodule heeft geïnstalleerd die
  koppelingsfunctionaliteit biedt
- **Geen codewijzigingen nodig**: bestaande modules blijven zonder aanpassingen
  werken

<!-- tip -->

Als je bekend bent met Magisk-moduleontwikkeling: je modules werken op dezelfde
manier in KernelSU wanneer een metamodule is geïnstalleerd, omdat die
Magisk-compatibele koppeling biedt.

<!-- /tip -->

## Voor metamodule-ontwikkelaars

Met een eigen metamodule kun je aanpassen hoe KernelSU omgaat met het
installeren, koppelen en verwijderen van modules.

### Basisvereisten

Een metamodule wordt geïdentificeerd door een speciale eigenschap in de
`module.prop`:

```txt
id=meta-example
name=My Custom Metamodule
version=1.0
versionCode=1
author=Your Name
description=Custom module mounting implementation
metamodule=1
```

**Belangrijkste vereisten:**

- De eigenschap `metamodule=1` (of `metamodule=true`) markeert dit als een
  metamodule. Zonder deze eigenschap wordt de module behandeld als een gewone
  module.
- **Naamgevingsconventie**: het wordt sterk aanbevolen je metamodule-ID te laten
  beginnen met `meta-` (bijvoorbeeld `meta-overlayfs`, `meta-magicmount`,
  `meta-custom`). Dit helpt gebruikers metamodules gemakkelijk te herkennen en
  voorkomt naamconflicten met gewone modules.

### Bestandsstructuur

Een metamodulestructuur:

```txt
meta-example/
├── module.prop              (must include metamodule=1)
│
│      *** Metamodule-specific hooks ***
├── metamount.sh             (optional: custom mount handler)
├── metainstall.sh           (optional: installation hook for regular modules)
├── metauninstall.sh         (optional: cleanup hook for regular modules)
│
│      *** Standard module files (all optional) ***
├── customize.sh             (installation customization)
├── post-fs-data.sh          (post-fs-data stage script)
├── service.sh               (late_start service script)
├── boot-completed.sh        (boot completed script)
├── emulated-soft-reboot.sh  (soft reboot script)
├── uninstall.sh             (metamodule's own uninstallation script)
└── [any additional files]
```

Metamodules kunnen alle standaardfuncties van modules (levenscyclusscripts
enzovoort) gebruiken, naast hun speciale metamodule-hooks.

### Hookscripts

Metamodules kunnen maximaal drie speciale hookscripts bieden:

#### 1. metamount.sh - Koppelingshandler

**Doel**: bepaalt hoe modules tijdens het opstarten worden gekoppeld.

**Wanneer uitgevoerd**: zie [Uitvoeringsvolgorde](#execution-order) hieronder.

**Omgevingsvariabelen:**

- `MODDIR`: het mappad van de metamodule (bijvoorbeeld
  `/data/adb/modules/meta-example`)
- Alle standaardomgevingsvariabelen van KernelSU

**Verantwoordelijkheden:**

- Alle ingeschakelde modules systeemloos koppelen
- Controleren op `skip_mount`-vlaggen
- Modulespecifieke koppelingsvereisten afhandelen

<!-- danger title -->

KRITIEKE VEREISTE

Bij het uitvoeren van koppelingsbewerkingen **MOET** je de bron-/apparaatnaam
instellen op `"KSU"`. Hiermee worden koppelingen geïdentificeerd als behorend
bij KernelSU.

**Voorbeeld (correct):**

```sh
mount -t overlay -o lowerdir=/lower,upperdir=/upper,workdir=/work KSU /target
```

**Voor moderne koppelings-API's** stel je de brontekenreeks in:

```rust
fsconfig_set_string(fs, "source", "KSU")?;
```

Dit is essentieel zodat KernelSU zijn koppelingen correct kan identificeren en
beheren.

<!-- /danger -->

**Voorbeeldscript:**

```sh
#!/system/bin/sh
MODDIR="${0%/*}"

# Example: Simple bind mount implementation
for module in /data/adb/modules/*; do
    if [ -f "$module/disable" ] || [ -f "$module/skip_mount" ]; then
        continue
    fi

    if [ -d "$module/system" ]; then
        # Mount with source=KSU (REQUIRED!)
        mount -o bind,dev=KSU "$module/system" /system
    fi
done
```

#### 2. metainstall.sh - Installatiehook

**Doel**: aanpassen hoe gewone modules worden geïnstalleerd.

<!-- warning -->

Als de metamodule `metainstall.sh` biedt, **moet die `install_module`
aanroepen** in dat script. Anders voert het installatieprogramma het
`customize.sh` van het gewone modulepakket niet uit.

<!-- /warning -->

**Wanneer uitgevoerd**: tijdens de module-installatie, nadat bestanden zijn
uitgepakt maar voordat de installatie is voltooid. Dit script wordt door het
ingebouwde installatieprogramma **gesourced** (niet uitgevoerd), vergelijkbaar
met hoe `customize.sh` werkt.

**Omgevingsvariabelen en functies:**

Dit script erft alle variabelen en functies van het ingebouwde `install.sh`:

- **Variabelen**: `MODPATH`, `TMPDIR`, `ZIPFILE`, `ARCH`, `API`, `IS64BIT`,
  `KSU`, `KSU_VER`, `KSU_VER_CODE`, `KSU_UAPI_VER`, `KSU_RUNTIME_MODE`,
  `KSU_LATE_LOAD`, `BOOTMODE`, enzovoort.

- **Functies**:
  - `ui_print <msg>` - Bericht naar de console afdrukken
  - `abort <msg>` - Fout afdrukken en de installatie beëindigen
  - `set_perm <target> <owner> <group> <permission> [context]` - Bestandsrechten
    instellen
  - `set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]`
  - `install_module` - Het ingebouwde module-installatieproces aanroepen

**Toepassingen:**

- Modulebestanden verwerken vóór of na de ingebouwde installatie (roep
  `install_module` aan wanneer je klaar bent)
- Modulebestanden verplaatsen
- Compatibiliteit van modules valideren
- Speciale mapstructuren instellen
- Modulespecifieke bronnen initialiseren

**Let op**: dit script wordt **NIET** aangeroepen bij het installeren van de
metamodule zelf.

**Hot install**: KernelSU past aanvragen voor [hot
install](/kernelsu/module#hot-install) zelf toe nadat `metainstall.sh`
terugkeert. Als je metamodule een eigen hot install implementeert, sla die dan
over wanneer `KSU_HAS_HOT_INSTALL` `true` is.

#### 3. metauninstall.sh - Opschoonhook

**Doel**: bronnen opschonen wanneer gewone modules worden verwijderd.

**Wanneer uitgevoerd**: tijdens het verwijderen van een module, voordat de
modulemap wordt verwijderd.

**Omgevingsvariabelen:**

- `MODULE_ID`: de ID van de module die wordt verwijderd

**Toepassingen:**

- Bestanden verwerken
- Symbolische koppelingen opschonen
- Toegewezen bronnen vrijgeven
- Interne administratie bijwerken

**Voorbeeldscript:**

```sh
#!/system/bin/sh
# Called when uninstalling regular modules
MODULE_ID="$1"
IMG_MNT="/data/adb/metamodule/mnt"

# Remove module files from image
if [ -d "$IMG_MNT/$MODULE_ID" ]; then
    rm -rf "$IMG_MNT/$MODULE_ID"
fi
```

### Uitvoeringsvolgorde {#execution-order}

Inzicht in de uitvoeringsvolgorde tijdens het opstarten is cruciaal voor
metamodule-ontwikkeling:

```txt
post-fs-data stage:
  1. Common post-fs-data.d scripts execute
  2. Prune modules, restorecon, load sepolicy.rule
  3. Metamodule's post-fs-data.sh executes (if exists)
  4. Regular modules' post-fs-data.sh execute
  5. Load system.prop
  6. Metamodule's metamount.sh executes
     └─&gt; Mounts all modules systemlessly
  7. post-mount.d stage runs
     - Common post-mount.d scripts
     - Metamodule's post-mount.sh (if exists)
     - Regular modules' post-mount.sh

service stage:
  1. Common service.d scripts execute
  2. Metamodule's service.sh executes (if exists)
  3. Regular modules' service.sh execute

boot-completed stage:
  1. Common boot-completed.d scripts execute
  2. Metamodule's boot-completed.sh executes (if exists)
  3. Regular modules' boot-completed.sh execute
```

**Belangrijkste punten:**

- `metamount.sh` wordt uitgevoerd **NA** alle post-fs-data-scripts (zowel van de
  metamodule als van gewone modules)
- Levenscyclusscripts van metamodules (`post-fs-data.sh`, `service.sh`,
  `boot-completed.sh`, `emulated-soft-reboot.sh`) worden altijd uitgevoerd vóór
  scripts van gewone modules
- Gemeenschappelijke scripts in `.d`-mappen worden uitgevoerd vóór scripts van
  metamodules
- De fase `post-mount` draait nadat het koppelen is voltooid
- Tijdens een [soft reboot](/kernelsu/module#soft-reboot) draait de fase
  `emulated-soft-reboot` voordat userspace-services worden gestopt en voordat
  `post-fs-data` en `metamount.sh` opnieuw worden uitgevoerd

### Symbolische-koppelingsmechanisme

Wanneer een metamodule wordt geïnstalleerd, maakt KernelSU een symbolische
koppeling:

```sh
/data/adb/metamodule -> /data/adb/modules/<metamodule_id>
```

Dit biedt een stabiel pad voor toegang tot de actieve metamodule, ongeacht de ID
ervan.

**Voordelen:**

- Consistent toegangspad
- Eenvoudige detectie van de actieve metamodule
- Vereenvoudigt de configuratie

### Praktijkvoorbeeld: meta-overlayfs

De metamodule `meta-overlayfs` is de officiële referentie-implementatie. Die
demonstreert de beste praktijken voor metamodule-ontwikkeling.

#### Architectuur

`meta-overlayfs` gebruikt een **architectuur met twee mappen**:

1. **Metadatamap**: `/data/adb/modules/`
   - Bevat `module.prop`, `disable` en `skip_mount`-markeringen
   - Snel te scannen tijdens het opstarten
   - Kleine opslagvoetafdruk

2. **Inhoudsmap**: `/data/adb/metamodule/mnt/`
   - Bevat de werkelijke modulebestanden (system, vendor, product enzovoort)
   - Opgeslagen in een ext4-image (`modules.img`)
   - Ruimtegeoptimaliseerd met ext4-functies

#### Implementatie van metamount.sh

Zo implementeert `meta-overlayfs` de koppelingshandler:

```sh
#!/system/bin/sh
MODDIR="${0%/*}"
IMG_FILE="$MODDIR/modules.img"
MNT_DIR="$MODDIR/mnt"

# Mount ext4 image if not already mounted
if ! mountpoint -q "$MNT_DIR"; then
    mkdir -p "$MNT_DIR"
    mount -t ext4 -o loop,rw,noatime "$IMG_FILE" "$MNT_DIR"
fi

# Set environment variables for dual-directory support
export MODULE_METADATA_DIR="/data/adb/modules"
export MODULE_CONTENT_DIR="$MNT_DIR"

# Execute the mount binary
# (The actual mounting logic is in a Rust binary)
"$MODDIR/meta-overlayfs"
```

#### Belangrijkste functies

**Overlayfs-koppeling:**

- Gebruikt overlayfs in de kernel voor echte systeemloze wijzigingen
- Ondersteunt meerdere partities (system, vendor, product, system_ext, odm, oem)
- Ondersteuning voor een schrijfbare laag via `/data/adb/modules/.rw/`

**Bronidentificatie:**

```rust
// From meta-overlayfs/src/mount.rs
fsconfig_set_string(fs, "source", "KSU")?;  // REQUIRED!
```

Hiermee wordt `dev=KSU` ingesteld voor alle overlay-koppelingen, wat een
correcte identificatie mogelijk maakt.

### Beste praktijken

Bij het ontwikkelen van metamodules:

1. **Stel de bron altijd in op "KSU"** voor koppelingsbewerkingen - kernel
   umount en zygisksu umount hebben dit nodig om correct te ontkoppelen
2. **Verwerk fouten op een nette manier** - opstartprocessen zijn tijdsgevoelig
3. **Respecteer standaardvlaggen** - ondersteun `skip_mount` en `disable`
4. **Log bewerkingen** - gebruik `echo` of logboekregistratie voor foutopsporing
5. **Test grondig** - koppelingsfouten kunnen bootloops veroorzaken
6. **Documenteer het gedrag** - leg duidelijk uit wat je metamodule doet
7. **Bied migratiepaden** - help gebruikers over te stappen van andere
   oplossingen

### Je metamodule testen

Voordat je uitbrengt:

1. **Test de installatie** op een schone KernelSU-setup
2. **Controleer het koppelen** met verschillende moduletypen
3. **Controleer de compatibiliteit** met gangbare modules
4. **Test het verwijderen** en het opschonen
5. **Controleer de opstartprestaties** (metamount.sh blokkeert!)
6. **Zorg voor goede foutafhandeling** om bootloops te vermijden

## Veelgestelde vragen

### Heb ik een metamodule nodig?

**Voor gebruikers**: alleen als je modules wilt gebruiken die koppeling
vereisen. Als je alleen modules gebruikt die scripts uitvoeren zonder
systeembestanden te wijzigen, heb je geen metamodule nodig.

**Voor moduleontwikkelaars**: nee, je ontwikkelt modules op de normale manier.
Gebruikers hebben alleen een metamodule nodig als je module koppeling vereist.

**Voor gevorderde gebruikers**: alleen als je het koppelingsgedrag wilt
aanpassen of alternatieve koppelingsimplementaties wilt maken.

### Kan ik meerdere metamodules hebben?

Nee. Er kan slechts één metamodule tegelijk worden geïnstalleerd. Dit voorkomt
conflicten en zorgt voor voorspelbaar gedrag.

### Wat gebeurt er als ik mijn enige metamodule verwijder?

Modules worden niet meer gekoppeld. Je apparaat start normaal op, maar
modulewijzigingen worden pas toegepast nadat je een andere metamodule
installeert.

### Is meta-overlayfs verplicht?

Nee. Het biedt standaard overlayfs-koppeling die compatibel is met de meeste
modules. Je kunt je eigen metamodule maken als je ander gedrag nodig hebt.

## Zie ook

- [Modulehandleiding](/kernelsu/module) - Algemene moduleontwikkeling
- [Verschil met Magisk](/kernelsu/difference-with-magisk) - KernelSU en Magisk
  vergelijken
- [Hoe je bouwt](/guide/build) - KernelSU vanuit de broncode bouwen
