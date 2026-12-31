---
sidebar: { parent: /kernelsu/module }
description: Ingebouwde sleutel-waardconfiguratie voor KernelSU-modules, met permanente en tijdelijke waarden die worden beheerd via de opdracht ksud module config.
---

# Moduleconfiguratie

KernelSU biedt een ingebouwd configuratiesysteem waarmee modules permanente of
tijdelijke sleutel-waarde-instellingen kunnen opslaan. Configuraties worden in
een binair formaat opgeslagen in `/data/adb/ksu/module_configs/<module_id>/` en
hebben de volgende kenmerken:

## Configuratietypen

- **Permanente configuratie** (`persist.config`): overleeft herstarts en blijft
  bestaan totdat deze expliciet wordt verwijderd of de module wordt verwijderd
- **Tijdelijke configuratie** (`tmp.config`): wordt bij elke start automatisch
  gewist tijdens de post-fs-data-fase

Bij het lezen van configuraties hebben tijdelijke waarden voorrang boven
permanente waarden voor dezelfde sleutel.

## Configuratie gebruiken in modulescripts

Alle modulescripts (`post-fs-data.sh`, `service.sh`, `boot-completed.sh`, enz.)
worden uitgevoerd met de omgevingsvariabele `KSU_MODULE` ingesteld op de
module-ID. Je kunt de opdrachten `ksud module config` gebruiken om de
configuratie van je module te beheren:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## Validatielimieten

Het configuratiesysteem legt de volgende limieten op:

- **Maximale sleutellengte**: 256 bytes
- **Maximale waardelengte**: 1MB (1048576 bytes)
- **Maximaal aantal configuratie-items**: 32 per module
- **Sleutelformaat**: moet overeenkomen met `^[a-zA-Z][a-zA-Z0-9._-]+$`
  (hetzelfde als de module-ID)
  - Moet beginnen met een letter (a-zA-Z)
  - Mag letters, cijfers, punten (`.`), liggende streepjes (`_`) of koppeltekens
    (`-`) bevatten
  - Minimale lengte: 2 tekens
- **Waardeformaat**: geen beperkingen - mag alle UTF-8-tekens bevatten,
  waaronder regeleinden, stuurtekens enzovoort.
  - Opgeslagen in binair formaat met een lengteprefix, wat een veilige
    verwerking van alle gegevens waarborgt

## Levenscyclus

- **Bij het opstarten**: alle tijdelijke configuraties worden gewist tijdens de
  post-fs-data-fase
- **Bij het verwijderen van de module**: alle configuraties (zowel permanent als
  tijdelijk) worden automatisch verwijderd
- Configuraties worden opgeslagen in een binair formaat met magisch getal
  `0x4b53554d` ("KSUM") en versievalidatie

## Toepassingen

Het configuratiesysteem is ideaal voor:

- **Gebruikersvoorkeuren**: modulesinstellingen opslaan die gebruikers via WebUI
  of actiescripts configureren
- **Functievlaggen**: modulefuncties in- of uitschakelen zonder opnieuw te
  installeren
- **Runtimestatus**: tijdelijke status bijhouden die bij een herstart moet
  worden gereset (gebruik een tijdelijke configuratie)
- **Installatie-instellingen**: onthouden welke keuzes tijdens de
  module-installatie zijn gemaakt
- **Complexe gegevens**: JSON, tekst over meerdere regels, Base64-gecodeerde
  gegevens of andere gestructureerde inhoud opslaan (tot 1MB)

<!-- tip title -->

BESTE PRAKTIJKEN

- Gebruik permanente configuraties voor gebruikersvoorkeuren die herstarts
  moeten overleven
- Gebruik tijdelijke configuraties voor runtimestatus of functieschakelaars die
  bij het opstarten moeten worden gereset
- Valideer configuratiewaarden in je scripts voordat je ze gebruikt
- Gebruik de opdracht `ksud module config list` om configuratieproblemen op te
  sporen

<!-- /tip -->

## Geavanceerde functies

Het configuratiesysteem van modules biedt speciale configuratiesleutels voor
geavanceerde toepassingen:

### Modulebeschrijving overschrijven {#overriding-module-description}

Je kunt het veld `description` uit `module.prop` dynamisch overschrijven door de
configuratiesleutel `override.description` in te stellen:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Wanneer de modulelijst wordt opgehaald en de configuratie `override.description`
bestaat, vervangt deze de oorspronkelijke beschrijving uit `module.prop`. Dit is
nuttig voor:
- Dynamische statusinformatie weergeven in de modulebeschrijving
- Details van de runtimeconfiguratie aan gebruikers tonen
- De beschrijving bijwerken op basis van de modulestatus zonder opnieuw te
  installeren

### Beheerde functies declareren

Modules kunnen aangeven welke KernelSU-functies zij beheren via het
configuratiepatroon `manage.<feature>`. De ondersteunde functies komen overeen
met de interne `FeatureId`-enum van KernelSU:

**Ondersteunde functies:**
- `su_compat` - SU-compatibiliteitsmodus
- `kernel_umount` - Automatisch ontkoppelen door de kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Hoe het werkt:**
- De aanwezigheid van een sleutel `manage.<feature>` geeft aan dat de module die
  functie beheert
- De waarde geeft de gewenste status aan: `true`/`1` voor ingeschakeld,
  `false`/`0` (of een andere waarde) voor uitgeschakeld
- Om te stoppen met het beheren van een functie, verwijder je de
  configuratiesleutel volledig

Beheerde functies worden via de modulelijst-API beschikbaar gesteld als veld
`managedFeatures` (een door komma's gescheiden tekenreeks). Hierdoor kan:
- KernelSU Manager detecteren welke modules welke KernelSU-functies beheren
- Worden voorkomen dat meerdere modules dezelfde functie proberen te beheren en
  daardoor conflicten ontstaan
- De samenwerking tussen modules en de kernfunctionaliteit van KernelSU worden
  verbeterd

<!-- warning title -->

ALLEEN ONDERSTEUNDE FUNCTIES

Gebruik alleen de hierboven genoemde vooraf gedefinieerde functienamen
(`su_compat`, `kernel_umount`). Deze komen overeen met werkelijke interne
KernelSU-functies. Het gebruik van andere functienamen veroorzaakt geen fouten,
maar heeft geen functioneel doel.

<!-- /warning -->
