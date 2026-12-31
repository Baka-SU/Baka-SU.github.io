---
sidebar: { "label": "Compilação do kernel do BakaSU", "order": 10, "group": "Primeiros passos", "collapsed": true }
description: Como integrar o BakaSU ao seu kernel.
---

# Como integrar o BakaSU {#introduction}

<!-- info -->

Este documento é adaptado da [Documentação Oficial do
KernelSU](https://kernelsu.org).

<!-- /info -->

O BakaSU pode ser integrado a kernels GKI e não GKI. Atualmente, ele oferece
suporte a kernels até a <mark>**versão 3.4**</mark> e pode, teoricamente,
oferecer suporte a versões anteriores.

Devido à **fragmentação** dos kernels não GKI, não temos uma maneira universal
de compilá-los; portanto, não podemos fornecer um boot.img para não GKI. No
entanto, você pode compilar o kernel com o BakaSU integrado por conta própria.

Primeiro, você deve conseguir compilar um kernel inicializável a partir do
código-fonte. Se o kernel não for de código aberto, será difícil executar o
BakaSU no seu dispositivo.

Se você conseguir compilar um kernel inicializável, poderá adicionar o BakaSU ao
seu kernel seguindo este guia.

## Compile seu primeiro kernel {#build-first-kernel}

<!-- warning -->

Esta seção se aplica apenas a dispositivos GKI.

<!-- /warning -->

### Sincronize o código-fonte do kernel {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

O arquivo `<kernel_manifest.xml>` é um manifesto que identifica exclusivamente
uma compilação, permitindo torná-la reproduzível. Para isso, você deve baixar o
arquivo de manifesto em [compilações de lançamento do
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Comece a compilar {#start-building}

Consulte primeiro [Compilação de
kernels](https://source.android.com/docs/setup/build/building-kernels).

Por exemplo, para compilar uma imagem de kernel `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Não se esqueça de adicionar o sinalizador `LTO=thin`; caso contrário, a
compilação poderá falhar se o seu computador tiver menos de 24 GB de
memória.</mark>

<!-- tip -->

A partir do Android 13, o kernel é compilado pelo `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Compilar um kernel com o BakaSU integrado {#build-kernel-with-bakasu}

Primeiro, adicione o BakaSU à árvore de código-fonte do seu kernel:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Escolha **um** dos seguintes modos de hook para integrar o BakaSU ao seu kernel:

<!-- danger -->

Os três modos de hook são mutuamente exclusivos. Não ative mais de um.

<!-- /danger -->

### Modos de hook {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Este é o modo de hook padrão do BakaSU. O KernelSU upstream introduziu a mudança
em [22 de março de
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
e a usa por padrão desde a
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Ele utiliza
tracepoints do GKI para redirecionar chamadas de sistema, então você não precisa
inserir hooks manualmente no código-fonte do kernel.

A compatibilidade deste modo é garantida apenas com **kernels GKI 2.0 executando
Linux 5.10 ou posterior** em `arm64-v8a` ou `x86_64`. A versão do kernel sozinha
não é suficiente. Para kernels não GKI, GKI 1.0 ou ARM de 32 bits, use os hooks
manuais descritos abaixo.

Ative estas opções no `defconfig` do seu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hooks manuais {#manual-hook}

Ative estas opções no `defconfig` do seu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Em seguida, adicione os [hooks do BakaSU](manual-integrate.md) ao seu kernel e
compile-o novamente.

#### SUSFS {#susfs}

<!-- warning -->

O SUSFS **não é mais suportado** em kernels não GKI. Se você quiser usar o SUSFS
em um kernel não GKI, faça backport manualmente dos patches do branch
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

A parte do código do kernel relacionada ao SUSFS no BakaSU é **atualizada a
partir do repositório do SUSFS**. Se você encontrar erros de compilação ou
problemas de inicialização, VERIFIQUE PRIMEIRO o log de atualizações do
repositório do SUSFS.

Se você tiver certeza de que o código do kernel do SUSFS do BakaSU não foi
atualizado, relate o problema ao BakaSU.

<!-- /danger -->

Ative estas opções no `defconfig` do seu dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Em seguida, no [repositório do SUSFS](https://gitlab.com/simonpunk/susfs4ksu),
escolha o branch que corresponde à sua versão de kernel e aplique os **patches
no lado do kernel** conforme as instruções; depois de fazer as alterações,
compile o kernel novamente.
