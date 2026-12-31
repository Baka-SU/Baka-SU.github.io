---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Vodič za razvoj KernelSU modula, uključujući raspored modula, module.prop, instalater customize.sh, početne skripte, soft reboot i late-load način.
---

# Vodič za module

KernelSU pruža mehanizam modula kojim se postiže učinak izmjene mape sustava uz
očuvanje integriteta particije sustava. Taj mehanizam obično se naziva
„systemless”.

Mehanizam modula u KernelSU-u gotovo je jednak onome u Magisku. Ako ste upoznati
s razvojem Magisk modula, razvoj KernelSU modula vrlo je sličan. Možete
preskočiti uvod o modulima u nastavku i pročitati samo [Razlike u odnosu na
Magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

METAMODUL JE POTREBAN SAMO ZA IZMJENU DATOTEKA SUSTAVA

KernelSU za montiranje mape `system` koristi [arhitekturu
metamodula](/kernelsu/metamodule). **Samo ako vaš modul treba mijenjati datoteke
u `/system`** (putem mape `system`) morate instalirati metamodul (poput
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Ostale značajke
modula poput skripti, sepolicy pravila i system.prop rade bez metamodula.

<!-- /warning -->

## WebUI

Moduli u KernelSU-u podržavaju prikazivanje sučelja i interakciju s korisnicima.
Pojedinosti potražite u [dokumentaciji za WebUI](/kernelsu/module-webui).

## Konfiguracija modula

KernelSU pruža ugrađeni sustav konfiguracije koji modulima omogućuje pohranu
trajnih ili privremenih postavki u obliku ključ-vrijednost. Pojedinosti
potražite u [dokumentaciji za konfiguraciju modula](/kernelsu/module-config).

## Jednokratne skripte

ZIP datoteka modula može biti i jednokratna skripta koju KernelSU upravitelj
izvršava jednom umjesto instalacije. Pojedinosti potražite u [dokumentaciji za
jednokratne skripte](/kernelsu/module-script).

## BusyBox

KernelSU dolazi s potpuno funkcionalnom BusyBox binarnom datotekom (uključujući
potpunu SELinux podršku). Izvršna datoteka nalazi se na
`/data/adb/ksu/bin/busybox`. BusyBox u KernelSU-u podržava „ASH Standalone Shell
Mode” koji se može uključiti i isključiti tijekom rada. Taj samostalni način
rada znači da će pri izvršavanju u `ash` ljusci BusyBoxa svaka pojedina naredba
izravno koristiti applet unutar BusyBoxa, bez obzira na to što je postavljeno
kao `PATH`. Na primjer, naredbe poput `ls`, `rm`, `chmod` **NEĆE** koristiti ono
što je u `PATH` (na Androidu su to prema zadanim postavkama `/system/bin/ls`,
`/system/bin/rm`, odnosno `/system/bin/chmod`), već će izravno pozvati interne
BusyBox applete. Time se osigurava da skripte uvijek rade u predvidivom
okruženju i da uvijek imaju cijeli niz naredbi, bez obzira na verziju Androida.
Da biste prisilili naredbu da _ne_ koristi BusyBox, morate pozvati izvršnu
datoteku s punom putanjom.

Svaka shell skripta koja se izvršava u kontekstu KernelSU-a izvršavat će se u
BusyBoxovoj `ash` ljusci s omogućenim samostalnim načinom rada. Za razvijače
trećih strana to uključuje sve početne skripte i skripte za instalaciju modula.

Za one koji žele koristiti ovu značajku samostalnog načina rada izvan
KernelSU-a, postoje dva načina da je omoguće:

1. Postavite varijablu okruženja `ASH_STANDALONE` na `1` <br>Primjer:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Uključivanje pomoću mogućnosti naredbenog
   retka:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Kako bi se osiguralo da se i sve naknadne `sh` ljuske izvršavaju u samostalnom
načinu rada, prva je opcija poželjna metoda (i to je ono što KernelSU i KernelSU
upravitelj interno koriste), jer varijable okruženja nasljeđuju podređeni
procesi.

<!-- tip title -->

RAZLIKA U ODNOSU NA MAGISK

BusyBox u KernelSU-u sada koristi binarnu datoteku izravno prevedenu iz Magisk
projekta. **Zahvaljujući Magisku!** Stoga ne morate brinuti o problemima
kompatibilnosti između BusyBox skripti u Magisku i KernelSU-u jer su one potpuno
identične!

<!-- /tip -->

## KernelSU moduli

KernelSU modul je mapa smještena u `/data/adb/modules` sa sljedećom strukturom:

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

RAZLIKA U ODNOSU NA MAGISK

KernelSU nema ugrađenu podršku za Zygisk, pa u modulu nema sadržaja povezanog sa
Zygiskom. Međutim, možete koristiti
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) za podršku Zygisk modulima.
U tom je slučaju sadržaj Zygisk modula identičan onome koji podržava Magisk.

<!-- /tip -->

### module.prop

`module.prop` je konfiguracijska datoteka modula. U KernelSU-u, ako modul ne
sadrži ovu datoteku, neće se prepoznati kao modul. Format te datoteke je
sljedeći:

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

- `id` mora odgovarati ovom regularnom izrazu: `^[a-zA-Z][a-zA-Z0-9._-]+$`<br>
  Primjer: ✓ `a_module`, ✓ `a.module`, ✓ `module-101`, ✗ `a module`, ✗
  `1_module`, ✗ `-a-module`<br> Ovo je **jedinstveni identifikator** vašeg
  modula. Ne biste ga trebali mijenjati nakon objave.
- `versionCode` mora biti **cijeli broj**. Koristi se za usporedbu verzija.
- Sva ostala polja koja gore nisu spomenuta mogu biti bilo koji niz znakova u
  **jednom retku**.
- Obavezno koristite vrstu prijeloma retka `UNIX (LF)`, a ne `Windows (CR+LF)`
  ili `Macintosh (CR)`.
- `actionIcon` i `webuiIcon` neobavezni su parametri putanja do ikona koji se
  koriste kao zadane ikone za prečac radnje modula i prečac WebUI-ja u
  upravitelju. Te putanje moraju biti relativne u odnosu na korijensku mapu
  modula. Na primjer, `actionIcon=icon/icon.png` razriješit će se kao
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DINAMIČKI OPIS

Polje `description` može se dinamički nadjačati tijekom rada pomoću sustava
konfiguracije modula. Pojedinosti potražite u [Nadjačavanje opisa
modula](/kernelsu/module-config#overriding-module-description).

<!-- /tip -->

### Shell skripte

Molimo pročitajte odjeljak [Početne skripte](#boot-scripts) kako biste razumjeli
razliku između `post-fs-data.sh` i `service.sh`. Većini razvijača modula
`service.sh` trebao bi biti dovoljan ako samo trebaju izvršiti početnu skriptu;
ako skriptu trebate izvršiti nakon završetka podizanja, koristite
`boot-completed.sh`. Ako želite nešto učiniti nakon montiranja OverlayFS-a,
koristite `post-mount.sh`.

U svim skriptama svog modula koristite `MODDIR=${0%/*}` za dobivanje putanje
osnovne mape modula; **NEMOJTE** tvrdo kodirati putanju modula u skriptama.

<!-- tip title -->

RAZLIKA U ODNOSU NA MAGISK

Možete koristiti varijablu okruženja `KSU` za određivanje izvršava li se skripta
u KernelSU-u ili Magisku. Ako se izvršava u KernelSU-u, ta će vrijednost biti
postavljena na `true`.

<!-- /tip -->

<!-- tip title -->

RAZLIKA U ODNOSU NA KERNELSU

Možete koristiti varijablu okruženja `BAKASU` za određivanje izvršava li se
skripta u BakaSU-u. Ako se izvršava u BakaSU-u, ta će vrijednost biti
postavljena na `true`.

<!-- /tip -->

### Mapa `system`

KernelSU montiranje mape `system` prepušta metamodulu. Sljedeći primjeri
pretpostavljaju da ste instalirali `meta-overlayfs` koji pri podizanju koristi
OverlayFS za polaganje mape `system` vašeg modula preko `/system`:

1. Datoteka u modulu ima prednost pred datotekom sustava na istoj putanji.
2. Mape na istoj putanji prema zadanim se postavkama spajaju.

Ako želite izbrisati datoteku ili mapu u izvornoj mapi sustava, u mapi modula
morate stvoriti datoteku istog naziva pomoću `mknod filename c 0 0`. Na taj će
način OverlayFS sustav automatski „prekriti” (whiteout) tu datoteku kao da je
izbrisana (particija /system zapravo se ne mijenja).

Također možete deklarirati varijablu nazvanu `REMOVE` koja sadrži popis mapa za
brisanje u datoteci `customize.sh`, a KernelSU će automatski izvršiti
`mknod <TARGET> c 0 0` u odgovarajućim mapama modula. Na primjer:

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

Gornji popis izvršit će `mknod $MODPATH/system/app/YouTube c 0 0` i
`mknod $MODPATH/system/app/Bloatware c 0 0`; `/system/app/YouTube` i
`/system/app/Bloatware` bit će uklonjeni nakon što modul stupi na snagu.

Ako želite zamijeniti mapu u sustavu, u mapi modula morate stvoriti mapu s istom
putanjom, a zatim za tu mapu postaviti atribut
`setfattr -n trusted.overlay.opaque -v y <TARGET>`. Na taj će način OverlayFS
sustav automatski zamijeniti odgovarajuću mapu u sustavu (bez izmjene particije
/system).

Možete deklarirati varijablu nazvanu `REPLACE` u svojoj datoteci `customize.sh`,
koja sadrži popis mapa koje treba zamijeniti, a KernelSU će automatski izvršiti
odgovarajuće radnje u mapi vašeg modula. Na primjer:

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Taj će popis automatski stvoriti mape `$MODPATH/system/app/YouTube` i
`$MODPATH/system/app/Bloatware`, a zatim izvršiti
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` i
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Nakon
što modul stupi na snagu, `/system/app/YouTube` i `/system/app/Bloatware` bit će
zamijenjeni praznim mapama.

<!-- tip title -->

RAZLIKA U ODNOSU NA MAGISK

KernelSU prepušta instaliranom metamodulu odluku o tome kako montirati datoteke.
Magisk koristi svoj ugrađeni mehanizam Magic Mount (bind montiranja). Oba
mijenjaju datoteke vidljive pod `/system` bez izmjene temeljne particije.

<!-- /tip -->

Više o tome kako KernelSU rukuje montiranjem potražite u [Vodiču za
metamodule](/kernelsu/metamodule).

### system.prop

Ova datoteka slijedi isti format kao `build.prop`. Svaki redak sastoji se od
`[key]=[value]`.

### sepolicy.rule

Ako vaš modul zahtijeva dodatne sepolicy zakrpe, dodajte ta pravila u ovu
datoteku. Svaki redak u ovoj datoteci tretirat će se kao izjava politike.

### Ubacivanje initrc datoteka {#initrc-injection}

KernelSU pruža mehanizam za ubacivanje prilagođenih Android Init RC direktiva u
sustavnu datoteku `init.rc`. To modulima omogućuje registraciju prilagođenih
Android usluga, postavljanje okidača svojstava ili izvođenje drugih radnji
jezika Init bez izmjene particije sustava.

Tijekom podizanja KernelSU modul jezgre presreće sistemske pozive `read()` i
`fstat()`. Kada Android init proces čita `/system/etc/init/hw/init.rc`, KernelSU
prozirno dodaje prilagođeni RC sadržaj na kraj datoteke. Init proces raščlanjuje
te ubačene direktive jednako kao izvorni sadržaj init.rc.

Na strani korisničkog prostora, ksud spaja sve `.rc` datoteke iz omogućenih
modula u jednu datoteku `modules.rc`, pohranjenu na particiji `/metadata`. Ta se
datoteka automatski ponovno generira kad god se promijeni stanje modula
(instalacija, omogućavanje, onemogućavanje, deinstalacija itd.).

#### Datoteke initrc modula

Stvorite podmapu `initrc/` u mapi svog modula i smjestite svoje `.rc` datoteke u
nju:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Datoteke moraju imati nastavak `.rc`.
- Sve dok je modul omogućen, sve `.rc` datoteke u mapi `initrc/` bit će
  uključene (dozvola izvršavanja nije potrebna).
- Datoteke se obrađuju **abecednim redoslijedom naziva datoteke** unutar mape, a
  moduli se obrađuju **abecednim redoslijedom ID-a modula**.

<!-- /tip -->

#### Općenite initrc datoteke

Osim RC datoteka na razini modula, možete smjestiti `.rc` datoteke u globalnu
mapu:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Općenite initrc datoteke zahtijevaju dozvolu izvršavanja

Za razliku od mape `initrc/` modula, datoteke u `/data/adb/initrc.d/` **moraju
imati dozvole izvršavanja** da bi bile uključene. `.rc` datoteke bez dozvole
izvršavanja bit će tiho preskočene.

<!-- /warning -->

Općenite datoteke iz `initrc.d/` obrađuju se prije svih RC datoteka modula.

#### Primjer

Ovo je primjer `.rc` datoteke koja registrira prilagođenu Android uslugu:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Ako se ova datoteka smjesti na `/data/adb/modules/mymodule/initrc/myservice.rc`,
registrirat će uslugu nazvanu `myservice` pri podizanju i pokrenuti je kada se
dosegne `sys.boot_completed=1`.

#### Ručno osvježavanje

Ponovno generiranje datoteke `modules.rc` možete ručno pokrenuti sljedećom
naredbom (promjene stupaju na snagu pri sljedećem podizanju):

```sh
ksud initrc refresh
```

<!-- tip -->

- Ubacivanje initrc sadržaja događa se krajnje rano u postupku podizanja (kada
  init čita init.rc), **prije** faze post-fs-data i izvršavanja bilo koje
  skripte modula.
- Ubačeni RC sadržaj init tretira kao dio izvornog init.rc te podržava svu
  sintaksu Android Init jezika (definicije usluga, okidače, postavljanje
  svojstava itd.).
- Ubacivanje initrc sadržaja **nije dostupno** u **late-load načinu**, jer kuke
  sistemskih poziva u tom načinu nisu instalirane.
- Ubacivanje RC datoteka modula može se onemogućiti prosljeđivanjem parametra
  `--no-custom-rc` pri zakrpavanju slike pomoću ksuda.

<!-- /tip -->

### preinit {#preinit}

Modul može izvršiti nekoliko radnji **prije nego se učita SELinux politika i
prije nego se raščlani init.rc**, primjerice za učitavanje modula jezgre,
pokretanje statičkog programa ili pisanje u procfs/sysfs. Smjestite ih u mapu
`preinit/` opisanu datotekom `preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud kopira cijelu mapu `preinit/` svakog omogućenog modula na particiju
`/metadata`. Pri sljedećem podizanju izvršitelj ugrađen u KernelSU modul jezgre
izvodi radnje kada init prve faze preda kontrolu naredbi
`/system/bin/init selinux_setup`. U tom su trenutku `/metadata`, `/system` i
`/vendor` montirani, a `/proc`, `/sys` i `/dev` dostupni, ali još nema politike,
usluge svojstava ni ueventda. Moduli se obrađuju abecednim redoslijedom ID-a
modula.

#### preinit.conf

Jedna radnja po retku. Retci koji počinju sa `#` i prazni retci zanemaruju se.
Argumenti se razdvajaju razmacima; dvostruke navodnike koristite da razmake
zadržite unutar argumenta, a `\"` / `\\` za doslovni navodnik ili obrnutu kosu
crtu. Varijable se **ne** proširuju. Relativne putanje odnose se na mapu preinit
modula. Retci imaju najviše 4 KB, a datoteka najviše 64 KB.

| Radnja   | Sintaksa                          | Značenje                                                                                                                                                                                                                                                      |
| -------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Učitava modul jezgre. Nedefinirani simboli traže se u kallsyms jezgre i povezuju prije `init_module`, pa modul može koristiti neizvezene simbole; modul kojem takvo povezivanje nije potrebno učitava se putem `finit_module`. Parametri se spajaju razmacima |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Pokreće program i čeka na njega. Izlazni status različit od nule znači neuspjeh. Program se prema zadanim postavkama ubija nakon 5000 ms                                                                                                                      |
| `write`  | `write <path> <content>`          | Zapisuje `content` u postojeću datoteku, bez završnog prijelaza retka. Namijenjeno za procfs/sysfs                                                                                                                                                            |

Dodajte `?` radnji kako biste zanemarili njezin neuspjeh. Bilo koja druga
neuspjela radnja zaustavlja ostatak **ovog** modula; sljedeći se modul ipak
izvršava.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programi pokrenuti putem `exec` rade kao root s punim sposobnostima i bez
SELinux ograničenja. Njihov radni direktorij je mapa preinit modula, stdin je
`/dev/null`, a stdout/stderr prosljeđuju se u zapisnik jezgre redak po redak s
prefiksom `ksu_preinit[<MODID>]:`. Okruženje sadrži samo `KSU=true`,
`KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` i `PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

OGRANIČENJA

- Nema ljuske: rade samo **statički povezani** programi, `/apex` još nije
  montiran.
- `/dev` sadrži samo čvorove koje je stvorio init prve faze; ueventd ne radi.
- Učitavač firmwarea nema rezervnu korisničku opciju; firmware mora biti
  učitljiv izravno iz `/vendor/firmware` i sličnih putanja.
- Svojstva se ne mogu ni čitati ni postavljati.
- Učitavaju se samo vendor moduli prve faze. `.ko` datoteka koja ovisi o
  simbolima iz vendor_dlkm (učitava se u drugoj fazi) neće se uspješno učitati.
- Ništa ne smije ostati pokrenuto: svi procesi preostali po završetku preinit
  faze bivaju ubijeni. Cijela je preinit faza ograničena na 30 sekundi.
- Promjene stupaju na snagu pri **sljedećem podizanju**; brza instalacija ne
  pokreće preinit.
- Mapa i `preinit.conf` (te korištene `.ko` datoteke i programi) moraju biti u
  vlasništvu roota i ne smiju biti zapisivi za grupu ni ostale. ksud se za to
  pobrine pri kopiranju.
- ksud čuva bitove dozvola svake datoteke (umanjene za pisanje grupe/ostalih).
  Instalater postavlja datoteke modula na `0644`, pa programi koje pokreće
  `exec` trebaju `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` u `customize.sh`.

<!-- /warning -->

#### Prostor na /metadata

`/metadata` je malen (često oko 10 MB) i sadrži i ključeve šifriranja te OTA
stanje. Zato ksud održava najmanje 8 MB slobodnima i koristi najviše 4 MB za
preinit. Moduli se kopiraju abecednim redoslijedom ID-a modula; modul koji ne
stane u cijelosti se preskače, a instalater ispisuje upozorenje. Rezultat
provjerite pomoću:

```sh
ksud module preinit status
```

#### Zaštita od bootloopa

Prije izvršavanja bilo koje radnje izvršitelj povećava brojač podizanja koji
ksud briše nakon završetka podizanja. Nakon 3 uzastopna podizanja koja nisu
završena, preinit se preskače i ostaje onemogućen dok se preinit sadržaj modula
ne promijeni ili ne izvršite:

```sh
ksud module preinit reset
```

Preinit se također ne izvršava u načinu rada punjača, a sigurni način rada
onemogućuje sve module, čime se uklanja njihov preinit sadržaj za sljedeće
podizanje. Da biste ručno izašli iz bootloopa, u Recoveryju izbrišite
`/metadata/vold/ksu/preinit` (ili `/metadata/watchdog/ksu/preinit`,
`/metadata/ksu/preinit`, što god postoji) ili pokrenite tvorničku sliku pomoću
`fastboot boot` i izbrišite mapu u njoj.

<!-- tip -->

- Preinit **nije dostupan** u **late-load načinu** ni na uređajima koji ne
  koriste dvofazni init (uređaji pokrenuti sa system-as-root prije Androida 10).
- Kada jezgra koja radi ne izvršava preinit (late-load način, `preinit=0` ili
  jezgra izgrađena bez njega), ksud ne kopira ništa u `/metadata`, a
  `ksud module preinit status` prikazuje module kao `unsupported`.
- Preinit se može potpuno onemogućiti parametrom `preinit=0` KernelSU modula
  jezgre, koji `ksud boot-patch` / `boot-patch-v2` postavljaju s `--no-preinit`.
- Svatko tko može pisati u `/metadata` može izvršavati kod ovoliko rano.
  Instalirajte samo module kojima vjerujete.

<!-- /tip -->

## Instalater modula

KernelSU instalater modula je KernelSU modul zapakiran u ZIP datoteku koja se
može fleširati u KernelSU upravitelju. Najjednostavniji KernelSU instalater
modula upravo je KernelSU modul zapakiran kao ZIP datoteka.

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

KernelSU modul **NIJE** kompatibilan za instalaciju u prilagođenom Recoveryju!

<!-- /warning -->

### Prilagodba

Ako trebate prilagoditi postupak instalacije modula, u instalateru neobavezno
možete stvoriti skriptu nazvanu `customize.sh`. Tu će skriptu **uključiti**
(source), a ne izvršiti, skripta instalatera modula nakon što su sve datoteke
raspakirane i primijenjene zadane dozvole i sigurnosni kontekst. To je vrlo
korisno ako vaš modul zahtijeva dodatno postavljanje na temelju ABI-ja uređaja
ili ako trebate postaviti posebne dozvole ili sigurnosni kontekst za neke
datoteke modula.

Ako želite potpuno kontrolirati i prilagoditi postupak instalacije, deklarirajte
`SKIPUNZIP=1` u `customize.sh` kako biste preskočili sve zadane korake
instalacije. U tom će slučaju vaš `customize.sh` sam biti odgovoran za
instalaciju svega.

Skripta `customize.sh` izvršava se u BusyBox `ash` ljusci KernelSU-a s
omogućenim samostalnim načinom rada. Dostupne su sljedeće varijable i funkcije:

#### Varijable

- `KSU` (bool): varijabla koja označava da se skripta izvršava u okruženju
  KernelSU-a; njezina će vrijednost uvijek biti true. Možete je koristiti za
  razlikovanje KernelSU-a od Magiska.
- `BAKASU` (bool): varijabla koja označava da se skripta izvršava u okruženju
  BakaSU-a; njezina će vrijednost uvijek biti true.
- `KSU_VER` (string): niz znakova verzije trenutačno instaliranog KernelSU-a
  (npr. `v0.4.0`).
- `KSU_VER_CODE` (int): kôd verzije trenutačno instaliranog KernelSU-a u
  korisničkom prostoru (npr. `10672`).
- `KSU_KERNEL_VER_CODE` (int): kôd verzije trenutačno instaliranog KernelSU-a u
  prostoru jezgre (npr. `10672`).
- `BOOTMODE` (bool): u KernelSU-u je uvijek `true`.
- `MODPATH` (path): putanja na koju treba instalirati datoteke vašeg modula.
- `TMPDIR` (path): mjesto na koje možete privremeno pohraniti datoteke.
- `ZIPFILE` (path): ZIP datoteka za instalaciju vašeg modula.
- `ARCH` (string): arhitektura procesora uređaja. Vrijednost je jedna od `arm`,
  `arm64`, `x86`, `x64` ili `riscv64`.
- `IS64BIT` (bool): `true` ako je `$ARCH` jednak `arm64`, `x64` ili `riscv64`.
- `API` (int): razina API-ja (verzija Androida) uređaja (npr. `23` za Android
  6.0).
- `KSU_UAPI_VER` (int): UAPI verzija KernelSU korisničkog prostora (ksud) (npr.
  `2`). Ta se verzija povećava kada postoje nekompatibilne promjene u
  upravljačkom programu jezgre i moduli je mogu koristiti za provjeru
  kompatibilnosti.
- `KSU_RUNTIME_MODE` (string): trenutačni način rada KernelSU-a. Moguće
  vrijednosti su `built-in` (poznat i kao GKI način, ugrađen u jezgru), `lkm`
  (učitan kao modul jezgre pri podizanju) ili `late-load` (učitan kao modul
  jezgre nakon podizanja).
- `KSU_LATE_LOAD` (int?): ako je KernelSU naknadno učitan nakon podizanja, ta je
  varijabla postavljena na `1`; u protivnom nije postavljena.
- `KSU_HAS_HOT_INSTALL` (bool): `true` ako instalater podržava [brzu
  instalaciju](#hot-install).

<!-- warning -->

U KernelSU-u je `MAGISK_VER_CODE` uvijek `25200`, a `MAGISK_VER` uvijek `v25.2`.
Nemojte koristiti te dvije varijable za određivanje radi li KernelSU ili ne.

<!-- /warning -->

#### Funkcije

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

### Brza instalacija {#hot-install}

Prema zadanim postavkama, novoinstalirani ili ažurirani modul smješta se u
`/data/adb/modules_update` i stupa na snagu tek nakon ponovnog pokretanja. Ako
vaš modul ne ovisi ni o čemu što se događa isključivo pri podizanju,
`customize.sh` može zatražiti od KernelSU-a da ga primijeni odmah:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

Zahtjev se vrednuje u trenutku instalacije, pa modul odlučuje je li ponovno
pokretanje potrebno, primjerice tako da brzu instalaciju zatraži samo kada nova
verzija ne mijenja njegove `system` datoteke.

Nakon što instalater (uključujući `customize.sh` i `metainstall.sh` metamodula)
uspješno završi, KernelSU:

1. Zamjenjuje `/data/adb/modules/<id>` novom verzijom. Stara mapa premješta se u
   stranu i briše se tek pri sljedećem podizanju, pa procesi i montiranja koji
   još koriste staru verziju nastavljaju raditi do tada.
2. Učitava `sepolicy.rule` modula. Pravila se samo dodaju, pa pravila koja je
   nova verzija izostavila ostaju aktivna do sljedećeg ponovnog pokretanja.
3. Izvršava `MODULE_HOT_RUN_SCRIPT`, putanju relativnu u odnosu na mapu modula,
   na isti način kao početne skripte: u globalnom montažnom prostoru naziva, s
   mapom skripte kao radnim direktorijem. Njezin se izlaz prikazuje u
   instalateru, stdin je `/dev/null`, a `SIGPIPE` se zanemaruje kako pozadinski
   procesi ne bi bili ubijeni kada instalater završi. Instalater čeka na nju
   najviše 30 sekundi; dugotrajne usluge pokrenite u pozadini. Ako skripta ne
   postoji, preskače se.
4. Ne ostavlja zastavicu `update`, pa upravitelj ne traži ponovno pokretanje.

Modul ostaje brzo instaliran čak i ako učitavanje `sepolicy.rule` ne uspije ili
skripta ne uspije ili istekne vrijeme; provjerite izlaz instalatera.

Kao i svaka instalacija, to omogućuje modul čak i ako je prethodna verzija bila
onemogućena.

Odmah stupa na snagu: same datoteke modula, WebUI, `action.sh` i podaci u
`module.prop`.

Primjenjuje se tek pri sljedećem podizanju: datoteke pod `system` i u ostalim
mapama particija (montira ih metamodul), `system.prop`, `initrc`, `preinit` te
faze `post-fs-data.sh`, `post-mount.sh`, `service.sh` i `boot-completed.sh`. One
se **ne izvršavaju** tijekom brze instalacije, ali se i dalje izvršavaju pri
svakom podizanju kao i obično. Ako vam je njihov učinak potreban odmah, učinite
to u `MODULE_HOT_RUN_SCRIPT`, npr. pokretanjem svoje usluge ili pozivom
`resetprop`.

Stara verzija se za vas ne zaustavlja, a `uninstall.sh` se ne izvršava pri
ažuriranjima. Ako vaš modul pokreće daemon, `MODULE_HOT_RUN_SCRIPT` trebao bi
zaustaviti staru instancu prije pokretanja nove.

KernelSU se vraća na primjenu modula pri sljedećem ponovnom pokretanju i
ispisuje razlog kada:

- Modul koji se instalira je metamodul.
- Uređaj je u sigurnom načinu rada.
- `MODULE_HOT_RUN_SCRIPT` nije relativna putanja do datoteke unutar modula
  (simboličke veze koje pokazuju izvan modula odbijaju se).
- Mapa modula ne može se zamijeniti.

## Početne skripte

U KernelSU-u se skripte dijele na dvije vrste prema načinu izvršavanja:
post-fs-data način i late_start servisni način.

- post-fs-data način
  - Ova je faza BLOKIRAJUĆA. Postupak podizanja pauzira se do završetka
    izvršavanja ili nakon 10 sekundi.
  - Skripte se izvršavaju prije nego se montiraju bilo koji moduli. To razvijaču
    modula omogućuje dinamičku prilagodbu modula prije njihova montiranja.
  - Ova faza odvija se prije pokretanja Zygotea, što uglavnom znači svega u
    Androidu.
  - **UPOZORENJE:** korištenje `setprop` uzrokovat će zastoj (deadlock) postupka
    podizanja! Umjesto toga koristite `resetprop -n <prop_name> <prop_value>`.
  - **Skripte u ovom načinu izvršavajte samo ako je potrebno**.
- late_start servisni način
  - Ova faza NE BLOKIRA. Vaša se skripta izvršava paralelno s ostatkom postupka
    podizanja.
  - **Ovo je preporučena faza za izvršavanje većine skripti**.

U KernelSU-u se početne skripte dijele na dvije vrste prema mjestu pohrane:
općenite skripte i skripte modula.

- Općenite skripte
  - Smještaju se u `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` ili `/data/adb/boot-completed.d`.
  - Izvršavaju se samo ako je skripti postavljena dozvola izvršavanja
    (`chmod +x script.sh`).
  - Skripte u `post-fs-data.d` izvršavaju se u post-fs-data načinu, a skripte u
    `service.d` u late_start servisnom načinu.
  - Moduli **NE SMIJU** dodavati općenite skripte tijekom instalacije.
- Skripte modula
  - Smještaju se u vlastitu mapu modula.
  - Izvršavaju se samo ako je modul omogućen.
  - `post-fs-data.sh` izvršava se u post-fs-data načinu, `service.sh` u
    late_start servisnom načinu, `boot-completed.sh` po završetku podizanja, a
    `post-mount.sh` nakon montiranja OverlayFS-a.

Sve početne skripte izvršavaju se u BusyBox `ash` ljusci KernelSU-a s omogućenim
samostalnim načinom rada.

### Objašnjenje tijeka početnih skripti

U nastavku je relevantan tijek podizanja Androida (neki su dijelovi
izostavljeni), koji uključuje rad KernelSU-a (s početnim zvjezdicama) i može vam
pomoći bolje razumjeti svrhu tih skripti modula:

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

Ako vas zanima Android Init jezik, preporučujemo da pročitate njegovu
[dokumentaciju](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Mekano ponovno pokretanje {#soft-reboot}

KernelSU podržava emulirano meko ponovno pokretanje (`ksud soft-reboot` ili
**Soft restart** u upravitelju) koje ponovno pokreće korisnički prostor Androida
i ponovno izvršava faze podizanja korisničkog prostora bez ponovnog pokretanja
jezgre. Time se primjenjuju čekajuće instalacije, ažuriranja, uklanjanja i
promjene omogućavanja/onemogućavanja modula, uključujući [late-load
način](#late-load-mode) u kojem bi potpuno ponovno pokretanje uklonilo modul
jezgre.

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

Budući da se init ne ponovno pokreće, `preinit` i ubacivanje `initrc` sadržaja
ne izvršavaju se ponovno tijekom mekog ponovnog pokretanja (promjene tih
sadržaja stupaju na snagu pri sljedećem potpunom ponovnom pokretanju), a
prethodno učitane `sepolicy.rule` izjave ostaju aktivne u jezgri dok se dodaju
nova pravila.

### emulated-soft-reboot.sh

Moduli mogu pružiti skriptu `emulated-soft-reboot.sh` za čišćenje (primjerice
zaustavljanje daemona ili oslobađanje resursa) prije nego se usluge korisničkog
prostora zaustave i `post-fs-data` ponovno izvrši. Općenite izvršne skripte
također se mogu smjestiti u `/data/adb/emulated-soft-reboot.d/`.

Skripte se izvršavaju u globalnom montažnom prostoru naziva pod BusyBox `ash`
samostalnim načinom rada sa standardnim varijablama okruženja skripti modula, u
uobičajenom redoslijedu faza: `emulated-soft-reboot.d/` -> metamodul ->
omogućeni obični moduli. Sve skripte u ovoj fazi dijele vremensko ograničenje od
5 sekundi; kada ono istekne, `ksud` prestaje čekati bez ubijanja skripti koje se
još izvršavaju.

## Late-load način {#late-load-mode}

Uz standardni tijek podizanja opisan gore, KernelSU podržava i **late-load
način** za LKM (učitljivi modul jezgre) scenarije. U tom se načinu KernelSU
modul jezgre učitava **nakon što je sustav u potpunosti podignut**, a ne tijekom
init procesa.

### Kada se događa late-load?

Late-load se pokreće izvršavanjem naredbe `ksud late-load`. Ta naredba:

1. Otkrije trenutačnu verziju KMI-ja i učita odgovarajući `kernelsu.ko` iz
   ugrađenih resursa.
2. Izvrši inicijalizaciju modula (SELinux pravila, popis dozvola, značajke itd.)
   koja bi se inače dogodila tijekom podizanja.

Budući da sustav već u potpunosti radi, određeni mehanizmi podizanja nedostupni
su ili nepotrebni.

### Razlike u odnosu na standardno podizanje

| Ponašanje                                                    | Standardno podizanje |          Late-load način           |
| ------------------------------------------------------------ | :------------------: | :--------------------------------: |
| Modul jezgre učitava init (PID 1)                            |          Da          |  Ne (učitava se nakon podizanja)   |
| Ubacivanje initrc datoteka (`.rc` datoteke modula u init.rc) |          Da          |             Nedostupno             |
| preinit (modulova `preinit/preinit.conf`)                    |          Da          |             Nedostupno             |
| kprobe kuke za ksud (execve/read/fstat/input)                |          Da          |             Preskočeno             |
| Otkrivanje sigurnog načina rada (tipka glasnoće)             |          Da          |         Uvijek onemogućeno         |
| Bilježenje zapisnika podizanja (logcat/dmesg)                |          Da          |             Preskočeno             |
| Provjera supostojanja s Magiskom                             |          Da          |             Preskočeno             |
| Događaj `post-fs-data` prijavljen jezgri                     |          Da          |             Preskočeno             |
| Događaj `boot-completed` prijavljen jezgri                   |          Da          | Postavlja se izravno tijekom inita |
| Skripte `post-fs-data.sh` / `post-fs-data.d/`                |          Da          |   Zamijenjeno fazom `late-load`    |
| Učitavanje `system.prop`                                     |          Da          |                 Da                 |
| OverlayFS montiranje (metamodul)                             |          Da          |                 Da                 |
| Skripte `post-mount.sh` / `post-mount.d/`                    |          Da          |                 Da                 |
| Skripte `service.sh` / `service.d/`                          |          Da          |                 Da                 |
| Skripte `boot-completed.sh` / `boot-completed.d/`            |          Da          |                 Da                 |
| Varijabla okruženja `KSU_LATE_LOAD`                          |   Nije postavljeno   |         Postavljeno na `1`         |
| Zastavica informacija jezgre `0x4`                           |   Nije postavljeno   |            Postavljeno             |

### Redoslijed izvršavanja skripti

U late-load načinu redoslijed izvršavanja skripti je:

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

### Skripte specifične za late-load

Moduli mogu pružiti skriptu `late-load.sh` koja se izvršava **samo** u late-load
načinu, kao zamjena za `post-fs-data.sh`. Ta se skripta izvršava prije OverlayFS
montiranja, slično `post-fs-data.sh` u standardnom tijeku.

Dodatno, općenite skripte mogu se smjestiti u `/data/adb/late-load.d/` kako bi
se izvršavale tijekom ove faze.

### Otkrivanje late-load načina u skriptama

Moduli mogu otkriti late-load način provjerom varijable okruženja
`KSU_LATE_LOAD`:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

To modulima omogućuje prilagodbu ponašanja, primjerice preskakanje radnji koje
su potrebne samo tijekom ranog podizanja.
