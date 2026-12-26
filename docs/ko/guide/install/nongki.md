---
description: "Learn why non-GKI devices need a device-specific kernel and where to find community builds or instructions for integrating BakaSU yourself."
sidebar:
  { "label": "Non-GKI Devices", "order": 10, "group": "Get started", "parent": "/guide/install" }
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
