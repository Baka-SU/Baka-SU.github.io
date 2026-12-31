---
sidebar: { parent: /kernelsu/module }
description: Jednokratne skripte su ZIP datoteke u stilu modula koje KernelSU upravitelj izvršava jednom u root ljusci umjesto instalacije. Obuhvaća raspored paketa, params.json i objavljivanje.
---

# Jednokratne skripte

Jednokratna skripta je ZIP datoteka koju KernelSU upravitelj **izvršava jednom**
umjesto da je instalira. Pakira se poput modula, ali ništa ne ostaje na uređaju:
upravitelj raspakira ZIP u privatnu mapu, zatraži parametre koje skripta
deklarira, prikaže izvorni kod `action.sh` i izvrši ga u root ljusci. Koristite
je za zadatke poput otključavanja skrivene postavke ili izvoza zapisnika; sve
što se mora izvršavati pri podizanju ili mijenjati particije sustava trebao bi
biti [modul](/kernelsu/module).

## Raspored paketa

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` koristi ista polja kao [modul](/kernelsu/module#module-prop) i
dodaje `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` se čita poput `metamodule`: vrijednost, zanemarujući okolne razmake,
jest `1` ili `true` (bez razlike u velikim i malim slovima). Bilo što drugo ili
nepostojanje retka `oneshot` znači običan modul.

Nemojte uključivati datoteke namijenjene samo modulima poput `post-fs-data.sh`,
`service.sh`, `system.prop`, `sepolicy.rule` ili mape `system/`: one se nikada
ne koriste pri jednokratnom izvršavanju. Jednokratna skripta ne može biti
metamodul.

## Izvršavanje skripte

Postoje dva načina za izvršavanje jednokratne skripte:

- **Iz trgovine modulima**: unosi u registru [KernelSU
  Modules](https://modules.kernelsu.org) s oznakom `kind: script` prikazuju
  značku „Skripta” i gumb **Pokreni** umjesto **Instaliraj**. Preuzimanje se
  provjerava prema veličini i SHA-256 vrijednosti iz registra, a `module.prop`
  mora sadržavati registrirani `id`.
- **Iz lokalne ZIP datoteke**: ako odaberete jednu ZIP datoteku iz pohrane (ili
  otvorite jednu iz druge aplikacije), a njezin `module.prop` sadrži
  `oneshot=true`, otvara se stranica za izvršavanje umjesto instalatera.
  Stranica nudi i **Ipak instaliraj kao modul**.

Prije izvršavanja upravitelj provjerava da `module.prop` deklarira `oneshot` s
valjanim `id` i da `action.sh` postoji u korijenu ZIP datoteke, a zatim
raspakirava ZIP. Apsolutne putanje, `..`, simboličke veze i posebne datoteke
odbijaju se, a raspakirani je sadržaj ograničen na 64 MiB i 4096 unosa.

Stranica za izvršavanje prikazuje obrazac za parametre, izvorni kod `action.sh`
i posljednje izvršavanje na ovom uređaju. Nakon potvrde upravitelj izvršava
skriptu u novoj root ljusci u globalnom montažnom prostoru naziva (namespace),
poput gumba Action u modulu:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

Izlaz se prikazuje poput izlaza radnje Action i može se spremiti. Raspakirana
mapa uklanja se nakon toga. Upravitelj pamti samo posljednje izvršavanje
(verziju i izlazni kod); nema stanja instaliranosti ni provjere ažuriranja.

### Varijable okruženja

| Varijabla                                        | Vrijednost                                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                     |
| `KSU`                                            | `true`                                                                                  |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Verzije KernelSU-a, kao i za module                                                     |
| `KSU_LATE_LOAD`                                  | `1` samo u [late-load načinu](/kernelsu/module#late-load-mode)                          |
| `KSU_MODULE`                                     | ID skripte                                                                              |
| `KSU_ONESHOT`                                    | `1`, kako bi se jednokratno izvršavanje razlikovalo od gumba Action instaliranog modula |
| `MODPATH`                                        | mapa za raspakiravanje; odatle čitajte svoje podatkovne datoteke                        |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                               |
| `KSU_PARAM_<KEY>`                                | po jedan za svaki parametar, pogledajte [`params.json`](#params-json)                   |

Stdin je `/dev/null`, pa skripta ne može čitati unos interaktivno; umjesto toga
deklarirajte parametre.

### Izlazni kodovi

| Izlazni kod    | Značenje                                                                        |
| -------------- | ------------------------------------------------------------------------------- |
| `0`            | Uspjeh.                                                                         |
| `2`            | Nije primjenjivo na ovaj uređaj; prikazuje se kao obavijest, a ne kao pogreška. |
| bilo što drugo | Neuspjeh.                                                                       |

## `params.json` {#params-json}

`params.json` nije obavezan. Nalazi se u korijenu ZIP datoteke, u UTF-8 JSON
formatu i veličine je najviše 64 KiB. Upravitelj iz njega gradi obrazac i svaku
vrijednost prosljeđuje u `action.sh` kao `KSU_PARAM_<KEY>`.

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| Polje           | Pravilo                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------- |
| `schemaVersion` | Mora biti `1`.                                                                           |
| `params`        | Najviše 16 parametara.                                                                   |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, jedinstven. Vrijednost dolazi u skriptu kao `KSU_PARAM_<key>`. |
| `type`          | `bool`, `enum`, `string` ili `int`.                                                      |
| `label`         | Obavezno, 1–200 znakova. Oznake se prikazuju kako su napisane (jedan jezik).             |
| `description`   | Neobavezno, ista pravila kao za `label`.                                                 |

Ovisno o vrsti:

| Vrsta    | Polja                                                                                                                                                                                                     | Prosljeđuje se kao |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `bool`   | `default`: `true` / `false` (zadano `false`).                                                                                                                                                             | `true` / `false`   |
| `enum`   | `options`: 1–32 unosa `{value, label?}`; `value` odgovara `^[A-Za-z0-9._-]{1,64}$` i jedinstven je. `default` mora biti jedna od vrijednosti (zadano: prva opcija).                                       | vrijednost opcije  |
| `string` | `default` (zadano `""`), `maxLength` 1–1024 (zadano 256), `required` (zadano `false`; prazna je vrijednost dopuštena osim ako je polje obavezno). Vrijednosti ne smiju sadržavati NUL ni prijelome retka. | kako je uneseno    |
| `int`    | Neobavezni `min` / `max` i `default` (zadano `min`, ili `0` bez `min`); 32-bitni predznačeni cijeli brojevi.                                                                                              | decimalno          |

`default` svakog parametra mora zadovoljavati njegova vlastita ograničenja. Ako
je `params.json` nevaljan, upravitelj odbija pokrenuti skriptu.

<!-- warning -->

Nema provjere formata za vrijednosti vrste `string`. Svaka se vrijednost
prosljeđuje u jednostrukim navodnicima pa je ljuska koja pokreće `action.sh`
nikada ne širi, ali `action.sh` je ipak mora provjeriti i staviti u navodnike
pri uporabi.

<!-- /warning -->

## Primjer

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## Kompatibilnost sa starijim upraviteljima

Upravitelji bez podrške za jednokratne skripte instaliraju ZIP kao običan modul
čiji gumb Action pokreće `action.sh`. Neka `action.sh` radi i u tom slučaju:
tada `KSU_ONESHOT`, `MODPATH` i `KSU_PARAM_*` nisu postavljeni, a radni
direktorij je mapa modula. Vratite se na zadane vrijednosti, kao u primjeru
gore:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Objavljivanje

Da biste objavili jednokratnu skriptu na [KernelSU
Modules](https://modules.kernelsu.org), postavite `kind: script` u
`module.yaml`. Pogledajte [Unosi
skripti](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
za pravila registra.
