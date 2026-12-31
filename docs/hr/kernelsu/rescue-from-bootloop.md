---
sidebar: { group: KernelSU, order: 5 }
description: Kako oporaviti Android uređaj iz bootloopa uzrokovanog fleširanjem KernelSU boot slike ili instalacijom neispravnog modula.
---

# Oporavak iz bootloopa

Prilikom ažuriranja uređaja može doći do situacije u kojoj uređaj postane
„cigla” (bricked). Teoretski, ako ste koristili samo fastboot za fleširanje boot
particije ili ako ste instalirali nekompatibilne module koji uzrokuju neuspjeh
podizanja, uređaj se može obnoviti odgovarajućim postupcima. Ovaj dokument
donosi hitne metode koje vam mogu pomoći oporaviti „zaciglani” uređaj.

## Cigla zbog fleširanja boot particije

U KernelSU-u sljedeće situacije mogu uzrokovati da uređaj postane cigla pri
fleširanju boot particije:

1. Fleširali ste boot sliku u pogrešnom formatu. Na primjer, ako je format boot
   particije vašeg uređaja `gz`, ali ste fleširali sliku u formatu `lz4`, uređaj
   se neće pokrenuti.
2. Vaš uređaj mora imati onemogućenu AVB provjeru da bi se ispravno pokrenuo,
   što obično zahtijeva brisanje svih podataka s uređaja.
3. Vaša jezgra sadrži greške ili nije kompatibilna s načinom fleširanja vašeg
   uređaja.

Bez obzira na situaciju, možete se oporaviti **fleširanjem tvorničke boot
slike**. Zato na početku vodiča za instalaciju toplo preporučujemo da prije
fleširanja napravite sigurnosnu kopiju svoje tvorničke boot particije. Ako je
niste napravili, izvorni tvornički boot možete dobiti od drugih korisnika s
istim uređajem ili iz službenog firmwarea.

## Cigla zbog modula

Instalacija modula može biti jedan od najčešćih uzroka pretvaranja uređaja u
ciglu, ali moramo vas ozbiljno upozoriti: **NE INSTALIRAJTE MODULE IZ NEPOZNATIH
IZVORA!** Budući da moduli imaju root ovlasti, mogu uzrokovati nepovratnu štetu
na vašem uređaju!

### Uobičajeni moduli

Ako ste fleširali modul za koji se pokazalo da je siguran, ali koji uzrokuje
neuspjeh podizanja vašeg uređaja, tu situaciju lako možete riješiti u KernelSU-u
bez brige. KernelSU ima ugrađene mehanizme za spašavanje uređaja, uključujući
sljedeće:

#### Oporavak pritiskom na tipku za smanjenje glasnoće {#volume-down}

Možete pokušati spasiti uređaj pomoću **sigurnog načina rada (Safe Mode)**.
Nakon ulaska u sigurni način rada svi su moduli onemogućeni.

Postoje dva načina za ulazak u sigurni način rada:

1. Ugrađeni sigurni način rada nekih sustava: neki sustavi imaju ugrađeni
   sigurni način rada kojem se može pristupiti dugim pritiskom na tipku za
   smanjenje glasnoće. U drugim sustavima (poput MIUI/HyperOS) sigurni način
   rada može se aktivirati iz Recoveryja. Prilikom ulaska u sigurni način rada
   sustava, KernelSU će također ući u taj način rada i automatski onemogućiti
   module.
2. Ugrađeni sigurni način rada KernelSU-a: u ovom slučaju metoda je **neprekidno
   pritisnuti tipku za smanjenje glasnoće više od tri puta** nakon prvog zaslona
   podizanja. Imajte na umu da treba pritisnuti i otpustiti, pritisnuti i
   otpustiti, pritisnuti i otpustiti, a ne držati pritisnuto.

Nakon ulaska u sigurni način rada svi moduli na stranici Module u KernelSU
upravitelju bit će onemogućeni. Međutim, još uvijek možete izvršiti radnju
„deinstaliraj” kako biste uklonili module koji su možda uzrokovali problem.

Ugrađeni sigurni način rada implementiran je u jezgri, pa ne postoji mogućnost
propuštanja važnih događaja zbog presretanja. Međutim, za Non-GKI jezgre može
biti potrebna ručna integracija koda. Za to pogledajte službenu dokumentaciju.

<!-- warning -->

KernelSU registrira slušatelj tipki glasnoće tijekom inicijalizacije modula
jezgre (učitava se kada jezgra izvršava init proces u LKM načinu) i odjavljuje
ga u fazi `on_post_fs_data` (prije boot animacije). Morate procijeniti vrijeme i
brzo pritisnuti tipku za smanjenje glasnoće tri puta nakon prvog zaslona
podizanja. Ako se uređaj brzo podigne ili radnja nije pravovremena, sigurni
način rada možda se neće aktivirati.

Ako modul upiše nerazuman kod u initrc zbog kojeg se uređaj ne može podići, taj
će se kod i dalje izvršavati čak i u sigurnom načinu rada.

<!-- /warning -->

#### Ručni oporavak {#manual-rescue}

Kada sigurni način rada ne može riješiti problem, možete pokušati ručni
oporavak. Odaberite neku od sljedećih metoda ovisno o stanju uređaja.

**Metoda 1: upravljanje modulima pomoću ksud putem ADB-a**

Ako uređaj može dobiti root ljusku putem ADB-a, možete izravno koristiti
naredbeni redak `ksud` za onemogućavanje ili deinstalaciju problematičnog
modula:

<!-- tip -->

Nakon montiranja particija `metadata` i `data`, možete izvršiti naredbu
`/data/adb/ksud` u Recovery načinu rada za upravljanje modulima.

Budući da GKI uređaji dijele `init`, KernelSU modul jezgre i dalje će se učitati
u Recovery načinu rada, pa biste trebali moći normalno koristiti većinu značajki
`ksud` (poput postavljanja značajki).

<!-- /tip -->

```
adb shell
su
ksud module list          # List all modules
ksud module disable <id>  # Disable problematic module
ksud module uninstall <id> # Or uninstall directly
reboot
```

**Metoda 2: ručno čišćenje putem Recoveryja**

Ako ne možete ući u sustav (čak se ni ADB ne može povezati), potreban vam je
Recovery treće strane (poput TWRP-a) na uređaju.

Učitavanje modula u KernelSU ovisi o init.rc datoteci ubrizganoj na strani
jezgre i procesu ksud u korisničkom prostoru. Nakon brisanja tih datoteka i
ponovnog pokretanja, KernelSU neće učitati nijedan modul.

**Koraci:**

1. Uđite u Recovery (poput TWRP-a).
2. Montirajte particiju data:
   ```
   mount /data
   ```
   (Možda ćete prvo morati dešifrirati particiju data. Konkretna radnja ovisi o
   uređaju i načinu dešifriranja.)
3. Izbrišite ksud kako biste spriječili učitavanje modula:
   ```
   rm -f /data/adb/ksud
   ```
4. (Neobavezno) Montirajte particiju metadata i izbrišite init.rc datoteku
   ubrizganu od modula:
   ```
   mount /metadata
   rm -f /metadata/ksu/modules.rc
   rm -f /metadata/watchdog/ksu/modules.rc
   ```
5. Ponovno pokrenite uređaj:
   ```
   reboot
   ```

KernelSU će nakon ponovnog pokretanja preskočiti učitavanje svih modula. Nakon
ulaska u sustav možete ponovno otvoriti KernelSU upravitelj i riješiti probleme
s modulima.

### Formatiranje podataka ili drugi zlonamjerni moduli

Ako vas gornje metode ne mogu spasiti, vrlo je vjerojatno da modul koji ste
instalirali izvodi zlonamjerne radnje ili je na neki drugi način oštetio vaš
uređaj. U tom slučaju postoje samo dvije preporuke:

1. Obrišite podatke i u cijelosti fleširajte službeni sustav.
2. Obratite se postprodajnoj službi.
