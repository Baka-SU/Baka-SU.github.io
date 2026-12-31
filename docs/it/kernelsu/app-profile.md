---
sidebar: { group: KernelSU, order: 5 }
description: App Profile limita uid, gid, gruppi, capability e regole SELinux delle app root e controlla se i moduli vengono smontati per le app senza root.
---

# App Profile

L'App Profile è un meccanismo fornito da KernelSU per personalizzare la
configurazione delle varie app.

Per le app a cui vengono concessi i permessi di root (ovvero in grado di usare
`su`), l'App Profile può essere chiamato anche Root Profile. Consente di
personalizzare `uid`, `gid`, `groups`, `capabilities` e regole `SELinux` del
comando `su`, limitando così i privilegi dell'utente root. Ad esempio, può
concedere i permessi di rete solo alle app firewall negando l'accesso ai file,
oppure concedere i permessi di shell invece dell'accesso root completo per le
app di blocco: **mantenendo il potere confinato secondo il principio del
privilegio minimo.**

Per le app ordinarie senza permessi di root, l'App Profile può controllare il
comportamento del kernel e del sistema dei moduli nei loro confronti. Ad
esempio, può stabilire se le modifiche apportate dai moduli debbano essere
applicate. Il kernel e il sistema dei moduli possono prendere decisioni in base
a questa configurazione, ad esempio eseguendo operazioni simili al "nascondere".

## Root Profile

### UID, GID e gruppi

I sistemi Linux hanno due concetti: utenti e gruppi. Ogni utente ha un ID utente
(UID) e può appartenere a più gruppi, ciascuno con il proprio ID di gruppo
(GID). Questi ID vengono usati per identificare gli utenti nel sistema e
determinare a quali risorse di sistema possono accedere.

Gli utenti con UID 0 sono detti utenti root, mentre i gruppi con GID 0 sono
detti gruppi root. Il gruppo di utenti root ha generalmente i privilegi di
sistema più elevati.

Nel caso del sistema Android, ogni app funziona come un utente separato (tranne
nei casi di UID condivisi) con un UID univoco. Ad esempio, `0` rappresenta
l'utente root, `1000` rappresenta `system`, `2000` rappresenta la shell ADB e
gli UID da `10000` a `19999` rappresentano le app ordinarie.

<!-- info -->

Qui l'UID menzionato non corrisponde al concetto di utenti multipli o profili di
lavoro del sistema Android. I profili di lavoro sono in realtà implementati
partizionando l'intervallo di UID. Ad esempio, 10000-19999 rappresenta l'utente
principale, mentre 110000-119999 rappresenta un profilo di lavoro. Ogni app
ordinaria al loro interno ha il proprio UID univoco.

<!-- /info -->

Ogni app può avere più gruppi; il GID rappresenta il gruppo primario, che di
solito coincide con l'UID. Gli altri gruppi sono detti gruppi supplementari.
Alcuni permessi sono controllati tramite i gruppi, come l'accesso alla rete o
l'accesso al Bluetooth.

Ad esempio, se eseguiamo il comando `id` nella shell ADB, l'output potrebbe
essere simile a questo:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Qui l'UID è `2000` e anche il GID (ID del gruppo primario) è `2000`. Inoltre, il
processo appartiene a diversi gruppi supplementari, come `inet` (indica la
capacità di creare socket `AF_INET` e `AF_INET6`) e `sdcard_rw` (indica i
permessi di lettura/scrittura sulla scheda SD).

Il Root Profile di KernelSU consente di personalizzare UID, GID e gruppi per il
processo root dopo l'esecuzione di `su`. Ad esempio, il Root Profile di un'app
root può impostare il suo UID su `2000`, il che significa che quando usa `su` i
permessi effettivi dell'app sono a livello della shell ADB. Inoltre, è possibile
rimuovere il gruppo `inet`, impedendo al comando `su` di accedere alla rete.

<!-- tip title -->

NOTA

L'App Profile controlla solo i permessi del processo root dopo l'uso di `su` e
non controlla i permessi propri dell'app. Se un'app ha richiesto il permesso di
accesso alla rete, può comunque accedere alla rete anche senza usare `su`.
Rimuovere il gruppo `inet` da `su` impedisce solo a `su` di accedere alla rete.

<!-- /tip -->

Il Root Profile viene applicato nel kernel e non si basa sul comportamento
volontario delle app root, a differenza del cambio di utente o di gruppo tramite
`su`. La concessione dei permessi `su` è controllata interamente dall'utente,
non dallo sviluppatore.

### Le capability

Le capability sono un meccanismo di separazione dei privilegi in Linux.

Ai fini dei controlli dei permessi, le implementazioni `UNIX` tradizionali
distinguono due categorie di processi: i processi privilegiati (il cui ID utente
effettivo è `0`, detti superutente o root) e i processi non privilegiati (il cui
UID effettivo è diverso da zero). I processi privilegiati aggirano tutti i
controlli dei permessi del kernel, mentre i processi non privilegiati sono
soggetti al controllo completo dei permessi in base alle credenziali del
processo (di solito: UID effettivo, GID effettivo ed elenco dei gruppi
supplementari).

A partire da Linux 2.2, Linux suddivide i privilegi tradizionalmente associati
al superutente in unità distinte, note come capability, che possono essere
abilitate e disabilitate in modo indipendente.

Ogni capability rappresenta uno o più privilegi. Ad esempio,
`CAP_DAC_READ_SEARCH` rappresenta la capacità di aggirare i controlli dei
permessi per la lettura dei file, nonché per i permessi di lettura ed esecuzione
delle directory. Se un utente con UID effettivo `0` (utente root) non dispone
della capability `CAP_DAC_READ_SEARCH` o superiore, ciò significa che anche da
root non può leggere liberamente i file.

Il Root Profile di KernelSU consente di personalizzare le capability del
processo root dopo l'esecuzione di `su`, concedendo così "privilegi di root"
parziali. A differenza di UID e GID menzionati sopra, alcune app root richiedono
un UID `0` dopo l'uso di `su`. In questi casi, limitare le capability di questo
utente root con UID `0` può restringere le operazioni che è autorizzato a
eseguire.

<!-- tip title -->

RACCOMANDAZIONE FORTE

La [documentazione
ufficiale](https://man7.org/linux/man-pages/man7/capabilities.7.html) sulle
capability di Linux fornisce spiegazioni dettagliate sulle abilità rappresentate
da ciascuna capability. Se intendi personalizzare le capability, ti consigliamo
vivamente di leggere prima questo documento.

<!-- /tip -->

### SELinux

SELinux è un potente meccanismo di controllo degli accessi obbligatorio (MAC).
Funziona secondo il principio di **rifiuto predefinito**. Qualsiasi azione non
esplicitamente consentita viene negata.

SELinux può funzionare in due modalità globali:

1. Modalità permissiva: gli eventi di negazione vengono registrati nel log, ma
   non applicati.
2. Modalità enforcing: gli eventi di negazione vengono registrati nel log e
   applicati.

<!-- warning -->

I sistemi Android moderni si affidano ampiamente a SELinux per garantire la
sicurezza complessiva del sistema. Si raccomanda vivamente di non usare sistemi
personalizzati in esecuzione in "modalità permissiva", poiché non offre vantaggi
significativi rispetto a un sistema completamente aperto.

<!-- /warning -->

Spiegare l'intero concetto di SELinux è complesso e va oltre lo scopo di questo
documento. Si consiglia di comprendere prima come funziona attraverso le
seguenti risorse:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Il Root Profile di KernelSU consente di personalizzare il contesto SELinux del
processo root dopo l'esecuzione di `su`. Per questo contesto è possibile
impostare regole di controllo degli accessi specifiche, consentendo un controllo
granulare sui permessi di root.

In scenari tipici, quando un'app esegue `su`, il processo passa a un dominio
SELinux con **accesso senza restrizioni**, come `u:r:ksu:s0`. Tramite il Root
Profile, questo dominio può essere cambiato in un dominio personalizzato, ad
esempio `u:r:app1:s0`, e per tale dominio è possibile definire una serie di
regole:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Nota che la regola `allow app1 * * *` è usata solo a scopo dimostrativo. In
pratica non dovrebbe essere usata estesamente, poiché non è molto diversa dalla
modalità permissiva.

### Escalation

Se la configurazione del Root Profile non viene impostata correttamente, può
verificarsi uno scenario di escalation. Le restrizioni imposte dal Root Profile
possono fallire inavvertitamente.

Ad esempio, se concedi il permesso di root a un utente della shell ADB (caso
comune) e poi concedi il permesso di root a un'app normale, ma configuri il suo
Root Profile con UID 2000 (l'UID dell'utente della shell ADB), l'app può
ottenere l'accesso root completo eseguendo il comando `su` due volte:

1. La prima esecuzione di `su` sarà soggetta all'App Profile e passerà all'UID
   `2000` (shell ADB) invece che a `0` (root).
2. Alla seconda esecuzione di `su`, poiché l'UID è `2000` e nella configurazione
   l'accesso root è stato concesso all'UID `2000` (shell ADB), l'app otterrà i
   privilegi di root completi.

<!-- tip title -->

Suggerimento

Puoi abilitare il flag `NO_NEW_PRIVS` nel tuo `App Profile` personalizzato.
Questo impedisce al processo di sfuggire e scalare nuovamente i privilegi
tramite il comando `su`.

Tuttavia, questo flag **solo** impedisce a KernelSU di escalare i privilegi per
il processo; il processo può comunque sfuggire usando altri meccanismi di Linux.

Pertanto, presta molta attenzione alle tue impostazioni dei permessi.

<!-- /tip -->

## Non-root profile

### Smontare i moduli

Anche MetaModule fornisce un meccanismo systemless per modificare le partizioni
di sistema. Tuttavia, alcune app possono essere sensibili a questo
comportamento. In tal caso, possiamo scaricare i moduli montati in queste app
impostando l'opzione "Smonta i moduli".

Inoltre, l'interfaccia delle impostazioni del manager KernelSU offre l'opzione
"Smonta i moduli per impostazione predefinita". Per impostazione predefinita
questa opzione è **abilitata**, il che significa che KernelSU o alcuni moduli
scaricheranno i moduli per questa app a meno che non vengano applicate
impostazioni aggiuntive. Se non preferisci questa impostazione o se influisce su
determinate app, hai le seguenti opzioni:

1. Mantieni abilitata l'opzione "Smonta i moduli per impostazione predefinita" e
   disabilita singolarmente l'opzione "Smonta i moduli" nell'App Profile per le
   app che richiedono il caricamento dei moduli (funge da "lista bianca").
2. Disabilita l'opzione "Smonta i moduli per impostazione predefinita" e abilita
   singolarmente l'opzione "Smonta i moduli" nell'App Profile per le app che
   richiedono il caricamento dei moduli (funge da "lista nera").
