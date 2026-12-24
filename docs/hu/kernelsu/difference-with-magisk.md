---
sidebar: { group: KernelSU, order: 5 }
description: Similarities and differences between KernelSU and Magisk modules, covering the shared module format, boot scripts, and KernelSU-specific behavior.
---

# Difference with Magisk {#title}

KernelSU and Magisk modules share a common format, but the two systems handle
installation, mounting, and startup differently. If you want your module to work
with both, account for the differences below.

## Similarities {#similarities}

- **Module format**: Both package modules as ZIP files with nearly identical
  layouts.
- **Installation directory**: Both install modules in `/data/adb/modules`.
- **Systemless modifications**: Both let modules change the files visible under
  `/system` without modifying the partition itself.
- `post-fs-data.sh` runs at the same stage and behaves the same way in both
  systems.
- `service.sh` also runs at the same stage and behaves the same way in both
  systems.
- Both use the same `system.prop` format.
- Both use the same `sepolicy.rule` format.
- **BusyBox**: Both run scripts in BusyBox's standalone mode.

## Differences {#differences}

To tell which system is running your module, check the `KSU` environment
variable. KernelSU sets it to `true` in module scripts, including
`customize.sh`, `post-fs-data.sh`, and `service.sh`.

1. KernelSU does not support installing modules in recovery mode.
2. KernelSU does not include Zygisk, but you can run Zygisk modules with
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Module mounting**: Magisk handles mounting internally. KernelSU delegates
   it to a [metamodule](/kernelsu/metamodule). To mount module files, install a
   metamodule such as `meta-overlayfs`.
4. KernelSU provides BusyBox at `/data/adb/ksu/bin/busybox`, while Magisk uses
   `/data/adb/magisk/busybox`. **KernelSU's BusyBox path is an implementation
   detail and may change.**
5. KernelSU runs `boot-completed.sh` after Android finishes booting.
6. KernelSU runs `post-mount.sh` after it finishes mounting modules.
7. KernelSU runs `emulated-soft-reboot.sh` before stopping userspace services
   during a [soft reboot](/kernelsu/module#soft-reboot).
8. KernelSU supports [initrc injection](/kernelsu/module#initrc-injection).
   Modules can register Android services, define property triggers, and run
   other Android init actions without modifying the system partition.
9. KernelSU adds a [preinit stage](/kernelsu/module#preinit) that runs **before
   Android loads the SELinux policy and before `init` parses `init.rc`**. At
   this stage, modules can load kernel modules, run statically linked programs,
   or write to `procfs` and `sysfs`.
