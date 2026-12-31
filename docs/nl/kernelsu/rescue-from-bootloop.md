---
sidebar: { group: KernelSU, order: 5 }
description: Hoe je een Android-apparaat herstelt uit een bootloop die is veroorzaakt door het flashen van een KernelSU-bootimage of door het installeren van een kapotte module.
---

# Herstellen uit een bootloop

Bij het bijwerken van een apparaat kan het gebeuren dat het apparaat "gebrickt"
raakt. In theorie geldt: als je alleen fastboot gebruikt om de bootpartitie te
flashen of incompatibele modules installeert waardoor het apparaat niet meer
opstart, kan het met de juiste handelingen worden hersteld. Dit document beoogt
noodmethoden te bieden om je te helpen een "gebrickt" apparaat te herstellen.

## Brick door het flashen van de bootpartitie

In KernelSU kunnen de volgende situaties een boot-brick veroorzaken bij het
flashen van de bootpartitie:

1. Je hebt een bootimage in het verkeerde formaat geflasht. Als het bootformaat
   van je apparaat bijvoorbeeld `gz` is, maar je flasht een image in
   `lz4`-formaat, start het apparaat niet op.
2. Je apparaat moet AVB-verificatie uitschakelen om correct op te starten,
   waarvoor meestal alle gegevens van het apparaat moeten worden gewist.
3. Je kernel bevat fouten of is niet compatibel met de flash van je apparaat.

In welke situatie dan ook kun je herstellen door **het fabrieks-bootimage te
flashen**. Daarom raden we aan het begin van de installatiehandleiding sterk aan
een back-up van je fabrieks-boot te maken voordat je flasht. Als je geen back-up
hebt gemaakt, kun je de originele fabrieks-boot verkrijgen bij andere gebruikers
met hetzelfde apparaat of uit de officiële firmware.

## Brick door modules

Het installeren van modules kan een van de meest voorkomende oorzaken zijn van
het bricked maken van je apparaat, maar we moeten je ernstig waarschuwen:
**INSTALLEER GEEN MODULES UIT ONBEKENDE BRONNEN!** Omdat modules rootrechten
hebben, kunnen ze onherstelbare schade aan je apparaat toebrengen!

### Normale modules

Als je een module hebt geflasht waarvan is aangetoond dat die veilig is, maar
waardoor je apparaat niet meer opstart, dan is deze situatie in KernelSU
eenvoudig en zorgeloos te herstellen. KernelSU heeft ingebouwde mechanismen om
je apparaat te redden, waaronder de volgende:

#### Herstellen door op de volume-omlaagknop te drukken {#volume-down}

Je kunt proberen **Veilige modus** te gebruiken om je apparaat te redden. Na het
betreden van de Veilige modus zijn alle modules uitgeschakeld.

Er zijn twee manieren om de Veilige modus te betreden:

1. De ingebouwde Veilige modus van sommige systemen: Sommige systemen hebben een
   ingebouwde Veilige modus die kan worden geopend door lang op de
   volume-omlaagknop te drukken. In andere systemen (zoals MIUI/HyperOS) kan de
   Veilige modus worden geactiveerd vanuit Recovery. Wanneer het systeem de
   Veilige modus betreedt, treedt KernelSU ook toe tot deze modus en worden de
   modules automatisch uitgeschakeld.
2. De ingebouwde Veilige modus van KernelSU: De methode is in dit geval **de
   volume-omlaagtoets meer dan drie keer achter elkaar indrukken** na het eerste
   opstartscherm. Let op: het gaat om indrukken-loslaten, indrukken-loslaten,
   indrukken-loslaten, niet om ingedrukt houden.

Na het betreden van de Veilige modus worden alle modules op de pagina Modules in
KernelSU Manager uitgeschakeld. Je kunt echter nog steeds de bewerking
"verwijderen" uitvoeren om modules te verwijderen die mogelijk problemen
veroorzaken.

De ingebouwde Veilige modus is in de kernel geïmplementeerd, dus er is geen kans
dat belangrijke gebeurtenissen worden gemist door onderschepping. Voor
niet-GKI-kernels kan echter handmatige code-integratie nodig zijn. Raadpleeg
hiervoor de officiële documentatie voor richtlijnen.

<!-- warning -->

KernelSU registreert de volumetoets-listener tijdens de initialisatie van de
kernelmodule (geladen wanneer de kernel het init-proces uitvoert in LKM-modus)
en meldt die af in de fase `on_post_fs_data` (vóór de opstartanimatie). Je moet
het juiste moment kennen en snel drie keer op de volume-omlaagknop drukken na
het eerste opstartscherm. Als het apparaat snel opstart of de handeling niet op
tijd gebeurt, wordt de veilige modus mogelijk niet geactiveerd.

Als de module onredelijke code in initrc schrijft waardoor het apparaat niet
meer opstart, wordt deze code zelfs in de veilige modus nog uitgevoerd.

<!-- /warning -->

#### Handmatig herstel {#manual-rescue}

Wanneer de veilige modus het probleem niet kan oplossen, kun je handmatig
herstel proberen. Kies de volgende methoden op basis van de status van het
apparaat.

**Methode 1: Modules beheren met ksud via ADB**

Als het apparaat via ADB een rootshell kan verkrijgen, kun je de opdrachtregel
`ksud` rechtstreeks gebruiken om de problematische module uit te schakelen of te
verwijderen:

<!-- tip -->

Nadat je de partities `metadata` en `data` hebt gekoppeld, kun je in de
herstelmodus de opdracht `/data/adb/ksud` uitvoeren om modules te beheren.

Omdat GKI-apparaten `init` delen, wordt de KernelSU-kernelmodule ook in de
herstelmodus geladen; de meeste functies van `ksud` (zoals het instellen van
functies) zouden normaal moeten werken.

<!-- /tip -->

```
adb shell
su
ksud module list          # List all modules
ksud module disable <id>  # Disable problematic module
ksud module uninstall <id> # Or uninstall directly
reboot
```

**Methode 2: Handmatig opschonen via Recovery**

Als je het systeem niet kunt binnengaan (zelfs geen ADB-verbinding mogelijk is),
heb je een third-party Recovery (zoals TWRP) op het apparaat nodig.

Het laden van modules door KernelSU is afhankelijk van het
init.rc-injectiebestand aan de kernelzijde en het ksud-proces in userspace. Na
het verwijderen van deze bestanden en het opnieuw opstarten laadt KernelSU geen
enkele module meer.

**Stappen:**

1. Start Recovery (zoals TWRP) op.
2. Koppel de datapartitie:
   ```
   mount /data
   ```
   (Mogelijk moet je de datapartitie eerst ontsleutelen. De specifieke handeling
   hangt af van het apparaat en de ontsleutelingsmethode.)
3. Verwijder ksud om het laden van modules te voorkomen:
   ```
   rm -f /data/adb/ksud
   ```
4. (Optioneel) Koppel de metadatapartitie en verwijder het
   init.rc-injectiebestand dat door de module is gegenereerd:
   ```
   mount /metadata
   rm -f /metadata/ksu/modules.rc
   rm -f /metadata/watchdog/ksu/modules.rc
   ```
5. Start het apparaat opnieuw op:
   ```
   reboot
   ```

KernelSU slaat na het opnieuw opstarten het laden van alle modules over. Nadat
je het systeem hebt betreden, kun je KernelSU Manager opnieuw openen om de
moduleproblemen aan te pakken.

### Gegevens formatteren of andere kwaadaardige modules

Als de bovenstaande methoden je apparaat niet kunnen redden, is het zeer
waarschijnlijk dat de module die je hebt geïnstalleerd kwaadaardige bewerkingen
uitvoert of je apparaat op een andere manier heeft beschadigd. In dat geval zijn
er nog maar twee adviezen:

1. Wis de gegevens en flash het officiële systeem volledig.
2. Raadpleeg de klantenservice.
