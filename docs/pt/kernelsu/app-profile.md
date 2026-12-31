---
sidebar: { group: KernelSU, order: 5 }
description: O App Profile restringe o uid, o gid, os grupos, as capacidades e as regras do SELinux de aplicativos com root e controla se os módulos são desmontados para aplicativos sem root.
---

# App Profile

O App Profile é um mecanismo fornecido pelo KernelSU para personalizar a
configuração de vários aplicativos.

Para aplicativos com permissões de root concedidas (ou seja, que podem usar
`su`), o App Profile também pode ser chamado de Root Profile. Ele permite
personalizar as regras de `uid`, `gid`, `groups`, `capabilities` e `SELinux` do
comando `su`, restringindo assim os privilégios do usuário root. Por exemplo,
pode conceder permissões de rede apenas a aplicativos de firewall enquanto nega
permissões de acesso a arquivos, ou pode conceder permissões de shell em vez de
acesso root completo para aplicativos de congelamento: **mantendo o poder
limitado com o princípio do menor privilégio.**

Para aplicativos comuns sem permissões de root, o App Profile pode controlar o
comportamento do kernel e do sistema de módulos em relação a esses aplicativos.
Por exemplo, pode determinar se modificações resultantes de módulos devem ser
aplicadas. O kernel e o sistema de módulos podem tomar decisões com base nessa
configuração, como realizar operações semelhantes a "ocultar".

## Root Profile

### UID, GID e grupos

Os sistemas Linux têm dois conceitos: usuários e grupos. Cada usuário tem um ID
de usuário (UID) e pode pertencer a vários grupos, cada um com seu próprio ID de
grupo (GID). Esses IDs são usados para identificar usuários no sistema e
determinar quais recursos do sistema eles podem acessar.

Usuários com UID 0 são conhecidos como usuários root, e grupos com GID 0 são
conhecidos como grupos root. O grupo de usuários root geralmente tem os maiores
privilégios do sistema.

No caso do sistema Android, cada aplicativo funciona como um usuário separado
(exceto em casos de UIDs compartilhados) com um UID exclusivo. Por exemplo, `0`
representa o usuário root, `1000` representa `system`, `2000` representa o shell
do ADB e UIDs de `10000` a `19999` representam aplicativos comuns.

<!-- info -->

Aqui, o UID mencionado não é o mesmo que o conceito de vários usuários ou perfis
de trabalho no sistema Android. Os perfis de trabalho são, na verdade,
implementados particionando o intervalo de UIDs. Por exemplo, 10000-19999
representa o usuário principal, enquanto 110000-119999 representa um perfil de
trabalho. Cada aplicativo comum entre eles tem seu próprio UID exclusivo.

<!-- /info -->

Cada aplicativo pode ter vários grupos, com o GID representando o grupo
primário, que geralmente corresponde ao UID. Outros grupos são conhecidos como
grupos suplementares. Certas permissões são controladas por meio de grupos, como
permissões de acesso à rede ou acesso ao Bluetooth.

Por exemplo, se executarmos o comando `id` no shell do ADB, a saída poderá ser
semelhante a esta:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Aqui, o UID é `2000` e o GID (ID do grupo primário) também é `2000`. Além disso,
ele pertence a vários grupos suplementares, como `inet` (indicando a capacidade
de criar soquetes `AF_INET` e `AF_INET6`) e `sdcard_rw` (indicando permissões de
leitura e gravação no cartão SD).

O Root Profile do KernelSU permite personalizar o UID, o GID e os grupos do
processo root após a execução de `su`. Por exemplo, o Root Profile de um
aplicativo root pode definir seu UID como `2000`, o que significa que, ao usar
`su`, as permissões reais do aplicativo ficam no nível do shell do ADB. Além
disso, o grupo `inet` pode ser removido, impedindo que o comando `su` acesse a
rede.

<!-- tip title -->

NOTA

O App Profile controla apenas as permissões do processo root após o uso de `su`
e não controla as permissões do próprio aplicativo. Se um aplicativo solicitou
permissão de acesso à rede, ele ainda poderá acessar a rede mesmo sem usar `su`.
Remover o grupo `inet` de `su` impede apenas que `su` acesse a rede.

<!-- /tip -->

O Root Profile é aplicado no kernel e não depende do comportamento voluntário
dos aplicativos root, diferentemente da troca de usuários ou grupos por meio de
`su`. A concessão de permissões de `su` é controlada inteiramente pelo usuário,
não pelo desenvolvedor.

### Capacidades

As capacidades são um mecanismo de separação de privilégios no Linux.

Para fins de verificação de permissões, as implementações tradicionais do `UNIX`
distinguem duas categorias de processos: processos privilegiados (cujo ID de
usuário efetivo é `0`, chamado de superusuário ou root) e processos sem
privilégios (cujo UID efetivo é diferente de zero). Processos privilegiados
ignoram todas as verificações de permissão do kernel, enquanto processos sem
privilégios estão sujeitos à verificação completa de permissões com base nas
credenciais do processo (geralmente: UID efetivo, GID efetivo e lista de grupos
suplementares).

A partir do Linux 2.2, o Linux divide os privilégios tradicionalmente associados
ao superusuário em unidades distintas, conhecidas como capacidades, que podem
ser ativadas e desativadas independentemente.

Cada capacidade representa um ou mais privilégios. Por exemplo,
`CAP_DAC_READ_SEARCH` representa a capacidade de ignorar verificações de
permissão para leitura de arquivos, bem como permissões de leitura e execução de
diretórios. Se um usuário com UID efetivo `0` (usuário root) não tiver a
capacidade `CAP_DAC_READ_SEARCH` ou superior, isso significa que, mesmo como
root, ele não poderá ler arquivos livremente.

O Root Profile do KernelSU permite personalizar as capacidades do processo root
após a execução de `su`, concedendo assim "privilégios de root" parciais.
Diferentemente do UID e do GID mencionados acima, certos aplicativos root exigem
um UID `0` após usar `su`. Nesses casos, limitar as capacidades desse usuário
root com UID `0` pode restringir as operações que ele tem permissão para
realizar.

<!-- tip title -->

RECOMENDAÇÃO FORTE

A [documentação
oficial](https://man7.org/linux/man-pages/man7/capabilities.7.html) das
capacidades do Linux explica em detalhes as habilidades representadas por cada
capacidade. Se você pretende personalizar as capacidades, é altamente
recomendável ler este documento primeiro.

<!-- /tip -->

### SELinux

O SELinux é um poderoso mecanismo de Controle de Acesso Obrigatório (MAC). Ele
opera com o princípio de **negar por padrão**. Qualquer ação não permitida
explicitamente é negada.

O SELinux pode ser executado em dois modos globais:

1. Modo permissivo: os eventos de negação são registrados, mas não aplicados.
2. Modo enforcing: os eventos de negação são registrados e aplicados.

<!-- warning -->

Os sistemas Android modernos dependem fortemente do SELinux para garantir a
segurança geral do sistema. É altamente recomendável não usar sistemas
personalizados executados no "modo permissivo", pois ele não oferece vantagens
significativas em relação a um sistema completamente aberto.

<!-- /warning -->

Explicar todo o conceito do SELinux é complexo e está além do escopo deste
documento. Recomenda-se primeiro entender como ele funciona por meio dos
seguintes recursos:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

O Root Profile do KernelSU permite personalizar o contexto SELinux do processo
root após a execução de `su`. Regras de controle de acesso específicas podem ser
definidas para esse contexto, permitindo um controle granular das permissões de
root.

Em cenários típicos, quando um aplicativo executa `su`, ele muda o processo para
um domínio SELinux com **acesso irrestrito**, como `u:r:ksu:s0`. Por meio do
Root Profile, esse domínio pode ser alterado para um domínio personalizado, como
`u:r:app1:s0`, e uma série de regras pode ser definida para esse domínio:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Observe que a regra `allow app1 * * *` é usada apenas para fins de demonstração.
Na prática, essa regra não deve ser usada de forma abrangente, pois não é muito
diferente do modo permissivo.

### Escalonamento

Se a configuração do Root Profile não for definida corretamente, poderá ocorrer
um cenário de escalonamento. As restrições impostas pelo Root Profile podem
falhar de maneira não intencional.

Por exemplo, se você conceder permissão de root a um usuário do shell do ADB (o
que é um caso comum) e depois conceder permissão de root a um aplicativo comum,
mas configurar o Root Profile dele com UID 2000 (que é o UID do usuário do shell
do ADB), o aplicativo poderá obter acesso root completo executando o comando
`su` duas vezes:

1. A primeira execução de `su` estará sujeita ao App Profile e alternará para o
   UID `2000` (shell do ADB) em vez de `0` (root).
2. Na segunda execução de `su`, como o UID é `2000` e o acesso root foi
   concedido ao UID `2000` (shell do ADB) na configuração, o aplicativo obterá
   privilégios de root completos.

<!-- tip title -->

dica

Você pode ativar o sinalizador `NO_NEW_PRIVS` em seu `App Profile`
personalizado. Isso impede que o processo escape e escale privilégios novamente
por meio do comando `su`.

No entanto, esse sinalizador **apenas** impede que o KernelSU escale privilégios
para o processo; ele ainda pode escapar usando outros mecanismos do Linux.

Portanto, tome muito cuidado com suas configurações de permissão.

<!-- /tip -->

## Non-root profile

### Desmontar módulos

Embora o MetaModule forneça um mecanismo systemless para modificar as partições
do sistema, alguns aplicativos podem ser sensíveis a esse comportamento. Nesse
caso, podemos desmontar os módulos montados nesses aplicativos ativando a opção
"Desmontar módulos".

Além disso, a interface de configurações do gerenciador do KernelSU oferece a
opção "Desmontar módulos por padrão". Por padrão, essa opção está **ativada**, o
que significa que o KernelSU ou alguns módulos desmontarão os módulos para esse
aplicativo, a menos que configurações adicionais sejam aplicadas. Se você não
preferir essa configuração ou se ela afetar determinados aplicativos, você tem
as seguintes opções:

1. Manter a opção "Desmontar módulos por padrão" ativada e desativar
   individualmente a opção "Desmontar módulos" no App Profile dos aplicativos
   que precisam carregar módulos (funcionando como uma "lista de permissões").
2. Desativar a opção "Desmontar módulos por padrão" e ativar individualmente a
   opção "Desmontar módulos" no App Profile dos aplicativos que precisam
   carregar módulos (funcionando como uma "lista de bloqueio").
