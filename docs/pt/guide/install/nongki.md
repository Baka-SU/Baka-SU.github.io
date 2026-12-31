---
description: "Entenda por que os dispositivos não GKI precisam de um kernel específico para cada dispositivo e onde encontrar compilações da comunidade ou instruções para integrar o BakaSU por conta própria."
sidebar:
  { "label": "Dispositivos não GKI", "order": 10, "group": "Primeiros passos", "parent": "/guide/install" }
---

# Dispositivos não GKI

Esta página aborda o processo de instalação do BakaSU em dispositivos não GKI.

<!-- warning -->

Os kernels não GKI são altamente fragmentados e exigem integração e compilação
específicas para cada dispositivo. Imagens genéricas não podem ser usadas
diretamente.

<!-- /warning -->

<!-- danger -->

Geralmente, você precisa encontrar um kernel inicializável antes de continuar.
Isso pode ser difícil em dispositivos com código-fonte incompleto ou totalmente
indisponível.

<!-- /danger -->

Consulte [Compilação do kernel](/guide/build) e [Hooks
manuais](/guide/manual-integrate) para ver o fluxo de integração.

Você também pode procurar kernels compilados por outros desenvolvedores, como os
listados em [Dispositivos e projetos não oficiais com suporte do
BakaSU](/guide/unofficial-devices).
