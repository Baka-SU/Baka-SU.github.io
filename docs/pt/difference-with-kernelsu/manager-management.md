---
sidebar: { group: "Diferenças em relação ao KernelSU", order: 10 }
description: Use o BakaSU Manager junto com outros gerenciadores compatíveis e entenda o que o CONFIG_KSU_MULTI_MANAGER_SUPPORT altera.
---

# Suporte a vários gerenciadores

Por padrão, o BakaSU permite que você use **vários gerenciadores ao mesmo
tempo**.

Por exemplo, se você já usa o KernelSU Manager oficial, pode instalar o BakaSU
Manager junto com ele sem desinstalar nem desativar o aplicativo original.

Todos os gerenciadores usam o mesmo driver de kernel do BakaSU. Se você alterar
as permissões de root de um aplicativo em um gerenciador, a alteração se aplica
a todos os gerenciadores.

<!-- tip title -->

Como o BakaSU informa o gerenciador ativo

Quando vários gerenciadores estão instalados, a superchamada UAPI que identifica
o gerenciador para o espaço do usuário informa **o gerenciador usado mais
recentemente**. Se você ainda não abriu nenhum gerenciador, ela informa **o
primeiro gerenciador encontrado pelo driver durante sua verificação**.

O BakaSU não informa ao espaço do usuário se o módulo de kernel carregável (LKM)
está incorporado. Isso ajuda a impedir que gerenciadores de terceiros solicitem
que você atualize o LKM incorporado.

<!-- /tip -->

## Ativado {#enabled}

Mantenha a configuração padrão, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, se você
quiser usar um gerenciador diferente do BakaSU Manager.

O driver reconhece os certificados de assinatura do **BakaSU Manager**, do
**KernelSU Manager oficial** e do **KOWSU Manager** por padrão. Ele pode
reconhecer vários aplicativos correspondentes ao mesmo tempo.

<!-- warning title -->

Requisitos de assinatura do KernelSU

O KernelSU assina seu APK de gerenciador com uma chave RSA de 2048 bits e usa
apenas o APK Signature Scheme v2. **O driver pode não oferecer suporte a
gerenciadores que usem um tipo ou comprimento de chave diferente, omitam a v2 ou
combinem a v2 com outro esquema de assinatura.**

<!-- /warning -->

Você pode configurar uma assinatura de gerenciador confiável adicional no BakaSU
Manager. Quando o kernel procura gerenciadores, ele verifica cada APK em relação
a essa assinatura, bem como às assinaturas integradas.

<!-- tip title -->

Verificações de nome de pacote do BakaSU

Ativar o suporte a vários gerenciadores desativa a restrição a um conjunto fixo
de nomes de pacote de gerenciador. Isso pode aumentar o risco de segurança. **Ao
ativar esse recurso, você reconhece o risco e aceita a responsabilidade pelas
consequências.**

<!-- /tip -->

## Desativado {#disabled}

Se você mantém um kernel e deseja limitar o acesso do gerenciador ao BakaSU
Manager, desative esta opção.

Com `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, o driver verifica apenas o
nome de pacote e a assinatura do BakaSU Manager.

Gerenciadores de terceiros podem permanecer instalados, mas o driver não os
reconhece mais como gerenciadores. Você também não pode adicionar uma assinatura
de gerenciador em tempo de execução.

## Onde alterar {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` é uma **opção de tempo de compilação**, não
um botão no aplicativo gerenciador.

No `menuconfig` do kernel, vá em **KernelSU → Multi KernelSU manager support**.
Você também pode definir a opção no `defconfig` do seu kernel.

Definir `CONFIG_KSU_DISABLE_MANAGER=y` **desativa totalmente a detecção de APK
de gerenciador**. O suporte a vários gerenciadores fica indisponível.
