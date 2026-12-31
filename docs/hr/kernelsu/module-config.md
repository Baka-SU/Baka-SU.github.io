---
sidebar: { parent: /kernelsu/module }
description: Ugrađena konfiguracija ključ-vrijednost za KernelSU module, s trajnim i privremenim vrijednostima kojima se upravlja naredbom ksud module config.
---

# Konfiguracija modula

KernelSU nudi ugrađeni sustav konfiguracije koji modulima omogućuje pohranu
trajnih ili privremenih postavki u obliku ključ-vrijednost. Konfiguracije se
pohranjuju u binarnom formatu na `/data/adb/ksu/module_configs/<module_id>/` sa
sljedećim karakteristikama:

## Vrste konfiguracije

- **Trajna konfiguracija** (`persist.config`): preživljava ponovna pokretanja i
  ostaje sve dok se izričito ne izbriše ili modul ne deinstalira
- **Privremena konfiguracija** (`tmp.config`): automatski se briše tijekom faze
  post-fs-data pri svakom podizanju

Pri čitanju konfiguracija privremene vrijednosti imaju prednost pred trajnim
vrijednostima za isti ključ.

## Korištenje konfiguracije u skriptama modula

Sve skripte modula (`post-fs-data.sh`, `service.sh`, `boot-completed.sh` itd.)
izvršavaju se s varijablom okruženja `KSU_MODULE` postavljenom na ID modula.
Naredbama `ksud module config` možete upravljati konfiguracijom svog modula:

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

## Ograničenja provjere

Sustav konfiguracije nameće sljedeća ograničenja:

- **Najveća duljina ključa**: 256 bajtova
- **Najveća duljina vrijednosti**: 1 MB (1048576 bajtova)
- **Najveći broj unosa konfiguracije**: 32 po modulu
- **Format ključa**: mora odgovarati `^[a-zA-Z][a-zA-Z0-9._-]+$` (isto kao ID
  modula)
  - Mora započinjati slovom (a-zA-Z)
  - Može sadržavati slova, brojeve, točke (`.`), donje crte (`_`) ili spojnice
    (`-`)
  - Najmanja duljina: 2 znaka
- **Format vrijednosti**: bez ograničenja – može sadržavati bilo koje UTF-8
  znakove, uključujući nove retke, kontrolne znakove itd.
  - Pohranjuju se u binarnom formatu s prefiksom duljine, čime se osigurava
    sigurno rukovanje svim podacima

## Životni ciklus

- **Pri podizanju**: sve privremene konfiguracije brišu se tijekom faze
  post-fs-data
- **Pri deinstalaciji modula**: sve konfiguracije (i trajne i privremene)
  automatski se uklanjaju
- Konfiguracije se pohranjuju u binarnom formatu s magičnim brojem `0x4b53554d`
  („KSUM”) i provjerom verzije

## Primjeri uporabe

Sustav konfiguracije idealan je za:

- **Korisničke sklonosti**: pohranu postavki modula koje korisnici konfiguriraju
  putem WebUI-ja ili skripti radnji
- **Zastavice značajki**: omogućavanje/onemogućavanje značajki modula bez
  ponovne instalacije
- **Stanje izvršavanja**: praćenje privremenog stanja koje se treba poništiti
  pri ponovnom pokretanju (koristite privremenu konfiguraciju)
- **Postavke instalacije**: pamćenje odabira donesenih tijekom instalacije
  modula
- **Složeni podaci**: pohranu JSON-a, višerednog teksta, Base64 kodiranih
  podataka ili bilo kojeg strukturiranog sadržaja (do 1 MB)

<!-- tip title -->

NAJBOLJE PRAKSE

- Koristite trajne konfiguracije za korisničke sklonosti koje trebaju preživjeti
  ponovna pokretanja
- Koristite privremene konfiguracije za stanje izvršavanja ili prekidače
  značajki koje se trebaju poništiti pri podizanju
- Provjerite vrijednosti konfiguracije u svojim skriptama prije njihove uporabe
- Koristite naredbu `ksud module config list` za otklanjanje poteškoća s
  konfiguracijom

<!-- /tip -->

## Napredne značajke

Sustav konfiguracije modula nudi posebne ključeve konfiguracije za napredne
slučajeve uporabe:

### Nadjačavanje opisa modula {#overriding-module-description}

Možete dinamički nadjačati polje `description` iz `module.prop` postavljanjem
ključa konfiguracije `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Kada se dohvati popis modula, ako konfiguracija `override.description` postoji,
zamijenit će izvorni opis iz `module.prop`. To je korisno za:
- Prikaz dinamičkih informacija o statusu u opisu modula
- Prikaz pojedinosti konfiguracije izvršavanja korisnicima
- Ažuriranje opisa na temelju stanja modula bez ponovne instalacije

### Deklariranje upravljanih značajki

Moduli mogu deklarirati kojim KernelSU značajkama upravljaju pomoću uzorka
konfiguracije `manage.<feature>`. Podržane značajke odgovaraju internoj KernelSU
enumeraciji `FeatureId`:

**Podržane značajke:**
- `su_compat` – način kompatibilnosti sa SU
- `kernel_umount` – automatsko demontiranje u jezgri

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Kako radi:**
- Prisutnost ključa `manage.<feature>` označava da modul upravlja tom značajkom
- Vrijednost označava željeno stanje: `true`/`1` za omogućeno, `false`/`0` (ili
  bilo koja druga vrijednost) za onemogućeno
- Da biste prestali upravljati značajkom, potpuno izbrišite ključ konfiguracije

Upravljane značajke izlažu se putem API-ja popisa modula kao polje
`managedFeatures` (niz odvojen zarezima). To omogućuje:
- KernelSU upravitelju da otkrije koji moduli upravljaju kojim KernelSU
  značajkama
- Sprječavanje sukoba kada više modula pokušava upravljati istom značajkom
- Bolju koordinaciju između modula i osnovne funkcionalnosti KernelSU-a

<!-- warning title -->

SAMO PODRŽANE ZNAČAJKE

Koristite samo predefinirana imena značajki navedena gore (`su_compat`,
`kernel_umount`). Ona odgovaraju stvarnim internim značajkama KernelSU-a.
Korištenje drugih imena značajki neće uzrokovati pogreške, ali nema nikakvu
funkcionalnu svrhu.

<!-- /warning -->
