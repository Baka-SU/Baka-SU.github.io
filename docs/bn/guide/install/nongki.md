---
description: "Learn why non-GKI devices need a device-specific kernel and where to find community builds or instructions for integrating BakaSU yourself."
sidebar:
  { "label": "Non-GKI Devices", "order": 10, "group": "Get started", "parent": "/guide/install" }
---

# Non-GKI Devices

This page covers the BakaSU installation process for Non-GKI devices.

<!-- warning -->

Non-GKI kernels are highly fragmented and require device-specific integration
and compilation. Generic images cannot be used directly.

<!-- /warning -->

<!-- danger -->

You generally need to find a bootable kernel before you can continue. This may
be difficult on devices with incomplete or entirely unavailable source code.

<!-- /danger -->

See [Building Kernel](/guide/build) and [Manual Hooks](/guide/manual-integrate)
for the integration workflow.

You can also look for kernels built by other developers, such as those listed
under [Unofficial BakaSU-supported devices and
projects](/guide/unofficial-devices).
