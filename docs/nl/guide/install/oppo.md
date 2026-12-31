---
description: "Vergelijk LKM-installatie met aangepaste kernelbuilds voor OPPO-apparaten en lees waarom OPPO's F2FS-wijzigingen algemene GKI-images uitsluiten."
sidebar:
  { "label": "OPPO-apparaten", "order": 20, "group": "Aan de slag", "parent": "/guide/install" }
---

# OPPO-apparaten

Deze pagina behandelt het BakaSU-installatieproces voor OPPO-apparaten.

<!-- warning -->

Maak een back-up van belangrijke gegevens en bereid de fabrieksimages voor die
overeenkomen met je huidige systeemversie voordat je flasht.

<!-- /warning -->

## LKM-installatie

De LKM-installatie is identiek aan die op een standaard GKI-apparaat. Zie
[LKM-installatie voor algemene GKI-apparaten](/guide/install/gki/#lkm).

## GKI-installatie

Door OPPO's aanpassingen aan `f2fs` kunnen algemene GKI-images niet worden
gebruikt. Je moet zelf een kernel compileren uit OPPO's opensourcecode. Zie de
[kernelbuildhandleiding voor GKI-apparaten](/guide/install/gki/#built-in).

De volgende projecten gebruiken eveneens `GitHub Actions` om snel kernelimages
met `BakaSU` te bouwen.

<!-- devices: oppo_kernel_action_build.json -->
