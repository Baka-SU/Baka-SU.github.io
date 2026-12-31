---
description: "Instale o BakaSU em um dispositivo GKI aplicando patch na imagem de boot correta com o BakaSU Manager ou o patcher on-line e, em seguida, fazendo o flash na partição correspondente."
sidebar:
  { "label": "Dispositivos GKI genéricos", "order": 0, "group": "Primeiros passos", "parent": "/guide/install" }
---

# Dispositivos GKI genéricos

Esta página aborda o processo de instalação do BakaSU em dispositivos GKI
genéricos.

Antes de começar, identifique a versão do kernel do dispositivo e o KMI, depois
leia o [guia de instalação geral](/guide/install).

## Instalação via LKM {#lkm}

Depois de instalar o BakaSU Manager, toque em `Not Installed` para abrir a tela
de instalação e selecione **Aplicar patch/instalar via LKM**.

Selecione a imagem `boot`, `init_boot` ou `vendor_boot` correspondente ao
firmware instalado. O Manager seleciona o arquivo LKM do KMI do sistema, aplica
o patch na imagem e grava `KernelSU_patched_*.img` no diretório de downloads.

<!-- info title -->

Dicas

Dispositivos que exigem patch no `vendor_boot` são bastante raros, então
normalmente só é necessário aplicar patch no arquivo `init_boot`.

<!-- /info -->

Faça o flash da imagem com patch na partição correspondente, reinicie e abra o
Manager novamente para confirmar o status da instalação.

<!-- info title -->

Dica

Também oferecemos uma ferramenta on-line para aplicar patch em `init_boot`,
`boot` ou `vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

A imagem e a partição de destino devem corresponder. Faça backup de dados
importantes e prepare imagens originais e ferramentas de recuperação antes de
fazer o flash.

<!-- /warning -->

## Instalação via GKI {#built-in}

Consulte a [documentação do
Google](https://source.android.com/docs/setup/build/building-kernels) e o [guia
de compilação do BakaSU](/guide/build/#introduction) para obter detalhes.
