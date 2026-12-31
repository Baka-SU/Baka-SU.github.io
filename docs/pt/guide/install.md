---
description: "Escolha o APK correto do BakaSU Manager para o seu dispositivo, compare os métodos de instalação via LKM e AnyKernel3 e aprenda a aplicar patch manualmente no boot.img."
sidebar: { "label": "Instalação", "order": 0, "group": "Primeiros passos", "collapsed": false }
---

# Instalando o BakaSU {#install}

<!-- tip -->

Presumimos que você já tenha habilidades básicas de flash de firmware e
conhecimentos sobre recuperação de dispositivos brickados, portanto esta seção
da documentação não será excessivamente detalhada.

<!-- /tip -->

## Obter o gerenciador {#Get-manager}

Versão mais recente do Manager lançada: [![Última
versão](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Além disso, você pode obter o gerenciador em desenvolvimento atual por meio do
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
ou do
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(O Nightly.link permite baixar arquivos sem fazer login em uma conta do GitHub.)

<!-- /tip -->

<!-- warning -->

Exceto pelo branch **main**, todos os outros branches são branches de teste. A
menos que solicitado, não envie feedback ao usar esses branches.

<!-- /warning -->

### Arquivos do gerenciador {#manager-files}

Atualmente, os artefatos de lançamento do BakaSU apresentam algumas observações
em seus nomes de arquivo, conforme a seguir:

- `arm64` (sem `wear`) é recomendado para **a maioria dos dispositivos**.
- `-wear` é o gerenciador para dispositivos vestíveis (Wear OS). Não use a
  versão `-wear` em dispositivos não vestíveis.
- `universal` é um APK universal compatível com todas as arquiteturas
  suportadas. No entanto, seu tamanho de arquivo é significativamente maior do
  que o das compilações específicas por arquitetura, por isso recomenda-se
  baixar o APK correspondente à arquitetura do seu dispositivo.

## Instalar {#Installation}

O BakaSU oferece os dois métodos de instalação a seguir:

### Instalação via LKM {#LKM}

<!-- tip -->

Esta parte foi movida para [esta página](./install/gki.md#lkm).

<!-- /tip -->

### Instalação em kernel GKI2/GKI1/não GKI (AnyKernel3) {#builtin}

Embora o BakaSU Manager tenha um método de instalação `AnyKernel3` integrado,
essa opção não será exibida se o Manager **NÃO** tiver acesso ROOT. Talvez seja
necessário executar as etapas a seguir para ativá-la

1. Faça o flash do AnyKernel3 após a instalação via LKM para conceder root.

2. Usar o `magiskboot` para aplicar patch manualmente no boot.img.

#### Aplicar patch manualmente no boot.img {#manual-patch-boot}

<!-- info title -->

Nota

Esta parte foi extraída da [Documentação Oficial do
KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

A compilação oficial do `magiskboot` só pode ser executada em dispositivos
Android; se você quiser executá-la em um PC, pode tentar a segunda opção.

##### Preparação

1. Obtenha o `boot.img` original do seu dispositivo. Você pode obtê-lo com o
   fabricante do dispositivo. Talvez você precise do
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Descompacte o pacote AnyKernel3 e obtenha o arquivo `Image`, que é o arquivo
   de kernel do KernelSU.

##### Usando o magiskboot em dispositivos Android {#using-magiskboot-on-Android-devices}

1. Baixe o Magisk mais recente em [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Renomeie `Magisk-*(version).apk` para `Magisk-*.zip` e descompacte-o.
3. Envie `Magisk-*/lib/arm64-v8a/libmagiskboot.so` para o seu dispositivo via
   ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Envie o boot.img original e o Image do AnyKernel3 para o seu dispositivo.
5. Entre no shell do ADB, acesse o diretório com `cd /data/local/tmp/` e execute
   `chmod +x magiskboot`
6. Entre no shell do ADB, acesse o diretório com `cd /data/local/tmp/` e execute
   `./magiskboot unpack boot.img` para descompactar o `boot.img`; você obterá um
   arquivo `kernel`, que é o seu kernel original.
7. Substitua `kernel` por `Image` executando o comando: `mv -f Image kernel`.
8. Execute `./magiskboot repack boot.img` para empacotar a imagem de boot
   novamente, e você obterá um arquivo `new-boot.img`; faça o flash desse
   arquivo no dispositivo via fastboot.

##### Usando o magiskboot em um PC com Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Baixe o binário `magiskboot` correspondente ao seu sistema operacional em
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Prepare o `boot.img` original e o `Image` no seu PC.
3. Execute `chmod +x magiskboot`.
4. Entre no diretório correspondente e execute `./magiskboot unpack boot.img`
   para descompactar o `boot.img`; você obterá um arquivo `kernel`, que é o seu
   kernel original.
5. Substitua `kernel` por `Image` executando o comando: `mv -f Image kernel`.
6. Execute `./magiskboot repack boot.img` para empacotar a imagem de boot
   novamente, e você obterá um arquivo `new-boot.img`; faça o flash desse
   arquivo no dispositivo via fastboot.

<!-- info -->

O `magiskboot` oficial pode ser executado normalmente em ambientes `Linux`; se
você for usuário de Linux, pode usar a compilação oficial.

<!-- /info -->
