---
description: "Solucione erros de compilação do MODULE_DEVICE_TABLE e módulos do BakaSU que param de funcionar devido a versões incompatíveis do kernel e do gerenciador."
sidebar: { "label": "FAQ", "order": 30, "group": "Primeiros passos" }
---

# FAQ

## Erro de compilação ao invocar a macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

O erro ocorre porque o `input handler` **no código-fonte do kernel** está
corrompido, o que impede que a verificação de tipo de parâmetro e a análise de
sintaxe sejam executadas normalmente durante a invocação da macro.

Adicione as chamadas correspondentes ao código-fonte do kernel de acordo com [o
documento](manual-integrate.md#input-hooks)

## Módulo não está funcionando {#MODULE-NOT-WORKING}

<!-- info title -->

Observações

Esta parte é respondida apenas para módulos que exigem alterações na sepolicy.
Módulos como o LSPosed/ZygiskNext terão esse problema.

<!-- /info -->

Desde o commit [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) do
BakaSU, devido à refatoração da parte de sepolicy seguindo o KernelSU upstream,
os módulos podem não funcionar **se o kernel ou o gerenciador estiver abaixo da
versão 34634 ou for de uma versão anterior a esse commit**.

Por favor, <mark>atualize **tanto** o kernel quanto o gerenciador para a versão
34634 ou posterior</mark> para resolver o problema.
