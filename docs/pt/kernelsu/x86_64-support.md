---
sidebar: { parent: /guide/build, order: 10 }
description: Como executar o KernelSU em kernels x86_64 em que o endurecimento da tabela de chamadas de sistema quebra o hook de syscall do KernelSU e como escolher entre as correções suportadas.
---

# Suporte a x86_64

O KernelSU oferece suporte completo à arquitetura `x86_64`. No entanto, devido a
alterações recentes de segurança nos kernels upstream, integrar o KernelSU em
kernels `x86_64` modernos exige tratamento adicional para que nosso despachante
de syscalls unificado funcione corretamente.

## Por que isso quebrou?

Em versões mais recentes do kernel, um
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
foi introduzido para endurecer a tabela de syscalls. Essa alteração converteu
desvios indiretos no caminho das chamadas de sistema em uma série de desvios
condicionais diretos.

O mecanismo `syscall_hook` do KernelSU depende da modificação de entradas na
tabela de syscalls para que as chamadas de sistema interceptadas possam ser
encaminhadas ao nosso despachante unificado. Como o novo endurecimento altera o
caminho das syscalls, o kernel ignora essas modificações na tabela de syscalls.
Se o KernelSU tentar carregar e aplicar o hook na tabela de syscalls sem tratar
essa limitação corretamente, ele falhará ao encaminhar as chamadas e abortará a
inicialização de forma limpa para evitar um kernel panic.

## Como corrigir?

Há duas maneiras suportadas de lidar com esse problema de hook de syscall no
`x86_64`:

1. Ativar a opção de compilação do kernel `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Continuar usando o método original de patch do código-fonte do kernel.

Você só precisa usar uma delas. Não aplique ambas ao mesmo tempo.

### Opção 1: ativar `KSU_X86_PATCH_SYSCALL_DISPATCHER`

O KernelSU 3.3.0 introduziu um mecanismo oficial para `x86_64`: a opção de
compilação `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Quando essa opção está ativada, o KernelSU aplica patches dinamicamente ao
despachante de syscalls endurecido em tempo de execução, de modo que o hook de
syscall possa funcionar sem exigir o conjunto anterior de patches do
código-fonte do kernel. Essa é a abordagem recomendada se você estiver
compilando um kernel com o KernelSU 3.3.0 ou mais recente.

### Opção 2: aplicar os patches originais do código-fonte do kernel

Se você não quiser ativar `KSU_X86_PATCH_SYSCALL_DISPATCHER`, poderá continuar
usando a abordagem original de patch do kernel.

Para fazer o KernelSU funcionar nesses kernels mais recentes, aplique um patch
que permita contornar esse endurecimento específico de syscalls.

<!-- danger title -->

AVISO DE SEGURANÇA

Ao usar qualquer uma dessas duas soluções, você está contornando ou
enfraquecendo intencionalmente uma mitigação projetada para proteger contra
vulnerabilidades de execução especulativa.

Isso reabre a superfície de ataque de desvios indiretos para chamadas de
sistema. **Não use nenhuma das soluções se estiver executando um servidor de
produção ou um sistema em que a segurança rigorosa contra canais laterais seja
crítica.** Essas abordagens destinam-se a ambientes de teste em que o acesso
root via KernelSU é priorizado em relação a essa mitigação específica de
vulnerabilidade de hardware.

<!-- /danger -->

Escolha e aplique os patches correspondentes à sua versão de kernel abaixo.
Esses patches criam um recurso chamado `X86_FEATURE_INDIRECT_SAFE` e podem ser
ativados usando a linha de comando do kernel `syscall_hardening=off`.
```
Para o kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Para o kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Para o kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Qual método devo escolher?

- Se você estiver usando o KernelSU 3.3.0 ou mais recente e puder alterar a
  configuração de compilação do KernelSU, ative
  `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Se você preferir manter seu fluxo de trabalho atual de patches no lado do
  kernel, continue usando os patches originais do código-fonte acima.

