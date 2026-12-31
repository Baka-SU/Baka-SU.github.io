---
sidebar: { parent: /kernelsu/module }
description: Configurazione chiave-valore integrata per i moduli KernelSU, con valori persistenti e temporanei gestiti tramite il comando ksud module config.
---

# Configurazione dei moduli

KernelSU fornisce un sistema di configurazione integrato che consente ai moduli
di memorizzare impostazioni chiave-valore persistenti o temporanee. Le
configurazioni sono archiviate in formato binario in
`/data/adb/ksu/module_configs/<module_id>/` con le seguenti caratteristiche:

## Tipi di configurazione

- **Config persistente** (`persist.config`): sopravvive ai riavvii e persiste
  finché non viene eliminata esplicitamente o il modulo viene disinstallato
- **Config temporanea** (`tmp.config`): viene cancellata automaticamente durante
  la fase post-fs-data a ogni avvio

Durante la lettura delle configurazioni, per la stessa chiave i valori
temporanei hanno priorità su quelli persistenti.

## Usare la configurazione negli script dei moduli

Tutti gli script dei moduli (`post-fs-data.sh`, `service.sh`,
`boot-completed.sh` ecc.) vengono eseguiti con la variabile d'ambiente
`KSU_MODULE` impostata sull'ID del modulo. Puoi usare i comandi
`ksud module config` per gestire la configurazione del tuo modulo:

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

## Limiti di validazione

Il sistema di configurazione applica i seguenti limiti:

- **Lunghezza massima della chiave**: 256 byte
- **Lunghezza massima del valore**: 1 MB (1048576 byte)
- **Numero massimo di voci di configurazione**: 32 per modulo
- **Formato della chiave**: deve corrispondere a `^[a-zA-Z][a-zA-Z0-9._-]+$`
  (come l'ID del modulo)
  - Deve iniziare con una lettera (a-zA-Z)
  - Può contenere lettere, numeri, punti (`.`), underscore (`_`) o trattini
    (`-`)
  - Lunghezza minima: 2 caratteri
- **Formato del valore**: nessuna restrizione - può contenere qualsiasi
  carattere UTF-8, incluse nuove righe, caratteri di controllo ecc.
  - Archiviato in formato binario con prefisso di lunghezza, per garantire una
    gestione sicura di tutti i dati

## Ciclo di vita

- **All'avvio**: tutte le configurazioni temporanee vengono cancellate durante
  la fase post-fs-data
- **Alla disinstallazione del modulo**: tutte le configurazioni (sia persistenti
  sia temporanee) vengono rimosse automaticamente
- Le configurazioni sono archiviate in un formato binario con numero magico
  `0x4b53554d` ("KSUM") e convalida della versione

## Casi d'uso

Il sistema di configurazione è ideale per:

- **Preferenze utente**: memorizzare impostazioni del modulo configurate dagli
  utenti tramite WebUI o script di azione
- **Flag di funzionalità**: abilitare/disabilitare funzionalità del modulo senza
  reinstallarlo
- **Stato di esecuzione**: tenere traccia di uno stato temporaneo che deve
  azzerarsi al riavvio (usa la config temporanea)
- **Impostazioni di installazione**: ricordare le scelte effettuate durante
  l'installazione del modulo
- **Dati complessi**: memorizzare JSON, testo su più righe, dati codificati in
  Base64 o qualsiasi contenuto strutturato (fino a 1 MB)

<!-- tip title -->

BUONE PRATICHE

- Usa configurazioni persistenti per le preferenze utente che devono
  sopravvivere ai riavvii
- Usa configurazioni temporanee per stati di esecuzione o interruttori di
  funzionalità che devono azzerarsi all'avvio
- Convalida i valori di configurazione nei tuoi script prima di usarli
- Usa il comando `ksud module config list` per eseguire il debug dei problemi di
  configurazione

<!-- /tip -->

## Funzionalità avanzate

Il sistema di configurazione dei moduli fornisce chiavi di configurazione
speciali per casi d'uso avanzati:

### Sovrascrivere la descrizione del modulo {#overriding-module-description}

Puoi sovrascrivere dinamicamente il campo `description` di `module.prop`
impostando la chiave di configurazione `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Quando viene recuperato l'elenco dei moduli, se esiste la configurazione
`override.description`, sostituirà la descrizione originale di `module.prop`.
Ciò è utile per:
- Visualizzare informazioni dinamiche sullo stato nella descrizione del modulo
- Mostrare agli utenti i dettagli della configurazione di esecuzione
- Aggiornare la descrizione in base allo stato del modulo senza reinstallarlo

### Dichiarare le funzionalità gestite

I moduli possono dichiarare quali funzionalità di KernelSU gestiscono usando lo
schema di configurazione `manage.<feature>`. Le funzionalità supportate
corrispondono all'enum interno `FeatureId` di KernelSU:

**Funzionalità supportate:**
- `su_compat` - modalità di compatibilità SU
- `kernel_umount` - smontaggio automatico a livello di kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Come funziona:**
- La presenza di una chiave `manage.<feature>` indica che il modulo gestisce
  quella funzionalità
- Il valore indica lo stato desiderato: `true`/`1` per abilitata, `false`/`0` (o
  qualsiasi altro valore) per disabilitata
- Per smettere di gestire una funzionalità, elimina completamente la chiave di
  configurazione

Le funzionalità gestite sono esposte tramite l'API dell'elenco dei moduli come
campo `managedFeatures` (stringa separata da virgole). Ciò consente:
- Al manager KernelSU di rilevare quali moduli gestiscono quali funzionalità di
  KernelSU
- Di prevenire conflitti quando più moduli tentano di gestire la stessa
  funzionalità
- Un migliore coordinamento tra i moduli e le funzionalità principali di
  KernelSU

<!-- warning title -->

SOLO FUNZIONALITÀ SUPPORTATE

Usa solo i nomi di funzionalità predefiniti elencati sopra (`su_compat`,
`kernel_umount`). Corrispondono a funzionalità interne effettive di KernelSU.
Usare altri nomi di funzionalità non causerà errori ma non ha alcuno scopo
funzionale.

<!-- /warning -->
