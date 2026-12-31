---
sidebar: { parent: /kernelsu/module }
description: Metamoduli su priključivi KernelSU moduli koji kontroliraju kako se obični moduli montiraju i instaliraju. Saznajte kako koristiti jedan poput meta-overlayfs ili izgraditi vlastiti.
---

# Metamodul

Metamoduli su revolucionarna značajka u KernelSU-u koja ključne mogućnosti
sustava modula prenosi iz jezgre u priključive module. Ta arhitektonska promjena
čuva stabilnost i sigurnost KernelSU-a dok istovremeno oslobađa veći inovacijski
potencijal za ekosustav modula.

## Što je metamodul?

Metamodul je posebna vrsta KernelSU modula koji pruža temeljnu infrastrukturnu
funkcionalnost za sustav modula. Za razliku od običnih modula koji mijenjaju
datoteke sustava, metamoduli kontroliraju *kako* se obični moduli instaliraju i
montiraju.

Metamoduli su mehanizam proširenja temeljen na dodacima (pluginovima) koji
omogućuje potpunu prilagodbu infrastrukture za upravljanje modulima u
KernelSU-u. Prepuštanjem logike montiranja i instalacije metamodulima KernelSU
izbjegava biti krhka točka otkrivanja i istovremeno omogućuje raznolike
strategije implementacije.

**Ključne karakteristike:**

- **Infrastrukturna uloga**: metamoduli pružaju usluge o kojima ovise obični
  moduli
- **Jedna instanca**: u svakom trenutku može biti instaliran samo jedan
  metamodul
- **Prioritetno izvršavanje**: skripte metamodula izvršavaju se prije skripti
  običnih modula
- **Posebne kuke**: pruža tri skripte kuke za instalaciju, montiranje i čišćenje

## Zašto metamoduli?

Tradicionalna root rješenja ugrađuju logiku montiranja u svoju jezgru, što ih
čini lakšima za otkrivanje i težima za razvoj. KernelSU arhitektura metamodula
rješava te probleme razdvajanjem odgovornosti.

**Strateške prednosti:**

- **Manja površina za otkrivanje**: sam KernelSU ne izvodi montiranja, čime se
  smanjuju vektori otkrivanja
- **Stabilnost**: jezgra ostaje stabilna dok se implementacije montiranja mogu
  razvijati
- **Inovacija**: zajednica može razvijati alternativne strategije montiranja bez
  stvaranja ogranaka (forkova) KernelSU-a
- **Izbor**: korisnici mogu odabrati implementaciju koja najbolje odgovara
  njihovim potrebama

**Fleksibilnost montiranja:**

- **Bez montiranja**: za korisnike koji koriste samo module bez montiranja,
  potpuno izbjegavanje troškova montiranja
- **Montiranje putem OverlayFS-a**: tradicionalni pristup s podrškom za sloj
  čitanja i pisanja (putem `meta-overlayfs`)
- **Magic mount**: montiranje kompatibilno s Magiskom za bolju kompatibilnost
  aplikacija
- **Prilagođene implementacije**: preklapanja temeljena na FUSE-u, prilagođena
  VFS montiranja ili potpuno novi pristupi

**Izvan montiranja:**

- **Proširivost**: dodavanje značajki poput podrške za module jezgre bez izmjene
  jezgre KernelSU-a
- **Modularnost**: ažuriranje implementacija neovisno o izdanjima KernelSU-a
- **Prilagodba**: stvaranje specijaliziranih rješenja za određene uređaje ili
  slučajeve uporabe

<!-- warning title -->

VAŽNO

Bez instaliranog metamodula moduli se **NEĆE** montirati. Svježe instalacije
KernelSU-a zahtijevaju instalaciju metamodula (poput `meta-overlayfs`) kako bi
moduli radili.

<!-- /warning -->

## Za korisnike

### Instalacija metamodula

Instalirajte metamodul na isti način kao obične module:

1. Preuzmite ZIP datoteku metamodula (npr. `meta-overlayfs.zip`)
2. Otvorite aplikaciju KernelSU Manager
3. Dodirnite lebdeći gumb radnje (➕)
4. Odaberite ZIP datoteku metamodula
5. Ponovno pokrenite uređaj

Metamodul `meta-overlayfs` službena je referentna implementacija koja pruža
tradicionalno montiranje modula temeljeno na overlayfsu s podrškom za ext4
slike.

### Provjera aktivnog metamodula

Koji je metamodul trenutačno aktivan možete provjeriti na stranici Module u
aplikaciji KernelSU Manager. Aktivni metamodul bit će prikazan na vašem popisu
modula sa svojom posebnom oznakom.

### Deinstalacija metamodula

<!-- danger title -->

UPOZORENJE

Deinstalacija metamodula utjecat će na **SVE** module. Nakon uklanjanja moduli
se više neće montirati dok ne instalirate drugi metamodul.

<!-- /danger -->

Za deinstalaciju:

1. Otvorite KernelSU Manager
2. Pronađite metamodul na svom popisu modula
3. Dodirnite deinstaliraj (vidjet ćete posebno upozorenje)
4. Potvrdite radnju
5. Ponovno pokrenite uređaj

Nakon deinstalacije trebali biste instalirati drugi metamodul ako želite da
moduli nastave raditi.

### Ograničenje jednog metamodula

U svakom trenutku može biti instaliran samo jedan metamodul. Ako pokušate
instalirati drugi metamodul, KernelSU će spriječiti instalaciju kako bi izbjegao
sukobe.

Za prebacivanje metamodula:

1. Deinstalirajte sve obične module
2. Deinstalirajte trenutni metamodul
3. Ponovno pokrenite uređaj
4. Instalirajte novi metamodul
5. Ponovno instalirajte svoje obične module
6. Ponovno pokrenite uređaj

## Za razvijače modula

Ako razvijate obične KernelSU module, ne morate brinuti mnogo o metamodulima.
Vaši će moduli raditi sve dok korisnici imaju instaliran kompatibilan metamodul
(poput `meta-overlayfs`).

**Što trebate znati:**

- **Montiranje zahtijeva metamodul**: mapa `system` u vašem modulu montirat će
  se samo ako korisnik ima instaliran metamodul koji pruža funkcionalnost
  montiranja
- **Nisu potrebne izmjene koda**: postojeći moduli nastavljaju raditi bez
  izmjena

<!-- tip -->

Ako ste upoznati s razvojem Magisk modula, vaši će moduli raditi jednako u
KernelSU-u kada je instaliran metamodul jer on pruža montiranje kompatibilno s
Magiskom.

<!-- /tip -->

## Za razvijače metamodula

Izradom metamodula možete prilagoditi način na koji KernelSU upravlja
instalacijom, montiranjem i deinstalacijom modula.

### Osnovni zahtjevi

Metamodul se prepoznaje po posebnom svojstvu u datoteci `module.prop`:

```txt
id=meta-example
name=My Custom Metamodule
version=1.0
versionCode=1
author=Your Name
description=Custom module mounting implementation
metamodule=1
```

**Ključni zahtjevi:**

- Svojstvo `metamodule=1` (ili `metamodule=true`) označava modul kao metamodul.
  Bez tog svojstva modul će se tretirati kao običan modul.
- **Konvencija imenovanja**: toplo se preporučuje da ID svog metamodula nazovete
  počevši s `meta-` (npr. `meta-overlayfs`, `meta-magicmount`, `meta-custom`).
  To pomaže korisnicima da lako prepoznaju metamodule i sprječava sukobe imena s
  običnim modulima.

### Struktura datoteka

Struktura metamodula:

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

Metamoduli mogu koristiti sve standardne značajke modula (lifecycle skripte
itd.) uz svoje posebne kuke metamodula.

### Skripte kuke

Metamoduli mogu pružiti do tri posebne skripte kuke:

#### 1. metamount.sh – rukovatelj montiranja

**Svrha**: kontrolira kako se moduli montiraju tijekom podizanja.

**Kada se izvršava**: pogledajte [Redoslijed izvršavanja](#execution-order) u
nastavku.

**Varijable okruženja:**

- `MODDIR`: putanja mape metamodula (npr. `/data/adb/modules/meta-example`)
- Sve standardne varijable okruženja KernelSU-a

**Odgovornosti:**

- Montirati sve omogućene module bez diranja sustava
- Provjeriti zastavice `skip_mount`
- Rukovati zahtjevima montiranja specifičnima za pojedine module

<!-- danger title -->

KRITIČNI ZAHTJEV

Pri izvođenju radnji montiranja **MORATE** postaviti naziv izvora/uređaja na
`"KSU"`. Time se montiranja prepoznaju kao pripadajuća KernelSU-u.

**Primjer (ispravno):**

```sh
mount -t overlay -o lowerdir=/lower,upperdir=/upper,workdir=/work KSU /target
```

**Za moderne API-je montiranja**, postavite niz izvora:

```rust
fsconfig_set_string(fs, "source", "KSU")?;
```

To je ključno da KernelSU može ispravno prepoznati i upravljati svojim
montiranjima.

<!-- /danger -->

**Primjer skripte:**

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

#### 2. metainstall.sh – kuka za instalaciju

**Svrha**: prilagoditi način instalacije običnih modula.

<!-- warning -->

Ako metamodul pruža `metainstall.sh`, u toj skripti **mora pozvati
`install_module`**. U protivnom instalater neće izvršiti `customize.sh` paketa
običnog modula.

<!-- /warning -->

**Kada se izvršava**: tijekom instalacije modula, nakon što su datoteke
raspakirane, ali prije završetka instalacije. Ovu skriptu **uključuje** (source)
ugrađeni instalater, a ne izvršava je izravno, slično načinu na koji radi
`customize.sh`.

**Varijable okruženja i funkcije:**

Ova skripta nasljeđuje sve varijable i funkcije iz ugrađenog `install.sh`:

- **Varijable**: `MODPATH`, `TMPDIR`, `ZIPFILE`, `ARCH`, `API`, `IS64BIT`,
  `KSU`, `KSU_VER`, `KSU_VER_CODE`, `KSU_UAPI_VER`, `KSU_RUNTIME_MODE`,
  `KSU_LATE_LOAD`, `BOOTMODE` itd.

- **Funkcije**:
  - `ui_print <msg>` – ispisuje poruku na konzolu
  - `abort <msg>` – ispisuje pogrešku i prekida instalaciju
  - `set_perm <target> <owner> <group> <permission> [context]` – postavlja
    dozvole datoteke
  - `set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]`
  - `install_module` – poziva ugrađeni postupak instalacije modula

**Slučajevi uporabe:**

- Obrada datoteka modula prije ili nakon ugrađene instalacije (pozovite
  `install_module` kada ste spremni)
- Premještanje datoteka modula
- Provjera kompatibilnosti modula
- Postavljanje posebnih struktura mapa
- Inicijalizacija resursa specifičnih za modul

**Napomena**: ova skripta **NIJE** pozvana pri instalaciji samog metamodula.

**Brza instalacija (hot install)**: KernelSU sam primjenjuje zahtjeve za [brzu
instalaciju](/kernelsu/module#hot-install) nakon što `metainstall.sh` završi.
Ako vaš metamodul implementira vlastitu brzu instalaciju, preskočite je kada je
`KSU_HAS_HOT_INSTALL` postavljen na `true`.

#### 3. metauninstall.sh – kuka za čišćenje

**Svrha**: očistiti resurse kada se obični moduli deinstaliraju.

**Kada se izvršava**: tijekom deinstalacije modula, prije uklanjanja mape
modula.

**Varijable okruženja:**

- `MODULE_ID`: ID modula koji se deinstalira

**Slučajevi uporabe:**

- Obrada datoteka
- Čišćenje simboličkih veza
- Oslobađanje dodijeljenih resursa
- Ažuriranje internog praćenja

**Primjer skripte:**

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

### Redoslijed izvršavanja {#execution-order}

Razumijevanje redoslijeda izvršavanja pri podizanju ključno je za razvoj
metamodula:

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

**Ključne točke:**

- `metamount.sh` izvršava se **NAKON** svih post-fs-data skripti (i metamodula i
  običnih modula)
- Skripte životnog ciklusa metamodula (`post-fs-data.sh`, `service.sh`,
  `boot-completed.sh`, `emulated-soft-reboot.sh`) uvijek se izvršavaju prije
  skripti običnih modula
- Zajedničke skripte u mapama `.d` izvršavaju se prije skripti metamodula
- Faza `post-mount` izvršava se nakon završetka montiranja
- Tijekom [mekanog ponovnog pokretanja](/kernelsu/module#soft-reboot), faza
  `emulated-soft-reboot` izvršava se prije zaustavljanja usluga korisničkog
  prostora i prije nego se `post-fs-data` i `metamount.sh` ponovno izvrše

### Mehanizam simboličke veze

Kada je instaliran metamodul, KernelSU stvara simboličku vezu:

```sh
/data/adb/metamodule -> /data/adb/modules/<metamodule_id>
```

Time se osigurava stabilna putanja za pristup aktivnom metamodulu, bez obzira na
njegov ID.

**Prednosti:**

- Dosljedna putanja pristupa
- Lako otkrivanje aktivnog metamodula
- Pojednostavljuje konfiguraciju

### Primjer iz prakse: meta-overlayfs

Metamodul `meta-overlayfs` službena je referentna implementacija. Pokazuje
najbolje prakse za razvoj metamodula.

#### Arhitektura

`meta-overlayfs` koristi **arhitekturu s dvije mape**:

1. **Mapa metapodataka**: `/data/adb/modules/`
   - Sadrži `module.prop`, oznake `disable` i `skip_mount`
   - Brzo se skenira tijekom podizanja
   - Mali zauzeti prostor

2. **Mapa sadržaja**: `/data/adb/metamodule/mnt/`
   - Sadrži stvarne datoteke modula (system, vendor, product itd.)
   - Pohranjena u ext4 slici (`modules.img`)
   - Optimizirano za prostor značajkama ext4

#### Implementacija metamount.sh

Evo kako `meta-overlayfs` implementira rukovatelja montiranja:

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

#### Ključne značajke

**Montiranje putem OverlayFS-a:**

- Koristi overlayfs jezgre za istinske izmjene bez diranja sustava
- Podržava više particija (system, vendor, product, system_ext, odm, oem)
- Podrška za sloj čitanja i pisanja putem `/data/adb/modules/.rw/`

**Prepoznavanje izvora:**

```rust
// From meta-overlayfs/src/mount.rs
fsconfig_set_string(fs, "source", "KSU")?;  // REQUIRED!
```

Time se postavlja `dev=KSU` za sva overlay montiranja, što omogućuje ispravno
prepoznavanje.

### Najbolje prakse

Pri razvoju metamodula:

1. **Uvijek postavite izvor na „KSU”** za radnje montiranja – demontiranje u
   jezgri i zygisksu demontiranje trebaju to kako bi ispravno demontirali
2. **Obrađujte pogreške na uredan način** – procesi podizanja osjetljivi su na
   vrijeme
3. **Poštujte standardne zastavice** – podržite `skip_mount` i `disable`
4. **Bilježite radnje** – koristite `echo` ili zapisivanje u datoteku za
   otklanjanje poteškoća
5. **Temeljito testirajte** – pogreške montiranja mogu uzrokovati bootloop
6. **Dokumentirajte ponašanje** – jasno objasnite što vaš metamodul radi
7. **Navedite putove migracije** – pomozite korisnicima pri prelasku s drugih
   rješenja

### Testiranje vašeg metamodula

Prije objavljivanja:

1. **Testirajte instalaciju** na čistoj KernelSU postavci
2. **Provjerite montiranje** s raznim vrstama modula
3. **Provjerite kompatibilnost** s uobičajenim modulima
4. **Testirajte deinstalaciju** i čišćenje
5. **Provjerite učinkovitost podizanja** (metamount.sh je blokirajući!)
6. **Osigurajte ispravno rukovanje pogreškama** kako biste izbjegli bootloop

## Često postavljana pitanja

### Trebam li metamodul?

**Za korisnike**: samo ako želite koristiti module koji zahtijevaju montiranje.
Ako koristite samo module koji izvršavaju skripte bez izmjene datoteka sustava,
metamodul vam nije potreban.

**Za razvijače modula**: ne, module razvijate na uobičajen način. Korisnici
trebaju metamodul samo ako vaš modul zahtijeva montiranje.

**Za napredne korisnike**: samo ako želite prilagoditi ponašanje montiranja ili
stvoriti alternativne implementacije montiranja.

### Mogu li imati više metamodula?

Ne. U svakom trenutku može biti instaliran samo jedan metamodul. Time se
sprječavaju sukobi i osigurava predvidivo ponašanje.

### Što se događa ako deinstaliram svoj jedini metamodul?

Moduli se više neće montirati. Vaš će se uređaj normalno pokrenuti, ali izmjene
modula neće se primjenjivati dok ne instalirate drugi metamodul.

### Je li meta-overlayfs obavezan?

Ne. On pruža standardno overlayfs montiranje kompatibilno s većinom modula.
Možete stvoriti vlastiti metamodul ako trebate drugačije ponašanje.

## Povezani sadržaj

- [Vodič za module](/kernelsu/module) – opći razvoj modula
- [Razlike u odnosu na Magisk](/kernelsu/difference-with-magisk) – usporedba
  KernelSU-a i Magiska
- [Kako izgraditi](/guide/build) – izgradnja KernelSU-a iz izvornog koda
