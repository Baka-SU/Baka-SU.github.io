---
sidebar: { group: KernelSU, order: 5 }
description: Semelhanças e diferenças entre os módulos do KernelSU e do Magisk, abordando o formato de módulo compartilhado, os scripts de inicialização e o comportamento específico do KernelSU.
---

# Diferenças em relação ao Magisk {#title}

Os módulos do KernelSU e do Magisk compartilham um formato comum, mas os dois
sistemas lidam de maneira diferente com a instalação, a montagem e a
inicialização. Se você deseja que seu módulo funcione com ambos, considere as
diferenças abaixo.

## Semelhanças {#similarities}

- **Formato de módulo**: ambos empacotam os módulos como arquivos ZIP com
  layouts quase idênticos.
- **Diretório de instalação**: ambos instalam os módulos em `/data/adb/modules`.
- **Modificações systemless**: ambos permitem que os módulos alterem os arquivos
  visíveis em `/system` sem modificar a própria partição.
- `post-fs-data.sh` é executado no mesmo estágio e se comporta da mesma forma em
  ambos os sistemas.
- `service.sh` também é executado no mesmo estágio e se comporta da mesma forma
  em ambos os sistemas.
- Ambos usam o mesmo formato de `system.prop`.
- Ambos usam o mesmo formato de `sepolicy.rule`.
- **BusyBox**: ambos executam scripts no modo autônomo do BusyBox.

## Diferenças {#differences}

Para saber qual sistema está executando seu módulo, verifique a variável de
ambiente `KSU`. O KernelSU a define como `true` nos scripts de módulo, incluindo
`customize.sh`, `post-fs-data.sh` e `service.sh`.

1. O KernelSU não oferece suporte à instalação de módulos no modo de
   recuperação.
2. O KernelSU não inclui o Zygisk, mas você pode executar módulos Zygisk com o
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Montagem de módulos**: o Magisk cuida da montagem internamente. O KernelSU
   delega essa tarefa a um [metamódulo](/kernelsu/metamodule). Para montar
   arquivos de módulo, instale um metamódulo como o `meta-overlayfs`.
4. O KernelSU fornece o BusyBox em `/data/adb/ksu/bin/busybox`, enquanto o
   Magisk usa `/data/adb/magisk/busybox`. **O caminho do BusyBox do KernelSU é
   um detalhe de implementação e pode mudar.**
5. O KernelSU executa `boot-completed.sh` depois que o Android termina a
   inicialização.
6. O KernelSU executa `post-mount.sh` depois de concluir a montagem dos módulos.
7. O KernelSU executa `emulated-soft-reboot.sh` antes de interromper os serviços
   do espaço do usuário durante uma [reinicialização
   suave](/kernelsu/module#soft-reboot).
8. O KernelSU oferece suporte à [injeção de
   initrc](/kernelsu/module#initrc-injection). Os módulos podem registrar
   serviços Android, definir gatilhos de propriedades e executar outras ações de
   init do Android sem modificar a partição do sistema.
9. O KernelSU adiciona um [estágio preinit](/kernelsu/module#preinit) que é
   executado **antes de o Android carregar a política do SELinux e de o `init`
   analisar o `init.rc`**. Nesse estágio, os módulos podem carregar módulos do
   kernel, executar programas vinculados estaticamente ou gravar em `procfs` e
   `sysfs`.
