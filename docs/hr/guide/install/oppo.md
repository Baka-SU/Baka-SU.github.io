---
description: "Usporedite LKM instalaciju s prilagođenom izgradnjom jezgre za OPPO uređaje i saznajte zašto OPPO-ove izmjene F2FS-a isključuju generičke GKI slike."
sidebar:
  { "label": "OPPO uređaji", "order": 20, "group": "Početak rada", "parent": "/guide/install" }
---

# OPPO uređaji

Ova stranica objašnjava postupak instalacije BakaSU-a na OPPO uređajima.

<!-- warning -->

Prije fleširanja napravite sigurnosnu kopiju važnih podataka i pripremite
tvorničke slike koje odgovaraju vašoj trenutnoj verziji sustava.

<!-- /warning -->

## LKM instalacija

LKM instalacija identična je onoj na standardnom GKI uređaju. Pogledajte [LKM
instalaciju za generičke GKI uređaje](/guide/install/gki/#lkm).

## GKI instalacija

Zbog OPPO-ovih izmjena datotečnog sustava `f2fs`, generičke GKI slike ne mogu se
koristiti. Morate sami prevesti jezgru iz OPPO-ovog izvornog koda otvorenog
tipa. Pogledajte [vodič za izgradnju jezgre za GKI
uređaje](/guide/install/gki/#built-in).

Sljedeći projekti također koriste `GitHub Actions` za brzu izgradnju slika
jezgre s `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
