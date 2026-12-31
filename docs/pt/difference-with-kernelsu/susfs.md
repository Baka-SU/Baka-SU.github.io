---
sidebar: { group: "Diferenças em relação ao KernelSU", order: 11 }
description: Saiba como o BakaSU integra o SUSFS e qual suporte seu kernel precisa antes de usar as configurações de SUSFS do gerenciador.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) é um conjunto opcional de
patches do kernel Linux para o KernelSU. Ele altera como os aplicativos Android
veem partes do sistema de arquivos, incluindo caminhos de arquivos, informações
de montagem e metadados de arquivos.

## O que o BakaSU adiciona {#integration}

O BakaSU integra o SUSFS ao driver, ao gerenciador e ao daemon do espaço do
usuário. Em um kernel compatível, você pode gerenciar o SUSFS em uma página
dedicada no **BakaSU Manager**. O daemon (`ksud`) aplica suas configurações ao
kernel.

O kernel determina quais recursos estão disponíveis. Dois dispositivos
executando a mesma versão do BakaSU Manager podem oferecer suporte a opções
diferentes se seus kernels foram compilados de maneira diferente.

## Requisitos do kernel {#requirements}

**Instalar ou atualizar apenas o BakaSU Manager não adiciona o SUSFS ao seu
kernel.** Se você usa um kernel pré-compilado, verifique nas notas de versão se
há suporte explícito ao SUSFS. Uma compilação que oferece suporte ao BakaSU não
inclui necessariamente o SUSFS.

Para mantenedores de kernel, o BakaSU fornece o **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) como alternativa ao Tracepoint Syscall Redirect e aos hooks
manuais. Esses três modos são mutuamente exclusivos. O modo SUSFS também requer
os patches correspondentes no lado do kernel. Consulte a [seção de SUSFS do guia
de compilação](/guide/build/#susfs) para ver a compatibilidade do kernel e as
instruções de compilação.

<!-- warning title -->

Kernels não GKI

O SUSFS upstream não oferece mais suporte a kernels não GKI. O suporte do BakaSU
a kernels mais antigos não significa que o SUSFS esteja disponível nesses
kernels.

<!-- /warning -->
