---
sidebar: { group: KernelSU, order: 5 }
description: Sličnosti i razlike između KernelSU i Magisk modula, uključujući zajednički format modula, početne skripte i ponašanje specifično za KernelSU.
---

# Razlike u odnosu na Magisk {#title}

KernelSU i Magisk moduli dijele zajednički format, ali ta dva sustava različito
rukuju instalacijom, montiranjem i pokretanjem. Ako želite da vaš modul radi s
oba, uzmite u obzir razlike u nastavku.

## Sličnosti {#similarities}

- **Format modula**: oba sustava pakiraju module kao ZIP datoteke s gotovo
  identičnim rasporedom.
- **Mapa instalacije**: oba sustava instaliraju module u `/data/adb/modules`.
- **Izmjene bez diranja sustava**: oba sustava omogućuju modulima promjenu
  datoteka vidljivih pod `/system` bez izmjene same particije.
- `post-fs-data.sh` izvršava se u istoj fazi i ponaša se jednako u oba sustava.
- `service.sh` također se izvršava u istoj fazi i ponaša se jednako u oba
  sustava.
- Oba sustava koriste isti format `system.prop`.
- Oba sustava koriste isti format `sepolicy.rule`.
- **BusyBox**: oba sustava izvršavaju skripte u BusyBoxovom samostalnom načinu
  rada.

## Razlike {#differences}

Da biste otkrili koji sustav izvršava vaš modul, provjerite varijablu okruženja
`KSU`. KernelSU je postavlja na `true` u skriptama modula, uključujući
`customize.sh`, `post-fs-data.sh` i `service.sh`.

1. KernelSU ne podržava instalaciju modula u Recovery načinu rada.
2. KernelSU ne uključuje Zygisk, ali Zygisk module možete pokretati pomoću
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Montiranje modula**: Magisk montiranje obavlja interno. KernelSU ga
   prepušta [metamodulu](/kernelsu/metamodule). Za montiranje datoteka modula
   instalirajte metamodul poput `meta-overlayfs`.
4. KernelSU pruža BusyBox na putanji `/data/adb/ksu/bin/busybox`, dok Magisk
   koristi `/data/adb/magisk/busybox`. **Putanja do BusyBoxa u KernelSU-u dio je
   implementacije i može se promijeniti.**
5. KernelSU izvršava `boot-completed.sh` nakon što Android završi s podizanjem.
6. KernelSU izvršava `post-mount.sh` nakon što završi s montiranjem modula.
7. KernelSU izvršava `emulated-soft-reboot.sh` prije zaustavljanja usluga
   korisničkog prostora tijekom [mekanog ponovnog
   pokretanja](/kernelsu/module#soft-reboot).
8. KernelSU podržava [ubacivanje initrc
   datoteka](/kernelsu/module#initrc-injection). Moduli mogu registrirati
   Android usluge, definirati okidače svojstava i izvršavati druge Android init
   radnje bez izmjene particije sustava.
9. KernelSU dodaje [preinit fazu](/kernelsu/module#preinit) koja se izvršava
   **prije nego Android učita SELinux politiku i prije nego `init` raščlani
   `init.rc`**. U toj fazi moduli mogu učitavati module jezgre, pokretati
   statički povezane programe ili pisati u `procfs` i `sysfs`.
