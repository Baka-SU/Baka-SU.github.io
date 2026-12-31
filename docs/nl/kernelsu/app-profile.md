---
sidebar: { group: KernelSU, order: 5 }
description: App Profile beperkt de uid, gid, groepen, capabilities en SELinux-regels van root-apps en bepaalt of modules worden ontkoppeld voor apps zonder root.
---

# App Profile

De App Profile is een mechanisme dat KernelSU biedt om de configuratie van
verschillende apps aan te passen.

Voor apps die rootrechten hebben gekregen (dat wil zeggen apps die `su` kunnen
gebruiken), wordt de App Profile ook wel de Root Profile genoemd. Hiermee kun je
de `uid`, `gid`, `groups`, `capabilities` en `SELinux`-regels van de opdracht
`su` aanpassen en zo de rechten van de rootgebruiker beperken. Zo kun je
bijvoorbeeld alleen firewall-apps netwerktoegang geven terwijl je hun
bestandstoegang weigert, of freeze-apps shellrechten geven in plaats van
volledige roottoegang: **de macht blijft beperkt volgens het beginsel van de
kleinste bevoegdheden.**

Voor gewone apps zonder rootrechten kan de App Profile het gedrag van de kernel
en het modulesysteem ten opzichte van deze apps regelen. Zo kan de App Profile
bijvoorbeeld bepalen of wijzigingen door modules voor deze apps moeten worden
toegepast. De kernel en het modulesysteem kunnen op basis van deze configuratie
beslissingen nemen, zoals het uitvoeren van handelingen die vergelijkbaar zijn
met "verbergen".

## Root Profile

### UID, GID en groepen

Linux-systemen kennen twee begrippen: gebruikers en groepen. Elke gebruiker
heeft een gebruikers-ID (UID) en kan tot meerdere groepen behoren, elk met een
eigen groeps-ID (GID). Deze ID's worden gebruikt om gebruikers in het systeem te
identificeren en te bepalen tot welke systeembronnen zij toegang hebben.

Gebruikers met UID 0 worden rootgebruikers genoemd en groepen met GID 0 worden
rootgroepen genoemd. De rootgebruikersgroep heeft over het algemeen de hoogste
systeemrechten.

In het Android-systeem werkt elke app als een afzonderlijke gebruiker (behalve
bij gedeelde UID's) met een unieke UID. Zo staat `0` voor de rootgebruiker,
`1000` voor `system`, `2000` voor de ADB-shell en staan UID's van `10000` tot
`19999` voor gewone apps.

<!-- info -->

De hier genoemde UID is niet hetzelfde als het begrip van meerdere gebruikers of
werkprofielen in het Android-systeem. Werkprofielen worden in werkelijkheid
geïmplementeerd door het UID-bereik op te splitsen. Zo staat 10000-19999 voor de
hoofdgebruiker en 110000-119999 voor een werkprofiel. Elke gewone app daarbinnen
heeft een eigen unieke UID.

<!-- /info -->

Elke app kan meerdere groepen hebben, waarbij de GID de primaire groep
vertegenwoordigt, die meestal overeenkomt met de UID. De overige groepen worden
aanvullende groepen genoemd. Bepaalde rechten worden via groepen beheerd, zoals
netwerktoegang of bluetoothtoegang.

Als we bijvoorbeeld de opdracht `id` in de ADB-shell uitvoeren, kan de uitvoer
er als volgt uitzien:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Hier is de UID `2000` en is de GID (primaire groeps-ID) eveneens `2000`.
Daarnaast behoort het proces tot verschillende aanvullende groepen, zoals `inet`
(de mogelijkheid om `AF_INET`- en `AF_INET6`-sockets aan te maken) en
`sdcard_rw` (lees- en schrijfrechten op de SD-kaart).

Met de Root Profile van KernelSU kun je de UID, GID en groepen van het
rootproces na het uitvoeren van `su` aanpassen. Zo kan de Root Profile van een
root-app de UID instellen op `2000`, wat betekent dat de app bij gebruik van
`su` in de praktijk rechten op ADB-shellniveau heeft. Daarnaast kan de groep
`inet` worden verwijderd, zodat de opdracht `su` geen toegang tot het netwerk
krijgt.

<!-- tip title -->

LET OP

De App Profile regelt alleen de rechten van het rootproces na gebruik van `su`
en regelt niet de eigen rechten van de app. Als een app netwerktoegang heeft
aangevraagd, kan die nog steeds het netwerk gebruiken zonder `su`. Het
verwijderen van de groep `inet` uit `su` voorkomt alleen dat `su` toegang tot
het netwerk krijgt.

<!-- /tip -->

De Root Profile wordt in de kernel afgedwongen en is niet afhankelijk van het
vrijwillige gedrag van root-apps, anders dan bij het wisselen van gebruiker of
groep via `su`. Het verlenen van `su`-rechten wordt volledig door de gebruiker
beheerd, niet door de ontwikkelaar.

### Capabilities

Capabilities zijn een mechanisme voor het scheiden van bevoegdheden in Linux.

Voor het uitvoeren van rechtencontroles maken traditionele `UNIX`-implementaties
onderscheid tussen twee soorten processen: bevoorrechte processen (waarvan de
effectieve gebruikers-ID `0` is, ook wel superuser of root genoemd) en
onbevoorrechte processen (waarvan de effectieve UID niet nul is). Bevoorrechte
processen omzeilen alle rechtencontroles van de kernel, terwijl onbevoorrechte
processen volledig worden gecontroleerd op basis van de referenties van het
proces (meestal de effectieve UID, de effectieve GID en de lijst met aanvullende
groepen).

Vanaf Linux 2.2 verdeelt Linux de rechten die traditioneel aan de superuser zijn
gekoppeld in afzonderlijke eenheden, capabilities genoemd, die afzonderlijk
kunnen worden in- en uitgeschakeld.

Elke capability staat voor een of meer bevoegdheden. Zo staat
`CAP_DAC_READ_SEARCH` voor de mogelijkheid om rechtencontroles voor het lezen
van bestanden te omzeilen, evenals voor lees- en uitvoerrechten op mappen. Als
een gebruiker met effectieve UID `0` (de rootgebruiker) niet over de capability
`CAP_DAC_READ_SEARCH` of hoger beschikt, betekent dat dat diegene zelfs als root
niet vrij bestanden kan lezen.

Met de Root Profile van KernelSU kun je de capabilities van het rootproces na
het uitvoeren van `su` aanpassen en zo gedeeltelijke "rootrechten" verlenen.
Anders dan bij de hierboven genoemde UID en GID hebben sommige root-apps een UID
van `0` nodig na gebruik van `su`. In zulke gevallen kun je de capabilities van
deze rootgebruiker met UID `0` beperken, waardoor de toegestane handelingen
worden ingeperkt.

<!-- tip title -->

STERKE AANBEVELING

De [officiële
documentatie](https://man7.org/linux/man-pages/man7/capabilities.7.html) over
Linux-capabilities geeft gedetailleerde uitleg over de bevoegdheden die elke
capability vertegenwoordigt. Als je capabilities wilt aanpassen, is het sterk
aanbevolen dit document eerst te lezen.

<!-- /tip -->

### SELinux

SELinux is een krachtig Mandatory Access Control-mechanisme (MAC). Het werkt
volgens het principe van **standaard weigeren**: elke handeling die niet
expliciet is toegestaan, wordt geweigerd.

SELinux kan in twee algemene modi draaien:

1. Permissive modus: weigeringen worden gelogd, maar niet afgedwongen.
2. Enforcing modus: weigeringen worden gelogd en afgedwongen.

<!-- warning -->

Moderne Android-systemen zijn sterk afhankelijk van SELinux voor de algehele
systeembeveiliging. Het wordt sterk afgeraden om aangepaste systemen in
"Permissive modus" te gebruiken, omdat dit geen noemenswaardige voordelen biedt
ten opzichte van een volledig open systeem.

<!-- /warning -->

Het volledige concept van SELinux uitleggen is complex en valt buiten het bestek
van dit document. Het is aanbevolen om eerst aan de hand van de volgende bronnen
te begrijpen hoe het werkt:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Met de Root Profile van KernelSU kun je de SELinux-context van het rootproces na
het uitvoeren van `su` aanpassen. Voor deze context kunnen specifieke
toegangsregels worden ingesteld, wat fijnmazige controle over rootrechten
mogelijk maakt.

In typische situaties schakelt een app bij het uitvoeren van `su` het proces
over naar een SELinux-domein met **onbeperkte toegang**, zoals `u:r:ksu:s0`. Via
de Root Profile kan dit domein worden overgeschakeld naar een aangepast domein,
zoals `u:r:app1:s0`, en kan een reeks regels voor dit domein worden
gedefinieerd:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Merk op dat de regel `allow app1 * * *` uitsluitend ter demonstratie dient. In
de praktijk moet deze regel niet op grote schaal worden gebruikt, omdat die niet
veel verschilt van de Permissive modus.

### Escalatie

Als de configuratie van de Root Profile niet goed is ingesteld, kan een
escalatiescenario optreden. De beperkingen van de Root Profile kunnen dan
onbedoeld falen.

Als je bijvoorbeeld rootrechten verleent aan een ADB-shellgebruiker (wat vaak
voorkomt) en vervolgens rootrechten verleent aan een gewone app, maar de Root
Profile van die app instelt op UID 2000 (de UID van de ADB-shellgebruiker), kan
de app volledige roottoegang krijgen door de opdracht `su` twee keer uit te
voeren:

1. De eerste uitvoering van `su` valt onder de App Profile en schakelt over naar
   UID `2000` (ADB-shell) in plaats van `0` (root).
2. Bij de tweede uitvoering van `su` is de UID `2000`, en omdat in de
   configuratie roottoegang is verleend aan UID `2000` (ADB-shell), krijgt de
   app volledige rootrechten.

<!-- tip title -->

Tip

Je kunt de vlag `NO_NEW_PRIVS` inschakelen in je aangepaste `App Profile`. Dit
voorkomt dat het proces ontsnapt en via de opdracht `su` opnieuw hogere rechten
verkrijgt.

Deze vlag voorkomt echter **alleen** dat KernelSU de rechten van het proces
verhoogt; het proces kan nog steeds ontsnappen via andere Linux-mechanismen.

Wees daarom zeer voorzichtig met je rechteninstellingen.

<!-- /tip -->

## Non-root profile

### Modules ontkoppelen

Hoewel MetaModule een systeemloos mechanisme biedt om systeempartities aan te
passen, kunnen sommige apps gevoelig zijn voor dit gedrag. In dat geval kunnen
we de modules die in deze apps zijn gekoppeld, ontkoppelen door de optie
"Modules ontkoppelen" in te schakelen.

Daarnaast biedt de instellingeninterface van KernelSU Manager de optie "Modules
standaard ontkoppelen". Deze optie is standaard **ingeschakeld**, wat betekent
dat KernelSU of sommige modules de modules voor deze app ontkoppelen, tenzij
aanvullende instellingen worden toegepast. Als je deze instelling niet wilt of
als die bepaalde apps beïnvloedt, heb je de volgende mogelijkheden:

1. Laat de optie "Modules standaard ontkoppelen" ingeschakeld en schakel voor
   apps die modules nodig hebben afzonderlijk de optie "Modules ontkoppelen" uit
   in de App Profile (dit werkt als een "witte lijst").
2. Schakel de optie "Modules standaard ontkoppelen" uit en schakel voor apps die
   modules nodig hebben afzonderlijk de optie "Modules ontkoppelen" in de App
   Profile in (dit werkt als een "zwarte lijst").
