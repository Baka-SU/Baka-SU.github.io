---
description: "Compare a instalação via LKM com compilações personalizadas de kernel para dispositivos OPPO e entenda por que as alterações de F2FS da OPPO inviabilizam imagens GKI genéricas."
sidebar:
  { "label": "Dispositivos OPPO", "order": 20, "group": "Primeiros passos", "parent": "/guide/install" }
---

# Dispositivos OPPO

Esta página aborda o processo de instalação do BakaSU em dispositivos OPPO.

<!-- warning -->

Faça backup de dados importantes e prepare as imagens originais correspondentes
à versão atual do seu sistema antes de fazer o flash.

<!-- /warning -->

## Instalação via LKM

A instalação via LKM é idêntica à de um dispositivo GKI padrão. Consulte
[Instalação via LKM para dispositivos GKI genéricos](/guide/install/gki/#lkm).

## Instalação via GKI

Devido às modificações da OPPO no `f2fs`, imagens GKI genéricas não podem ser
usadas. Você precisa compilar um kernel por conta própria a partir do código
aberto da OPPO. Consulte o [guia de compilação de kernel para dispositivos
GKI](/guide/install/gki/#built-in).

Os projetos a seguir também usam `GitHub Actions` para compilar rapidamente
imagens de kernel com o `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
