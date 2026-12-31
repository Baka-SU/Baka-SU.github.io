---
sidebar: { group: KernelSU, order: 5 }
description: Profil aplikacije ograničava uid, gid, grupe, sposobnosti (capabilities) i SELinux pravila root aplikacija te kontrolira hoće li moduli biti demontirani za aplikacije bez root pristupa.
---

# App Profile

Profil aplikacije (App Profile) mehanizam je koji KernelSU pruža za prilagodbu
konfiguracije raznih aplikacija.

Za aplikacije kojima je odobren root pristup (odnosno koje mogu koristiti `su`),
Profil aplikacije može se nazivati i Root profil. Omogućuje prilagodbu `uid`,
`gid`, `groups`, `capabilities` i `SELinux` pravila naredbe `su`, čime se
ograničavaju ovlasti root korisnika. Na primjer, može dodijeliti mrežne dozvole
samo vatrozidnim aplikacijama, a uskratiti dozvole za pristup datotekama, ili
zamrznutim aplikacijama dodijeliti dozvole ljuske umjesto punog root pristupa:
**zadržavajući moć u granicama načela najmanjih ovlasti.**

Za obične aplikacije bez root dozvola, Profil aplikacije može kontrolirati
ponašanje jezgre i sustava modula prema tim aplikacijama. Primjerice, može
odrediti trebaju li se uvažiti izmjene koje su unijeli moduli. Jezgra i sustav
modula mogu na temelju te konfiguracije donositi odluke, poput izvođenja radnji
sličnih skrivanju.

## Root Profile

### UID, GID i grupe

Linux sustavi razlikuju dva pojma: korisnike i grupe. Svaki korisnik ima
korisnički ID (UID) i može pripadati više grupa, od kojih svaka ima vlastiti ID
grupe (GID). Ti se ID-jevi koriste za prepoznavanje korisnika u sustavu i
određivanje resursa sustava kojima mogu pristupiti.

Korisnici s UID-om 0 poznati su kao root korisnici, a grupe s GID-om 0 kao root
grupe. Root korisnička grupa u pravilu ima najveće ovlasti u sustavu.

U Android sustavu svaka aplikacija djeluje kao zaseban korisnik (osim u
slučajevima dijeljenih UID-ova) s jedinstvenim UID-om. Na primjer, `0`
predstavlja root korisnika, `1000` predstavlja `system`, `2000` predstavlja ADB
ljusku, a UID-ovi od `10000` do `19999` predstavljaju obične aplikacije.

<!-- info -->

Ovdje navedeni UID nije isto što i koncept više korisnika ili radnih profila u
Android sustavu. Radni profili zapravo se ostvaruju dijeljenjem raspona UID-ova.
Na primjer, 10000-19999 predstavlja glavnog korisnika, dok 110000-119999
predstavlja radni profil. Svaka obična aplikacija unutar njih ima vlastiti
jedinstveni UID.

<!-- /info -->

Svaka aplikacija može imati nekoliko grupa, pri čemu GID predstavlja primarnu
grupu koja se obično podudara s UID-om. Ostale grupe nazivaju se dodatnim
grupama. Određene se dozvole kontroliraju putem grupa, poput dozvole za pristup
mreži ili Bluetoothu.

Na primjer, ako u ADB ljusci izvršimo naredbu `id`, izlaz može izgledati ovako:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Ovdje je UID `2000`, a GID (ID primarne grupe) također je `2000`. Uz to, proces
pripada nekoliko dodatnih grupa, poput `inet` (što označava mogućnost stvaranja
`AF_INET` i `AF_INET6` utičnica) i `sdcard_rw` (što označava dozvole čitanja i
pisanja SD kartice).

KernelSU Root profil omogućuje prilagodbu UID-a, GID-a i grupa root procesa
nakon izvršavanja `su`. Na primjer, Root profil root aplikacije može postaviti
njezin UID na `2000`, što znači da su pri korištenju `su` stvarne dozvole
aplikacije na razini ADB ljuske. Osim toga, grupa `inet` može se ukloniti, čime
se naredbi `su` onemogućuje pristup mreži.

<!-- tip title -->

NAPOMENA

Profil aplikacije kontrolira samo dozvole root procesa nakon korištenja `su` i
ne kontrolira dozvole same aplikacije. Ako je aplikacija zatražila dozvolu za
pristup mreži, i dalje može pristupati mreži čak i bez korištenja `su`.
Uklanjanje grupe `inet` iz `su` samo sprječava `su` u pristupu mreži.

<!-- /tip -->

Root profil provodi se u jezgri i ne ovisi o dobrovoljnom ponašanju root
aplikacija, za razliku od prebacivanja korisnika ili grupa putem `su`. Dodjela
`su` dozvola u potpunosti je pod kontrolom korisnika, a ne razvijača.

### Sposobnosti (Capabilities)

Sposobnosti su mehanizam za razdvajanje ovlasti u Linuxu.

U svrhu provjere dozvola, tradicionalne `UNIX` implementacije razlikuju dvije
kategorije procesa: privilegirane procese (čiji je efektivni korisnički ID `0`,
koji se nazivaju superkorisnikom ili rootom) i neprivilegirane procese (čiji
efektivni UID nije nula). Privilegirani procesi zaobilaze sve provjere dozvola
jezgre, dok su neprivilegirani procesi izloženi potpunoj provjeri dozvola na
temelju vjerodajnica procesa (obično: efektivni UID, efektivni GID i popis
dodatnih grupa).

Počevši od Linuxa 2.2, Linux dijeli ovlasti tradicionalno povezane sa
superkorisnikom u zasebne jedinice poznate kao sposobnosti, koje se mogu
neovisno omogućiti i onemogućiti.

Svaka sposobnost predstavlja jednu ili više ovlasti. Na primjer,
`CAP_DAC_READ_SEARCH` predstavlja mogućnost zaobilaženja provjera dozvola za
čitanje datoteka te za čitanje i izvršavanje mapa. Ako korisnik s efektivnim
UID-om `0` (root korisnik) nema sposobnost `CAP_DAC_READ_SEARCH` ili višu, to
znači da ni kao root ne može slobodno čitati datoteke.

KernelSU Root profil omogućuje prilagodbu sposobnosti root procesa nakon
izvršavanja `su`, čime se dodjeljuju djelomične „root ovlasti”. Za razliku od
gore navedenih UID-a i GID-a, određene root aplikacije zahtijevaju UID `0` nakon
korištenja `su`. U takvim slučajevima ograničavanje sposobnosti tog root
korisnika s UID-om `0` može ograničiti radnje koje smije izvoditi.

<!-- tip title -->

SNAŽNA PREPORUKA

Linuxova [službena
dokumentacija](https://man7.org/linux/man-pages/man7/capabilities.7.html) o
sposobnostima detaljno objašnjava mogućnosti koje predstavlja svaka sposobnost.
Ako namjeravate prilagoditi sposobnosti, toplo preporučujemo da prvo pročitate
taj dokument.

<!-- /tip -->

### SELinux

SELinux je snažan mehanizam obveznog upravljanja pristupom (MAC). Djeluje na
načelu **zadane zabrane (default deny)**. Svaka radnja koja nije izričito
dopuštena jest zabranjena.

SELinux može raditi u dva globalna načina:

1. Dopuštajući način (Permissive): događaji odbijanja bilježe se, ali se ne
   provode.
2. Nametni način (Enforcing): događaji odbijanja bilježe se i provode.

<!-- warning -->

Moderni Android sustavi uvelike se oslanjaju na SELinux za osiguranje cjelokupne
sigurnosti sustava. Toplo se preporučuje ne koristiti prilagođene sustave koji
rade u „Permissive” načinu jer on ne pruža značajne prednosti u odnosu na
potpuno otvoren sustav.

<!-- /warning -->

Objašnjavanje cjelovitog koncepta SELinuxa složeno je i izvan okvira ovog
dokumenta. Preporučujemo da najprije razumijete kako funkcionira uz pomoć
sljedećih izvora:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

KernelSU Root profil omogućuje prilagodbu SELinux konteksta root procesa nakon
izvršavanja `su`. Za taj kontekst mogu se postaviti posebna pravila kontrole
pristupa, što omogućuje preciznu kontrolu root ovlasti.

U tipičnim slučajevima, kada aplikacija izvrši `su`, proces se prebacuje u
SELinux domenu s **neograničenim pristupom**, poput `u:r:ksu:s0`. Putem Root
profila ta se domena može promijeniti u prilagođenu domenu, poput `u:r:app1:s0`,
a za tu domenu može se definirati niz pravila:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Imajte na umu da je pravilo `allow app1 * * *` navedeno samo u svrhu
demonstracije. U praksi se ovo pravilo ne bi trebalo naširoko koristiti jer se
ne razlikuje mnogo od Permissive načina.

### Eskalacija ovlasti

Ako konfiguracija Root profila nije ispravno postavljena, može doći do scenarija
eskalacije ovlasti. Ograničenja koja nameće Root profil mogu neočekivano
zakazati.

Na primjer, ako dodijelite root dozvolu korisniku ADB ljuske (što je čest
slučaj), a zatim dodijelite root dozvolu običnoj aplikaciji, ali njezin Root
profil konfigurirate s UID-om 2000 (što je UID korisnika ADB ljuske), aplikacija
može dobiti puni root pristup izvršavanjem naredbe `su` dva puta:

1. Prvo izvršavanje `su` bit će podložno Profilu aplikacije i prebacit će se na
   UID `2000` (ADB ljuska) umjesto na `0` (root).
2. Pri drugom izvršavanju `su`, budući da je UID `2000` i da je u konfiguraciji
   root pristup odobren UID-u `2000` (ADB ljuska), aplikacija će steći punu root
   ovlast.

<!-- tip title -->

savjet

Možete omogućiti zastavicu `NO_NEW_PRIVS` u svom prilagođenom `App Profile`.
Time se sprječava da proces pobjegne i ponovno eskalira ovlasti putem naredbe
`su`.

Međutim, ta zastavica **samo** sprječava KernelSU u eskalaciji ovlasti za
proces; on i dalje može pobjeći korištenjem drugih Linux mehanizama.

Stoga budite vrlo oprezni sa svojim postavkama dozvola.

<!-- /tip -->

## Non-root profile

### Demontiranje modula

Čak i MetaModule pruža mehanizam bez diranja sustava za izmjenu particija
sustava. Međutim, neke aplikacije mogu biti osjetljive na takvo ponašanje. U tom
slučaju možemo isključiti module montirane u tim aplikacijama postavljanjem
opcije „Umount modules”.

Osim toga, u sučelju postavki KernelSU upravitelja nalazi se opcija „Umount
modules by default” (prema zadanim postavkama demontiraj module). Prema zadanim
postavkama ta je opcija **omogućena**, što znači da će KernelSU ili neki moduli
isključiti module za tu aplikaciju ako se ne primijene dodatne postavke. Ako vam
ta postavka ne odgovara ili utječe na određene aplikacije, imate sljedeće
mogućnosti:

1. Zadržite opciju „Umount modules by default” omogućenom i pojedinačno
   onemogućite opciju „Umount modules” u Profilu aplikacije za aplikacije kojima
   je potrebno učitavanje modula (djeluje kao „bijeli popis”).
2. Onemogućite opciju „Umount modules by default” i pojedinačno omogućite opciju
   „Umount modules” u Profilu aplikacije za aplikacije kojima je potrebno
   učitavanje modula (djeluje kao „crni popis”).
