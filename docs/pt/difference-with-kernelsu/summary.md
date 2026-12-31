---
sidebar: { group: "Diferenças em relação ao KernelSU", order: 8 }
description: Compare o BakaSU e o KernelSU, incluindo suporte a gerenciadores, compatibilidade com kernels, arquiteturas, SUSFS e Wear OS.
---

# Resumo

## Semelhanças {#common}

- O BakaSU é baseado no [KernelSU](https://github.com/tiann/KernelSU) e
  acompanha as atualizações upstream.
- O BakaSU tem como objetivo igualar o comportamento do KernelSU em todas as
  versões de kernel, incluindo a forma como copia o banco de dados de políticas
  do SELinux.
- O BakaSU mantém a interface entre o kernel e o espaço do usuário (UAPI)
  estável e idêntica à do KernelSU.

## Diferenças {#difference}

O BakaSU adiciona os seguintes recursos ao KernelSU:

- **[Vários gerenciadores](/difference-with-kernelsu/manager-management/)**: por
  padrão, você pode usar o BakaSU Manager junto com o KernelSU Manager oficial
  ou o KOWSU Manager sem desinstalar nenhum dos dois aplicativos.
- **Assinaturas de gerenciador configuráveis**: com o suporte a vários
  gerenciadores ativado, você pode salvar uma assinatura adicional de
  gerenciador confiável no BakaSU Manager. A configuração é mantida após
  reinicializações.
- **Suporte a kernels mais antigos**: o BakaSU é compatível com kernels Linux da
  versão 3.4 até a versão mais recente da linha principal. Em dispositivos mais
  antigos, você precisa [integrar o BakaSU e compilar o kernel por conta
  própria](/guide/build/).
- **Várias arquiteturas**: o BakaSU é compatível com ARM32, ARM64, x86-64 e
  RISC-V de 64 bits. Cada modo de hook tem seus próprios [requisitos de kernel e
  arquitetura](/guide/build/#tracepoint-syscall-redirect).
- **[Suporte integrado ao SUSFS](/difference-with-kernelsu/susfs/)**: o BakaSU
  Manager oferece uma página de configurações dedicada para kernels com suporte
  ao SUSFS. O `ksud` aplica as configurações.
- **Interface do gerenciador e suporte ao Wear OS**: o BakaSU Manager usa o
  Material 3 Expressive e tem uma interface separada para o Wear OS. Em relógios
  compatíveis, você também pode usar o modo LKM com Tracepoint Syscall Redirect.
- **WebUI de módulos**: o BakaSU adiciona [APIs do Wear
  OS](/difference-with-kernelsu/webui/) para layouts de relógio, escala de
  páginas e entrada rotativa.
