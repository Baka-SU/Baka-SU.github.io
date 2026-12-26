---
description: "Learn why non-GKI devices need a device-specific kernel and where to find community builds or instructions for integrating BakaSU yourself."
sidebar:
  { "label": "Non-GKI Devices", "order": 10, "group": "Get started", "parent": "/guide/install" }
---

# Non-GKI 设备

本页用于介绍 Non-GKI 设备的 BakaSU 安装流程。

<!-- warning -->

Non-GKI 内核碎片化严重，需要针对设备内核进行集成与编译，不能直接套用通用镜像。

<!-- /warning -->

<!-- danger -->

你一般需要找到一个能开机的内核才能继续，在某些开源不完整甚至完全不开源的机型上，这可能难以做到。

<!-- /danger -->

请同时参阅[构建内核](/guide/build)与[参考钩子](/guide/manual-integrate)。

你也可以找寻其他开发者编译构建的内核，例如 [BakaSU非官方支持设备/项目](/guide/unofficial-devices)。
