---
description: "Découvrir pourquoi les appareils non-GKI nécessitent un noyau spécifique, et où trouver des versions développées par la communauté ou des instructions pour intégrer vous-même BakaSU."
sidebar:
  { "label": "Appareils non-GKI", "order": 10, "group": "Introduction", "parent": "/guide/install" }
---

# Non-GKI Devices

This page covers the BakaSU installation process for Non-GKI devices.

<!-- warning -->

Non-GKI kernels

<!-- /warning -->

<!-- danger -->

are highly fragmented and require device-specific integration and compilation.
Generic images cannot be used directly.

<!-- /danger -->

You generally need to find a bootable kernel before you can continue. This may
be difficult on devices with incomplete or entirely unavailable source code.

See [Building Kernel](/guide/unofficial-devices) and [Manual Hooks]{2} for the
integration workflow.
