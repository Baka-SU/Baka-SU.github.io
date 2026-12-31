---
sidebar: { parent: /kernelsu/module }
description: Gli script one-shot sono file ZIP in stile modulo che il manager KernelSU esegue una sola volta in una shell root invece di installarli. Copre la struttura del pacchetto, params.json e la pubblicazione.
---

# Script one-shot

Uno script one-shot è un file ZIP che il manager KernelSU **esegue una sola
volta** invece di installarlo. È impacchettato come un modulo, ma nulla rimane
sul dispositivo: il manager estrae lo ZIP in una directory privata, chiede i
parametri dichiarati, mostra il sorgente di `action.sh` e lo esegue in una shell
root. Usalo per attività come sbloccare un'impostazione nascosta o esportare un
log; qualsiasi cosa debba essere eseguita all'avvio o modificare le partizioni
di sistema dovrebbe essere un [modulo](/kernelsu/module).

## Struttura del pacchetto

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` usa gli stessi campi di un [modulo](/kernelsu/module#module-prop)
e aggiunge `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` viene letto come `metamodule`: il valore, ignorando gli spazi iniziali
e finali, è `1` o `true` (senza distinzione tra maiuscole e minuscole).
Qualsiasi altro valore, o l'assenza della riga `oneshot`, indica un modulo
normale.

Non includere file riservati ai moduli come `post-fs-data.sh`, `service.sh`,
`system.prop`, `sepolicy.rule` o una directory `system/`: non vengono mai usati
durante l'esecuzione one-shot. Uno script one-shot non può essere un metamodulo.

## Eseguire uno script

Esistono due modi per eseguire uno script one-shot:

- **Dal negozio dei moduli**: le voci del registro [KernelSU
  Modules](https://modules.kernelsu.org) con `kind: script` mostrano un badge
  "Script" e un pulsante **Esegui** invece di **Installa**. Il download viene
  verificato in base a dimensione e SHA-256 del registro e `module.prop` deve
  riportare l'`id` registrato.
- **Da un file ZIP locale**: se selezioni un singolo ZIP dall'archivio (o ne
  apri uno da un'altra app) e il suo `module.prop` contiene `oneshot=true`, si
  apre la pagina di esecuzione invece dell'installer. La pagina offre anche
  **Installa comunque come modulo**.

Prima dell'esecuzione, il manager verifica che `module.prop` dichiari `oneshot`
con un `id` valido e che `action.sh` esista nella radice dello ZIP, quindi
estrae lo ZIP. I percorsi assoluti, `..`, i collegamenti simbolici e i file
speciali vengono rifiutati, e il contenuto estratto è limitato a 64 MiB e 4096
voci.

La pagina di esecuzione mostra il modulo dei parametri, il sorgente di
`action.sh` e l'ultima esecuzione su questo dispositivo. Dopo una conferma, il
manager esegue lo script in una nuova shell root nel namespace di montaggio
globale, come il pulsante Azione di un modulo:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

L'output viene mostrato come quello di Azione e può essere salvato. La directory
estratta viene rimossa successivamente. Il manager ricorda solo l'ultima
esecuzione (versione e codice di uscita); non esiste uno stato installato né un
controllo degli aggiornamenti.

### Variabili d'ambiente

| Variabile                                        | Valore                                                                                  |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                                     |
| `KSU`                                            | `true`                                                                                  |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Versioni di KernelSU, come per i moduli                                                 |
| `KSU_LATE_LOAD`                                  | `1` solo in [modalità late-load](/kernelsu/module#late-load-mode)                       |
| `KSU_MODULE`                                     | l'ID dello script                                                                       |
| `KSU_ONESHOT`                                    | `1`, per distinguere un'esecuzione one-shot dal pulsante Azione di un modulo installato |
| `MODPATH`                                        | la directory di estrazione; leggi i tuoi file di dati da qui                            |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                               |
| `KSU_PARAM_<KEY>`                                | uno per parametro, vedi [`params.json`](#params-json)                                   |

Lo stdin è `/dev/null`, quindi lo script non può leggere input in modo
interattivo; dichiara invece dei parametri.

### Codici di uscita

| Codice di uscita       | Significato                                                                  |
| ---------------------- | ---------------------------------------------------------------------------- |
| `0`                    | Successo.                                                                    |
| `2`                    | Non applicabile a questo dispositivo; mostrato come avviso, non come errore. |
| qualsiasi altro valore | Errore.                                                                      |

## `params.json` {#params-json}

`params.json` è facoltativo. Si trova nella radice dello ZIP, è JSON UTF-8 e ha
una dimensione massima di 64 KiB. Il manager costruisce un modulo da cui passa
ogni valore ad `action.sh` come `KSU_PARAM_<KEY>`.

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

| Campo           | Regola                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | Deve essere `1`.                                                                                          |
| `params`        | Fino a 16 parametri.                                                                                      |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, univoco. Il valore arriva allo script come `KSU_PARAM_<key>`.                   |
| `type`          | `bool`, `enum`, `string` o `int`.                                                                         |
| `label`         | Obbligatorio, 1–200 caratteri. Le etichette vengono mostrate così come sono scritte (in un'unica lingua). |
| `description`   | Facoltativo, stesse regole di `label`.                                                                    |

Per tipo:

| Tipo     | Campi                                                                                                                                                                                                                          | Passato come           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| `bool`   | `default`: `true` / `false` (predefinito `false`).                                                                                                                                                                             | `true` / `false`       |
| `enum`   | `options`: 1–32 voci `{value, label?}`; `value` corrisponde a `^[A-Za-z0-9._-]{1,64}$` ed è univoco. `default` deve essere uno dei valori (predefinito: la prima opzione).                                                     | il valore dell'opzione |
| `string` | `default` (predefinito `""`), `maxLength` 1–1024 (predefinito 256), `required` (predefinito `false`; un valore vuoto è consentito a meno che non sia obbligatorio). I valori non possono contenere NUL o interruzioni di riga. | così come inserito     |
| `int`    | `min` / `max` facoltativi e `default` (predefinito `min`, o `0` senza `min`); interi con segno a 32 bit.                                                                                                                       | decimale               |

Il `default` di ogni parametro deve soddisfare i propri vincoli. Se
`params.json` non è valido, il manager rifiuta di eseguire lo script.

<!-- warning -->

Non esiste alcun controllo di formato per i valori `string`. Ogni valore viene
passato tra apici singoli, quindi non viene mai espanso dalla shell che avvia
`action.sh`, ma `action.sh` deve comunque convalidarlo e racchiuderlo tra
virgolette quando lo usa.

<!-- /warning -->

## Esempio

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

## Compatibilità con i manager meno recenti

I manager senza supporto one-shot installano lo ZIP come un modulo normale il
cui pulsante Azione esegue `action.sh`. Mantieni `action.sh` funzionante anche
in quel caso: lì `KSU_ONESHOT`, `MODPATH` e `KSU_PARAM_*` non sono impostate e
la directory di lavoro è la directory del modulo. Ricorri ai valori predefiniti,
come nell'esempio sopra:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Pubblicazione

Per pubblicare uno script one-shot su [KernelSU
Modules](https://modules.kernelsu.org), imposta `kind: script` in `module.yaml`.
Vedi [Voci di tipo
script](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
per le regole del registro.
