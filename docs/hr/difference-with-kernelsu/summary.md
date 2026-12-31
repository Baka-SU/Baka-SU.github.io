---
sidebar: { group: "Razlike u odnosu na KernelSU", order: 8 }
description: Usporedite BakaSU i KernelSU, uključujući podršku upravitelja, kompatibilnost jezgre, arhitekture, SUSFS i Wear OS.
---

# Sažetak

## Sličnosti {#common}

- BakaSU se temelji na projektu [KernelSU](https://github.com/tiann/KernelSU) i
  prati nadograđene (upstream) verzije.
- BakaSU nastoji uskladiti ponašanje s KernelSU-om kroz sve verzije jezgre,
  uključujući način na koji kopira bazu SELinux politika.
- BakaSU održava sučelje između jezgre i korisničkog prostora (UAPI) stabilnim i
  identičnim KernelSU-ovom.

## Razlike {#difference}

BakaSU dodaje sljedeće značajke projektu KernelSU:

- **[Više upravitelja](/difference-with-kernelsu/manager-management/)**: prema
  zadanim postavkama možete koristiti BakaSU Manager uz službeni KernelSU
  Manager ili KOWSU Manager bez deinstaliranja bilo koje aplikacije.
- **Konfigurirajući potpisi upravitelja**: uz omogućenu podršku za više
  upravitelja, u BakaSU Manageru možete spremiti dodatni pouzdani potpis
  upravitelja. Ta postavka ostaje spremljena i nakon ponovnog pokretanja
  uređaja.
- **Podrška za starije jezgre**: BakaSU podržava Linux jezgre od verzije 3.4 do
  najnovijeg izdanja glavne linije. Na starijim uređajima trebate [integrirati
  BakaSU i sami izgraditi jezgru](/guide/build/).
- **Više arhitektura**: BakaSU podržava ARM32, ARM64, x86-64 i 64-bitni RISC-V.
  Svaki način kuke (hook) ima vlastite [zahtjeve za jezgru i
  arhitekturu](/guide/build/#tracepoint-syscall-redirect).
- **[Ugrađena podrška za SUSFS](/difference-with-kernelsu/susfs/)**: BakaSU
  Manager nudi namjensku stranicu postavki za jezgre s podrškom za SUSFS.
  Postavke primjenjuje `ksud`.
- **Sučelje upravitelja i podrška za Wear OS**: BakaSU Manager koristi Material
  3 Expressive i ima zasebno sučelje za Wear OS. Na kompatibilnim satovima
  možete koristiti i LKM način s preusmjeravanjem sistemskih poziva putem
  Tracepointa.
- **WebUI modula**: BakaSU dodaje [Wear OS
  API-je](/difference-with-kernelsu/webui/) za rasporede na satu, skaliranje
  stranice i rotacijski unos.
